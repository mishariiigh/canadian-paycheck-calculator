import { calculateFederalTax } from "./federal-tax";
import { calculateProvincialTax } from "./provincial-tax";
import { calculatePension } from "./cpp";
import { calculateEi } from "./ei";
import { calculateProvincialPayrollTax } from "./provincial-payroll-tax";
import { getFederalData, getProvincialData } from "./tax-data";
import { roundToCents } from "./rounding";
import type { ProvinceCode, TaxCalculationInput, TaxCalculationResult } from "./types";

/**
 * Full annual take-home pay calculation.
 *
 * Model: annual T1-style tax calculation with common credits only
 * (basic personal amount + Canada employment amount + CPP/QPP base, EI/QPIP
 * credit). RRSP deductions and enhanced CPP/QPP contributions (federal line
 * 22215; Quebec line 248) reduce taxable income. Other personal circumstances
 * (childcare, tuition, etc.) are out of scope.
 */
export function calculateAnnualTax(input: TaxCalculationInput): TaxCalculationResult {
  const provData = getProvincialData(input.province);

  const gross = Math.max(0, input.grossAnnualIncome);
  const rrspDeduction = Math.max(0, input.rrspDeduction ?? 0);

  const pension = calculatePension({
    province: input.province,
    annualPensionableEarnings: gross,
    proratedMonths: input.proratedContributionMonths,
  });
  const ei = calculateEi({
    province: input.province,
    annualInsurableEarnings: gross,
  });

  // Enhanced CPP/QPP contributions (first additional + second additional) are
  // deducted from income: federal line 22215, and Quebec line 248 (Schedule U)
  // for Quebec employees. Base contributions are NOT deducted — they receive
  // the federal non-refundable credit instead.
  const enhancedPensionDeduction = roundToCents(pension.firstAdditional + pension.secondAdditional);

  // Net income for the enhanced BPA phase-out (approximates CRA line 23600).
  // For employment income with no other income/deductions, line 23600 equals
  // gross minus the deductions the engine models: RRSP and the enhanced
  // CPP/QPP contribution deduction. Base CPP/QPP, EI and QPIP are NOT
  // deductions from income — they are claimed as non-refundable credits.
  // Residual gap vs a full T1: other income sources and other deductions
  // (childcare, tuition, union dues, etc.), which are out of scope.
  const netIncomeForBpa = Math.max(0, gross - rrspDeduction - enhancedPensionDeduction);

  // Federal taxable income (line 260): net income minus the line 22215
  // enhanced contribution deduction (already part of net income above).
  const taxableIncome = netIncomeForBpa;

  // Quebec taxable income (line 275): line 248 deducts the same enhanced QPP
  // contributions, so it equals the federal taxable income for a
  // Quebec-employment-only employee.
  const provincialTaxableIncome = Math.max(0, gross - rrspDeduction - enhancedPensionDeduction);

  const abatementRate = provData.federalAbatement?.rate ?? 0;
  const federal = calculateFederalTax({
    taxableIncome,
    netIncomeForBpa,
    cppBaseContributions: pension.base,
    eiPremiums: ei.premium,
    qpipPremiums: ei.qpipPremium,
    quebecAbatementRate: abatementRate,
  });

  const provincial = calculateProvincialTax({
    province: input.province,
    // Quebec: line 275 net income = gross - RRSP - line 248 enhanced QPP
    // deduction (EI/QPIP are neither deducted nor credited provincially).
    // Other provinces: taxable income matches the federal figure.
    taxableIncome: provincialTaxableIncome,
    cppBaseContributions: pension.base,
    eiPremiums: ei.premium,
    qpipPremiums: ei.qpipPremium,
    hasQualifiedRelation: input.hasQualifiedRelation,
    claimsEligibleDependant: input.claimsEligibleDependant,
    adjustedIncome: input.adjustedIncome,
  });

  const provincialPayrollTax = calculateProvincialPayrollTax({
    province: input.province,
    grossEmploymentIncome: gross,
  });

  const pensionTotal = pension.total;
  // Quebec: ei.premium is the reduced EI premium only; ei.total adds QPIP.
  const eiTotal = ei.total;

  const totalTaxAndDeductions = roundToCents(
    federal.effectiveAbatedTax + provincial.totalPayable + pensionTotal + eiTotal + provincialPayrollTax
  );
  const netAnnualIncome = roundToCents(gross - totalTaxAndDeductions);
  const averageTaxRate = gross > 0 ? roundToCents((totalTaxAndDeductions / gross) * 100) / 100 : 0;

  // Marginal rate: combined federal + provincial top bracket containing taxableIncome,
  // simplified (no credit phase-outs).
  const marginal = marginalRate(input.province, taxableIncome);

  return {
    grossAnnualIncome: roundToCents(gross),
    taxableIncome: roundToCents(taxableIncome),
    federal: {
      grossTax: federal.grossTax,
      bpaCredit: federal.bpaCredit,
      employmentCredit: federal.employmentCredit,
      cppEiCredit: federal.cppEiCredit,
      netTax: federal.netTax,
      abatement: federal.abatement,
      effectiveAbatedTax: federal.effectiveAbatedTax,
    },
    provincial: {
      grossTax: provincial.grossTax,
      bpaCredit: provincial.bpaCredit,
      cppEiCredit: provincial.cppEiCredit,
      lowIncomeReduction: provincial.lowIncomeReduction,
      surtax: provincial.surtax,
      netTaxBeforeSurtaxAdjustment: roundToCents(provincial.netTax - provincial.surtax),
      netTax: provincial.netTax,
      healthPremium: provincial.healthPremium,
      totalPayable: provincial.totalPayable,
    },
    payroll: {
      pensionName: pension.name,
      pensionBase: pension.base,
      pensionFirstAdditional: pension.firstAdditional,
      pensionSecondAdditional: pension.secondAdditional,
      pensionTotal,
      ei: eiTotal,
      eiName: ei.name,
      provincialPayrollTax,
    },
    totals: {
      totalTaxAndDeductions,
      netAnnualIncome,
      averageTaxRate,
      marginalRate: marginal,
    },
    breakdownByBracket: [
      ...federal.breakdown.map((b) => ({ jurisdiction: "federal" as const, ...b })),
      ...provincial.breakdown.map((b) => ({ jurisdiction: "provincial" as const, ...b })),
    ],
  };
}

function marginalRate(province: ProvinceCode, taxableIncome: number): number {
  const fed = getFederalData();
  const prov = getProvincialData(province);
  const fedRate = fed.taxBrackets.find((b) => b.upTo === null || taxableIncome <= b.upTo)?.rate ?? fed.taxBrackets[fed.taxBrackets.length - 1].rate;
  const provRate = prov.taxBrackets.find((b) => b.upTo === null || taxableIncome <= b.upTo)?.rate ?? prov.taxBrackets[prov.taxBrackets.length - 1].rate;
  let rate = fedRate + provRate;
  // Quebec abatement reduces effective federal rate.
  if (prov.federalAbatement) rate -= fedRate * prov.federalAbatement.rate;
  // Ontario surtax raises marginal rate in top brackets (approximate: 56% surtax on top ON rate).
  if (province === "ON" && prov.surtax && taxableIncome > prov.surtax.tiers[prov.surtax.tiers.length - 1].onTaxOver) {
    rate += provRate * 0.56;
  }
  return roundToCents(rate * 100) / 100;
}

export { calculateFederalTax, calculateProvincialTax };
