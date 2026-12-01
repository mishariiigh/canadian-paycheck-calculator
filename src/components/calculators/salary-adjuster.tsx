"use client";

import { useMemo, useState } from "react";
import { calculateAnnualTax } from "@/engine/annual-tax";
import { formatCurrency, formatPercent } from "@/lib/formatting";
import { trackEvent } from "@/lib/analytics";
import type { ProvinceCode } from "@/engine/types";

interface SalaryAdjusterProps {
  province: ProvinceCode;
  taxYear: number;
  initialSalary: number;
}

const MIN = 1_000;
const MAX = 10_000_000;

export function SalaryAdjuster({ province, taxYear, initialSalary }: SalaryAdjusterProps) {
  const [salary, setSalary] = useState(initialSalary);

  const result = useMemo(
    () =>
      calculateAnnualTax({
        grossAnnualIncome: salary,
        province,
        taxYear,
      }),
    [salary, province, taxYear]
  );

  const valid = salary >= MIN && salary <= MAX;

  const handleSet = (next: number) => {
    const clamped = Math.min(MAX, Math.max(0, Number.isFinite(next) ? Math.round(next) : 0));
    setSalary(clamped);
    // Anonymous feature usage only — never the salary value itself.
    trackEvent("salary_page_adjuster_used", { feature: "salary_adjuster" });
  };

  return (
    <section className="sfx-card p-6 md:p-8" aria-label="Adjust salary to see updated take-home pay">
      <h2 className="sfx-h3 mb-1">Try a different salary</h2>
      <p className="text-xs text-[var(--color-text-muted)] mb-5">
        Same province and {taxYear} tax year — results update instantly. Nothing you enter
        is stored or sent anywhere.
      </p>

      <div className="grid gap-4 sm:grid-cols-[1fr_auto] sm:items-end">
        <div className="space-y-1">
          <label htmlFor="salary-adjuster-input" className="sfx-label">
            Annual gross salary
          </label>
          <div className="relative">
            <span className="absolute left-3 top-1/2 -translate-y-1/2 text-[var(--color-text-muted)]">
              $
            </span>
            <input
              id="salary-adjuster-input"
              type="number"
              inputMode="numeric"
              min={MIN}
              max={MAX}
              step={1000}
              value={salary || ""}
              onChange={(e) => setSalary(Math.max(0, Number(e.target.value) || 0))}
              onBlur={() => handleSet(salary)}
              className="sfx-input sfx-input--currency"
            />
          </div>
        </div>
        <div className="flex gap-2 flex-wrap">
          {[-10000, 10000].map((delta) => (
            <button
              key={delta}
              type="button"
              onClick={() => handleSet(salary + delta)}
              className="sfx-button sfx-button--secondary"
            >
              {delta > 0 ? "+$10,000" : "−$10,000"}
            </button>
          ))}
        </div>
      </div>

      {!valid && (
        <p className="mt-3 text-xs text-[var(--color-danger, #D92736)]" role="alert">
          Enter a salary between $1,000 and $10,000,000.
        </p>
      )}

      <div className="grid gap-4 mt-6 md:grid-cols-3">
        <div className="bg-[var(--color-background)] p-4 rounded-[var(--radius-md)] border border-[var(--color-border)]">
          <p className="text-xs font-semibold uppercase tracking-wider text-[var(--color-text-muted)] mb-1">
            Net per year
          </p>
          <p className="text-xl font-semibold text-[var(--color-success)] money">
            {valid ? formatCurrency(result.totals.netAnnualIncome) : "—"}
          </p>
        </div>
        <div className="bg-[var(--color-background)] p-4 rounded-[var(--radius-md)] border border-[var(--color-border)]">
          <p className="text-xs font-semibold uppercase tracking-wider text-[var(--color-text-muted)] mb-1">
            Net per bi-week
          </p>
          <p className="text-xl font-semibold text-[var(--color-text-primary)] money">
            {valid ? formatCurrency(Math.round((result.totals.netAnnualIncome / 26) * 100) / 100) : "—"}
          </p>
        </div>
        <div className="bg-[var(--color-background)] p-4 rounded-[var(--radius-md)] border border-[var(--color-border)]">
          <p className="text-xs font-semibold uppercase tracking-wider text-[var(--color-text-muted)] mb-1">
            Average deduction rate
          </p>
          <p className="text-xl font-semibold text-[var(--color-text-primary)]">
            {valid ? formatPercent(result.totals.averageTaxRate, 1) : "—"}
          </p>
        </div>
      </div>

      <p className="mt-3 text-xs text-[var(--color-text-muted)]">
        Estimate for a single employee claiming standard credits — see the full breakdown
        above for the current salary.
      </p>
    </section>
  );
}
