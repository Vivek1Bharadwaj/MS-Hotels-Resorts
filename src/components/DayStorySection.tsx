"use client";

import Image from "next/image";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useEffect, useRef, useState } from "react";
import { DAY_STORY_CHAPTERS } from "@/config/resort";

gsap.registerPlugin(ScrollTrigger);

export function DayStorySection() {
  const containerRef = useRef<HTMLElement | null>(null);
  const [activeIndex, setActiveIndex] = useState(0);

  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;

    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const isDesktop = window.innerWidth >= 1024;
    if (reduced || !isDesktop) return;

    const ctx = gsap.context(() => {
      ScrollTrigger.create({
        trigger: el,
        start: "top top+=72",
        end: "+=1600",
        pin: true,
        scrub: 0.4,
        onUpdate: (self) => {
          const idx = Math.min(
            DAY_STORY_CHAPTERS.length - 1,
            Math.floor(self.progress * DAY_STORY_CHAPTERS.length)
          );
          setActiveIndex(idx);
        },
      });
    }, el);

    return () => ctx.revert();
  }, []);

  const current = DAY_STORY_CHAPTERS[activeIndex] ?? DAY_STORY_CHAPTERS[0];

  return (
    <section
      ref={containerRef}
      aria-labelledby="day-story-heading"
      className="relative overflow-hidden py-14 text-mist sm:py-16"
      style={{
        background: `linear-gradient(155deg, ${current.skyFrom} 0%, ${current.skyTo} 100%)`,
      }}
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col justify-between gap-4 border-b border-mist/20 pb-6 md:flex-row md:items-end">
          <div>
            <p className="text-xs font-semibold uppercase tracking-widest text-gold">
              Scroll Story · Dawn to Starlight
            </p>
            <h2 id="day-story-heading" className="font-display mt-2 text-3xl font-semibold text-white sm:text-4xl">
              A day at MS Hotels
            </h2>
          </div>
          <p className="max-w-md text-sm text-mist/85">
            From early ginger chai overlooking Naini Lake to a warm bonfire beneath deodars, follow
            the rhythm of a relaxed Nainital day.
          </p>
        </div>

        <div className="mt-8 grid items-center gap-8 lg:grid-cols-12">
          <div className="space-y-3 lg:col-span-5">
            {DAY_STORY_CHAPTERS.map((chap, idx) => {
              const active = idx === activeIndex;
              return (
                <button
                  key={chap.id}
                  type="button"
                  onClick={() => setActiveIndex(idx)}
                  aria-current={active ? "step" : undefined}
                  className={`w-full rounded-sm border p-4 text-left transition-all ${
                    active
                      ? "border-gold bg-lake/80 text-white shadow-lg"
                      : "border-mist/15 bg-black/15 text-mist/80 hover:border-mist/40"
                  }`}
                >
                  <p className="text-xs font-semibold uppercase tracking-wider text-gold">
                    {chap.time}
                  </p>
                  <h3 className="font-display mt-1 text-xl font-semibold text-white">
                    {chap.title}
                  </h3>
                  <p className="mt-1.5 text-sm leading-relaxed text-mist/85">{chap.body}</p>
                </button>
              );
            })}
          </div>

          <div className="lg:col-span-7">
            <div className="relative aspect-[4/3] w-full overflow-hidden rounded-sm border border-gold/30 bg-ink/40 shadow-2xl">
              <Image
                src={current.image}
                alt={current.title}
                fill
                sizes="(max-width: 1024px) 100vw, 58vw"
                className="object-cover transition-opacity duration-500"
              />
              <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-ink/90 via-ink/50 to-transparent p-5">
                <p className="text-xs font-semibold uppercase tracking-wider text-gold">
                  {current.time}
                </p>
                <p className="font-display mt-1 text-2xl font-semibold text-white">
                  {current.title}
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
