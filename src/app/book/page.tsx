import { Suspense } from "react";
import { AipanBorderStrip } from "@/components/AipanMotif";
import { BookingFlowClient } from "@/components/BookingFlowClient";
import { JsonLd } from "@/components/JsonLd";
import { buildBreadcrumbJsonLd, buildPageMetadata } from "@/lib/seo";

export const metadata = buildPageMetadata({
  title: "Book Direct — Live Availability & GST Calculator",
  description:
    "Check live availability and reserve your stay at MS Hotels and Resort, Nainital. Transparent room GST, DIRECT10 10% coupon, and flexible payment choices.",
  path: "/book",
});

export default function BookPage() {
  return (
    <>
      <JsonLd
        data={buildBreadcrumbJsonLd([
          { name: "Home", path: "/" },
          { name: "Book Direct", path: "/book" },
        ])}
      />

      <section className="bg-lake py-10 text-mist">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <p className="text-xs font-semibold uppercase tracking-widest text-gold">
            Direct Reservation · Instant Demo Confirmation
          </p>
          <h1 className="font-display mt-2 text-3xl font-semibold text-white sm:text-4xl">
            Book Your Nainital Stay Direct
          </h1>
        </div>
      </section>
      <AipanBorderStrip />

      <section className="bg-mist py-10 sm:py-14">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <Suspense
            fallback={
              <div className="rounded-sm border border-ink/15 bg-mist-surface p-8 text-center text-sm text-ink/75">
                Loading live availability and rate calculator…
              </div>
            }
          >
            <BookingFlowClient />
          </Suspense>
        </div>
      </section>
    </>
  );
}
