import { describe, expect, it } from "vitest";
import { calculatePension } from "@/engine/cpp";
import { calculateEi } from "@/engine/ei";
import { calculateAnnualTax } from "@/engine/annual-tax";
import { calculateFederalTax } from "@/engine/federal-tax";
import { calculateProvincialTax } from "@/engine/provincial-tax";
import { getPayrollData } from "@/engine/tax-data";
import { calculateBonusTax } from "@/engine/bonus";

/**
 * Expected values in this file are computed independently from the published
 * 2026 formulas and maximums, not by re-running engine internals:
 *
 * CPP (CRA, 2026): rate 5.95% = 4.95% base + 1.00% first additional on
 *   (earnings capped at YMPE $74,600 - exemption $3,500); CPP2 = 4% on
 *   earnings between YMPE and YAMPE ($85,000). Maximums: base $3,519.45,
 *   first additional $711.00, CPP2 $416.00.
 *   https://www.canada.ca/en/revenue-agency/services/tax/businesses/topics/payroll/payroll-deductions-contributions/canada-pension-plan-cpp/cpp-contribution-rates-maximums-exemptions.html
 *
 * QPP (Retraite Québec, 2026): base 5.3%, first additional 1.0% on
 *   (earnings capped at MPE $74,600 - exemption $3,500); QPP2 = 4% between
 *   MPE and YAMPE ($85,000). Maximums: base $3,768.30, first additional
 *   $711.00, QPP2 $416.00, combined $4,479.30.
 *   https://www.retraitequebec.gouv.qc.ca/en/programs/quebec-pension-plan/quebec-pension-plan-figures
 */

describe("CPP 2026 components (independently computed)", () => {
  const pensionable = (g: number) => Math.max(0, Math.min(g, 74600) - 3500);
  const base = (g: number) => pensionable(g) * 0.0495;
  const first = (g: number) => pensionable(g) * 0.01;
  const second = (g: number) => Math.max(0, Math.min(g, 85000) - 74600) * 0.04;

  it("rejects invalid prorated month counts", () => {
    for (const proratedMonths of [0, -1, 13, 2.5, NaN, Infinity, -Infinity]) {
      expect(() =>
        calculatePension({
          province: "ON",
          annualPensionableEarnings: 100000,
          proratedMonths,
        })
      ).toThrow(RangeError);
    }
  });

  it("accepts valid prorated month counts from 1 through 12", () => {
    for (const proratedMonths of [1, 6, 12]) {
      expect(() =>
        calculatePension({
          province: "ON",
          annualPensionableEarnings: 100000,
          proratedMonths,
        })
      ).not.toThrow();
    }
  });

  it("below YMPE: each component matches the independent formula", () => {
    const r = calculatePension({ province: "ON", annualPensionableEarnings: 60000 });
    expect(r.base).toBeCloseTo(base(60000), 2); // 2,795.25
    expect(r.firstAdditional).toBeCloseTo(first(60000), 2); // 565.00
    expect(r.secondAdditional).toBeCloseTo(second(60000), 2); // 0
    expect(r.total).toBeCloseTo(base(60000) + first(60000), 2); // 3,360.25
  });

  it("at YMPE: base max $3,519.45, first additional max $711.00", () => {
    const r = calculatePension({ province: "ON", annualPensionableEarnings: 74600 });
    expect(r.base).toBeCloseTo(3519.45, 2);
    expect(r.firstAdditional).toBeCloseTo(711.0, 2);
    expect(r.secondAdditional).toBeCloseTo(0, 2);
    expect(r.total).toBeCloseTo(4230.45, 2);
  });

  it("between YMPE and YAMPE: CPP2 accrues at 4%", () => {
    const r = calculatePension({ province: "ON", annualPensionableEarnings: 80000 });
    expect(r.base).toBeCloseTo(3519.45, 2);
    expect(r.firstAdditional).toBeCloseTo(711.0, 2);
    expect(r.secondAdditional).toBeCloseTo((80000 - 74600) * 0.04, 2); // 216
    expect(r.total).toBeCloseTo(3519.45 + 711 + 216, 2);
  });

  it("at or above YAMPE: CPP2 maxes at $416", () => {
    for (const g of [85000, 100000, 250000]) {
      const r = calculatePension({ province: "ON", annualPensionableEarnings: g });
      expect(r.secondAdditional).toBeCloseTo(416, 2);
      expect(r.total).toBeCloseTo(3519.45 + 711 + 416, 2); // 4,646.45
    }
  });

  it("base + firstAdditional + secondAdditional always equals total", () => {
    for (const g of [3000, 3500, 20000, 50000, 74600, 80000, 85000, 120000, 500000]) {
      const r = calculatePension({ province: "ON", annualPensionableEarnings: g });
      expect(r.base + r.firstAdditional + r.secondAdditional).toBeCloseTo(r.total, 2);
    }
  });

  it("partial-year employment does not prorate the CPP maximum (ordinary start/end)", () => {
    // Ordinary employment start/end: maximums apply in full within the
    // employment — $100,000 earned in 6 months still maxes at $4,646.45.
    const r = calculatePension({ province: "ON", annualPensionableEarnings: 100000 });
    expect(r.base).toBeCloseTo(3519.45, 2);
    expect(r.firstAdditional).toBeCloseTo(711, 2);
    expect(r.secondAdditional).toBeCloseTo(416, 2);
    expect(r.total).toBeCloseTo(4646.45, 2);
  });

  it("qualifying partial year (e.g. turning 18) prorates exemption and maximums", () => {
    // Explicit proratedMonths signals a legally qualifying partial year:
    // 6 pensionable months: exemption 1,750; each max halved.
    const r = calculatePension({ province: "ON", annualPensionableEarnings: 100000, proratedMonths: 6 });
    expect(r.base).toBeCloseTo(round2(3519.45 / 2), 2); // 1,759.73
    expect(r.firstAdditional).toBeCloseTo(round2(711 / 2), 2); // 355.50
    expect(r.secondAdditional).toBeCloseTo(round2(416 / 2), 2); // 208
    expect(r.total).toBeCloseTo(round2(4230.45 / 2) + 208, 2); // 2,323.23
  });

  it("no contributions below the exemption", () => {
    for (const g of [0, 3000, 3500]) {
      const r = calculatePension({ province: "ON", annualPensionableEarnings: g });
      expect(r.total).toBeCloseTo(0, 2);
    }
  });
});

