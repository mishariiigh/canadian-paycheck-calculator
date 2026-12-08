
import { getPayrollData } from "./tax-data";
import { roundToCents } from "./rounding";
import type { ProvinceCode } from "./types";

export interface PensionResult {
  name: "CPP" | "QPP";
  base: number;
  firstAdditional: number;
  secondAdditional: number;
  total: number;
}

/**
 * Annual CPP/QPP employee contribution, split into its three components.
 *
 * Base + first additional:
 *   Calculated on pensionable earnings up to the YMPE, less the basic exemption.
 *
 * Second additional (CPP2/QPP2):
 *   Calculated on pensionable earnings between the YMPE and YAMPE.
 *
 * The components matter for income tax:
 * - Base contributions receive a non-refundable tax credit.
 * - First and second additional contributions (enhanced contributions)
 *   are deductible from income under federal line 22215.
 *
 * Reference:
 * https://www.canada.ca/en/revenue-agency/services/tax/individuals/topics/about-your-tax-return/tax-return/completing-a-tax-return/deductions-credits-expenses/line-22215-deduction-for-cpp-or-qpp-enhanced-contributions-on-employment-income.html
 *
 * PARTIAL-YEAR HANDLING
 *
 * Ordinary employment that begins or ends partway through the year does not
 * prorate CPP/QPP annual maximums. Each employer applies the annual maximum
 * within that employment. A mid-year job change can therefore result in
 * employee over-contributions, which are reconciled through the tax return.
 *
 * Proration applies only in legally qualifying circumstances. This calculator
 * accepts an explicit proratedMonths value to represent the applicable
 * months of pensionable service.
 *
 * CPP (CRA):
 * - Employee turns 18 or 70 during the year.
 * - Employee receives a CPP disability pension.
 * - Employee dies during the year.
 * - An eligible working CPP beneficiary elects to stop contributing.
 *
 * QPP (Revenu Québec):
 * - Employee turns 18 during the year.
 * - Employee receives a QPP disability pension.
 * - Employee dies during the year.
 *
 * Turning 72 is NOT a QPP annual-maximum proration event.
 *
 * Other special situations, including phased retirement, multiple employers,
 * social-security agreements and non-resident employees, are outside the
 * calculator's scope.
 */
