import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { AipanBorderStrip } from "@/components/AipanMotif";
import { JsonLd } from "@/components/JsonLd";
import { getRoomBySlug, PRICING_RULES, RESORT_INFO, ROOMS } from "@/config/resort";
import { formatInr } from "@/lib/booking-engine";
import { buildBreadcrumbJsonLd, buildHotelRoomJsonLd, buildPageMetadata } from "@/lib/seo";

export function generateStaticParams() {
  return ROOMS.map((room) => ({ slug: room.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const room = getRoomBySlug(slug);
  if (!room) {
    return buildPageMetadata({
      title: "Room Not Found",
      description: "The requested room page was not found.",
      path: `/rooms/${slug}`,
    });
  }
  return buildPageMetadata({
    title: `${room.name} — Nainital Hotel Room`,
    description: `${room.summary} Starting from ₹${room.ratePerNight.toLocaleString("en-IN")}/night at MS Hotels and Resort, Mallital, Nainital.`,
    path: `/rooms/${room.slug}`,
    image: room.image,
  });
}

export default async function RoomDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const room = getRoomBySlug(slug);
  if (!room) notFound();

  const gstLow = room.ratePerNight <= PRICING_RULES.gstThresholdInr ? 5 : 18;

  return (
    <>
      <JsonLd data={buildHotelRoomJsonLd(room)} />
      <JsonLd
        data={buildBreadcrumbJsonLd([
          { name: "Home", path: "/" },
          { name: "Rooms", path: "/rooms" },
          { name: room.name, path: `/rooms/${room.slug}` },
        ])}
      />

      <section className="bg-lake py-10 text-mist sm:py-14">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <nav aria-label="Breadcrumb" className="text-xs text-mist/75">
            <Link href="/" className="hover:text-gold">Home</Link>
            <span className="mx-2">/</span>
            <Link href="/rooms" className="hover:text-gold">Rooms</Link>
            <span className="mx-2">/</span>
            <span className="text-gold">{room.name}</span>
          </nav>

          <h1 className="font-display mt-3 text-4xl font-semibold text-white sm:text-5xl">
            {room.name}
          </h1>
          <p className="mt-2 text-base text-mist/85">
            {room.shortTag} · {room.viewLabel} · {room.sizeSqFt} sq.ft
          </p>
        </div>
      </section>
      <AipanBorderStrip />

      <section className="bg-mist py-12 sm:py-16">
        <div className="mx-auto grid max-w-7xl gap-10 px-4 sm:px-6 lg:grid-cols-12 lg:px-8">
          <div className="lg:col-span-7">
            <div className="relative aspect-[4/3] w-full overflow-hidden rounded-sm border border-ink/15 shadow-md">
              <Image
                src={room.image}
                alt={room.imageAlt}
                fill
                priority
                sizes="(max-width: 1024px) 100vw, 58vw"
                className="object-cover"
              />
            </div>
            <p className="mt-2 text-xs text-ink/70">{RESORT_INFO.imageCreditNote}</p>

            <div className="mt-8 space-y-6">
              <div>
                <h2 className="font-display text-2xl font-semibold text-lake">Room Overview</h2>
                <p className="mt-2 text-base text-ink/85">{room.description}</p>
              </div>

              <div>
                <h2 className="font-display text-2xl font-semibold text-lake">
                  Included Amenities
                </h2>
                <ul className="mt-3 grid gap-2 sm:grid-cols-2">
                  {room.amenities.map((am) => (
                    <li
                      key={am}
                      className="flex items-center gap-2 rounded-sm border border-ink/10 bg-mist-surface px-3 py-2 text-sm text-ink/90"
                    >
                      <span aria-hidden="true" className="text-geru">✓</span>
                      <span>{am}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div>
                <h2 className="font-display text-2xl font-semibold text-lake">Why Guests Pick It</h2>
                <ul className="mt-2 space-y-2 text-sm text-ink/85">
                  {room.highlights.map((hl) => (
                    <li key={hl} className="flex items-start gap-2">
                      <span aria-hidden="true" className="text-gold">★</span>
                      <span>{hl}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </div>

          <aside className="lg:col-span-5">
            <div className="sticky top-24 rounded-sm border border-ink/15 bg-mist-surface p-6 shadow-sm">
              <p className="text-xs font-semibold uppercase tracking-wider text-geru">
                Direct Booking Tariff
              </p>
              <div className="mt-2 flex items-baseline gap-2">
                <span className="font-display text-3xl font-semibold text-lake">
                  {formatInr(room.ratePerNight)}
                </span>
                <span className="text-sm text-ink/75">/ night + {gstLow}% base GST</span>
              </div>

              <dl className="mt-5 space-y-3 border-t border-ink/12 pt-4 text-sm">
                <div className="flex justify-between">
                  <dt className="text-ink/75">Inventory</dt>
                  <dd className="font-semibold text-ink">{room.totalInventory} rooms</dd>
                </div>
                <div className="flex justify-between">
                  <dt className="text-ink/75">Occupancy</dt>
                  <dd className="font-semibold text-ink">{room.capacityLabel}</dd>
                </div>
                <div className="flex justify-between">
                  <dt className="text-ink/75">Bed Type</dt>
                  <dd className="font-semibold text-ink">{room.bedType}</dd>
                </div>
                <div className="flex justify-between">
                  <dt className="text-ink/75">Extra Bed</dt>
                  <dd className="font-semibold text-ink">₹1,000 / night (+1 guest)</dd>
                </div>
                <div className="flex justify-between">
                  <dt className="text-ink/75">Weekend (Fri/Sat)</dt>
                  <dd className="font-semibold text-ink">+15% room tariff</dd>
                </div>
                <div className="flex justify-between">
                  <dt className="text-ink/75">Peak Dates</dt>
                  <dd className="font-semibold text-ink">+25% (15 Apr–30 Jun, 24 Dec–2 Jan)</dd>
                </div>
                <div className="flex justify-between">
                  <dt className="text-ink/75">Coupon</dt>
                  <dd className="font-semibold text-deodar">DIRECT10 (10% off room)</dd>
                </div>
              </dl>

              <div className="mt-6 space-y-3">
                <Link
                  href={`/book?room=${room.slug}`}
                  className="flex min-h-[44px] w-full items-center justify-center rounded-sm bg-geru px-5 text-sm font-semibold text-white hover:bg-geru/90"
                >
                  Check Availability &amp; Book
                </Link>
                <Link
                  href="/rooms"
                  className="flex min-h-[44px] w-full items-center justify-center rounded-sm border border-lake px-5 text-sm font-semibold text-lake hover:bg-lake hover:text-white"
                >
                  Compare Other Rooms
                </Link>
              </div>
              <p className="mt-4 text-xs text-ink/70">
                Free cancellation up to 7 days before check-in. {RESORT_INFO.idPolicy}
              </p>
            </div>
          </aside>
        </div>
      </section>
    </>
  );
}