describe("QPP 2026 components (independently computed)", () => {
  it("below MPE: base 5.3% and first additional 1.0% of pensionable", () => {
    const r = calculatePension({ province: "QC", annualPensionableEarnings: 60000 });
    expect(r.base).toBeCloseTo((60000 - 3500) * 0.053, 2); // 2,994.50
    expect(r.firstAdditional).toBeCloseTo((60000 - 3500) * 0.01, 2); // 565.00
    expect(r.total).toBeCloseTo((60000 - 3500) * 0.063, 2); // 3,559.50
  });

  it("at MPE: combined max is exactly $4,479.30 (Retraite Québec 2026)", () => {
    const r = calculatePension({ province: "QC", annualPensionableEarnings: 74600 });
    expect(r.base).toBeCloseTo(3768.3, 2);
    expect(r.firstAdditional).toBeCloseTo(711.0, 2);
    expect(r.total).toBeCloseTo(4479.3, 2);
    expect(getPayrollData().qpp.maximumEmployeeBasePlusFirstAdditional).toBe(4479.3);
  });

  it("at or above YAMPE: QPP2 maxes at $416, total $4,895.30", () => {
    for (const g of [85000, 100000, 250000]) {
      const r = calculatePension({ province: "QC", annualPensionableEarnings: g });
      expect(r.secondAdditional).toBeCloseTo(416, 2);
      expect(r.total).toBeCloseTo(4895.3, 2);
    }
  });

  it("partial-year employment does not prorate QPP maximums (ordinary start/end)", () => {
    const r = calculatePension({ province: "QC", annualPensionableEarnings: 100000 });
    expect(r.total).toBeCloseTo(4895.3, 2);
  });

  it("qualifying partial year prorates QPP maximums (3 months = quarter of each component max)", () => {
    const r = calculatePension({ province: "QC", annualPensionableEarnings: 100000, proratedMonths: 3 });
    expect(r.base).toBeCloseTo(round2(3768.3 / 4), 2); // 942.08
    expect(r.firstAdditional).toBeCloseTo(round2(711 / 4), 2); // 177.75
    expect(r.secondAdditional).toBeCloseTo(round2(416 / 4), 2); // 104
    expect(r.total).toBeCloseTo(1223.83, 2);
  });

  it("components always sum to total", () => {
    for (const g of [0, 3500, 40000, 74600, 80000, 85000, 150000]) {
      const r = calculatePension({ province: "QC", annualPensionableEarnings: g });
      expect(r.base + r.firstAdditional + r.secondAdditional).toBeCloseTo(r.total, 2);
    }
  });
});

