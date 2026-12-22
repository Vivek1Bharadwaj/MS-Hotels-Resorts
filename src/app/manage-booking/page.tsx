import { Suspense } from "react";
import { AipanBorderStrip } from "@/components/AipanMotif";
import { JsonLd } from "@/components/JsonLd";
import { ManageBookingClient } from "@/components/ManageBookingClient";
import { buildBreadcrumbJsonLd, buildPageMetadata } from "@/lib/seo";

export const metadata = buildPageMetadata({
  title: "Manage or Cancel Booking",
  description:
    "Look up your MS Hotels and Resort Nainital reservation by Booking ID and phone number to print a receipt or cancel.",
  path: "/manage-booking",
});

export default function ManageBookingPage() {
  return (
    <>
      <JsonLd
        data={buildBreadcrumbJsonLd([
          { name: "Home", path: "/" },
          { name: "Manage Booking", path: "/manage-booking" },
        ])}
      />
      <section className="bg-lake py-10 text-mist">
        <div className="mx-auto max-w-4xl px-4 sm:px-6">
          <p className="text-xs font-semibold uppercase tracking-widest text-gold">
            Self-Service Reservation Desk
          </p>
          <h1 className="font-display mt-2 text-3xl font-semibold text-white sm:text-4xl">
            Manage or Cancel Booking
          </h1>
          <p className="mt-2 text-sm text-mist/85">
            Free cancellation up to 7 days before check-in; otherwise one night&apos;s room charge
            applies.
          </p>
        </div>
      </section>
      <AipanBorderStrip />

      <section className="bg-mist py-10 sm:py-14">
        <div className="px-4 sm:px-6">
          <Suspense
            fallback={
              <div className="mx-auto max-w-3xl rounded-sm border border-ink/15 bg-mist-surface p-6 text-sm text-ink/75">
                Loading booking lookup…
              </div>
            }
          >
            <ManageBookingClient />
          </Suspense>
        </div>
      </section>
    </>
  );
}
