"use client";

import Image from "next/image";
import { useEffect, useState } from "react";
import { GALLERY_ITEMS, RESORT_INFO } from "@/config/resort";

const CATEGORIES = ["All", "Lake & Views", "Rooms & Suites", "Dining & Evenings", "Weddings & Courtyard"];

export function GalleryGrid() {
  const [category, setCategory] = useState("All");
  const [lightboxIdx, setLightboxIdx] = useState<number | null>(null);

  const visible =
    category === "All"
      ? [...GALLERY_ITEMS]
      : GALLERY_ITEMS.filter((item) => item.category === category);

  useEffect(() => {
    if (lightboxIdx === null) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setLightboxIdx(null);
      if (e.key === "ArrowRight") setLightboxIdx((i) => (i === null ? null : (i + 1) % visible.length));
      if (e.key === "ArrowLeft")
        setLightboxIdx((i) => (i === null ? null : (i - 1 + visible.length) % visible.length));
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [lightboxIdx, visible.length]);

  const activeItem = lightboxIdx !== null ? visible[lightboxIdx] : null;

  return (
    <div>
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex flex-wrap gap-2" role="group" aria-label="Filter photo gallery">
          {CATEGORIES.map((cat) => (
            <button
              key={cat}
              type="button"
              aria-pressed={category === cat}
              onClick={() => {
                setCategory(cat);
                setLightboxIdx(null);
              }}
              className={`min-h-[40px] rounded-sm border px-3.5 py-1.5 text-xs font-semibold transition-colors ${
                category === cat
                  ? "border-lake bg-lake text-white"
                  : "border-ink/20 bg-mist-surface text-ink hover:border-lake"
              }`}
            >
              {cat}
            </button>
          ))}
        </div>
        <p className="text-xs text-ink/70">{RESORT_INFO.imageCreditNote}</p>
      </div>

      <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {visible.map((item, idx) => (
          <button
            key={item.id}
            type="button"
            onClick={() => setLightboxIdx(idx)}
            className="group overflow-hidden rounded-sm border border-ink/12 bg-mist-surface text-left shadow-sm transition-transform hover:-translate-y-0.5"
          >
            <div className="relative aspect-[4/3] w-full overflow-hidden bg-lake/10">
              <Image
                src={item.image}
                alt={item.title}
                fill
                sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
                className="object-cover transition-transform duration-500 group-hover:scale-105"
              />
              <span className="absolute left-3 top-3 rounded-sm bg-ink/80 px-2 py-0.5 text-[11px] font-medium text-mist">
                {item.category}
              </span>
            </div>
            <div className="p-4">
              <h2 className="font-display text-lg font-semibold text-lake">{item.title}</h2>
              <p className="mt-1 text-xs text-ink/75">{item.caption}</p>
            </div>
          </button>
        ))}
      </div>

      {activeItem && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={activeItem.title}
          className="fixed inset-0 z-50 flex items-center justify-center bg-ink/90 p-4 backdrop-blur-sm"
          onClick={() => setLightboxIdx(null)}
        >
          <div
            className="relative w-full max-w-4xl overflow-hidden rounded-sm border border-gold/40 bg-lake text-mist shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between border-b border-mist/15 px-4 py-3">
              <div>
                <p className="text-xs uppercase tracking-wider text-gold">{activeItem.category}</p>
                <h3 className="font-display text-xl font-semibold text-white">{activeItem.title}</h3>
              </div>
              <button
                type="button"
                aria-label="Close lightbox"
                onClick={() => setLightboxIdx(null)}
                className="inline-flex min-h-[40px] min-w-[40px] items-center justify-center rounded-sm border border-mist/30 text-lg text-white hover:bg-mist/10"
              >
                ×
              </button>
            </div>

            <div className="relative aspect-[16/10] w-full bg-ink">
              <Image
                src={activeItem.image}
                alt={activeItem.title}
                fill
                sizes="(max-width: 1024px) 100vw, 896px"
                className="object-contain"
              />
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3 px-4 py-3 text-sm">
              <p className="text-mist/85">{activeItem.caption}</p>
              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={() =>
                    setLightboxIdx((i) =>
                      i === null ? 0 : (i - 1 + visible.length) % visible.length
                    )
                  }
                  className="min-h-[40px] rounded-sm border border-mist/30 px-3 text-xs font-semibold hover:bg-mist/10"
                >
                  ← Previous
                </button>
                <button
                  type="button"
                  onClick={() =>
                    setLightboxIdx((i) => (i === null ? 0 : (i + 1) % visible.length))
                  }
                  className="min-h-[40px] rounded-sm border border-mist/30 px-3 text-xs font-semibold hover:bg-mist/10"
                >
                  Next →
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
