import type { Metadata } from "next";
import Link from "next/link";
import { buildMetadata } from "@/lib/seo";

export const metadata: Metadata = buildMetadata({
  title: "Privacy Policy",
  description:
    "Privacy policy for Canada Take-Home Pay Calculators: how Google Analytics, Google Tag Manager and future advertising cookies are used, and your choices and rights.",
  path: "/privacy-policy",
});

const LAST_UPDATED = "November 30, 2026";

export default function PrivacyPolicyPage() {
  return (
    <div className="prose prose-neutral max-w-none">
      <h1 className="sfx-h1">Privacy Policy</h1>
      <p className="sfx-text-muted text-sm mt-2">Last updated: {LAST_UPDATED}</p>

      <p className="sfx-text-muted leading-relaxed max-w-3xl mt-6">
        This policy explains what information Canada Take-Home Pay Calculators
        (&quot;we&quot;, &quot;this website&quot;) collects when you visit
        canadian-paycheck-calculator.vercel.app, and the choices available to you. We keep
        this policy limited to what this website actually does — we do not claim to collect
        data we do not collect.
      </p>

      <h2 className="sfx-h2 mt-10">1. Calculators do not collect your figures</h2>
      <p className="sfx-text-muted leading-relaxed max-w-3xl">
        All calculator inputs (salary, province, pay frequency, bonuses, employer benefits)
        are processed in your browser. The figures you enter are <strong>not</strong>{" "}
        transmitted to us, not stored on our servers, and not included in analytics events.
        We cannot see, recover, or associate any salary or offer figures you enter with you
        or your visit.
      </p>

      <h2 className="sfx-h2 mt-10">2. Analytics — Google Analytics 4 and Google Tag Manager</h2>
      <p className="sfx-text-muted leading-relaxed max-w-3xl">
        This website uses Google Analytics 4 (GA4), loaded through Google Tag Manager
        (GTM), to understand aggregate usage — for example page views, session duration,
        and which calculators are used. Analytics events record anonymous feature usage
        (such as which calculator tool was used) but do not include the financial values
        you enter. GA4 may set cookies or use similar technologies on your device. Data
        collected by GA4 is governed by{" "}
        <a
          href="https://policies.google.com/technologies/partner-sites"
          className="sfx-link"
          target="_blank"
          rel="noopener noreferrer"
        >
          Google&apos;s partner policies
        </a>
        . We do not sell analytics data.
      </p>

      <h2 className="sfx-h2 mt-10">3. Advertising — Google AdSense</h2>
      <p className="sfx-text-muted leading-relaxed max-w-3xl">
        This website intends to display advertising through Google AdSense. Third-party
        vendors, including Google, use cookies (including the Google advertising cookie) to
        serve ads based on your prior visits to this and other websites. Google&apos;s use
        of advertising cookies enables it and its partners to serve ads to you based on
        your visit to this site and/or other sites on the Internet.
      </p>
      <p className="sfx-text-muted leading-relaxed max-w-3xl mt-4">
        You may opt out of personalized advertising by visiting{" "}
        <a
          href="https://www.google.com/settings/ads"
          className="sfx-link"
          target="_blank"
          rel="noopener noreferrer"
        >
          Google Ads Settings
        </a>{" "}
        or opt out of a third-party vendor&apos;s use of cookies for personalized
        advertising at{" "}
        <a
          href="https://optout.aboutads.info/"
          className="sfx-link"
          target="_blank"
          rel="noopener noreferrer"
        >
          aboutads.info
        </a>
        . Where advertising is shown, we do not control which specific third-party
        advertising providers Google engages; their cookies are governed by their own
        policies.
      </p>

      <h2 className="sfx-h2 mt-10">4. What we do not do</h2>
      <ul className="sfx-text-muted leading-relaxed max-w-3xl list-disc pl-6 space-y-2">
        <li>We do not require accounts, registration, or logins.</li>
        <li>We do not ask for your name, address, phone number, or Social Insurance Number.</li>
        <li>We do not store or transmit the salary figures you enter.</li>
        <li>We do not sell personal information.</li>
        <li>We do not send marketing email or maintain an email list.</li>
      </ul>

      <h2 className="sfx-h2 mt-10">5. Information you send us</h2>
      <p className="sfx-text-muted leading-relaxed max-w-3xl">
        If you email us (see the{" "}
        <Link href="/contact" className="sfx-link">
          contact page
        </Link>
        ), we receive your email address and the content of your message. We use it only to
        respond to your inquiry, correct data errors, or improve the website. We do not add
        you to any mailing list and we do not share your message with third parties except
        where required by law.
      </p>

      <h2 className="sfx-h2 mt-10">6. Legal basis and Canadian privacy considerations</h2>
      <p className="sfx-text-muted leading-relaxed max-w-3xl">
        This website is operated in Canada. We handle information in accordance with
        applicable Canadian privacy law, including the Personal Information Protection and
        Electronic Documents Act (PIPEDA) where it applies. The information we handle is
        limited to aggregated, de-identified analytics data and any information you
        voluntarily send us by email. We do not knowingly collect information from children
        under 13.
      </p>

      <h2 className="sfx-h2 mt-10">7. Managing cookies</h2>
      <p className="sfx-text-muted leading-relaxed max-w-3xl">
        You can control or delete cookies through your browser settings. Blocking analytics
        or advertising cookies will not prevent you from using any calculator on this
        website — all calculators work fully with cookies disabled.
      </p>

      <h2 className="sfx-h2 mt-10">8. Changes to this policy</h2>
      <p className="sfx-text-muted leading-relaxed max-w-3xl">
        If we change how we handle information (for example, when advertising is activated
        or new analytics features are added), we will update this page and the
        &quot;Last updated&quot; date above.
      </p>

      <h2 className="sfx-h2 mt-10">9. Contact about privacy</h2>
      <p className="sfx-text-muted leading-relaxed max-w-3xl">
        Privacy questions or requests can be sent to the address on the{" "}
        <Link href="/contact" className="sfx-link">
          contact page
        </Link>
        .
      </p>
    </div>
  );
}