export function calculatePension(options: {
  province: ProvinceCode;
  annualPensionableEarnings: number;

  /**
   * Number of months with pensionable service for legally qualifying
   * partial-year CPP/QPP situations only.
   *
   * Eligibility is province-specific:
   * CPP: turning 18 or 70, CPP disability pension, death, or an eligible
   * working-beneficiary election to stop contributing.
   * QPP: turning 18, QPP disability pension, or death.
   *
   * Do not set this for ordinary employment start/end.
   * EI/QPIP maximums are not prorated by this input.
   * Defaults to 12 months.
   */
  proratedMonths?: number;
}): PensionResult {
  if (
    options.proratedMonths !== undefined &&
    (!Number.isInteger(options.proratedMonths) ||
      options.proratedMonths < 1 ||
      options.proratedMonths > 12)
  ) {
    throw new RangeError(
      "proratedMonths must be a whole number between 1 and 12."
    );
  }

  const payroll = getPayrollData();
  const months = options.proratedMonths ?? 12;
  const isQuebec = options.province === "QC";

  const ympe = isQuebec ? payroll.qpp.mpe : payroll.cpp.ympe;

  const basicExemption = isQuebec
    ? payroll.qpp.basicExemption
    : payroll.cpp.basicExemption;

  const exemption = Math.min(
    basicExemption,
    (basicExemption / 12) * months
  );

  const pensionable = Math.max(
    0,
    Math.min(options.annualPensionableEarnings, ympe) - exemption
  );

  // Base and first additional contributions.
  // Their combined maximum is prorated only for qualifying circumstances.
  const maxBasePlusFirst =
    roundToCents(
      isQuebec
        ? payroll.qpp.maximumEmployeeBasePlusFirstAdditional
        : payroll.cpp.maximumEmployeeContribution
    ) *
    (months / 12);

  let base: number;
  let firstAdditional: number;

  if (isQuebec) {
    // QPP: 5.3% base + 1.0% first additional (2026).
    const baseRate = payroll.qpp.baseRateEmployee;
    const firstRate = payroll.qpp.firstAdditionalRateEmployee;
    const combinedRate = baseRate + firstRate;

    const baseShare = baseRate / combinedRate;

    const maxBase = roundToCents(
      maxBasePlusFirst * baseShare
    );

    const maxFirst = roundToCents(
      maxBasePlusFirst - maxBase
    );

    base = Math.min(
      roundToCents(pensionable * baseRate),
      maxBase
    );

    firstAdditional = Math.min(
      roundToCents(pensionable * firstRate),
      maxFirst
    );
  } else {
    // CPP: 4.95% base + 1.0% first additional (2026).
    const baseRate =
      payroll.cpp.rate - payroll.cpp.firstAdditionalRate;

    const firstRate = payroll.cpp.firstAdditionalRate;
    const combinedRate = payroll.cpp.rate;

    const baseShare = baseRate / combinedRate;

    const maxBase = roundToCents(
      maxBasePlusFirst * baseShare
    );

    const maxFirst = roundToCents(
      maxBasePlusFirst - maxBase
    );

    base = Math.min(
      roundToCents(pensionable * baseRate),
      maxBase
    );

    firstAdditional = Math.min(
      roundToCents(pensionable * firstRate),
      maxFirst
    );
  }

  // Correct any rounding drift so the two components equal the
  // combined contribution calculated using the applicable rate and cap.
  const combinedRate = isQuebec
    ? payroll.qpp.baseRateEmployee +
      payroll.qpp.firstAdditionalRateEmployee
    : payroll.cpp.rate;

  const combined = Math.min(
    roundToCents(pensionable * combinedRate),
    maxBasePlusFirst
  );

  const splitSum = roundToCents(base + firstAdditional);

  if (splitSum !== combined) {
    const drift = roundToCents(combined - splitSum);
    base = roundToCents(base + drift);
  }

  // Second additional contribution (CPP2/QPP2).
  const cpp2cfg = payroll.cpp2;

  const yampe = isQuebec
    ? payroll.qpp.yampe
    : cpp2cfg.yampe;

  const cpp2Rate = isQuebec
    ? payroll.qpp.secondAdditionalRateEmployee
    : cpp2cfg.rate;

  // For qualifying partial years, the YMPE, YAMPE and second
  // additional maximum are prorated by pensionable months.
  const proratedYampe = roundToCents(
    (yampe / 12) * months
  );

  const proratedYmpe = roundToCents(
    (ympe / 12) * months
  );

  const maxSecond = roundToCents(
    (isQuebec
      ? payroll.qpp.maximumEmployeeSecondAdditional
      : cpp2cfg.maximumEmployeeContribution) *
      (months / 12)
  );

  const secondEarnings = Math.max(
    0,
    Math.min(
      options.annualPensionableEarnings,
      proratedYampe
    ) - proratedYmpe
  );

  const secondAdditional = Math.min(
    roundToCents(secondEarnings * cpp2Rate),
    maxSecond
  );

  return {
    name: isQuebec ? "QPP" : "CPP",
    base: roundToCents(base),
    firstAdditional: roundToCents(firstAdditional),
    secondAdditional,
    total: roundToCents(
      base + firstAdditional + secondAdditional
    ),
  };
}

export function calculateCpp(options: {
  annualPensionableEarnings: number;
  proratedMonths?: number;
}): PensionResult {
  return calculatePension({
    province: "ON",
    ...options,
  });
}

export function calculateCpp2(options: {
  province?: ProvinceCode;
  annualPensionableEarnings: number;
  proratedMonths?: number;
}): number {
  return calculatePension({
    province: options.province ?? "ON",
    annualPensionableEarnings: options.annualPensionableEarnings,
    proratedMonths: options.proratedMonths,
  }).secondAdditional;
}
