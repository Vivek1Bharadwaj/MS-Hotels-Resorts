"use client";

import Image from "next/image";
import Link from "next/link";
import { gsap } from "gsap";
import { useEffect, useRef } from "react";
import { BookingBar } from "@/components/BookingBar";

export function HeroSection() {
  const rootRef = useRef<HTMLElement | null>(null);

  useEffect(() => {
    const el = rootRef.current;
    if (!el) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const ctx = gsap.context(() => {
      // Mist gently clears & ridges drift within 1.5s without hiding content
      gsap.fromTo(
        ".hero-mist",
        { opacity: 0.72, y: 0 },
        { opacity: 0.22, y: -14, duration: 1.4, ease: "power2.out" }
      );
      gsap.fromTo(
        ".hero-headline",
        { opacity: 0.85, y: 12 },
        { opacity: 1, y: 0, duration: 0.9, ease: "power2.out" }
      );
    }, el);

    return () => ctx.revert();
  }, []);

  return (
    <section
      ref={rootRef}
      aria-label="Welcome to MS Hotels and Resort"
      className="relative overflow-hidden bg-lake text-mist"
    >
      {/* Background photographic vista */}
      <div className="absolute inset-0">
        <Image
          src="/images/hero-naini-dawn.webp"
          alt="Calm Naini Lake at dawn viewed from a stone terrace surrounded by deodar hills in Nainital"
          fill
          priority
          sizes="100vw"
          className="object-cover object-center opacity-55"
        />
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-gradient-to-b from-lake/75 via-lake/50 to-lake/95"
        />
      </div>

      {/* Layered mountain ridge + lake reflection SVG artwork */}
      <svg
        aria-hidden="true"
        viewBox="0 0 1440 360"
        preserveAspectRatio="none"
        className="pointer-events-none absolute inset-x-0 bottom-0 h-44 w-full opacity-55 sm:h-60"
      >
        <path
          d="M0 190 L180 120 L340 165 L560 90 L760 155 L980 85 L1210 145 L1440 105 L1440 360 L0 360 Z"
          fill="#1F4D3A"
          fillOpacity="0.45"
        />
        <path
          d="M0 240 L240 175 L460 225 L690 155 L940 215 L1180 165 L1440 205 L1440 360 L0 360 Z"
          fill="#12343B"
          fillOpacity="0.85"
        />
        {/* Soft lake shimmer lines */}
        <line x1="360" y1="295" x2="640" y2="295" stroke="#D9A441" strokeOpacity="0.35" strokeWidth="1.5" />
        <line x1="480" y1="312" x2="860" y2="312" stroke="#E9EEF0" strokeOpacity="0.25" strokeWidth="1.2" />
        <line x1="620" y1="328" x2="1040" y2="328" stroke="#D9A441" strokeOpacity="0.3" strokeWidth="1" />
      </svg>

      {/* Lightweight mist veil (compositor-friendly opacity only) */}
      <div
        aria-hidden="true"
        className="hero-mist pointer-events-none absolute inset-x-0 top-12 h-40 bg-gradient-to-b from-mist/25 via-mist/5 to-transparent"
      />

      <div className="relative mx-auto max-w-7xl px-4 pb-10 pt-10 sm:px-6 sm:pb-14 sm:pt-14 lg:px-8 lg:pb-16 lg:pt-16">
        <div className="max-w-3xl">
          <p className="inline-flex items-center gap-2 rounded-sm border border-gold/40 bg-lake/80 px-3 py-1 text-xs font-semibold uppercase tracking-widest text-gold">
            Mallital · Nainital · 2,084 m
          </p>

          <h1 className="hero-headline font-display mt-4 text-4xl font-semibold leading-tight text-white sm:text-5xl lg:text-6xl">
            Naini Lake at dawn. Warm Kumaoni stays in Mallital.
          </h1>

          <p className="mt-4 max-w-2xl text-base text-mist/90 sm:text-lg">
            A welcoming lake view resort in Nainital for family holidays, quiet weekend breaks, and
            honeymoon stays — four minutes from the Mallital boat stand, with homestyle Kumaoni food
            and honest direct rates.
          </p>

          <div className="mt-6 flex flex-wrap items-center gap-4">
            <Link
              href="/rooms"
              className="inline-flex min-h-[44px] items-center rounded-sm bg-gold px-5 py-2.5 text-sm font-semibold text-ink transition-colors hover:bg-gold/90"
            >
              Explore Rooms &amp; Rates
            </Link>
            <span className="text-sm text-mist/85">
              Direct code <strong className="text-gold">DIRECT10</strong> saves 10% on room charges
            </span>
          </div>
        </div>

        <div className="mt-8 sm:mt-10">
          <BookingBar />
        </div>
      </div>
    </section>
  );
}