describe("EI/QPIP 2026 separation", () => {
  it("Quebec returns reduced EI and QPIP as separate values plus a combined total", () => {
    const r = calculateEi({ province: "QC", annualInsurableEarnings: 50000 });
    expect(r.premium).toBeCloseTo(50000 * 0.013, 2); // 650.00
    expect(r.qpipPremium).toBeCloseTo(50000 * 0.0043, 2); // 215.00
    expect(r.total).toBeCloseTo(865, 2);
  });

  it("Quebec caps each premium at its own maximum", () => {
    const r = calculateEi({ province: "QC", annualInsurableEarnings: 200000 });
    expect(r.premium).toBeCloseTo(895.7, 2);
    expect(r.qpipPremium).toBeCloseTo(442.9, 2);
    expect(r.total).toBeCloseTo(1338.6, 2);
  });

  it("outside Quebec qpipPremium is 0 and total equals premium", () => {
    const r = calculateEi({ province: "ON", annualInsurableEarnings: 100000 });
    expect(r.premium).toBeCloseTo(1123.07, 2);
    expect(r.qpipPremium).toBe(0);
    expect(r.total).toBe(r.premium);
  });
});

describe("federal tax treatment of contributions", () => {
  it("only base CPP contributions receive the 14% non-refundable credit; enhanced contributions do not", () => {
    const withBase = calculateFederalTax({
      taxableIncome: 50000,
      netIncomeForBpa: 50000,
      cppBaseContributions: 3519.45,
      eiPremiums: 0,
      quebecAbatementRate: 0,
    });
    const noBase = calculateFederalTax({
      taxableIncome: 50000,
      netIncomeForBpa: 50000,
      cppBaseContributions: 0,
      eiPremiums: 0,
      quebecAbatementRate: 0,
    });
    // Credit value = 3,519.45 × 14% = 492.72 (2026 credit rate 14%)
    expect(withBase.cppEiCredit).toBeCloseTo(3519.45 * 0.14, 2);
    expect(withBase.netTax).toBeCloseTo(noBase.netTax - 3519.45 * 0.14, 2);
  });

  it("EI premiums receive the 14% credit", () => {
    const r = calculateFederalTax({
      taxableIncome: 50000,
      netIncomeForBpa: 50000,
      cppBaseContributions: 0,
      eiPremiums: 1123.07,
      quebecAbatementRate: 0,
    });
    expect(r.cppEiCredit).toBeCloseTo(1123.07 * 0.14, 2);
  });

  it("QPIP premiums receive the 14% federal credit (line 31205)", () => {
    const r = calculateFederalTax({
      taxableIncome: 50000,
      netIncomeForBpa: 50000,
      cppBaseContributions: 0,
      eiPremiums: 895.7,
      qpipPremiums: 442.9,
      quebecAbatementRate: 0,
    });
    expect(r.cppEiCredit).toBeCloseTo((895.7 + 442.9) * 0.14, 2);
  });

  it("the engine's taxable income excludes only the enhanced CPP deduction, not base CPP or EI", () => {
    // $80,000 ON: enhanced = 711 + 216 = 927; base CPP (3,519.45) and EI are credits.
    const r = calculateAnnualTax({ grossAnnualIncome: 80000, province: "ON", taxYear: 2026 });
    expect(r.taxableIncome).toBeCloseTo(80000 - 927, 2);
  });

  it("RRSP deductions continue to reduce taxable income", () => {
    const baseline = calculateAnnualTax({ grossAnnualIncome: 80000, province: "ON", taxYear: 2026 });
    const withRrsp = calculateAnnualTax({ grossAnnualIncome: 80000, province: "ON", taxYear: 2026, rrspDeduction: 5000 });
    expect(withRrsp.taxableIncome).toBeCloseTo(baseline.taxableIncome - 5000, 2);
  });

  it("RRSP greater than gross cannot make taxable income negative", () => {
    const r = calculateAnnualTax({ grossAnnualIncome: 5000, province: "ON", taxYear: 2026, rrspDeduction: 50000 });
    expect(r.taxableIncome).toBe(0);
    expect(r.totals.netAnnualIncome).toBeGreaterThanOrEqual(0);
  });
});

