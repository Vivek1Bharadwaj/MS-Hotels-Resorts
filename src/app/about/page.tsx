import Image from "next/image";
import Link from "next/link";
import { AipanBorderStrip, AipanCornerCrest } from "@/components/AipanMotif";
import { JsonLd } from "@/components/JsonLd";
import { RESORT_INFO } from "@/config/resort";
import { buildBreadcrumbJsonLd, buildHotelJsonLd, buildPageMetadata } from "@/lib/seo";

export const metadata = buildPageMetadata({
  title: "About MS Hotels and Resort, Nainital",
  description:
    "Meet owner Inderjeet Dikshit and learn about MS Hotels and Resort — a warm, family-friendly hotel in Mallital, Nainital.",
  path: "/about",
  image: "/images/hotel-exterior.webp",
});

export default function AboutPage() {
  return (
    <>
      <JsonLd data={buildHotelJsonLd()} />
      <JsonLd
        data={buildBreadcrumbJsonLd([
          { name: "Home", path: "/" },
          { name: "About", path: "/about" },
        ])}
      />

      <section className="bg-lake py-12 text-mist sm:py-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <p className="text-xs font-semibold uppercase tracking-widest text-gold">
            Hospitality in Mallital · Owned by {RESORT_INFO.ownerName}
          </p>
          <h1 className="font-display mt-2 text-4xl font-semibold text-white sm:text-5xl">
            About MS Hotels and Resort
          </h1>
          <p className="mt-3 max-w-2xl text-base text-mist/85">
            Rooted in unhurried Kumaoni warmth, transparent tariffs, and comfortable rooms a short
            walk from Naini Lake.
          </p>
        </div>
      </section>
      <AipanBorderStrip />

      <section className="bg-mist py-12 sm:py-16">
        <div className="mx-auto grid max-w-7xl items-start gap-10 px-4 sm:px-6 lg:grid-cols-12 lg:px-8">
          <div className="lg:col-span-5">
            <div className="relative aspect-[4/3] overflow-hidden rounded-sm border border-ink/15 shadow-sm">
              <Image
                src="/images/hotel-exterior.webp"
                alt="Heritage hill-station hotel exterior framed by Himalayan deodars (representative image)"
                fill
                sizes="(max-width: 1024px) 100vw, 42vw"
                className="object-cover"
              />
            </div>
            <p className="mt-2 text-xs text-ink/70">{RESORT_INFO.imageCreditNote}</p>

            <div className="mt-6 rounded-sm border border-ink/15 bg-mist-surface p-5">
              <h2 className="font-display text-xl font-semibold text-lake">Property Snapshot</h2>
              <dl className="mt-3 space-y-2 text-sm">
                <div className="flex justify-between">
                  <dt className="text-ink/75">Owner</dt>
                  <dd className="font-semibold text-ink">{RESORT_INFO.ownerName}</dd>
                </div>
                <div className="flex justify-between">
                  <dt className="text-ink/75">Location</dt>
                  <dd className="font-semibold text-ink">Mallital, Nainital (Sample)</dd>
                </div>
                <div className="flex justify-between">
                  <dt className="text-ink/75">Total Keys</dt>
                  <dd className="font-semibold text-ink">20 Rooms &amp; Suites</dd>
                </div>
                <div className="flex justify-between">
                  <dt className="text-ink/75">Check-in / Check-out</dt>
                  <dd className="font-semibold text-ink">
                    {RESORT_INFO.checkInTime} / {RESORT_INFO.checkOutTime}
                  </dd>
                </div>
              </dl>
            </div>
          </div>

          <div className="space-y-6 lg:col-span-7">
            <article className="rounded-sm border-2 border-geru/35 bg-mist-surface p-6 sm:p-8 shadow-sm">
              <div className="flex flex-wrap items-center justify-between gap-3 border-b border-ink/10 pb-4">
                <div className="flex items-center gap-3">
                  <AipanCornerCrest />
                  <div>
                    <h2 className="font-display text-2xl font-semibold text-lake">
                      Owner&apos;s Welcome Note
                    </h2>
                    <p className="text-xs text-ink/70">From {RESORT_INFO.ownerName}</p>
                  </div>
                </div>
                <span className="rounded-sm bg-gold px-2.5 py-1 text-xs font-bold uppercase tracking-wide text-ink">
                  Sample Text — Editable for {RESORT_INFO.ownerName}
                </span>
              </div>

              <div className="mt-5 space-y-4 text-base text-ink/90">
                <p>
                  &ldquo;Namaste and welcome to MS Hotels and Resort. When families and couples
                  travel up to Nainital, they rarely want stiff formality — they want spotless
                  warm rooms, honest pricing without hidden surprises, hot tea ready when morning
                  mist touches the lake, and people at the front desk who genuinely know Kumaon.
                </p>
                <p>
                  Whether you are stepping off the morning train at Kathgodam with parents and
                  children, or planning a quiet anniversary weekend above Mallital, our team looks
                  forward to hosting you like family.&rdquo;
                </p>
                <p className="font-display text-lg font-semibold text-geru">
                  — {RESORT_INFO.ownerName} (Sample welcome text — replace with owner&apos;s personal note)
                </p>
              </div>
            </article>

            <div className="rounded-sm border border-ink/15 bg-white p-6">
              <h2 className="font-display text-2xl font-semibold text-lake">
                Why Direct Booking Matters Here
              </h2>
              <p className="mt-2 text-sm text-ink/85">
                Booking directly on our website locks in transparent room-night GST (5% up to
                ₹7,500 and 18% above), direct room-rate savings with <strong>DIRECT10</strong>, and
                easy Kathgodam transfer coordination without third-party portal confusion.
              </p>
              <div className="mt-4 flex flex-wrap gap-3">
                <Link
                  href="/book"
                  className="inline-flex min-h-[44px] items-center rounded-sm bg-geru px-5 text-sm font-semibold text-white hover:bg-geru/90"
                >
                  Check Room Availability
                </Link>
                <Link
                  href="/contact"
                  className="inline-flex min-h-[44px] items-center rounded-sm border border-lake px-5 text-sm font-semibold text-lake hover:bg-lake hover:text-white"
                >
                  Contact Reception
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
