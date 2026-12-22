import Image from "next/image";
import Link from "next/link";
import { AipanBorderStrip } from "@/components/AipanMotif";
import { JsonLd } from "@/components/JsonLd";
import { ADD_ONS, PACKAGES, ROOMS } from "@/config/resort";
import { formatInr } from "@/lib/booking-engine";
import { buildBreadcrumbJsonLd, buildPageMetadata } from "@/lib/seo";

export const metadata = buildPageMetadata({
  title: "Nainital Stay Packages — Honeymoon, Family & Weekend",
  description:
    "Curated honeymoon stay in Nainital, family hotel packages, and weekend escapes from Delhi with Kathgodam pickup, meals, and boating.",
  path: "/packages",
  image: "/images/room-royal-lake-suite.webp",
});

export default function PackagesPage() {
  return (
    <>
      <JsonLd
        data={buildBreadcrumbJsonLd([
          { name: "Home", path: "/" },
          { name: "Packages", path: "/packages" },
        ])}
      />

      <section className="bg-lake py-12 text-mist sm:py-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <p className="text-xs font-semibold uppercase tracking-widest text-gold">
            Curated Nainital Stays
          </p>
          <h1 className="font-display mt-2 text-4xl font-semibold text-white sm:text-5xl">
            Honeymoon, Family &amp; Weekend Packages
          </h1>
          <p className="mt-3 max-w-2xl text-base text-mist/85">
            Every package pre-fills our live booking calculator with matching room type, meal plan,
            and local add-ons — customise dates or enter <strong>DIRECT10</strong> at checkout.
          </p>
        </div>
      </section>
      <AipanBorderStrip />

      <section className="bg-mist py-12 sm:py-16">
        <div className="mx-auto max-w-7xl space-y-8 px-4 sm:px-6 lg:px-8">
          {PACKAGES.map((pkg, idx) => {
            const room = ROOMS.find((r) => r.id === pkg.roomId) ?? ROOMS[0];
            const addOns = ADD_ONS.filter((a) => pkg.addOnIds.includes(a.id));
            const estAddOns = addOns.reduce((s, a) => s + a.price, 0);

            return (
              <article
                key={pkg.id}
                className="grid overflow-hidden rounded-sm border border-ink/15 bg-mist-surface shadow-sm lg:grid-cols-12"
              >
                <div
                  className={`relative aspect-[16/10] lg:aspect-auto lg:min-h-[300px] lg:col-span-5 ${
                    idx % 2 === 1 ? "lg:order-2" : ""
                  }`}
                >
                  <Image
                    src={room.image}
                    alt={`${pkg.name} featuring ${room.name}`}
                    fill
                    sizes="(max-width: 1024px) 100vw, 42vw"
                    className="object-cover"
                  />
                  <span className="absolute left-4 top-4 rounded-sm bg-lake/90 px-3 py-1 text-xs font-semibold text-gold">
                    {pkg.nights} Nights · {pkg.guestsLabel}
                  </span>
                </div>

                <div className="flex flex-col justify-between p-6 sm:p-8 lg:col-span-7">
                  <div>
                    <p className="text-xs font-semibold uppercase tracking-wider text-geru">
                      {pkg.bestFor}
                    </p>
                    <h2 className="font-display mt-1.5 text-3xl font-semibold text-lake">
                      {pkg.name}
                    </h2>
                    <p className="mt-2 text-base text-ink/85">{pkg.tagline}</p>

                    <div className="mt-5 grid gap-3 sm:grid-cols-2">
                      <div className="rounded-sm border border-ink/10 bg-mist p-3.5 text-sm">
                        <span className="block text-xs font-semibold uppercase text-deodar">
                          Paired Room
                        </span>
                        <strong className="text-lake">{room.name}</strong>
                        <span className="block text-xs text-ink/75">
                          From {formatInr(room.ratePerNight)}/night + GST
                        </span>
                      </div>
                      <div className="rounded-sm border border-ink/10 bg-mist p-3.5 text-sm">
                        <span className="block text-xs font-semibold uppercase text-deodar">
                          Included Add-ons
                        </span>
                        <strong className="text-lake">
                          {addOns.map((a) => a.name).join(" + ")}
                        </strong>
                        <span className="block text-xs text-ink/75">
                          Add-ons total {formatInr(estAddOns)} (taxes at hotel)
                        </span>
                      </div>
                    </div>

                    <ul className="mt-5 space-y-1.5 text-sm text-ink/85">
                      {pkg.highlights.map((h) => (
                        <li key={h} className="flex items-start gap-2">
                          <span aria-hidden="true" className="text-geru">✓</span>
                          <span>{h}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  <div className="mt-6 flex flex-wrap items-center gap-3 border-t border-ink/12 pt-5">
                    <Link
                      href={`/book?pkg=${pkg.slug}`}
                      className="inline-flex min-h-[44px] items-center rounded-sm bg-geru px-6 text-sm font-semibold text-white hover:bg-geru/90"
                    >
                      Book Package in Live Calculator
                    </Link>
                    <Link
                      href={`/rooms/${room.slug}`}
                      className="inline-flex min-h-[44px] items-center rounded-sm border border-lake px-4 text-sm font-semibold text-lake hover:bg-lake hover:text-white"
                    >
                      Inspect {room.name}
                    </Link>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      </section>
    </>
  );
}
