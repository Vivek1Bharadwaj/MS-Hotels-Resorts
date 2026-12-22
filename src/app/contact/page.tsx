import { AipanBorderStrip } from "@/components/AipanMotif";
import { EnquiryForm } from "@/components/EnquiryForm";
import { JsonLd } from "@/components/JsonLd";
import { NainitalMap } from "@/components/NainitalMap";
import { RESORT_INFO } from "@/config/resort";
import { buildBreadcrumbJsonLd, buildHotelJsonLd, buildPageMetadata } from "@/lib/seo";

export const metadata = buildPageMetadata({
  title: "Contact & Directions — Mallital, Nainital",
  description:
    "Reach MS Hotels and Resort in Mallital, Nainital by phone, WhatsApp, or enquiry form. View our no-API-key Naini Lake landmark map and directions.",
  path: "/contact",
  image: "/images/naini-lake-mist.webp",
});

export default function ContactPage() {
  const whatsappUrl = `https://wa.me/${RESORT_INFO.whatsappNumber}?text=${encodeURIComponent(
    "Namaste! I have an enquiry for MS Hotels and Resort, Nainital."
  )}`;

  return (
    <>
      <JsonLd data={buildHotelJsonLd()} />
      <JsonLd
        data={buildBreadcrumbJsonLd([
          { name: "Home", path: "/" },
          { name: "Contact", path: "/contact" },
        ])}
      />

      <section className="bg-lake py-12 text-mist sm:py-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <p className="text-xs font-semibold uppercase tracking-widest text-gold">
            Reception &amp; Travel Desk · Nainital
          </p>
          <h1 className="font-display mt-2 text-4xl font-semibold text-white sm:text-5xl">
            Contact &amp; How to Reach Us
          </h1>
          <p className="mt-3 max-w-2xl text-base text-mist/85">
            {RESORT_INFO.address} ({RESORT_INFO.addressNote}). Speak directly with our desk for
            Kathgodam pickups, parking timing, or group stays.
          </p>
        </div>
      </section>
      <AipanBorderStrip />

      <section className="bg-mist py-12 sm:py-16">
        <div className="mx-auto max-w-7xl space-y-12 px-4 sm:px-6 lg:px-8">
          <div className="grid gap-8 lg:grid-cols-12">
            <div className="space-y-5 lg:col-span-5">
              <div className="rounded-sm border border-ink/15 bg-mist-surface p-6">
                <h2 className="font-display text-2xl font-semibold text-lake">
                  Direct Desk Contacts (Sample)
                </h2>
                <dl className="mt-4 space-y-3 text-sm">
                  <div>
                    <dt className="text-xs font-semibold uppercase text-deodar">Address</dt>
                    <dd className="mt-0.5 text-ink">
                      {RESORT_INFO.address}{" "}
                      <span className="rounded bg-gold/30 px-1.5 py-0.5 text-[11px] font-semibold">
                        Sample
                      </span>
                    </dd>
                  </div>
                  <div>
                    <dt className="text-xs font-semibold uppercase text-deodar">Phone &amp; WhatsApp</dt>
                    <dd className="mt-0.5 font-semibold text-lake">{RESORT_INFO.phoneDisplay}</dd>
                  </div>
                  <div>
                    <dt className="text-xs font-semibold uppercase text-deodar">Email</dt>
                    <dd className="mt-0.5 font-semibold text-lake">{RESORT_INFO.email}</dd>
                  </div>
                  <div>
                    <dt className="text-xs font-semibold uppercase text-deodar">Check-in / Out</dt>
                    <dd className="mt-0.5 text-ink/85">
                      Check-in {RESORT_INFO.checkInTime} · Check-out {RESORT_INFO.checkOutTime}
                    </dd>
                  </div>
                </dl>

                <div className="mt-6 flex flex-wrap gap-3">
                  <a
                    href={RESORT_INFO.phoneHref}
                    className="inline-flex min-h-[44px] flex-1 items-center justify-center rounded-sm bg-lake px-4 text-sm font-semibold text-white hover:bg-lake/90"
                  >
                    Call Reception
                  </a>
                  <a
                    href={whatsappUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex min-h-[44px] flex-1 items-center justify-center rounded-sm bg-deodar px-4 text-sm font-semibold text-white hover:bg-deodar/90"
                  >
                    WhatsApp Desk
                  </a>
                </div>
              </div>

              <div className="rounded-sm border border-ink/12 bg-white p-5 text-sm text-ink/85">
                <h3 className="font-display text-xl font-semibold text-lake">
                  Distances at a Glance
                </h3>
                <ul className="mt-2 space-y-1.5">
                  <li>• Naini Lake Mallital Boat Stand: ~350 m (4 min walk)</li>
                  <li>• Mall Road &amp; Naina Devi Temple: ~450–600 m walk</li>
                  <li>• Kathgodam Railway Station: ~35 km (~75 mins uphill)</li>
                  <li>• Pantnagar Airport (PGH): ~70 km (~2 hrs uphill)</li>
                </ul>
              </div>
            </div>

            <div className="lg:col-span-7">
              <EnquiryForm kind="contact" heading="Send an Enquiry to Our Desk" />
            </div>
          </div>

          <div>
            <h2 className="font-display mb-4 text-2xl font-semibold text-lake">
              Interactive Location &amp; Landmarks Map
            </h2>
            <NainitalMap />
          </div>
        </div>
      </section>
    </>
  );
}
