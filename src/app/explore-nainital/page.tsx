import Image from "next/image";
import Link from "next/link";
import { AipanBorderStrip } from "@/components/AipanMotif";
import { JsonLd } from "@/components/JsonLd";
import { NainitalMap } from "@/components/NainitalMap";
import { NAINITAL_ATTRACTIONS } from "@/config/resort";
import { buildBreadcrumbJsonLd, buildPageMetadata } from "@/lib/seo";

export const metadata = buildPageMetadata({
  title: "Explore Nainital — Landmarks, Seasons & Travel Guide",
  description:
    "Plan your Nainital trip: Naini Lake, Naina Devi Temple, Mall Road, Snow View Point, Tiffin Top, parking tips, and routes from Kathgodam (35 km) and Pantnagar (70 km).",
  path: "/explore-nainital",
  image: "/images/naini-lake-mist.webp",
});

export default function ExploreNainitalPage() {
  return (
    <>
      <JsonLd
        data={buildBreadcrumbJsonLd([
          { name: "Home", path: "/" },
          { name: "Explore Nainital", path: "/explore-nainital" },
        ])}
      />

      <section className="bg-lake py-12 text-mist sm:py-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <p className="text-xs font-semibold uppercase tracking-widest text-gold">
            Destination Guide · Kumaon Hills
          </p>
          <h1 className="font-display mt-2 text-4xl font-semibold text-white sm:text-5xl">
            Explore Nainital from Mallital
          </h1>
          <p className="mt-3 max-w-2xl text-base text-mist/85">
            Walking distances to Naini Lake, Naina Devi Temple and Mall Road, seasonal weather
            notes, car parking guidance, and connections from Kathgodam and Pantnagar.
          </p>
        </div>
      </section>
      <AipanBorderStrip />

      <section className="bg-mist py-12 sm:py-16">
        <div className="mx-auto max-w-7xl space-y-12 px-4 sm:px-6 lg:px-8">
          <NainitalMap />

          {/* Top 5 Attractions */}
          <div>
            <h2 className="font-display text-3xl font-semibold text-lake">
              Five Classic Nainital Spots
            </h2>
            <div className="mt-6 grid gap-5 md:grid-cols-2 lg:grid-cols-3">
              {NAINITAL_ATTRACTIONS.map((spot) => (
                <article
                  key={spot.id}
                  className="rounded-sm border border-ink/12 bg-mist-surface p-5 shadow-xs"
                >
                  <span className="inline-block rounded-sm bg-deodar/15 px-2.5 py-0.5 text-xs font-semibold text-deodar">
                    {spot.distance}
                  </span>
                  <h3 className="font-display mt-2 text-xl font-semibold text-lake">{spot.name}</h3>
                  <p className="mt-2 text-sm text-ink/85">{spot.summary}</p>
                  <p className="mt-3 text-xs font-medium text-geru">Tip: {spot.tip}</p>
                </article>
              ))}

              <div className="relative overflow-hidden rounded-sm border border-ink/12 bg-lake text-mist">
                <Image
                  src="/images/nainital-mall-road.webp"
                  alt="Mall Road shoreline and forested hillside of Nainital"
                  fill
                  sizes="(max-width: 768px) 100vw, 33vw"
                  className="object-cover opacity-50"
                />
                <div className="relative z-10 flex h-full flex-col justify-end p-5 bg-gradient-to-t from-ink/90 via-ink/35 to-transparent">
                  <h3 className="font-display text-xl font-semibold text-white">
                    Book Local Sightseeing Taxi
                  </h3>
                  <p className="mt-1 text-xs text-mist/85">
                    Add a ₹2,500 full-day cab when reserving your room for effortless lake &amp; peak
                    sightseeing.
                  </p>
                  <Link
                    href="/book"
                    className="mt-3 inline-flex min-h-[40px] w-fit items-center rounded-sm bg-gold px-4 text-xs font-semibold text-ink"
                  >
                    Reserve Room + Taxi
                  </Link>
                </div>
              </div>
            </div>
          </div>

          {/* Seasons, Parking, How to Reach */}
          <div className="grid gap-6 md:grid-cols-3">
            <div className="rounded-sm border border-ink/15 bg-mist-surface p-6">
              <h2 className="font-display text-2xl font-semibold text-lake">Best Season to Visit</h2>
              <ul className="mt-3 space-y-2 text-sm text-ink/85">
                <li>
                  <strong>March – June:</strong> Pleasant hill warmth (15°C–26°C), ideal escape from
                  North Indian summer heat.
                </li>
                <li>
                  <strong>October – November:</strong> Post-monsoon crisp air and clearest views of
                  snow-clad Himalayan peaks.
                </li>
                <li>
                  <strong>December – February:</strong> Cold woollen weather, evening bonfires, and
                  occasional winter snowfall.
                </li>
              </ul>
            </div>

            <div className="rounded-sm border border-ink/15 bg-mist-surface p-6">
              <h2 className="font-display text-2xl font-semibold text-lake">How to Reach</h2>
              <ul className="mt-3 space-y-2 text-sm text-ink/85">
                <li>
                  <strong>By Train — Kathgodam (~35 km):</strong> Overnight Ranikhet Express or
                  morning Shatabdi from Delhi; ~1 hr 15 min uphill drive. Pickup available at
                  ₹1,800.
                </li>
                <li>
                  <strong>By Air — Pantnagar Airport (~70 km):</strong> Regional flights from Delhi &amp;
                  Dehradun; ~2 hr hill drive via Haldwani &amp; Bhimtal.
                </li>
                <li>
                  <strong>By Road:</strong> ~300 km (6.5–7.5 hrs) from Delhi NCR via Moradabad,
                  Rampur, Rudrapur and Kaladhungi.
                </li>
              </ul>
            </div>

            <div className="rounded-sm border border-ink/15 bg-mist-surface p-6">
              <h2 className="font-display text-2xl font-semibold text-lake">Parking &amp; Mall Road Rules</h2>
              <p className="mt-3 text-sm text-ink/85">
                Resident guests have access to dedicated / assisted parking near Mallital. Note that
                Nainital restricts private cars on Mall Road during peak evening pedestrian hours
                (typically 6:00 PM – 9:00 PM in season) and enforces green-tax / entry tolls at town
                barriers. Share your arrival ETA with our desk for smooth parking guidance.
              </p>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
