import Link from "next/link"
import type { Metadata } from "next"
import { ArrowLeft } from "lucide-react"
import { APP_URL } from "@/lib/site-config"

export const metadata: Metadata = {
  title: "Refund Policy",
  description:
    "Media Forge refund and cancellation policy. Understand your rights when purchasing a subscription.",
  alternates: { canonical: `${APP_URL}/refund-policy` },
}

const LAST_UPDATED = "July 30, 2026"
const CONTACT_EMAIL = "support@redforgeagency.com"

export default function RefundPolicyPage() {
  return (
    <main className="min-h-svh bg-background px-4 py-16">
      <div className="mx-auto max-w-2xl">
        <Link
          href="/"
          className="mb-10 inline-flex items-center gap-2 font-mono text-sm text-ink-secondary transition-colors hover:text-ink-emphasis"
        >
          <ArrowLeft className="size-4" />
          Back to home
        </Link>

        <header className="mb-10">
          <h1 className="font-display text-4xl font-bold text-ink-emphasis">Refund Policy</h1>
          <p className="mt-3 font-mono text-sm text-ink-muted">Last updated: {LAST_UPDATED}</p>
        </header>

        <div className="prose-policy">
          <Section title="Overview">
            <p>
              Media Forge offers subscription-based access to desktop software. Because the product is available
              immediately upon purchase, we maintain a clear and fair refund policy as described below. If you have
              questions, contact us at{" "}
              <a href={`mailto:${CONTACT_EMAIL}`}>{CONTACT_EMAIL}</a>.
            </p>
          </Section>

          <Section title="14-Day Money-Back Guarantee">
            <p>
              If you are not satisfied with your purchase, you may request a full refund within{" "}
              <strong>14 calendar days</strong> of your initial subscription payment. This applies to first-time
              purchases of any plan (Lite, Pro, Max, or Unlimited).
            </p>
            <p>To qualify for a refund under this guarantee:</p>
            <ul>
              <li>Your refund request must be submitted within 14 days of the original purchase date.</li>
              <li>This is your first purchase of the same plan tier.</li>
              <li>
                You have not consumed the service in a way that indicates abuse of this policy (e.g. requesting refunds
                repeatedly across multiple accounts).
              </li>
            </ul>
          </Section>

          <Section title="Renewals and Recurring Charges">
            <p>
              Subscriptions renew automatically at the end of each billing period. Renewal charges are{" "}
              <strong>not eligible for refunds</strong> unless there was a technical error on our side (e.g. you were
              charged twice, or you cancelled before the renewal date and were still billed).
            </p>
            <p>
              To avoid being charged for the next billing period, cancel your subscription at least 24 hours before the
              renewal date from your{" "}
              <Link href="/profile">profile page</Link>.
            </p>
          </Section>

          <Section title="Cancellations">
            <p>
              You can cancel your subscription at any time from your{" "}
              <Link href="/profile">profile page</Link> or by contacting support. Upon cancellation:
            </p>
            <ul>
              <li>Your subscription will remain active until the end of the current billing period.</li>
              <li>You will not be charged again after cancellation.</li>
              <li>No partial refunds are issued for unused days in the current period.</li>
            </ul>
          </Section>

          <Section title="Non-Refundable Cases">
            <p>Refunds will not be issued in the following situations:</p>
            <ul>
              <li>Requests submitted more than 14 days after the initial purchase.</li>
              <li>Renewal charges (unless a billing error occurred).</li>
              <li>
                Accounts banned or suspended due to violations of our{" "}
                <Link href="/terms">Terms of Service</Link>.
              </li>
              <li>Purchases of the same plan tier after a prior refund has already been issued.</li>
              <li>Partial periods — we do not pro-rate mid-period cancellations.</li>
            </ul>
          </Section>

          <Section title="How to Request a Refund">
            <p>To request a refund, email us at:</p>
            <p>
              <a href={`mailto:${CONTACT_EMAIL}`}>{CONTACT_EMAIL}</a>
            </p>
            <p>Include the following in your message:</p>
            <ul>
              <li>The email address associated with your Media Forge account</li>
              <li>Your purchase date or Stripe invoice / receipt number</li>
              <li>A brief description of why you are requesting a refund</li>
            </ul>
            <p>
              We process refund requests within <strong>3–5 business days</strong>. Approved refunds are returned to
              the original payment method and may take an additional 5–10 business days to appear on your statement
              depending on your bank.
            </p>
          </Section>

          <Section title="Technical Issues">
            <p>
              If you experience a technical problem that prevents you from using the software, please contact us at{" "}
              <a href={`mailto:${CONTACT_EMAIL}`}>{CONTACT_EMAIL}</a> before requesting a refund. We will make every
              reasonable effort to resolve the issue. If we are unable to resolve it within a reasonable time frame, a
              refund may be issued at our discretion regardless of the 14-day window.
            </p>
          </Section>

          <Section title="Chargebacks">
            <p>
              Initiating a chargeback or payment dispute without first contacting us may result in immediate account
              suspension. We encourage you to reach out to us directly — we respond promptly and want to make things
              right.
            </p>
          </Section>

          <Section title="Contact">
            <p>
              For any refund or billing questions, reach us at{" "}
              <a href={`mailto:${CONTACT_EMAIL}`}>{CONTACT_EMAIL}</a>. We aim to respond within 1 business day.
            </p>
          </Section>
        </div>

        <footer className="mt-12 border-t border-border pt-8">
          <nav className="flex flex-wrap gap-4">
            {[
              { href: "/terms", label: "Terms of Service" },
              { href: "/privacy", label: "Privacy Policy" },
              { href: "/contact", label: "Contact" },
            ].map(({ href, label }) => (
              <Link key={href} href={href} className="font-mono text-sm text-ink-muted hover:text-ink-emphasis">
                {label}
              </Link>
            ))}
          </nav>
        </footer>
      </div>

      <style>{`
        .prose-policy p {
          margin-top: 1rem;
          font-family: var(--font-mono);
          font-size: 0.875rem;
          line-height: 1.7;
          color: var(--color-ink-secondary);
        }
        .prose-policy strong {
          color: var(--color-ink-emphasis);
          font-weight: 600;
        }
        .prose-policy a {
          color: var(--color-brand);
          text-decoration: underline;
          text-underline-offset: 3px;
        }
        .prose-policy ul {
          margin-top: 0.75rem;
          margin-left: 1.5rem;
          list-style-type: disc;
          display: flex;
          flex-direction: column;
          gap: 0.5rem;
        }
        .prose-policy li {
          font-family: var(--font-mono);
          font-size: 0.875rem;
          line-height: 1.6;
          color: var(--color-ink-secondary);
        }
      `}</style>
    </main>
  )
}

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section className="mt-10 border-t border-border pt-8 first:mt-0 first:border-0 first:pt-0">
      <h2 className="font-display text-xl font-semibold text-ink-emphasis">{title}</h2>
      {children}
    </section>
  )
}
