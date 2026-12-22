import { AipanBorderStrip } from "@/components/AipanMotif";
import { GalleryGrid } from "@/components/GalleryGrid";
import { JsonLd } from "@/components/JsonLd";
import { buildBreadcrumbJsonLd, buildPageMetadata } from "@/lib/seo";

export const metadata = buildPageMetadata({
  title: "Photo Gallery — Rooms, Naini Lake & Dining",
  description:
    "Browse representative views of MS Hotels and Resort rooms, Naini Lake mist, Kumaoni dining, and evening celebrations in Mallital, Nainital.",
  path: "/gallery",
  image: "/images/hero-naini-dawn.webp",
});

export default function GalleryPage() {
  return (
    <>
      <JsonLd
        data={buildBreadcrumbJsonLd([
          { name: "Home", path: "/" },
          { name: "Gallery", path: "/gallery" },
        ])}
      />

      <section className="bg-lake py-12 text-mist sm:py-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <p className="text-xs font-semibold uppercase tracking-widest text-gold">
            Visual Tour · Mallital, Nainital
          </p>
          <h1 className="font-display mt-2 text-4xl font-semibold text-white sm:text-5xl">
            Hotel &amp; Nainital Photo Gallery
          </h1>
          <p className="mt-3 max-w-2xl text-base text-mist/85">
            Click any photograph to open the fullscreen lightbox. Use left/right arrow keys or
            Escape to close.
          </p>
        </div>
      </section>
      <AipanBorderStrip />

      <section className="bg-mist py-12 sm:py-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <GalleryGrid />
        </div>
      </section>
    </>
  );
}