describe("Quebec provincial tax treatment (Schedule U / line 248)", () => {
  it("integration: provincial credit uses base CPP only (ON and AB) — regression guard", () => {
    // Proves the production caller (calculateAnnualTax) passes only
    // pension.base — not base + first additional — to the provincial engine.
    // If first additional were also credited, ON would over-credit by
    // 711 × 5.05% = $35.90 and AB by 711 × 8% = $56.88.
    for (const prov of ["ON", "AB"] as const) {
      const g = 80000;
      const pension = calculatePension({ province: prov, annualPensionableEarnings: g });
      const ei = calculateEi({ province: prov, annualInsurableEarnings: g });
      const enhanced = pension.firstAdditional + pension.secondAdditional;
      const correct = calculateProvincialTax({
        province: prov,
        taxableIncome: g - enhanced,
        cppBaseContributions: pension.base,
        eiPremiums: ei.premium,
      });
      const wrong = calculateProvincialTax({
        province: prov,
        taxableIncome: g - enhanced,
        cppBaseContributions: pension.base + pension.firstAdditional,
        eiPremiums: ei.premium,
      });
      const r = calculateAnnualTax({ grossAnnualIncome: g, province: prov, taxYear: 2026 });
      expect(r.provincial.cppEiCredit).toBeCloseTo(correct.cppEiCredit, 2);
      expect(r.provincial.cppEiCredit).not.toBeCloseTo(wrong.cppEiCredit, 2);
      expect(wrong.cppEiCredit - correct.cppEiCredit).toBeGreaterThan(30);
    }
  });

  it("Quebec gives no provincial credit for QPP/EI/QPIP; other provinces credit CPP base and EI", () => {
    const qc = calculateProvincialTax({
      province: "QC",
      taxableIncome: 50000,
      cppBaseContributions: 3768.3,
      eiPremiums: 895.7,
      qpipPremiums: 442.9,
    });
    expect(qc.cppEiCredit).toBe(0);

    const on = calculateProvincialTax({
      province: "ON",
      taxableIncome: 50000,
      cppBaseContributions: 3519.45,
      eiPremiums: 1123.07,
    });
    expect(on.cppEiCredit).toBeCloseTo((3519.45 + 1123.07) * 0.0505, 2);
  });

  it("Quebec taxable income equals gross minus RRSP minus enhanced QPP only", () => {
    // $80,000 QC: enhanced QPP = 711 + 216 = 927.
    const r = calculateAnnualTax({ grossAnnualIncome: 80000, province: "QC", taxYear: 2026 });
    expect(r.taxableIncome).toBeCloseTo(80000 - 927, 2);
  });

  it("Quebec federal abatement remains 16.5% of net federal tax", () => {
    const r = calculateAnnualTax({ grossAnnualIncome: 100000, province: "QC", taxYear: 2026 });
    expect(r.federal.abatement).toBeCloseTo(r.federal.netTax * 0.165, 1);
    expect(r.federal.effectiveAbatedTax).toBeCloseTo(r.federal.netTax * 0.835, 1);
  });

  it("Quebec payroll shows QPP components and combined EI+QPIP", () => {
    const r = calculateAnnualTax({ grossAnnualIncome: 100000, province: "QC", taxYear: 2026 });
    expect(r.payroll.pensionName).toBe("QPP");
    expect(r.payroll.pensionBase).toBeCloseTo(3768.3, 2);
    expect(r.payroll.pensionFirstAdditional).toBeCloseTo(711, 2);
    expect(r.payroll.pensionSecondAdditional).toBeCloseTo(416, 2);
    expect(r.payroll.eiName).toBe("QPIP");
    // At $100,000: reduced EI maxes at $895.70 (MIE $68,900); QPIP = 100,000
    // × 0.43% = $430 (below its $442.90 cap, reached at $103,000).
    expect(r.payroll.ei).toBeCloseTo(895.7 + 430, 2);
  });
});

