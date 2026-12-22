import Image from "next/image";
import { AipanBorderStrip } from "@/components/AipanMotif";
import { EnquiryForm } from "@/components/EnquiryForm";
import { JsonLd } from "@/components/JsonLd";
import { RESORT_INFO } from "@/config/resort";
import { buildBreadcrumbJsonLd, buildPageMetadata } from "@/lib/seo";

export const metadata = buildPageMetadata({
  title: "Intimate Weddings & Hill Gatherings in Nainital",
  description:
    "Host intimate mountain weddings, mehendi courtyard functions, and family get-togethers with 20 guest rooms at MS Hotels and Resort, Mallital.",
  path: "/weddings",
  image: "/images/weddings-courtyard.webp",
});

export default function WeddingsPage() {
  return (
    <>
      <JsonLd
        data={buildBreadcrumbJsonLd([
          { name: "Home", path: "/" },
          { name: "Weddings & Events", path: "/weddings" },
        ])}
      />

      <section className="bg-lake py-12 text-mist sm:py-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <p className="text-xs font-semibold uppercase tracking-widest text-gold">
            Celebrations · Deodar Courtyard &amp; Terrace
          </p>
          <h1 className="font-display mt-2 text-4xl font-semibold text-white sm:text-5xl">
            Intimate Weddings &amp; Family Celebrations
          </h1>
          <p className="mt-3 max-w-2xl text-base text-mist/85">
            Warm mountain hospitality for intimate pahadi weddings, ring ceremonies, milestone
            anniversaries, and small corporate offsites with all 20 rooms available for family buyout.
          </p>
        </div>
      </section>
      <AipanBorderStrip />

      <section className="bg-mist py-12 sm:py-16">
        <div className="mx-auto grid max-w-7xl gap-10 px-4 sm:px-6 lg:grid-cols-12 lg:px-8">
          <div className="space-y-6 lg:col-span-6">
            <div className="relative aspect-[16/10] overflow-hidden rounded-sm border border-ink/15 shadow-sm">
              <Image
                src="/images/weddings-courtyard.webp"
                alt="Evening garden courtyard decorated with warm string lights for an outdoor gathering"
                fill
                sizes="(max-width: 1024px) 100vw, 50vw"
                className="object-cover"
              />
            </div>
            <p className="text-xs text-ink/70">{RESORT_INFO.imageCreditNote}</p>

            <div className="grid gap-4 sm:grid-cols-2">
              <div className="rounded-sm border border-ink/12 bg-mist-surface p-4">
                <h2 className="font-display text-xl font-semibold text-lake">
                  Outdoor Courtyard Lawn
                </h2>
                <p className="mt-1 text-sm text-ink/80">
                  Ideal for daytime haldi/mehendi and string-lit sangeet dinners for 40–100 guests.
                </p>
              </div>
              <div className="rounded-sm border border-ink/12 bg-mist-surface p-4">
                <h2 className="font-display text-xl font-semibold text-lake">
                  20-Room Family Buyout
                </h2>
                <p className="mt-1 text-sm text-ink/80">
                  Host ~55–65 resident family members comfortably under one roof near Mallital.
                </p>
              </div>
              <div className="rounded-sm border border-ink/12 bg-mist-surface p-4">
                <h2 className="font-display text-xl font-semibold text-lake">
                  Kumaoni &amp; Pure Veg Feasts
                </h2>
                <p className="mt-1 text-sm text-ink/80">
                  Custom dham-style sit-down meals or North Indian buffet menus tailored to family
                  traditions.
                </p>
              </div>
              <div className="rounded-sm border border-ink/12 bg-mist-surface p-4">
                <h2 className="font-display text-xl font-semibold text-lake">
                  Guest Transfers &amp; Bonfires
                </h2>
                <p className="mt-1 text-sm text-ink/80">
                  Coordinated Kathgodam railway pickups and acoustic evening bonfire nights.
                </p>
              </div>
            </div>
          </div>

          <div className="lg:col-span-6">
            <EnquiryForm kind="wedding" heading="Request Event Dates & Room Block Quote" />
          </div>
        </div>
      </section>
    </>
  );
}
