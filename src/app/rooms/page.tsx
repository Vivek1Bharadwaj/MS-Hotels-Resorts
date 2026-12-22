import Link from "next/link";
import { AipanBorderStrip } from "@/components/AipanMotif";
import { JsonLd } from "@/components/JsonLd";
import { RoomsRateExplorer } from "@/components/RoomsRateExplorer";
import { RESORT_INFO, ROOMS } from "@/config/resort";
import { buildBreadcrumbJsonLd, buildHotelRoomJsonLd, buildPageMetadata } from "@/lib/seo";

export const metadata = buildPageMetadata({
  title: "Rooms & Rates in Mallital, Nainital",
  description:
    "Explore Deluxe Mountain View, Premium Lake View, Family Suite, and Royal Lake Suite at MS Hotels and Resort — a lake view hotel in Nainital with transparent GST slabs.",
  path: "/rooms",
  image: "/images/room-premium-lake.webp",
});

export default function RoomsPage() {
  return (
    <>
      <JsonLd
        data={buildBreadcrumbJsonLd([
          { name: "Home", path: "/" },
          { name: "Rooms & Rates", path: "/rooms" },
        ])}
      />
      {ROOMS.map((r) => (
        <JsonLd key={r.id} data={buildHotelRoomJsonLd(r)} />
      ))}

      <section className="bg-lake py-12 text-mist sm:py-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <p className="text-xs font-semibold uppercase tracking-widest text-gold">
            Accommodation · {RESORT_INFO.name}
          </p>
          <h1 className="font-display mt-2 text-4xl font-semibold text-white sm:text-5xl">
            Rooms &amp; Direct Tariffs
          </h1>
          <p className="mt-3 max-w-2xl text-base text-mist/85">
            20 clean, comfortable rooms overlooking deodar hills and Naini Lake. Check-in{" "}
            {RESORT_INFO.checkInTime} · Check-out {RESORT_INFO.checkOutTime}. Use code{" "}
            <strong className="text-gold">DIRECT10</strong> for 10% off room charges.
          </p>
        </div>
      </section>
      <AipanBorderStrip />

      <section className="bg-mist py-12 sm:py-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <RoomsRateExplorer />

          <div className="mt-12 rounded-sm border border-lake/20 bg-lake p-6 text-mist sm:flex sm:items-center sm:justify-between">
            <div>
              <h2 className="font-display text-2xl font-semibold text-white">
                Planning a family holiday or group trip?
              </h2>
              <p className="mt-1 text-sm text-mist/85">
                Book multiple rooms together in one reservation or choose a curated package with
                Kathgodam pickup included.
              </p>
            </div>
            <div className="mt-4 flex gap-3 sm:mt-0">
              <Link
                href="/packages"
                className="inline-flex min-h-[44px] items-center rounded-sm border border-gold px-4 text-sm font-semibold text-gold hover:bg-gold hover:text-ink"
              >
                View Packages
              </Link>
              <Link
                href="/book"
                className="inline-flex min-h-[44px] items-center rounded-sm bg-geru px-5 text-sm font-semibold text-white hover:bg-geru/90"
              >
                Check Dates
              </Link>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
