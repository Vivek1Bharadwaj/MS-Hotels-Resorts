import Link from "next/link";
import { AipanBorderStrip } from "@/components/AipanMotif";
import { JsonLd } from "@/components/JsonLd";
import { RESORT_INFO } from "@/config/resort";
import { buildBreadcrumbJsonLd, buildPageMetadata } from "@/lib/seo";

export const metadata = buildPageMetadata({
  title: "Cancellation & Refund Policy",
  description:
    "Direct booking cancellation policy for MS Hotels and Resort, Nainital: free cancellation up to 7 days before check-in.",
  path: "/cancellation",
});

export default function CancellationPolicyPage() {
  return (
    <>
      <JsonLd
        data={buildBreadcrumbJsonLd([
          { name: "Home", path: "/" },
          { name: "Cancellation Policy", path: "/cancellation" },
        ])}
      />
      <section className="bg-lake py-10 text-mist">
        <div className="mx-auto max-w-4xl px-4 sm:px-6">
          <h1 className="font-display text-3xl font-semibold text-white sm:text-4xl">
            Cancellation &amp; Modification Policy
          </h1>
        </div>
      </section>
      <AipanBorderStrip />
      <section className="bg-mist py-12">
        <div className="mx-auto max-w-4xl space-y-6 px-4 text-base text-ink/90 sm:px-6">
          <div className="rounded-sm border border-ink/15 bg-mist-surface p-6 space-y-4">
            <h2 className="font-display text-2xl font-semibold text-lake">Standard Direct Bookings</h2>
            <ul className="list-disc space-y-2 pl-5 text-sm">
              <li>
                <strong>7 days or more before check-in:</strong> Free cancellation with zero fee.
              </li>
              <li>
                <strong>Less than 7 days before check-in (including no-show):</strong> One
                night&apos;s room charge (including extra bed if selected and applicable room GST for
                the first night) applies.
              </li>
              <li>
                You can verify eligibility and cancel instantly via{" "}
                <Link href="/manage-booking" className="font-semibold text-geru underline">
                  Manage Booking
                </Link>{" "}
                using your Booking ID and phone number.
              </li>
            </ul>
            <p className="text-xs text-ink/75">
              For date shifts during peak seasons (15 April–30 June and 24 December–2 January),
              contact {RESORT_INFO.phoneDisplay} or {RESORT_INFO.email}.
            </p>
          </div>
        </div>
      </section>
    </>
  );
}
