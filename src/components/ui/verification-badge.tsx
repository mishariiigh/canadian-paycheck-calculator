import Link from "next/link";

interface VerificationBadgeProps {
  /** Tax year the parameters reflect, e.g. 2026 */
  taxYear?: number;
  /** Month/year of the last parameter verification, e.g. "November 2026" */
  lastVerified: string;
  className?: string;
}

export function VerificationBadge({
  taxYear = 2026,
  lastVerified,
  className = "",
}: VerificationBadgeProps) {
  return (
    <p
      className={`text-xs text-[var(--color-text-muted)] leading-relaxed ${className}`}
    >
      <span className="font-medium text-[var(--color-text-primary)]">
        Tax year {taxYear}
      </span>{" "}
      · parameters last verified {lastVerified} · see our{" "}
      <Link href="/methodology" className="sfx-link">
        methodology
      </Link>
      . Estimates only — not a guarantee of accuracy and not tax advice.
    </p>
  );
}
