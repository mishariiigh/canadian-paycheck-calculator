import { getPayrollData } from "./tax-data";
import { roundToCents } from "./rounding";
import type { ProvinceCode } from "./types";

export interface EiResult {
  name: "EI" | "QPIP";
  /** Employee EI premium. Outside Quebec this is the full premium; in Quebec
   * this is the reduced EI premium only (Quebec employees pay reduced EI). */
  premium: number;
  /** Quebec employee QPIP premium; 0 outside Quebec. */
  qpipPremium: number;
  /** Combined employee premium total (EI + QPIP in Quebec). Preserved so that
   * existing payroll displays and consumers keep working unchanged. */
  total: number;
}

/**
 * Annual employee EI premium (or reduced EI + QPIP in Quebec).
 *
 * Premiums apply to insurable earnings up to the annual maximum. The annual
 * maximum is NOT prorated for ordinary employment that begins or ends partway
 * through the year — the full annual maximum applies within each employment
 * regardless of duration. A mid-year job change can cause an employee
 * overpayment, generally refunded through line 45000 of the tax return.
 * Form T2204 or, in applicable Quebec cases, Schedule 10 may be used.
 */
export function calculateEi(options: {
  province: ProvinceCode;
  annualInsurableEarnings: number;
}): EiResult {
  const payroll = getPayrollData();
  const isQuebec = options.province === "QC";

  if (isQuebec) {
    // Quebec employees pay both reduced EI (1.30% of insurable earnings up to
    // the federal MIE) and QPIP (0.430% up to the QPIP insurable maximum).
    // The two premiums are returned separately because their federal tax
    // treatment differs: reduced EI is a federal non-refundable credit while
    // QPIP premiums are claimed on federal line 31205 (also a credit). Neither
    // is deductible from taxable income, and they are tracked separately so
    // that neither is misapplied.
    const eiPremium = Math.min(
      roundToCents(Math.min(options.annualInsurableEarnings, payroll.ei.maximumInsurableEarnings) * payroll.ei.rateQuebec),
      roundToCents(payroll.ei.maximumEmployeePremiumQuebec)
    );
    const qpip = payroll.qpip;
    const qpipPremium = Math.min(
      roundToCents(Math.min(options.annualInsurableEarnings, qpip.maximumInsurableEarnings) * qpip.rateEmployee),
      roundToCents(qpip.maximumEmployeePremium)
    );
    return {
      name: "QPIP",
      premium: roundToCents(eiPremium),
      qpipPremium: roundToCents(qpipPremium),
      total: roundToCents(eiPremium + qpipPremium),
    };
  }

  const rate = payroll.ei.rateOutsideQuebec;
  const maxPremium = payroll.ei.maximumEmployeePremiumOutsideQuebec;
  const premium = Math.min(
    roundToCents(Math.min(options.annualInsurableEarnings, payroll.ei.maximumInsurableEarnings) * rate),
    roundToCents(maxPremium)
  );
  return { name: "EI", premium, qpipPremium: 0, total: premium };
}
