import { notFound } from "next/navigation";
import Link from "next/link";
import { ALL_PROVINCES, getProvinceName, isProvinceCode, getTaxYear } from "@/engine/tax-data";
import { calculateFull } from "@/engine/payroll";
import { TakeHomeSummary, PerPeriodTable } from "@/components/calculators/result-cards";
import { TakeHomeBarChart } from "@/components/charts/take-home-chart";
import { buildMetadata, takeHomePayUrl } from "@/lib/seo";
import { VerificationBadge } from "@/components/ui/verification-badge";
import { SalaryAdjuster } from "@/components/calculators/salary-adjuster";
import { computeSalaryInsights, getProvinceNotes, getProvinceSourceLinks } from "@/lib/salary-insights";
import { formatCurrency, formatPercent } from "@/lib/formatting";
import type { ProvinceCode } from "@/engine/types";

interface Props {
  params: Promise<{ province: string; salary: string }>;
}

const COMMON_SALARIES = [30000, 40000, 50000, 60000, 70000, 80000, 90000, 100000, 120000, 150000];

export function generateStaticParams() {
  const params: { province: string; salary: string }[] = [];
  for (const p of ALL_PROVINCES) {
    for (const s of COMMON_SALARIES) {
      params.push({ province: p.code.toLowerCase(), salary: String(s) });
    }
  }
  return params;
}

export const dynamicParams = true;

export async function generateMetadata({ params }: Props) {
  const { province, salary } = await params;
  const code = province.toUpperCase();
  if (!isProvinceCode(code)) return {};
  const parsed = Number(salary.replace(/[^0-9]/g, ""));
  if (!Number.isFinite(parsed)) return {};
  const name = getProvinceName(code);
  return buildMetadata({
    title: `$${parsed.toLocaleString("en-CA")} Take-Home Pay in ${name} (${getTaxYear()})`,
    description: `Estimated take-home pay on a $${parsed.toLocaleString("en-CA")} salary in ${name} for ${getTaxYear()}: federal tax, ${name} tax, CPP/QPP, CPP2 and EI/QPIP deductions, monthly and bi-weekly net pay.`,
    path: `/take-home-pay/${province}/${salary}`,
    keywords: [`take home pay ${name}`, `$${parsed} salary ${name}`, `net pay ${name} ${getTaxYear()}`],
  });
}

