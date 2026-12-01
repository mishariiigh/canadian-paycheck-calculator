import { calculateAnnualTax } from "@/engine/annual-tax";
import { getProvincialData, getFederalData } from "@/engine/tax-data";
import type { ProvinceCode } from "@/engine/types";

export interface SalaryInsights {
  netAnnualIncome: number;
  totalDeductions: number;
  averageDeductionRate: number;
  marginalRate: number;
  monthlyNet: number;
  biweeklyNet: number;
  /** Net pay difference between (base + $10,000) and base, both computed by the real engine. */
  plusTenKNetDifference: number;
  /** Average rate at base + $10,000, for showing how the average changes. */
  plusTenKAverageRate: number;
}

export function computeSalaryInsights(
  base: { grossAnnualIncome: number; province: ProvinceCode; taxYear: number },
  baseResult: ReturnType<typeof calculateAnnualTax>
): SalaryInsights {
  const plusTenK = calculateAnnualTax({
    grossAnnualIncome: base.grossAnnualIncome + 10_000,
    province: base.province,
    taxYear: base.taxYear,
  });

  return {
    netAnnualIncome: baseResult.totals.netAnnualIncome,
    totalDeductions: baseResult.totals.totalTaxAndDeductions,
    averageDeductionRate: baseResult.totals.averageTaxRate,
    marginalRate: baseResult.totals.marginalRate,
    monthlyNet: Math.round((baseResult.totals.netAnnualIncome / 12) * 100) / 100,
    biweeklyNet: Math.round((baseResult.totals.netAnnualIncome / 26) * 100) / 100,
    plusTenKNetDifference:
      plusTenK.totals.netAnnualIncome - baseResult.totals.netAnnualIncome,
    plusTenKAverageRate: plusTenK.totals.averageTaxRate,
  };
}

export interface ProvinceNote {
  label: string;
  text: string;
}

/**
 * Province-specific explanations built strictly from the actual parameters the
 * tax engine uses. Only differences that apply to a single-employee standard
 * calculation are described.
 */
export function getProvinceNotes(code: ProvinceCode): ProvinceNote[] {
  const prov = getProvincialData(code);
  const fed = getFederalData();
  const notes: ProvinceNote[] = [];

  notes.push({
    label: `${prov.provinceName} brackets`,
    text: `${prov.provinceName} has ${prov.taxBrackets.length} provincial bracket${prov.taxBrackets.length === 1 ? "" : "s"
      } from ${formatRate(prov.taxBrackets[0].rate)} to ${formatRate(
        prov.taxBrackets[prov.taxBrackets.length - 1].rate
      )}, with a basic personal amount of ${fmt(prov.basicPersonalAmount.amount)} credited at ${formatRate(
        prov.basicPersonalAmount.creditRate
      )}. The federal government taxes at ${formatRate(
        fed.taxBrackets[0].rate
      )} up to ${fmt(fed.taxBrackets[0].upTo ?? 0)}.`,
  });

  if (prov.federalAbatement) {
    notes.push({
      label: "Quebec federal abatement",
      text: `Quebec residents' federal tax is reduced by 16.5% of basic federal tax (the federal abatement). Quebec workers also pay QPP and QPIP instead of CPP and standard EI, which this calculator applies automatically.`,
    });
  }

  if (prov.surtax) {
    notes.push({
      label: "Ontario surtax",
      text: `Ontario adds a two-tier surtax (20% of provincial tax over $5,818 and 36% over $7,446 of provincial tax) on top of provincial brackets. Above certain income levels this is why Ontario's marginal rate exceeds the simple federal + provincial bracket sum.`,
    });
  }

  if (prov.healthPremium) {
    notes.push({
      label: "Ontario health premium",
      text: `Ontario charges a resident health premium based on income bands, from $0 up to $900/year at the highest incomes. It is included in the provincial tax figure shown.`,
    });
  }

  if (prov.payrollTax) {
    notes.push({
      label: `${prov.provinceName} payroll tax`,
      text: `${prov.provinceName} levies a 2% employee payroll tax on gross employment income, withheld from pay. It is shown separately in the breakdown.`,
    });
  }

  if (prov.lowIncomeReduction) {
    notes.push({
      label: "Newfoundland & Labrador low-income tax reduction",
      text: `NL provides a non-refundable low-income tax reduction that reduces or eliminates provincial tax for lower incomes (individual threshold $24,191, family $40,905 for 2026, with a 16% clawback). This calculator models it for a single employee using the standard inputs.`,
    });
  }

  if (code === "AB") {
    notes.push({
      label: "Alberta flat-ish structure",
      text: `Alberta uses progressive brackets with the lowest rate indexed at a cap of 2% per year (Alberta Bill 32, 2024), which can make Alberta brackets grow slower than inflation.`,
    });
  }

  if (code === "YT") {
    notes.push({
      label: "Yukon mirrors federal structure",
      text: `Yukon generally mirrors the federal brackets and enhanced basic personal amount structure (up to $16,452 with income-based phase-down), rather than publishing its own separate BPA.`,
    });
  }

  return notes;
}

function fmt(n: number): string {
  return `$${Math.round(n).toLocaleString("en-CA")}`;
}

function formatRate(r: number): string {
  return `${(r * 100).toFixed(2)}%`;
}

export function getProvinceSourceLinks(code: ProvinceCode): { name: string; url: string }[] {
  return getProvincialData(code).sources;
}
