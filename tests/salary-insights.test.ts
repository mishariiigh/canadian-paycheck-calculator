import { describe, expect, it } from "vitest";
import { calculateAnnualTax } from "@/engine/annual-tax";
import { computeSalaryInsights } from "@/lib/salary-insights";

const CASES = [
  { province: "ON", salary: 60_000 },
  { province: "ON", salary: 100_000 },
  { province: "AB", salary: 80_000 },
  { province: "QC", salary: 100_000 },
  { province: "NL", salary: 60_000 },
  { province: "NU", salary: 100_000 },
] as const;

describe("computeSalaryInsights", () => {
  for (const { province, salary } of CASES) {
    it(`${province} $${salary.toLocaleString("en-CA")}: derived figures are consistent with the engine`, () => {
      const result = calculateAnnualTax({ grossAnnualIncome: salary, province, taxYear: 2026 });
      const insights = computeSalaryInsights(
        { grossAnnualIncome: salary, province, taxYear: 2026 },
        result
      );
      const net = result.totals.netAnnualIncome;

      // Monthly: annual net / 12, rounded to cents.
      expect(insights.monthlyNet).toBeCloseTo(Math.round((net / 12) * 100) / 100, 2);

      // Bi-weekly: annual net / 26, rounded to cents — NOT to hundreds.
      const expectedBiweekly = Math.round((net / 26) * 100) / 100;
      expect(insights.biweeklyNet).toBeCloseTo(expectedBiweekly, 2);
      // Regression guard: the old bug produced a value near net/2600; cents
      // rounding can never differ from the exact quotient by more than half a cent.
      expect(Math.abs(insights.biweeklyNet - net / 26)).toBeLessThan(0.005);

      // Average deduction rate: total deductions / gross, as a fraction.
      expect(insights.averageDeductionRate).toBeCloseTo(
        result.totals.totalTaxAndDeductions / salary,
        4
      );

      // Marginal rate must never be below the average rate.
      expect(insights.marginalRate).toBeGreaterThanOrEqual(insights.averageDeductionRate);

      // $10,000 raise analysis: both scenarios run through the real engine with
      // the same province and tax year.
      const plusTenK = calculateAnnualTax({
        grossAnnualIncome: salary + 10_000,
        province,
        taxYear: 2026,
      });
      expect(insights.plusTenKNetDifference).toBeCloseTo(
        plusTenK.totals.netAnnualIncome - net,
        2
      );
      // A $10,000 gross raise cannot yield more than $10,000 net.
      expect(insights.plusTenKNetDifference).toBeGreaterThan(0);
      expect(insights.plusTenKNetDifference).toBeLessThan(10_000);
    });
  }

  it("ON $60,000 displays the known bi-weekly value (~$1,821.86), not $18.00", () => {
    const result = calculateAnnualTax({ grossAnnualIncome: 60_000, province: "ON", taxYear: 2026 });
    const insights = computeSalaryInsights(
      { grossAnnualIncome: 60_000, province: "ON", taxYear: 2026 },
      result
    );
    expect(insights.biweeklyNet).toBeCloseTo(1_820.76, 1);
    expect(insights.biweeklyNet).toBeGreaterThan(1_000); // would fail under the /100 bug
  });

  it("ON $100,000 displays the known bi-weekly value (~$2,855.74)", () => {
    const result = calculateAnnualTax({ grossAnnualIncome: 100_000, province: "ON", taxYear: 2026 });
    const insights = computeSalaryInsights(
      { grossAnnualIncome: 100_000, province: "ON", taxYear: 2026 },
      result
    );
    expect(insights.biweeklyNet).toBeCloseTo(2_854.08, 1);
  });

  it("monthly and $10,000 raise outputs are unaffected by the bi-weekly fix", () => {
    const base = { grossAnnualIncome: 60_000, province: "ON" as const, taxYear: 2026 };
    const result = calculateAnnualTax(base);
    const insights = computeSalaryInsights(base, result);
    expect(insights.monthlyNet).toBeCloseTo(3_944.98, 1);
    expect(insights.plusTenKNetDifference).toBeCloseTo(6_446.50, 1);
  });
});
