import type { Metadata } from "next";
import Link from "next/link";
import { buildMetadata } from "@/lib/seo";

export const metadata: Metadata = buildMetadata({
  title: "About — Who We Are & Why We Built This",
  description:
    "About Canada Take-Home Pay Calculators: an independent, free platform helping Canadians estimate take-home pay with transparent, publicly sourced 2026 tax parameters.",
  path: "/about",
});

export default function AboutPage() {
  return (
    <div className="prose prose-neutral max-w-none">
      <h1 className="sfx-h1">About Canada Take-Home Pay Calculators</h1>

      <p className="sfx-text-muted leading-relaxed max-w-3xl mt-4">
        Canada Take-Home Pay Calculators is an independent, free-to-use web platform that
        helps Canadians estimate their actual take-home pay — the amount left after federal
        and provincial/territorial income tax, CPP/QPP (including CPP2/QPP2) and EI/QPIP —
        for all 13 provinces and territories.
      </p>

      <h2 className="sfx-h2 mt-10">What the platform does</h2>
      <p className="sfx-text-muted leading-relaxed max-w-3xl">
        We build focused calculators that answer practical money-and-work questions:
        how much of a gross salary you actually keep, what an hourly wage translates to
        annually, how a bonus is taxed, how the same salary compares across provinces, and
        how up to three job offers compare once bonuses, employer pension, benefits and
        work-related costs are accounted for. Every result is shown as a full breakdown —
        gross pay, each deduction, and net pay — so you can see exactly where the money goes
        rather than receiving a single opaque number.
      </p>

      <h2 className="sfx-h2 mt-10">Who it serves</h2>
      <p className="sfx-text-muted leading-relaxed max-w-3xl">
        The platform is built for anyone making employment decisions in Canada: employees
        comparing job offers across provinces, hourly workers converting a wage into an
        annual picture, people evaluating a raise or bonus, newcomers planning a move to a
        specific province, and recruiters or HR professionals wanting a quick, transparent
        net-pay reference. No account is required and no personal information is collected
        to use any calculator.
      </p>

      <h2 className="sfx-h2 mt-10">Why it was created</h2>
      <p className="sfx-text-muted leading-relaxed max-w-3xl">
        Canadian payroll deductions are genuinely complicated: federal and provincial
        brackets interact with credits like the Canada employment amount, CPP/QPP has an
        earnings ceiling and a second earnings tier (CPP2/QPP2), EI premiums differ from
        Quebec&apos;s QPIP, Ontario adds a surtax and health premium, Quebec applies a
        federal abatement, and the Northwest Territories and Nunavut levy a payroll tax.
        Most existing tools hide these details or present them inconsistently. We built
        this platform to show the full deduction breakdown clearly, using the confirmed
        tax-year parameters published by the government.
      </p>

      <h2 className="sfx-h2 mt-10">Transparent calculations and reliable sources</h2>
      <p className="sfx-text-muted leading-relaxed max-w-3xl">
        Every parameter used by the calculation engine — federal and provincial brackets,
        basic personal amounts, CPP/QPP and EI/QPIP rates and ceilings, and
        jurisdiction-specific adjustments — comes from publicly available government
        sources, primarily the Canada Revenue Agency and provincial and territorial
        finance ministries. Our{" "}
        <Link href="/methodology" className="sfx-link">
          methodology page
        </Link>{" "}
        documents each parameter, the calculation steps, the simplifications we make, and
        the government sources for each value. We do not modify published rates, and where
        a government source does not publish a single consolidated table we note the
        secondary source used.
      </p>

      <h2 className="sfx-h2 mt-10">Independence and limitations</h2>
      <p className="sfx-text-muted leading-relaxed max-w-3xl">
        This is an independent project, not affiliated with, endorsed by, or operated on
        behalf of the Canada Revenue Agency, any provincial or territorial government, any
        payroll provider, bank, or financial institution. We are not accountants, tax
        professionals, or a payroll bureau. Results are estimates for a single employee
        claiming standard credits; they do not model individual circumstances such as
        RRSP deduction eligibility beyond the amount entered, union dues, benefits
        taxation, or actual CRA payroll withholding formulas. Nothing on this site is tax,
        legal, or financial advice — please read our{" "}
        <Link href="/terms" className="sfx-link">
          Terms of Use
        </Link>{" "}
        and verify important decisions with a qualified professional.
      </p>

      <h2 className="sfx-h2 mt-10">Contact</h2>
      <p className="sfx-text-muted leading-relaxed max-w-3xl">
        Questions, corrections, or feedback about the calculations are welcome — see the{" "}
        <Link href="/contact" className="sfx-link">
          contact page
        </Link>
        .
      </p>
    </div>
  );
}
