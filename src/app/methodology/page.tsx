import type { Metadata } from "next";
import Link from "next/link";
import { buildMetadata } from "@/lib/seo";

export const metadata: Metadata = buildMetadata({
  title: "Methodology — How Our Canadian Tax Calculations Work (2026)",
  description:
    "How Canada Take-Home Pay Calculators computes net pay: federal and provincial brackets, BPA phase-out, CPP/QPP, CPP2/QPP2, EI/QPIP, jurisdiction adjustments, sources and limitations.",
  path: "/methodology",
});

export default function MethodologyPage() {
  return (
    <div className="prose prose-neutral max-w-none">
      <h1 className="sfx-h1">Methodology</h1>

      <p className="sfx-text-muted leading-relaxed max-w-3xl mt-4">
        This page documents exactly how the calculators produce their results: which
        parameters are used, where each value comes from, what the engine simplifies, and
        how the data is checked. Nothing on this site is calculated from unpublished
        assumptions.
      </p>

      <h2 className="sfx-h2 mt-10">1. Tax-year coverage</h2>
      <p className="sfx-text-muted leading-relaxed max-w-3xl">
        All calculators currently use <strong>confirmed tax-year 2026 parameters</strong>:
        federal and provincial/territorial income tax brackets, basic personal amounts
        (BPAs), CPP/QPP and CPP2/QPP2 rates and ceilings, and EI/QPIP premiums. We do not
        publish estimates for future tax years until the government sources below confirm
        the values. Each calculator page is labelled with the tax year it uses.
      </p>

      <h2 className="sfx-h2 mt-10">2. Data sources</h2>
      <ul className="sfx-text-muted leading-relaxed max-w-3xl list-disc pl-6 space-y-2">
        <li>
          <a
            href="https://www.canada.ca/en/revenue-agency/services/tax/individuals/frequently-asked-questions-personal-income-tax/canadian-income-tax-rates-individuals-current-previous-years.html"
            className="sfx-link"
            target="_blank"
            rel="noopener noreferrer"
          >
            CRA — Canadian income tax rates for individuals
          </a>{" "}
          (federal brackets and indexation).
        </li>
        <li>
          <a
            href="https://www.canada.ca/en/revenue-agency/services/tax/businesses/topics/payroll/payroll-deductions-contributions.html"
            className="sfx-link"
            target="_blank"
            rel="noopener noreferrer"
          >
            CRA — Payroll deductions and contributions
          </a>{" "}
          (CPP, CPP2, EI rates, ceilings and exemptions; T4032 payroll deductions tables,
          including the Canada employment amount).
        </li>
        <li>
          <a
            href="https://www.canada.ca/en/revenue-agency/services/tax/individuals/frequently-asked-questions-personal-income-tax/basic-personal-amount.html"
            className="sfx-link"
            target="_blank"
            rel="noopener noreferrer"
          >
            CRA — Basic personal amount
          </a>{" "}
          (federal enhanced BPA and income-based phase-out).
        </li>
        <li>
          Provincial and territorial finance ministries — provincial/territorial brackets
          and BPAs (e.g.{" "}
          <a
            href="https://www.ontario.ca/page/ontario-tax-rates"
            className="sfx-link"
            target="_blank"
            rel="noopener noreferrer"
          >
            Ontario tax rates
          </a>
          ,{" "}
          <a
            href="https://www.revenuquebec.ca/en/citizens/income-tax/"
            className="sfx-link"
            target="_blank"
            rel="noopener noreferrer"
          >
            Revenu Québec income tax
          </a>
          ,{" "}
          <a
            href="https://www.fin.gov.nl.gov/"
            className="sfx-link"
            target="_blank"
            rel="noopener noreferrer"
          >
            Newfoundland &amp; Labrador Finance
          </a>
          ).
        </li>
        <li>
          Where a government does not publish a single consolidated table for a value, we
          cross-check against{" "}
          <a href="https://www.taxtips.ca/" className="sfx-link" target="_blank"
            rel="noopener noreferrer">
            TaxTips.ca
          </a>{" "}
          tables explicitly marked as confirmed to CRA information, and note this below.
        </li>
      </ul>

      <h2 className="sfx-h2 mt-10">3. Calculation steps</h2>
      <ol className="sfx-text-muted leading-relaxed max-w-3xl list-decimal pl-6 space-y-2">
        <li>
          <strong>Federal income tax.</strong> Taxable income is taxed at the confirmed
          2026 federal brackets (14% up to $58,523, 20.5% to $117,045, 26% to $181,440, 29%
          to $258,482, 33% above). The federal enhanced basic personal amount
          (up to $16,452, reduced to $14,829 for high incomes with a straight-line
          phase-out between $181,440 and $258,482) and the Canada employment amount
          ($1,501, maximum credit $210.14, per CRA T4032) are applied as non-refundable
          credits at the lowest federal rate.
        </li>
        <li>
          <strong>Provincial/territorial income tax.</strong> Each province and territory
          has its own confirmed 2026 brackets and BPA, applied the same way with credits at
          the province&apos;s lowest rate. Jurisdiction-specific adjustments are included:
          the Ontario surtax and Ontario health premium, and the 2% payroll tax in the
          Northwest Territories and Nunavut.
        </li>
        <li>
          <strong>Quebec abatement.</strong> For Quebec residents, federal tax is reduced
          by 16.5% of basic federal tax (the federal abatement for Quebec).
        </li>
        <li>
          <strong>CPP/QPP.</strong> Employee contributions are calculated at 5.95% of
          pensionable earnings between the $3,500 basic exemption and the $74,600 year&apos;s
          maximum pensionable earnings (YMPE), to an annual maximum of $4,230.45. Quebec
          residents pay QPP at 6.3% (5.3% base + 1.0% first additional) up to the same MPE,
          to a 2026 maximum of $4,479.30 (Retraite Québec).
        </li>
        <li>
          <strong>CPP2/QPP2.</strong> A second contribution tier applies to earnings above
          the YMPE up to the confirmed second earnings ceiling, at the confirmed CPP2/QPP2
          rate.
        </li>
        <li>
          <strong>EI/QPIP.</strong> Employment Insurance premiums are calculated at the
          confirmed 2026 rate up to the maximum insurable earnings. Quebec residents pay
          the lower Quebec EI rate and, in addition, Quebec Parental Insurance Plan (QPIP)
          premiums. In Quebec the reduced EI premium and the QPIP premium are reported
          separately.
        </li>
        <li>
          <strong>Partial-year employment.</strong> Annual CPP/QPP contribution maximums
          and EI/QPIP maximums apply in full within each employment regardless of when the
          employment begins or ends. A mid-year job change can cause employee
          over-contribution of CPP/QPP (both employers deduct up to the annual maximum);
          the overpayment is recovered through the tax return (Schedule 8) and is not
          modelled here. Prorated maximums are applied only for qualifying legal events —
          turning 18 or 70 (CPP) / 72 (QPP) during the year, receiving a disability
          pension, or death — selected explicitly where supported.
        </li>
        <li>
          <strong>Income-tax treatment of contributions.</strong> Only CPP/QPP base
          contributions receive the non-refundable federal tax credit (line 31200),
          together with EI premiums and, in Quebec, QPIP premiums (line 31205). The
          enhanced contributions — the first additional (1%) and second additional
          (CPP2/QPP2, 4%) — are instead <em>deducted from income</em> on federal line
          22215 and, for Quebec employees, at Quebec line 248 (Schedule U). Quebec
          employees receive no provincial Quebec credit for QPP, EI or QPIP amounts:
          their value is built into the Quebec basic personal amount.
        </li>
        <li>
          <strong>Net pay.</strong> Gross income minus federal tax, provincial/territorial
          tax, CPP/QPP (including CPP2/QPP2) and EI/QPIP equals estimated net annual income.
          Per-period amounts (weekly, bi-weekly, semi-monthly, monthly) divide the annual
          result evenly across pay periods.
        </li>
      </ol>

      <h2 className="sfx-h2 mt-10">4. Assumptions and known limitations</h2>
      <p className="sfx-text-muted leading-relaxed max-w-3xl">
        Our engine is deliberately a <strong>T1-style annual estimate</strong>, not a
        payroll withholding calculator. Known simplifications:
      </p>
      <ul className="sfx-text-muted leading-relaxed max-w-3xl list-disc pl-6 space-y-2">
        <li>
          Assumes a single employee claiming only the basic personal amount and standard
          credits (TD1/TD1-PROV basic claim codes). The optional RRSP deduction is a
          simplified estimate: we do not verify contribution room or eligibility. Union
          dues, childcare expenses, tuition, medical credits, and other personal tax
          credits are not modelled.
        </li>
        <li>
          Net income for the enhanced basic personal amount phase-out is approximated as
          employment income minus RRSP and enhanced CPP/QPP deductions. Other income
          sources (investments, self-employment, pensions) and other deductions that would
          appear on CRA line 23600 are not collected, so the phase-out is exact only for a
          T1 return consisting of employment income and the deductions this calculator
          models.
        </li>
        <li>
          The federal line 22215 enhanced CPP/QPP deduction is capped by the CRA at $1,127
          for 2026 (for contributions on employment income); the calculator applies the
          uncapped formula amount, which only differs for very high combined contribution
          scenarios. Quebec line 248 also requires self-employment enhanced contributions
          (line 248 code 02) which are not modelled — self-employment income is out of
          scope.
        </li>
        <li>
          Annual figures are an estimated year-end tax liability, not actual CRA T4127
          per-period payroll withholding amounts. Per-period tables divide annual tax
          evenly, whereas real withholding uses CRA&apos;s per-period formulas and may
          differ due to rounding and proration.
        </li>
        <li>
          Payroll withholding uses the province of employment; our calculators use the
          province or territory of residence on December 31, which is correct for annual
          tax liability but differs from a paycheque when they differ (see{" "}
          <a
            href="https://www.canada.ca/en/revenue-agency/services/tax/businesses/topics/payroll/set-up-new-employee/determine-province-employment.html"
            className="sfx-link"
            target="_blank"
            rel="noopener noreferrer"
          >
            CRA guidance
          </a>
          ).
        </li>
        <li>
          Non-refundable credits are valued at the lowest combined federal/provincial
          rate; surtax treatment follows each jurisdiction&apos;s published rules.
        </li>
        <li>
          Bonus and offer-comparison calculations apply marginal rates and remaining CPP
          room at the annual level; real bonus withholding uses CRA&apos;s flat
          source-deduction rates during the year and is settled on the tax return.
        </li>
      </ul>

      <h2 className="sfx-h2 mt-10">5. How we verify and maintain the data</h2>
      <p className="sfx-text-muted leading-relaxed max-w-3xl">
        Every parameter in the calculation engine is checked against a Canada.ca or
        provincial government source before a tax year goes live; where no single
        consolidated government table exists, the value is verified against TaxTips.ca
        tables explicitly confirmed to CRA information and this is recorded. During our
        most recent 2026 verification pass (November 2026), two parameter errors were
        found and corrected: the Canada employment amount (corrected from $1,561 to the
        CRA T4032 value of $1,501) and the Newfoundland &amp; Labrador basic personal
        amount (corrected to the NL Department of Finance value of $13,094; the previously
        listed $15,000 takes effect in 2027).
      </p>
      <p className="sfx-text-muted leading-relaxed max-w-3xl mt-4">
        Verification is our own review process — it is not an independent audit, and we
        have no affiliation with the CRA or any government body. When a parameter error is
        confirmed, the data is corrected and this page is updated. Parameters for a
        labelled tax year can change if a government publishes a revision; updates are
        reflected in the tax year shown on each calculator.
      </p>

      <h2 className="sfx-h2 mt-10">6. Verification status of these pages</h2>
      <p className="sfx-text-muted leading-relaxed max-w-3xl">
        Calculator and provincial pages display the tax year and the month the parameters
        were last verified. This date reflects our own verification work for the labelled
        tax year — it is not a guarantee that any individual result is correct for your
        circumstances. Corrections and feedback are welcome via the{" "}
        <Link href="/contact" className="sfx-link">
          contact page
        </Link>
        .
      </p>
    </div>
  );
}
