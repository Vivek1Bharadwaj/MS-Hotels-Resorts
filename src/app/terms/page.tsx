import { AipanBorderStrip } from "@/components/AipanMotif";
import { JsonLd } from "@/components/JsonLd";
import { RESORT_INFO } from "@/config/resort";
import { buildBreadcrumbJsonLd, buildPageMetadata } from "@/lib/seo";

export const metadata = buildPageMetadata({
  title: "Terms & Check-in Rules",
  description:
    "Check-in/out timings, photo ID requirements, extra bed terms, and GST rules for MS Hotels and Resort, Nainital.",
  path: "/terms",
});

export default function TermsPage() {
  return (
    <>
      <JsonLd
        data={buildBreadcrumbJsonLd([
          { name: "Home", path: "/" },
          { name: "Terms & Conditions", path: "/terms" },
        ])}
      />
      <section className="bg-lake py-10 text-mist">
        <div className="mx-auto max-w-4xl px-4 sm:px-6">
          <h1 className="font-display text-3xl font-semibold text-white sm:text-4xl">
            Terms &amp; House Rules
          </h1>
        </div>
      </section>
      <AipanBorderStrip />
      <section className="bg-mist py-12">
        <div className="mx-auto max-w-4xl px-4 sm:px-6">
          <div className="rounded-sm border border-ink/15 bg-mist-surface p-6 space-y-3 text-sm text-ink/90">
            <ul className="list-disc space-y-2 pl-5">
              <li>
                <strong>Timings:</strong> Check-in is from {RESORT_INFO.checkInTime} and check-out
                is by {RESORT_INFO.checkOutTime}.
              </li>
              <li>
                <strong>Identification:</strong> {RESORT_INFO.idPolicy}
              </li>
              <li>
                <strong>Extra Bed:</strong> One optional extra bed per room may be added at ₹1,000
                per night, increasing room occupancy by one guest.
              </li>
              <li>
                <strong>GST &amp; Taxes:</strong> Room-nights up to ₹7,500 after discount (including
                extra bed) carry 5% GST; room-nights above ₹7,500 carry 18% GST. Applicable taxes
                on meals and add-on services are settled at the hotel.
              </li>
              <li>
                <strong>Quiet Hours &amp; Parking:</strong> Quiet courtyard hours begin at 10:30 PM
                in respect of families resting in adjacent rooms.
              </li>
            </ul>
          </div>
        </div>
      </section>
    </>
  );
}
