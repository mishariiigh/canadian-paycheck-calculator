import type { Metadata } from "next";
import Link from "next/link";
import { buildMetadata } from "@/lib/seo";

export const metadata: Metadata = buildMetadata({
  title: "Contact Us",
  description:
    "Contact Canada Take-Home Pay Calculators: report a calculation issue, suggest a correction, or share feedback about our Canadian take-home pay tools.",
  path: "/contact",
});

export default function ContactPage() {
  return (
    <div className="prose prose-neutral max-w-none">
      <h1 className="sfx-h1">Contact</h1>

      <p className="sfx-text-muted leading-relaxed max-w-3xl mt-4">
        Feedback helps keep the calculators accurate and useful. The fastest way to reach
        us is by email:
      </p>

      <p className="mt-6">
        <a
          href="mailto:mishari.ghanem@outlook.com"
          className="sfx-link font-semibold text-[var(--color-primary)]"
        >
          Contact us now
        </a>
      </p>

      <h2 className="sfx-h2 mt-10">What to include</h2>
      <ul className="sfx-text-muted leading-relaxed max-w-3xl list-disc pl-6 space-y-2">
        <li>
          <strong>Calculation corrections or discrepancies</strong> — the calculator you
          used, the inputs you entered (gross salary, province, pay frequency), the result
          you saw, and what you expected based on another source such as a CRA payroll
          deductions table.
        </li>
        <li>
          <strong>Data or source issues</strong> — if you believe a tax-year parameter
          (bracket, rate, ceiling, credit) is out of date or incorrect, tell us which one
          and the government source showing the correct value.
        </li>
        <li>
          <strong>Feature suggestions</strong> — what you were trying to decide and what
          would have helped.
        </li>
        <li>
          <strong>Privacy requests</strong> — see the{" "}
          <Link href="/privacy-policy" className="sfx-link">
            privacy policy
          </Link>{" "}
          for what we collect and how to make a request.
        </li>
      </ul>

      <h2 className="sfx-h2 mt-10">What we can and can&apos;t do</h2>
      <p className="sfx-text-muted leading-relaxed max-w-3xl">
        We read every message and correct confirmed data errors promptly. We cannot provide
        personal tax advice, review your individual tax situation, or explain your actual
        payroll deductions from a specific employer — those depend on your personal tax
        return and your employer&apos;s payroll setup. For those questions, please consult
        the{" "}
        <a
          href="https://www.canada.ca/en/revenue-agency.html"
          className="sfx-link"
          target="_blank"
          rel="noopener noreferrer"
        >
          Canada Revenue Agency
        </a>{" "}
        or a qualified tax professional.
      </p>
    </div>
  );
}
