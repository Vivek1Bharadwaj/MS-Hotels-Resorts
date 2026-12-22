import Image from "next/image";
import Link from "next/link";
import { AipanBorderStrip, AipanCornerCrest } from "@/components/AipanMotif";
import { DayStorySection } from "@/components/DayStorySection";
import { DraggableRoomGallery } from "@/components/DraggableRoomGallery";
import { HeroSection } from "@/components/HeroSection";
import { JsonLd } from "@/components/JsonLd";
import { NainitalMap } from "@/components/NainitalMap";
import {
  DINING_MENU,
  FAQ_ITEMS,
  PACKAGES,
  RESORT_INFO,
  SAMPLE_REVIEWS,
} from "@/config/resort";
import { buildFaqJsonLd, buildHotelJsonLd, buildPageMetadata } from "@/lib/seo";

export const metadata = buildPageMetadata({
  title: `${RESORT_INFO.name} | Lake View Hotel in Nainital`,
  description:
    "Welcome to MS Hotels and Resort in Mallital, Nainital. Book mountain and Naini Lake view rooms, family suites, honeymoon stays, and Kumaoni dining directly.",
  path: "/",
});

export default function HomePage() {
  return (
    <>
      <JsonLd data={buildHotelJsonLd()} />
      <JsonLd data={buildFaqJsonLd()} />

      <HeroSection />
      <AipanBorderStrip />

      {/* Rooms Draggable Gallery */}
      <DraggableRoomGallery />

      {/* Pinned Scroll Story: A day at MS Hotels */}
      <DayStorySection />

      {/* Dining & Kumaoni Warmth (asymmetric split layout) */}
      <section aria-labelledby="dining-home-heading" className="bg-mist-surface py-14 sm:py-16">
        <div className="mx-auto grid max-w-7xl items-center gap-10 px-4 sm:px-6 lg:grid-cols-12 lg:px-8">
          <div className="lg:col-span-6">
            <div className="grid grid-cols-12 gap-4">
              <div className="relative col-span-7 aspect-[4/3] overflow-hidden rounded-sm border border-ink/10">
                <Image
                  src="/images/dining-kumaoni.webp"
                  alt="Warm Indian meal platter prepared at MS Hotels Nainital kitchen"
                  fill
                  sizes="(max-width: 1024px) 60vw, 30vw"
                  className="object-cover"
                />
              </div>
              <div className="relative col-span-5 mt-8 aspect-[4/3] overflow-hidden rounded-sm border border-ink/10">
                <Image
                  src="/images/dining-chai.webp"
                  alt="Morning masala chai glass overlooking green hillside timber"
                  fill
                  sizes="(max-width: 1024px) 40vw, 20vw"
                  className="object-cover"
                />
              </div>
            </div>
          </div>

          <div className="lg:col-span-6">
            <div className="flex items-center gap-3">
              <AipanCornerCrest />
              <p className="text-xs font-semibold uppercase tracking-widest text-geru">
                Kumaoni Kitchen &amp; Terrace Chai
              </p>
            </div>
            <h2 id="dining-home-heading" className="font-display mt-3 text-3xl font-semibold text-lake sm:text-4xl">
              Fresh hill cooking, from 6:30 AM chai to evening thalis
            </h2>
            <p className="mt-3 text-base text-ink/85">
              Our kitchen serves homely North Indian classics alongside regional Kumaoni favourites —{" "}
              <em>bhatt ki churkani</em>, roasted <em>aloo ke gutke</em>, <em>mandua roti</em>, and
              hot ginger chai on the terrace. Add Breakfast (₹350/guest) or Breakfast &amp; Dinner
              (₹900/guest) directly while booking.
            </p>
            <div className="mt-5 grid gap-3 sm:grid-cols-2">
              {DINING_MENU.kumaoniSpecialties.slice(0, 2).map((dish) => (
                <div key={dish.name} className="rounded-sm border border-ink/12 bg-mist p-3.5">
                  <p className="font-semibold text-sm text-lake">{dish.name}</p>
                  <p className="mt-1 text-xs text-ink/75">{dish.note}</p>
                </div>
              ))}
            </div>
            <div className="mt-6 flex flex-wrap gap-3">
              <Link
                href="/dining"
                className="inline-flex min-h-[44px] items-center rounded-sm bg-lake px-5 text-sm font-semibold text-white hover:bg-lake/90"
              >
                Explore Dining &amp; Menus
              </Link>
              <Link
                href="/weddings"
                className="inline-flex min-h-[44px] items-center rounded-sm border border-ink/25 px-5 text-sm font-semibold text-ink hover:border-lake"
              >
                Intimate Weddings &amp; Gatherings
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Experiences Band */}
      <section aria-labelledby="experiences-heading" className="bg-deodar py-14 text-mist sm:py-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col justify-between gap-4 md:flex-row md:items-end">
            <div>
              <p className="inline-block rounded-sm bg-gold px-2.5 py-0.5 text-xs font-bold uppercase tracking-widest text-ink">
                Curated Local Help
              </p>
              <h2 id="experiences-heading" className="font-display mt-2 text-3xl font-semibold text-white sm:text-4xl">
                Easy Nainital experiences arranged at the desk
              </h2>
            </div>
            <Link
              href="/explore-nainital"
              className="inline-flex min-h-[44px] items-center rounded-sm bg-gold px-4 text-sm font-semibold text-ink hover:bg-gold/90"
            >
              Read Full Nainital Guide →
            </Link>
          </div>

          <div className="mt-8 grid gap-6 lg:grid-cols-12">
            <div className="relative aspect-[16/10] overflow-hidden rounded-sm border border-gold/30 lg:col-span-7">
              <Image
                src="/images/naini-lake-mist.webp"
                alt="Traditional colourful wooden rowboats moored on misty Naini Lake"
                fill
                sizes="(max-width: 1024px) 100vw, 58vw"
                className="object-cover"
              />
              <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-ink/90 via-ink/40 to-transparent p-5">
                <p className="text-xs font-semibold uppercase tracking-wide text-gold">
                  4-Minute Walk · Mallital Boat Stand
                </p>
                <p className="font-display mt-1 text-2xl font-semibold text-white">
                  Morning Rowboats &amp; Lakeside Strolls
                </p>
              </div>
            </div>

            <div className="flex flex-col justify-between gap-4 lg:col-span-5">
              <div className="rounded-sm border border-mist/20 bg-lake/50 p-5">
                <h3 className="font-display text-xl font-semibold text-white">
                  Kathgodam Station Transfers · ₹1,800
                </h3>
                <p className="mt-1.5 text-sm text-mist/85">
                  Dependable local mountain driver meeting your morning Shatabdi or overnight train
                  (~35 km uphill to Mallital).
                </p>
              </div>
              <div className="rounded-sm border border-mist/20 bg-lake/50 p-5">
                <h3 className="font-display text-xl font-semibold text-white">
                  Full-Day Lake &amp; Peak Taxi · ₹2,500
                </h3>
                <p className="mt-1.5 text-sm text-mist/85">
                  Cover Snow View, Lover&apos;s Point, Sariyatal, Bhimtal and Naukuchiatal at an
                  unhurried pace.
                </p>
              </div>
              <div className="rounded-sm border border-mist/20 bg-lake/50 p-5">
                <h3 className="font-display text-xl font-semibold text-white">
                  Deodar Courtyard Bonfire · ₹1,200
                </h3>
                <p className="mt-1.5 text-sm text-mist/85">
                  Evening wood hearth with warm Kumaoni shawls, roasted snacks and masala chai.
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Curated Offers & Packages */}
      <section aria-labelledby="offers-heading" className="bg-mist py-14 sm:py-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <p className="text-xs font-semibold uppercase tracking-widest text-geru">
                Packages &amp; Direct Booking Offers
              </p>
              <h2 id="offers-heading" className="font-display mt-1 text-3xl font-semibold text-lake sm:text-4xl">
                Thoughtful stays for couples, families &amp; weekend escapes
              </h2>
            </div>
            <Link
              href="/packages"
              className="text-sm font-semibold text-geru underline underline-offset-4 hover:text-lake"
            >
              See all packages →
            </Link>
          </div>

          <div className="mt-8 grid gap-6 md:grid-cols-3">
            {PACKAGES.map((pkg) => (
              <article
                key={pkg.id}
                className="flex flex-col justify-between rounded-sm border border-ink/15 bg-mist-surface p-6 shadow-sm"
              >
                <div>
                  <span className="inline-block rounded-sm bg-gold/25 px-2.5 py-0.5 text-xs font-semibold text-ink">
                    {pkg.nights} Nights · {pkg.guestsLabel}
                  </span>
                  <h3 className="font-display mt-3 text-2xl font-semibold text-lake">
                    {pkg.name}
                  </h3>
                  <p className="mt-2 text-sm text-ink/80">{pkg.tagline}</p>
                  <ul className="mt-4 space-y-1.5 text-xs text-ink/80">
                    {pkg.highlights.slice(0, 3).map((hl) => (
                      <li key={hl} className="flex items-start gap-2">
                        <span aria-hidden="true" className="text-geru">✓</span>
                        <span>{hl}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="mt-6 border-t border-ink/10 pt-4">
                  <Link
                    href={`/book?pkg=${pkg.slug}`}
                    className="inline-flex min-h-[44px] w-full items-center justify-center rounded-sm bg-geru px-4 text-sm font-semibold text-white hover:bg-geru/90"
                  >
                    Book This Package
                  </Link>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* Location & Map */}
      <section aria-labelledby="location-heading" className="bg-mist-surface py-14 sm:py-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="mb-8 max-w-2xl">
            <p className="text-xs font-semibold uppercase tracking-widest text-geru">
              Location &amp; Connectivity
            </p>
            <h2 id="location-heading" className="font-display mt-1 text-3xl font-semibold text-lake sm:text-4xl">
              Mallital, Nainital — close to the lake, easy to reach
            </h2>
            <p className="mt-2 text-sm text-ink/80">
              Located in quiet upper Mallital (~35 km from Kathgodam Railway Station and ~70 km
              from Pantnagar Airport), with resident guest parking access.
            </p>
          </div>
          <NainitalMap />
        </div>
      </section>

      {/* Sample Guest Reviews */}
      <section aria-labelledby="reviews-heading" className="bg-mist py-14 sm:py-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <p className="text-xs font-semibold uppercase tracking-widest text-geru">
                Guest Notes (Sample Placeholder Text)
              </p>
              <h2 id="reviews-heading" className="font-display mt-1 text-3xl font-semibold text-lake sm:text-4xl">
                What guests say about staying with us
              </h2>
            </div>
            <p className="rounded-sm border border-gold/50 bg-gold/15 px-3 py-1 text-xs font-semibold text-ink">
              All four reviews below are clearly labelled Sample
            </p>
          </div>

          <div className="mt-8 grid gap-5 md:grid-cols-2 lg:grid-cols-4">
            {SAMPLE_REVIEWS.map((rev) => (
              <blockquote
                key={rev.id}
                className="flex flex-col justify-between rounded-sm border border-ink/12 bg-mist-surface p-5 shadow-sm"
              >
                <div>
                  <span className="inline-block rounded-sm bg-gold px-2 py-0.5 text-[11px] font-bold uppercase tracking-wide text-ink">
                    Sample Review
                  </span>
                  <p className="mt-3 text-sm leading-relaxed text-ink/85">{rev.quote}</p>
                </div>
                <footer className="mt-4 border-t border-ink/10 pt-3 text-xs text-ink/75">
                  <strong className="block text-sm text-lake">{rev.guestName}</strong>
                  <span>
                    {rev.originCity} · {rev.roomStayed} · {rev.stayMonth}
                  </span>
                </footer>
              </blockquote>
            ))}
          </div>
        </div>
      </section>

      {/* FAQ */}
      <section aria-labelledby="faq-heading" className="bg-mist-surface py-14 sm:py-16">
        <div className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8">
          <div className="text-center">
            <p className="text-xs font-semibold uppercase tracking-widest text-geru">
              Questions &amp; Policies
            </p>
            <h2 id="faq-heading" className="font-display mt-1 text-3xl font-semibold text-lake sm:text-4xl">
              Frequently Asked Questions
            </h2>
          </div>

          <div className="mt-8 space-y-3">
            {FAQ_ITEMS.map((item) => (
              <details
                key={item.q}
                className="group rounded-sm border border-ink/15 bg-white p-4 open:border-lake"
              >
                <summary className="cursor-pointer list-none font-display text-lg font-semibold text-lake flex items-center justify-between gap-4">
                  <span>{item.q}</span>
                  <span aria-hidden="true" className="shrink-0 text-geru group-open:rotate-45 transition-transform">
                    +
                  </span>
                </summary>
                <p className="mt-3 border-t border-ink/10 pt-3 text-sm text-ink/85">{item.a}</p>
              </details>
            ))}
          </div>
        </div>
      </section>
    </>
  );
}
