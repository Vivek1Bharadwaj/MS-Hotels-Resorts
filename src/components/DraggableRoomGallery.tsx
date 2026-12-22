"use client";

import Image from "next/image";
import Link from "next/link";
import { useRef, useState } from "react";
import { ROOMS } from "@/config/resort";
import { formatInr } from "@/lib/booking-engine";

export function DraggableRoomGallery() {
  const trackRef = useRef<HTMLDivElement | null>(null);
  const [dragging, setDragging] = useState(false);
  const dragState = useRef({ startX: 0, scrollLeft: 0 });

  const scrollByCard = (dir: -1 | 1) => {
    const el = trackRef.current;
    if (!el) return;
    el.scrollBy({ left: dir * 340, behavior: "smooth" });
  };

  const onPointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    const el = trackRef.current;
    if (!el) return;
    // Do not intercept link/button clicks
    if ((e.target as HTMLElement).closest("a, button")) return;
    setDragging(true);
    dragState.current = {
      startX: e.clientX,
      scrollLeft: el.scrollLeft,
    };
  };

  const onPointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!dragging || !trackRef.current) return;
    const dx = e.clientX - dragState.current.startX;
    trackRef.current.scrollLeft = dragState.current.scrollLeft - dx;
  };

  const stopDrag = () => setDragging(false);

  return (
    <section aria-labelledby="room-gallery-heading" className="bg-mist py-14 sm:py-16">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="text-xs font-semibold uppercase tracking-widest text-geru">
              20 Rooms &amp; Suites · Mallital
            </p>
            <h2 id="room-gallery-heading" className="font-display mt-1 text-3xl font-semibold text-lake sm:text-4xl">
              Rooms tailored for mountain rest
            </h2>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => scrollByCard(-1)}
              aria-label="Scroll rooms left"
              className="inline-flex min-h-[44px] min-w-[44px] items-center justify-center rounded-sm border border-ink/20 bg-mist-surface text-ink hover:border-lake"
            >
              ←
            </button>
            <button
              type="button"
              onClick={() => scrollByCard(1)}
              aria-label="Scroll rooms right"
              className="inline-flex min-h-[44px] min-w-[44px] items-center justify-center rounded-sm border border-ink/20 bg-mist-surface text-ink hover:border-lake"
            >
              →
            </button>
            <Link
              href="/rooms"
              className="ml-1 inline-flex min-h-[44px] items-center rounded-sm border border-lake px-4 text-sm font-semibold text-lake hover:bg-lake hover:text-white"
            >
              Compare All Rooms
            </Link>
          </div>
        </div>

        <p className="mt-2 text-xs text-ink/70">
          Drag sideways or use arrows to browse rooms. Representative photography shown.
        </p>

        <div
          ref={trackRef}
          onPointerDown={onPointerDown}
          onPointerMove={onPointerMove}
          onPointerUp={stopDrag}
          onPointerCancel={stopDrag}
          onPointerLeave={stopDrag}
          className={`mt-6 flex snap-x snap-mandatory gap-5 overflow-x-auto pb-4 select-none ${
            dragging ? "cursor-grabbing" : "cursor-grab"
          }`}
        >
          {ROOMS.map((room) => (
            <article
              key={room.id}
              className="flex w-[84vw] max-w-[360px] shrink-0 snap-start flex-col overflow-hidden rounded-sm border border-ink/12 bg-mist-surface shadow-sm transition-transform duration-300 hover:-translate-y-0.5 sm:w-[340px]"
            >
              <div className="relative aspect-[4/3] w-full overflow-hidden bg-lake/10">
                <Image
                  src={room.image}
                  alt={room.imageAlt}
                  fill
                  sizes="(max-width: 640px) 84vw, 340px"
                  className="pointer-events-none object-cover"
                />
                <span className="absolute left-3 top-3 rounded-sm bg-lake/90 px-2.5 py-1 text-xs font-semibold text-mist">
                  {room.totalInventory} rooms
                </span>
              </div>

              <div className="flex flex-1 flex-col justify-between p-5">
                <div>
                  <p className="text-xs font-semibold uppercase tracking-wide text-deodar">
                    {room.shortTag}
                  </p>
                  <h3 className="font-display mt-1 text-2xl font-semibold text-ink">
                    {room.name}
                  </h3>
                  <p className="mt-1.5 text-sm text-ink/80">{room.summary}</p>
                  <p className="mt-3 text-xs font-medium text-ink/75">
                    Capacity: {room.capacityLabel}
                  </p>
                </div>

                <div className="mt-5 flex items-center justify-between border-t border-ink/10 pt-4">
                  <div>
                    <span className="font-display text-xl font-semibold text-lake">
                      {formatInr(room.ratePerNight)}
                    </span>
                    <span className="ml-1 text-xs text-ink/70">/ night + GST</span>
                  </div>
                  <div className="flex gap-2">
                    <Link
                      href={`/rooms/${room.slug}`}
                      className="inline-flex min-h-[40px] items-center rounded-sm border border-ink/20 px-3 text-xs font-semibold text-ink hover:border-lake"
                    >
                      Details
                    </Link>
                    <Link
                      href={`/book?room=${room.slug}`}
                      className="inline-flex min-h-[40px] items-center rounded-sm bg-geru px-3 text-xs font-semibold text-white hover:bg-geru/90"
                    >
                      Book
                    </Link>
                  </div>
                </div>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
