import { AipanBorderStrip } from "@/components/AipanMotif";
import { JsonLd } from "@/components/JsonLd";
import { RESORT_INFO } from "@/config/resort";
import { buildBreadcrumbJsonLd, buildPageMetadata } from "@/lib/seo";

export const metadata = buildPageMetadata({
  title: "Privacy Policy (Demo Prototype)",
  description:
    "How guest booking details and browser storage work in this MS Hotels and Resort demonstration website.",
  path: "/privacy",
});

export default function PrivacyPolicyPage() {
  return (
    <>
      <JsonLd
        data={buildBreadcrumbJsonLd([
          { name: "Home", path: "/" },
          { name: "Privacy Policy", path: "/privacy" },
        ])}
      />
      <section className="bg-lake py-10 text-mist">
        <div className="mx-auto max-w-4xl px-4 sm:px-6">
          <h1 className="font-display text-3xl font-semibold text-white sm:text-4xl">
            Privacy Policy
          </h1>
        </div>
      </section>
      <AipanBorderStrip />
      <section className="bg-mist py-12">
        <div className="mx-auto max-w-4xl px-4 sm:px-6">
          <div className="rounded-sm border border-ink/15 bg-mist-surface p-6 space-y-4 text-sm text-ink/90">
            <p>
              <strong>Local Demo Storage Notice:</strong> While running in demonstration mode, all
              reservations, enquiries, and admin changes are stored strictly inside your own browser&apos;s{" "}
              <code>localStorage</code>. No external database, payment processor, or analytics
              tracking server receives your entries.
            </p>
            <p>
              <strong>Zero Sensitive Financial or ID Data:</strong> Our online forms never collect
              credit/debit card numbers, CVVs, UPI PINs, or Aadhaar/Passport numbers. Physical
              government photo ID is verified only in person at reception upon arrival.
            </p>
            <p>
              For property privacy queries when live, reach {RESORT_INFO.name} at{" "}
              {RESORT_INFO.email}.
            </p>
          </div>
        </div>
      </section>
    </>
  );
}
