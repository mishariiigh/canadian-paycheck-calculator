import type { Metadata } from "next";
import Link from "next/link";
import { buildMetadata } from "@/lib/seo";

export const metadata: Metadata = buildMetadata({
  title: "Terms of Use",
  description:
    "Terms of use for Canada Take-Home Pay Calculators: informational estimates only, no guarantee of payroll outcomes, limitations of liability and third-party sources.",
  path: "/terms",
});

const LAST_UPDATED = "November 30, 2026";

export default function TermsPage() {
  return (
    <div className="prose prose-neutral max-w-none">
      <h1 className="sfx-h1">Terms of Use</h1>
      <p className="sfx-text-muted text-sm mt-2">Last updated: {LAST_UPDATED}</p>

      <p className="sfx-text-muted leading-relaxed max-w-3xl mt-6">
        By using Canada Take-Home Pay Calculators (canadian-paycheck-calculator.vercel.app,
        the &quot;website&quot;), you agree to these terms. If you do not agree, please do
        not use the website.
      </p>

      <h2 className="sfx-h2 mt-10">1. Informational and estimation purposes only</h2>
      <p className="sfx-text-muted leading-relaxed max-w-3xl">
        All calculators and content on this website are provided for general informational
        and estimation purposes only. Results are estimates of annual tax liability and net
        pay for a single employee claiming standard credits, based on published tax-year
        parameters. They are <strong>not</strong> tax, legal, accounting, or financial
        advice, and they are not a substitute for professional advice or for the Canada
        Revenue Agency&apos;s official payroll deductions formulas.
      </p>

      <h2 className="sfx-h2 mt-10">2. No guarantee of exact outcomes</h2>
      <p className="sfx-text-muted leading-relaxed max-w-3xl">
        Actual payroll deductions on any real paycheque are calculated by your employer&apos;s
        payroll system using CRA T4127 per-period formulas, your TD1 forms, and
        circumstances specific to you. Our results will commonly differ from an actual
        paycheque due to rounding, pay-period timing, mid-year changes, additional credits
        or deductions, union dues, taxable benefits, pension adjustments, and other factors
        we do not model. We make no representation or warranty, express or implied, that
        any estimate matches an actual paycheque, tax return, or government assessment.
      </p>

      <h2 className="sfx-h2 mt-10">3. Your responsibility</h2>
      <p className="sfx-text-muted leading-relaxed max-w-3xl">
        You are responsible for verifying any financial, tax, or employment decision you
        make. Before acting on any figure from this website — accepting an offer,
        negotiating salary, planning a move between provinces, or evaluating a raise —
        confirm it against official sources such as the{" "}
        <a
          href="https://www.canada.ca/en/revenue-agency.html"
          className="sfx-link"
          target="_blank"
          rel="noopener noreferrer"
        >
          Canada Revenue Agency
        </a>{" "}
        or a qualified professional such as an accountant, tax preparer, or licensed
        financial advisor.
      </p>

      <h2 className="sfx-h2 mt-10">4. Limitation of liability</h2>
      <p className="sfx-text-muted leading-relaxed max-w-3xl">
        To the maximum extent permitted by applicable law, the website and its operator
        provide all content and calculators on an &quot;as is&quot; and &quot;as
        available&quot; basis, without warranties of any kind. We are not liable for any
        loss or damage — including financial loss, missed opportunities, tax assessments,
        penalties, or consequential damages — arising from the use of, reliance on, or
        inability to use this website or its results. Nothing in these terms limits
        liability that cannot be limited under applicable law.
      </p>

      <h2 className="sfx-h2 mt-10">5. Third-party sources and links</h2>
      <p className="sfx-text-muted leading-relaxed max-w-3xl">
        The website references and links to third-party sources, including Canada Revenue
        Agency publications, provincial and territorial finance ministry pages, and other
        public resources. These links are provided for convenience and verification. We do
        not control third-party content, do not endorse it, and are not responsible for its
        accuracy or availability. Where a value is verified against a secondary source
        (such as TaxTips.ca tables confirmed to CRA information) because no single
        consolidated government table exists, this is disclosed on our{" "}
        <Link href="/methodology" className="sfx-link">
          methodology page
        </Link>
        .
      </p>

      <h2 className="sfx-h2 mt-10">6. Tax-year coverage</h2>
      <p className="sfx-text-muted leading-relaxed max-w-3xl">
        Calculators reflect the tax year clearly labelled on each page (currently 2026).
        Parameters are updated when governments publish confirmed figures for a new tax
        year; until then, results for other years are not provided or are clearly marked as
        unconfirmed. Parameters for a labelled tax year may still be corrected if an error
        is identified.
      </p>

      <h2 className="sfx-h2 mt-10">7. Changes to the website and these terms</h2>
      <p className="sfx-text-muted leading-relaxed max-w-3xl">
        We may modify the website, its calculators, or these terms at any time. Continued
        use of the website after changes constitutes acceptance of the updated terms. The
        &quot;Last updated&quot; date above reflects the current version.
      </p>

      <h2 className="sfx-h2 mt-10">8. Contact</h2>
      <p className="sfx-text-muted leading-relaxed max-w-3xl">
        Questions about these terms can be sent through the{" "}
        <Link href="/contact" className="sfx-link">
          contact page
        </Link>
        .
      </p>
    </div>
  );
}
