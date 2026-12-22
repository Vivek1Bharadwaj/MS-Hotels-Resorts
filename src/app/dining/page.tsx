import Image from "next/image";
import Link from "next/link";
import { AipanBorderStrip, AipanCornerCrest } from "@/components/AipanMotif";
import { JsonLd } from "@/components/JsonLd";
import { DINING_MENU, MEAL_PLANS, RESORT_INFO } from "@/config/resort";
import { buildBreadcrumbJsonLd, buildPageMetadata } from "@/lib/seo";

export const metadata = buildPageMetadata({
  title: "Kumaoni Dining & Terrace Chai",
  description:
    "Home-style Kumaoni specialties, North Indian thalis, and sunrise masala chai overlooking Naini Lake at MS Hotels and Resort, Mallital.",
  path: "/dining",
  image: "/images/dining-kumaoni.webp",
});

export default function DiningPage() {
  return (
    <>
      <JsonLd
        data={buildBreadcrumbJsonLd([
          { name: "Home", path: "/" },
          { name: "Dining", path: "/dining" },
        ])}
      />

      <section className="bg-lake py-12 text-mist sm:py-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <p className="text-xs font-semibold uppercase tracking-widest text-gold">
            Kitchen &amp; Lake Terrace · {RESORT_INFO.name}
          </p>
          <h1 className="font-display mt-2 text-4xl font-semibold text-white sm:text-5xl">
            Kumaoni Kitchen &amp; Terrace Dining
          </h1>
          <p className="mt-3 max-w-2xl text-base text-mist/85">
            {DINING_MENU.hours}. Freshly cooked pahadi meals, morning masala chai, and flexible
            meal plans for families and couples.
          </p>
        </div>
      </section>
      <AipanBorderStrip />

      <section className="bg-mist py-12 sm:py-16">
        <div className="mx-auto grid max-w-7xl gap-10 px-4 sm:px-6 lg:grid-cols-12 lg:px-8">
          <div className="space-y-6 lg:col-span-6">
            <div className="relative aspect-[4/3] overflow-hidden rounded-sm border border-ink/15 shadow-sm">
              <Image
                src="/images/dining-kumaoni.webp"
                alt="Fresh Indian dish prepared in the resort kitchen"
                fill
                sizes="(max-width: 1024px) 100vw, 50vw"
                className="object-cover"
              />
            </div>
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="relative aspect-[4/3] overflow-hidden rounded-sm border border-ink/15">
                <Image
                  src="/images/dining-chai.webp"
                  alt="Morning masala chai glass overlooking green hillside timber"
                  fill
                  sizes="(max-width: 640px) 100vw, 25vw"
                  className="object-cover"
                />
              </div>
              <div className="flex flex-col justify-center rounded-sm border border-ink/15 bg-mist-surface p-5">
                <p className="text-xs font-semibold uppercase tracking-wider text-geru">
                  Private Evening Add-on
                </p>
                <h2 className="font-display mt-1 text-xl font-semibold text-lake">
                  Terrace Candlelight Dinner
                </h2>
                <p className="mt-1.5 text-sm text-ink/80">
                  Private four-course regional or continental dinner overlooking Naini Lake lights
                  for ₹2,000 per couple.
                </p>
                <Link
                  href="/book"
                  className="mt-3 text-sm font-semibold text-geru underline underline-offset-4"
                >
                  Add during room booking →
                </Link>
              </div>
            </div>
          </div>

          <div className="space-y-8 lg:col-span-6">
            <div className="rounded-sm border border-ink/15 bg-mist-surface p-6">
              <div className="flex items-center gap-3">
                <AipanCornerCrest />
                <h2 className="font-display text-2xl font-semibold text-lake">
                  Kumaoni Local Favourites
                </h2>
              </div>
              <ul className="mt-4 divide-y divide-ink/10">
                {DINING_MENU.kumaoniSpecialties.map((item) => (
                  <li key={item.name} className="py-3 first:pt-0 last:pb-0">
                    <h3 className="font-semibold text-ink">{item.name}</h3>
                    <p className="mt-0.5 text-sm text-ink/80">{item.note}</p>
                  </li>
                ))}
              </ul>
            </div>

            <div className="rounded-sm border border-ink/15 bg-mist-surface p-6">
              <h2 className="font-display text-2xl font-semibold text-lake">
                All-Day Comfort &amp; Family Classics
              </h2>
              <ul className="mt-4 divide-y divide-ink/10">
                {DINING_MENU.comfortClassics.map((item) => (
                  <li key={item.name} className="py-3 first:pt-0 last:pb-0">
                    <h3 className="font-semibold text-ink">{item.name}</h3>
                    <p className="mt-0.5 text-sm text-ink/80">{item.note}</p>
                  </li>
                ))}
              </ul>
            </div>

            <div className="rounded-sm border border-deodar/30 bg-deodar/10 p-6">
              <h2 className="font-display text-2xl font-semibold text-deodar">
                Meal Plans (Pre-Book &amp; Save Time)
              </h2>
              <div className="mt-3 space-y-2.5">
                {MEAL_PLANS.map((plan) => (
                  <div key={plan.id} className="rounded-sm bg-white p-3.5 shadow-xs">
                    <div className="flex items-baseline justify-between gap-2">
                      <strong className="text-sm text-lake">{plan.name}</strong>
                      <span className="text-sm font-semibold text-geru">
                        {plan.pricePerGuestPerNight === 0
                          ? "₹0"
                          : `₹${plan.pricePerGuestPerNight}/person/night`}
                      </span>
                    </div>
                    <p className="mt-1 text-xs text-ink/80">{plan.summary}</p>
                  </div>
                ))}
              </div>
              <p className="mt-3 text-xs text-ink/75">
                Note: Applicable restaurant taxes on meals and add-ons are payable at the hotel.
              </p>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