describe("Ontario integration with corrected CPP treatment", () => {
  it("enhanced CPP deduction reduces federal tax at the marginal rate", () => {
    const g = 80000;
    const enhanced = 711 + 216; // first additional + second additional at $80,000
    const r = calculateAnnualTax({ grossAnnualIncome: g, province: "ON", taxYear: 2026 });
    // Marginal federal rate at ~$79,000 is 20.5%: tax reduction ≈ enhanced × 20.5%
    const baseline = calculateFederalTax({
      taxableIncome: g,
      netIncomeForBpa: g,
      cppBaseContributions: 0,
      eiPremiums: 0,
      quebecAbatementRate: 0,
    });
    const withDeduction = calculateFederalTax({
      taxableIncome: g - enhanced,
      netIncomeForBpa: g,
      cppBaseContributions: 0,
      eiPremiums: 0,
      quebecAbatementRate: 0,
    });
    expect(withDeduction.netTax).toBeCloseTo(baseline.netTax - enhanced * 0.205, 0);
    expect(r.taxableIncome).toBeCloseTo(g - enhanced, 2);
  });

  it("EI credit remains correct: (base CPP + EI) × 14%", () => {
    const r = calculateAnnualTax({ grossAnnualIncome: 80000, province: "ON", taxYear: 2026 });
    expect(r.federal.cppEiCredit).toBeCloseTo((3519.45 + 1123.07) * 0.14, 1);
  });
});

function round2(v: number): number {
  return Math.round(v * 100) / 100;
}

describe("Quebec bonus treatment (QPIP counted exactly once)", () => {
  it("bonus QPIP = reduced-EI delta + QPIP delta, each exactly once", () => {
    const r = calculateBonusTax({ province: "QC", baseSalary: 80000, bonus: 5000 });
    const baseEi = calculateEi({ province: "QC", annualInsurableEarnings: 80000 });
    const withBonusEi = calculateEi({ province: "QC", annualInsurableEarnings: 85000 });
    // $80,000 already exceeds the EI MIE ($68,900), so reduced EI is capped on
    // both sides (delta $0). QPIP room remains: 0.43% × $5,000 = $21.50.
    // Combined delta = QPIP only — counted exactly once.
    expect(r.bonusEi).toBeCloseTo(withBonusEi.total - baseEi.total, 2); // 21.50
    expect(r.bonusEi).toBeCloseTo(21.5, 2);
  });

  it("bonus QPIP is not double-counted in bonusNet", () => {
    const r = calculateBonusTax({ province: "QC", baseSalary: 80000, bonus: 5000 });
    // Recompute the net independently from the components; if QPIP were
    // counted twice, this would not match.
    const recomputed =
      r.bonusGross - r.bonusFederalTax - r.bonusProvincialTax -
      r.bonusPension - r.bonusEi - r.bonusProvincialPayrollTax;
    expect(r.bonusNet).toBeCloseTo(recomputed, 2);
  });

  it("bonus CPP is incremental on remaining annual room", () => {
    // $80,000 base already hits the YMPE for base CPP; the bonus only adds
    // CPP2 room ($85,000 YAMPE): 4% × $5,000 = $200.
    const r = calculateBonusTax({ province: "QC", baseSalary: 80000, bonus: 5000 });
    expect(r.bonusPension).toBeCloseTo(200, 2);
  });

  it("bonus federal/provincial tax comes from before/after annual calculations", () => {
    const r = calculateBonusTax({ province: "QC", baseSalary: 80000, bonus: 5000 });
    const base = calculateAnnualTax({ grossAnnualIncome: 80000, province: "QC", taxYear: 2026 });
    const withBonus = calculateAnnualTax({ grossAnnualIncome: 85000, province: "QC", taxYear: 2026 });
    expect(r.bonusFederalTax).toBeCloseTo(withBonus.federal.effectiveAbatedTax - base.federal.effectiveAbatedTax, 2);
    expect(r.bonusProvincialTax).toBeCloseTo(withBonus.provincial.totalPayable - base.provincial.totalPayable, 2);
  });
});

