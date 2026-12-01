import { LegalPage } from "@/components/legal-page"

export const metadata = {
  title: "Contact — Media Forge",
  description: "Get in touch with the Media Forge team.",
}

export default function ContactPage() {
  return (
    <LegalPage title="Contact us" updated="December 1, 2026">
      <section>
        <h2>General</h2>
        <p>
          Questions, partnerships, press or anything else: write to{" "}
          <a href="mailto:contact@redforgeagency.com">contact@redforgeagency.com</a>.
        </p>
      </section>
      <section>
        <h2>Support</h2>
        <p>
          Need help with your account, billing, or setup? Email our team at{" "}
          <a href="mailto:support@redforgeagency.com">support@redforgeagency.com</a> and we&apos;ll get back to you within one
          business day.
        </p>
      </section>
      <section>
        <h2>Sales</h2>
        <p>
          Running an agency or need a custom plan? Reach out at{" "}
          <a href="mailto:sales@redforgeagency.com">sales@redforgeagency.com</a> to talk through volume options.
        </p>
      </section>
      <section>
        <h2>Community</h2>
        <p>
          Subscribers get access to our closed operators community where you can trade tactics and get direct help from
          the team and other members.
        </p>
      </section>
    </LegalPage>
  )
}
