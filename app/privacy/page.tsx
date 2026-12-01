import { LegalPage } from "@/components/legal-page"

export const metadata = {
  title: "Privacy Policy — Media Forge",
  description: "How Media Forge collects, uses, and protects your data.",
}

export default function PrivacyPage() {
  return (
    <LegalPage title="Privacy Policy" updated="July 3, 2026">
      <section>
        <h2>1. Who we are</h2>
        <p>
          Media Forge is operated by [Company Legal Name], registered in Romania at [Company Address] ("Media
          Forge," "we," "us"). This policy explains how we collect, use, and protect your personal data when you
          use our website and software, and describes the rights available to you under the EU General Data
          Protection Regulation (GDPR) and other applicable data protection laws.
        </p>
      </section>

      <section>
        <h2>2. Information we collect on our website</h2>
        <p>
          When you create a Media Forge account, we collect only your email address, username, and password
          (stored as a secure hash, never in plaintext). Billing details are collected and processed directly by
          our payment provider — we do not store full card numbers on our own servers.
        </p>
        <p>
          Our website may also collect standard technical data automatically, such as IP address and browser type,
          for security and basic analytics purposes.
        </p>
      </section>

      <section>
        <h2>3. Information used by the desktop application</h2>
        <p>
          The Media Forge desktop application stores its operational data — including proxy configurations, browser
          profile settings, connected account details, and processed content — locally on your own device, in a
          local database on your computer. This data is not transmitted to, or stored on, Media Forge's servers.
        </p>
        <p>
          The application communicates with our servers only to verify your account and subscription status. Beyond
          that, your configuration and content data remain under your own control, on your own machine.
        </p>
      </section>

      <section>
        <h2>4. How we use your information</h2>
        <p>We use the limited account information described above to:</p>
        <ul>
          <li>authenticate your account and verify your subscription;</li>
          <li>process payments and manage billing;</li>
          <li>communicate important account, security, and product updates;</li>
          <li>respond to support requests;</li>
          <li>maintain the security of our website and prevent abuse;</li>
          <li>comply with legal obligations and enforce our Terms of Service.</li>
        </ul>
      </section>

      <section>
        <h2>5. Legal basis for processing</h2>
        <p>Where GDPR applies, we process your data on the following legal bases:</p>
        <ul>
          <li><strong>Contract</strong> — processing necessary to provide the Service you've subscribed to;</li>
          <li>
            <strong>Legitimate interests</strong> — securing our systems and preventing fraud and abuse;
          </li>
          <li><strong>Consent</strong> — for optional communications you can opt out of at any time;</li>
          <li><strong>Legal obligation</strong> — where we're required to retain or disclose data by law.</li>
        </ul>
      </section>

      <section>
        <h2>6. Data security</h2>
        <p>
          Passwords are hashed and never stored in plaintext. We use industry-standard technical and organizational
          measures to protect the account data on our servers, and payment information is handled by our
          PCI-compliant payment processor. No method of transmission or storage is completely secure, and we cannot
          guarantee absolute security.
        </p>
        <p>
          Because your proxy configurations, browser profiles, and processed content remain on your own device, you
          are responsible for securing your own computer and local data.
        </p>
      </section>

      <section>
        <h2>7. Data retention</h2>
        <p>
          We retain your account data (email, username, hashed password) for as long as your account is active. If
          you delete your account, we delete this data within a reasonable period, except where we're required to
          retain it for legal, tax, accounting, or fraud-prevention purposes. Data stored locally by the
          application on your device is under your control and is not retained by us at all.
        </p>
      </section>

      <section>
        <h2>8. Third-party services</h2>
        <p>
          We rely on a trusted payment provider to process billing information, and standard infrastructure
          providers to run our website. These providers process data only as needed to deliver their services and
          under contractual obligations consistent with this policy. We do not sell your personal data to third
          parties.
        </p>
        <p>
          If any of these providers are located outside the European Economic Area, we ensure an adequate level of
          protection through appropriate safeguards, such as Standard Contractual Clauses.
        </p>
      </section>

      <section>
        <h2>9. Cookies</h2>
        <p>
          We use cookies and similar technologies to keep you logged in on the website and understand basic usage
          of the site. You can control cookies through your browser settings; disabling some cookies may affect the
          functionality of the website.
        </p>
      </section>

      <section>
        <h2>10. Your rights</h2>
        <p>Subject to applicable law, you have the right to:</p>
        <ul>
          <li>access the personal data we hold about you;</li>
          <li>request correction of inaccurate data;</li>
          <li>request deletion of your account data;</li>
          <li>request restriction or object to certain processing;</li>
          <li>request a portable copy of your data;</li>
          <li>withdraw consent at any time, where processing is based on consent;</li>
          <li>lodge a complaint with your local data protection supervisory authority.</li>
        </ul>
        <p>
          You may exercise most of these rights directly from your profile, or by contacting our support team.
        </p>
      </section>

      <section>
        <h2>11. Children's privacy</h2>
        <p>
          The Service is not directed at individuals under 18. We do not knowingly collect personal data from
          children. If you believe a child has provided us with personal data, please contact us so we can delete
          it.
        </p>
      </section>

      <section>
        <h2>12. Changes to this policy</h2>
        <p>
          We may update this Privacy Policy from time to time. We'll notify you of material changes before they
          take effect. Continued use of the Service after changes take effect constitutes acceptance of the revised
          policy.
        </p>
      </section>

      <section>
        <h2>13. Contact us</h2>
        <p>
          Questions about this Privacy Policy or your data? Reach us at <a href="mailto:contact@redforgeagency.com">contact@redforgeagency.com</a>.
        </p>
      </section>
    </LegalPage>
  )
}