describe("Partial-year contribution rules (2026)", () => {
  // Independent formulas (CRA / Retraite Québec 2026):
  //   EI: 1.63% up to MIE $68,900 (max $1,123.07); QC reduced EI 1.30% (max
  //   $895.70) + QPIP 0.43% up to $103,000 (max $442.90). Annual maximums are
  //   per employment, NOT prorated for ordinary start/end.
  //   CPP: 5.95% of pensionable (exemption $3,500, YMPE $74,600), max
  //   $4,230.45 + CPP2 4% between YMPE and YAMPE $85,000 (max $416).

  it("employment ending mid-year: EI maximum applies in full", () => {
    // $50,000 earned over 4 months (Jan–Apr, then leaves): still below the
    // MIE, so full 1.63% on all insurable earnings — no proration.
    const r = calculateEi({ province: "ON", annualInsurableEarnings: 50000 });
    expect(r.premium).toBeCloseTo(50000 * 0.0163, 2); // 815.00
  });

  it("high earnings in a short employment still reach the annual EI maximum", () => {
    // $120,000 earned over 6 months exceeds the $68,900 MIE:
    // the full annual premium maximum of $1,123.07 applies.
    const r = calculateEi({
      province: "ON",
      annualInsurableEarnings: 120000,
    });

    expect(r.premium).toBeCloseTo(1123.07, 2);
    expect(r.total).toBeCloseTo(1123.07, 2);
  });

  it("high earnings in a short Quebec employment reach both QPIP and reduced-EI maximums", () => {
    const r = calculateEi({ province: "QC", annualInsurableEarnings: 200000 });
    expect(r.premium).toBeCloseTo(895.7, 2); // reduced EI max
    expect(r.qpipPremium).toBeCloseTo(442.9, 2); // QPIP max
    expect(r.total).toBeCloseTo(1338.6, 2);
  });

  it("bonus after contribution limits reached: no CPP or EI on the bonus", () => {
    // $90,000 base (above YMPE and YAMPE) + $10,000 bonus: both employments'
    // contribution room is exhausted within the employment.
    const r = calculateBonusTax({ province: "ON", baseSalary: 90000, bonus: 10000 });
    expect(r.bonusPension).toBeCloseTo(0, 2);
    expect(r.bonusEi).toBeCloseTo(0, 2);
  });

  it("bonus before limits: CPP2/EI apply only to remaining room", () => {
    // $80,000 base + $10,000 bonus: base CPP already maxed (YMPE $74,600);
    // CPP2 fills $85,000 − $80,000 = $5,000 × 4% = $200; EI is maxed.
    const r = calculateBonusTax({ province: "ON", baseSalary: 80000, bonus: 10000 });
    expect(r.bonusPension).toBeCloseTo(200, 2);
    expect(r.bonusEi).toBeCloseTo(0, 2);
  });

  it("mid-year partial employment: federal credits use the same base-CPP/EI treatment", () => {
    // A qualifying partial year (6 months, e.g. turning 18) at $100,000:
    // pension total = 2,323.23; taxable income = gross − enhanced
    // (355.50 + 208 = 563.50). Base CPP still receives the federal credit.
    const r = calculateAnnualTax({
      grossAnnualIncome: 100000,
      province: "ON",
      taxYear: 2026,
      proratedContributionMonths: 6,
    });
    expect(r.payroll.pensionTotal).toBeCloseTo(2323.23, 2);
    expect(r.taxableIncome).toBeCloseTo(100000 - 563.5, 2);
    // Base CPP credit: 1,759.73 × 14% = $246.36 (federal credit rate).
    expect(r.federal.cppEiCredit).toBeGreaterThan((1759.73 * 0.14) - 1);
  });

  it("ordinary partial year (no qualifying event) ignores proration request semantics", () => {
    // Default (no proratedContributionMonths): $60,000 over 5 months pays the
    // same CPP as $60,000 over 12 months — 5.95% of (60,000 − 3,500).
    const r = calculateAnnualTax({ grossAnnualIncome: 60000, province: "ON", taxYear: 2026 });
    expect(r.payroll.pensionTotal).toBeCloseTo((60000 - 3500) * 0.0595, 2);
  });


  it("CPP2/QPP2 not prorated for ordinary partial-year employment", () => {
    const r = calculateAnnualTax({ grossAnnualIncome: 85000, province: "ON", taxYear: 2026 });
    expect(r.payroll.pensionSecondAdditional).toBeCloseTo(416, 2);
  });
});
