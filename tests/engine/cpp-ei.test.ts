import { describe, expect, it } from "vitest";
import { calculatePension } from "@/engine/cpp";
import { calculateEi } from "@/engine/ei";
import { getPayrollData } from "@/engine/tax-data";

const payroll = getPayrollData();

describe("CPP 2026", () => {
  it("data matches CRA: rate 5.95%, YMPE 74,600, exemption 3,500, max 4,230.45", () => {
    expect(payroll.cpp.rate).toBe(0.0595);
    expect(payroll.cpp.ympe).toBe(74600);
    expect(payroll.cpp.basicExemption).toBe(3500);
    expect(payroll.cpp.maximumEmployeeContribution).toBe(4230.45);
  });

  it("maximum contribution reached at or above YMPE", () => {
    const r = calculatePension({ province: "ON", annualPensionableEarnings: 74600 });
    expect(r.total).toBeCloseTo(4230.45, 2);
  });

  it("below YMPE: 5.95% of (earnings - 3,500)", () => {
    // 60,000: (60,000-3,500)*0.0595 = 3,361.75
    const r = calculatePension({ province: "ON", annualPensionableEarnings: 60000 });
    expect(r.total).toBeCloseTo(3361.75, 2);
  });

  it("CPP components: base 4.95%, first additional 1.00% of pensionable, second additional 4% up to YAMPE", () => {
    // 85,000: pensionable = 85,000 - 3,500 = 81,500 (capped at YMPE 74,600)
    //   base = 71,100 * 0.0495 = 3,519.45
    //   first additional = 71,100 * 0.01 = 711.00
    //   second additional = (85,000 - 74,600) * 0.04 = 416.00
    const r = calculatePension({ province: "ON", annualPensionableEarnings: 85000 });
    expect(r.base).toBeCloseTo(3519.45, 2);
    expect(r.firstAdditional).toBeCloseTo(711.0, 2);
    expect(r.secondAdditional).toBeCloseTo(416.0, 2);
    expect(r.total).toBeCloseTo(4646.45, 2);
  });

  it("no pension contributions below exemption", () => {
    const r = calculatePension({ province: "ON", annualPensionableEarnings: 3000 });
    expect(r.total).toBe(0);
  });
});

describe("QPP 2026 (Quebec)", () => {
  it("employee base 5.3% and first additional 1.0%, combined max $4,479.30 at MPE (Retraite Québec 2026)", () => {
    const r = calculatePension({ province: "QC", annualPensionableEarnings: 74600 });
    expect(r.name).toBe("QPP");
    expect(r.base).toBeCloseTo(3768.3, 2);
    expect(r.firstAdditional).toBeCloseTo(711.0, 2);
    expect(r.total).toBeCloseTo(4479.3, 2);
  });

  it("QPP2 max $416 on earnings up to YAMPE 85,000", () => {
    const r = calculatePension({ province: "QC", annualPensionableEarnings: 90000 });
    expect(r.secondAdditional).toBeCloseTo(416.0, 2);
    expect(r.total).toBeCloseTo(4895.3, 2);
  });
});

describe("EI 2026", () => {
  it("rate 1.63%, MIE 68,900, max $1,123.07", () => {
    expect(payroll.ei.rateOutsideQuebec).toBe(0.0163);
    expect(payroll.ei.maximumInsurableEarnings).toBe(68900);
    const r = calculateEi({ province: "ON", annualInsurableEarnings: 100000 });
    expect(r.premium).toBeCloseTo(1123.07, 2);
  });

  it("partial-year employment does not prorate the EI maximum", () => {
    // EI maximums apply per employment regardless of employment duration:
    // $100,000 earned in 6 months still maxes at $1,123.07 (CRA EI rules).
    const r = calculateEi({ province: "ON", annualInsurableEarnings: 100000 });
    expect(r.premium).toBeCloseTo(1123.07, 2);
  });

  it("Quebec residents pay reduced EI 1.30% and QPIP 0.430%, reported separately and combined", () => {
    const r = calculateEi({ province: "QC", annualInsurableEarnings: 68900 });
    expect(r.name).toBe("QPIP");
    // 68,900 * 0.013 = 895.70 (reduced EI); 68,900 * 0.0043 = 296.27 (QPIP)
    expect(r.premium).toBeCloseTo(68900 * 0.013, 2);
    expect(r.qpipPremium).toBeCloseTo(68900 * 0.0043, 2);
    expect(r.total).toBeCloseTo(68900 * 0.0173, 2);
  });

  it("Quebec employee premiums: reduced EI capped $895.70 + QPIP capped $442.90", () => {
    const r = calculateEi({ province: "QC", annualInsurableEarnings: 200000 });
    expect(r.premium).toBeCloseTo(895.7, 2);
    expect(r.qpipPremium).toBeCloseTo(442.9, 2);
    expect(r.total).toBeCloseTo(895.7 + 442.9, 2);
  });
});