export default async function TakeHomePaySalaryPage({ params }: Props) {
  const { province, salary } = await params;
  const code = province.toUpperCase() as ProvinceCode;
  if (!isProvinceCode(code)) notFound();
  const parsed = Number(salary.replace(/[^0-9]/g, ""));
  if (!Number.isFinite(parsed) || parsed <= 0 || parsed > 10_000_000) notFound();

  const name = getProvinceName(code);
  const taxYear = getTaxYear();
  const result = calculateFull({ grossAnnualIncome: parsed, province: code, taxYear });
  const insights = computeSalaryInsights({ grossAnnualIncome: parsed, province: code, taxYear }, result.annual);
  const provinceNotes = getProvinceNotes(code);
  const sourceLinks = getProvinceSourceLinks(code);

  return (
    <div className="space-y-8">
      <header>
        <h1 className="sfx-h2">
          {formatCurrency(parsed)} Take-Home Pay in {name} ({getTaxYear()})
        </h1>
        <p className="mt-2 text-sm text-[var(--color-text-muted)] leading-relaxed">
          Estimated net pay on a {formatCurrency(parsed)} gross salary in {name}, after federal
          tax, {name} tax, {result.annual.payroll.pensionName}, {result.annual.payroll.eiName}
          {result.annual.payroll.provincialPayrollTax > 0 ? " and provincial payroll tax" : ""}.
          For a single employee claiming the basic personal amount and standard credits.
        </p>
      </header>

      <TakeHomeSummary result={result.annual} />
      <TakeHomeBarChart result={result.annual} />
      <PerPeriodTable periods={result.perPeriod} />

      <section className="sfx-card p-6 md:p-8" aria-label="Salary insights">
        <h2 className="sfx-h3 mb-1">Salary insights</h2>
        <p className="text-xs text-[var(--color-text-muted)] mb-5">
          All figures are estimates from the same {taxYear} calculation engine shown above.
        </p>
        <div className="grid gap-4 md:grid-cols-2">
          <InsightCard label="Annual gross salary" value={formatCurrency(parsed)} />
          <InsightCard label="Annual take-home pay" value={formatCurrency(insights.netAnnualIncome)} accent />
          <InsightCard label="Total annual deductions" value={formatCurrency(insights.totalDeductions)} />
          <InsightCard label="Average deduction rate" value={formatPercent(insights.averageDeductionRate, 1)} />
          <InsightCard label="Monthly take-home (÷12)" value={formatCurrency(insights.monthlyNet)} />
          <InsightCard label="Bi-weekly take-home (÷26)" value={formatCurrency(insights.biweeklyNet)} />
        </div>

        <div className="mt-5 bg-[var(--color-background)] border border-[var(--color-border)] rounded-[var(--radius-md)] p-4">
          <p className="text-sm text-[var(--color-text-primary)] font-medium">
            What a $10,000 raise is worth here
          </p>
          <p className="mt-1 text-sm text-[var(--color-text-muted)] leading-relaxed">
            At {formatCurrency(parsed)} in {name}, a {formatCurrency(parsed + 10_000)} salary
            would leave an estimated{" "}
            <span className="font-semibold text-[var(--color-success)]">
              {formatCurrency(insights.plusTenKNetDifference)}
            </span>{" "}
            more take-home pay per year — because the raise is taxed at your marginal rate
            ({formatPercent(insights.marginalRate, 2)}), not your average rate
            ({formatPercent(insights.averageDeductionRate, 1)}). Calculated with the full engine,
            not a flat percentage.
          </p>
        </div>

        <p className="mt-3 text-xs text-[var(--color-text-muted)]">
          <strong className="text-[var(--color-text-primary)]">Marginal rate</strong> is the
          rate on your <em>next</em> dollar of income (federal + {name} bracket at this
          income). <strong className="text-[var(--color-text-primary)]">Average rate</strong> is
          total deductions divided by total gross — the rate across all your dollars. They
          differ because brackets are progressive.
        </p>
      </section>

      <SalaryAdjuster province={code} taxYear={taxYear} initialSalary={parsed} />

      <section className="sfx-card">
        <div className="px-6 py-5 border-b border-[var(--color-border)]">
          <h2 className="sfx-h3 mb-0">Nearby salaries in {name}</h2>
        </div>
        <div className="px-6 pb-6">
          <div className="flex flex-wrap gap-2">
            {COMMON_SALARIES.map((s) => (
              <Link
                key={s}
                href={takeHomePayUrl(code, s)}
                className={`rounded-[var(--radius-md)] border px-3 py-2 text-sm font-medium transition-all ${
                  s === parsed
                    ? "border-[var(--color-primary)] bg-[var(--color-primary)] text-[var(--color-text-on-primary)]"
                    : "border-[var(--color-border)] text-[var(--color-text-muted)] hover:border-[var(--color-border-hover)] hover:bg-[#F5F7FB]"
                }`}
              >
                ${s.toLocaleString("en-CA")}
              </Link>
            ))}
          </div>
        </div>
      </section>

      <section className="sfx-card p-6 md:p-8" aria-label={`How ${name} taxes work`}>
        <h2 className="sfx-h3 mb-4">How {name} taxes apply at this income</h2>
        <ul className="space-y-3">
          {provinceNotes.map((note) => (
            <li key={note.label} className="text-sm leading-relaxed">
              <span className="font-semibold text-[var(--color-text-primary)]">{note.label}:</span>{" "}
              <span className="text-[var(--color-text-muted)]">{note.text}</span>
            </li>
          ))}
        </ul>
        <p className="mt-4 text-xs text-[var(--color-text-muted)]">
          Full calculation steps and assumptions: {" "}
          <Link href="/methodology" className="sfx-link">methodology page</Link>. Official
          sources for {name} {taxYear} parameters{" "}
          {sourceLinks.map((s, i) => (
            <span key={s.url}>
              {i > 0 && ", "}
              <a href={s.url} className="sfx-link" target="_blank" rel="noopener noreferrer">{s.name}</a>
            </span>
          ))}
          . Also see the{" "}
          <Link href={`/province/${code.toLowerCase()}`} className="sfx-link">{name} province page</Link>
          {" "}for all brackets, or the{" "}
          <Link href="/calculators/take-home-pay" className="sfx-link">take-home pay calculator</Link>{" "}
          for any province, pay frequency and deductions.
        </p>
      </section>

      <VerificationBadge taxYear={getTaxYear()} lastVerified="November 2026" className="mt-6" />
      <p className="text-xs text-[var(--color-text-muted)] leading-relaxed mt-2">
        These are estimates based on {getTaxYear()} CRA and provincial parameters and a simplified
        credit model (basic personal amount, Canada employment amount, CPP/EI credits). Other
        deductions or credits will change your actual results. Not tax advice.
      </p>
    </div>
  );
}

function InsightCard({ label, value, accent }: { label: string; value: string; accent?: boolean }) {
  return (
    <div className="bg-[var(--color-background)] p-4 rounded-[var(--radius-md)] border border-[var(--color-border)]">
      <p className="text-xs font-semibold uppercase tracking-wider text-[var(--color-text-muted)] mb-1">
        {label}
      </p>
      <p className={`text-lg font-semibold money ${accent ? "text-[var(--color-success)]" : "text-[var(--color-text-primary)]"}`}>
        {value}
      </p>
    </div>
  );
}
