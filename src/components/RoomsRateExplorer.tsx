"use client";

import Image from "next/image";
import Link from "next/link";
import { useState, useSyncExternalStore } from "react";
import { PRICING_RULES, ROOMS } from "@/config/resort";
import { formatInr } from "@/lib/booking-engine";
import {
  getCachedDemoState,
  getServerDemoSnapshot,
  subscribeStore,
} from "@/lib/booking-store";

type RateMode = "weekday" | "weekend" | "peak" | "peak-weekend";

const RATE_MODES: Array<{ id: RateMode; label: string; pct: number; desc: string }> = [
  { id: "weekday", label: "Standard Weekday", pct: 0, desc: "Sun–Thu outside peak season" },
  { id: "weekend", label: "Weekend (Fri/Sat +15%)", pct: 0.15, desc: "Friday & Saturday nights" },
  { id: "peak", label: "Peak Season (+25%)", pct: 0.25, desc: "15 Apr–30 Jun & 24 Dec–2 Jan" },
  { id: "peak-weekend", label: "Peak Weekend (+40%)", pct: 0.4, desc: "Fri/Sat during peak dates" },
];

export function RoomsRateExplorer() {
  const [mode, setMode] = useState<RateMode>("weekday");
  const [applyDirect10, setApplyDirect10] = useState(false);
  const storeState = useSyncExternalStore(
    subscribeStore,
    getCachedDemoState,
    getServerDemoSnapshot
  );
  const rateOverrides = storeState.rateOverrides;

  const currentMode = RATE_MODES.find((m) => m.id === mode) ?? RATE_MODES[0];

  return (
    <div>
      {/* Pricing Transparency Bar */}
      <div className="rounded-sm border border-lake/15 bg-mist-surface p-4 sm:p-5">
        <div className="flex flex-col justify-between gap-4 lg:flex-row lg:items-center">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-geru">
              Transparent Rate &amp; GST Preview
            </p>
            <p className="mt-0.5 text-sm text-ink/85">
              Compare live weekday, Fri/Sat (+15%), and peak season (+25%) tariffs before booking.
              GST is <strong>5%</strong> if net room-night tariff is ≤ ₹7,500, and{" "}
              <strong>18%</strong> above ₹7,500.
            </p>
          </div>

          <label className="inline-flex min-h-[44px] cursor-pointer items-center gap-2.5 rounded-sm border border-geru/30 bg-white px-3.5 py-2 text-sm font-semibold text-ink">
            <input
              type="checkbox"
              checked={applyDirect10}
              onChange={(e) => setApplyDirect10(e.target.checked)}
              className="h-4 w-4 accent-geru"
            />
            Preview with {PRICING_RULES.couponCode} (-10%)
          </label>
        </div>

        <div className="mt-4 flex flex-wrap gap-2" role="group" aria-label="Rate season preview">
          {RATE_MODES.map((m) => {
            const active = m.id === mode;
            return (
              <button
                key={m.id}
                type="button"
                aria-pressed={active}
                onClick={() => setMode(m.id)}
                className={`min-h-[40px] rounded-sm border px-3.5 py-1.5 text-xs font-semibold transition-colors ${
                  active
                    ? "border-lake bg-lake text-white"
                    : "border-ink/20 bg-white text-ink hover:border-lake"
                }`}
              >
                {m.label}
              </button>
            );
          })}
        </div>
        <p className="mt-2 text-xs text-ink/70">
          Showing: <strong>{currentMode.desc}</strong>
          {applyDirect10 ? " with 10% DIRECT10 discount applied" : ""}. Extra bed optional at
          ₹1,000/night (+1 guest).
        </p>
      </div>

      {/* Room Cards */}
      <div className="mt-8 grid gap-8 md:grid-cols-2">
        {ROOMS.map((room) => {
          const base = rateOverrides?.[room.id] ?? room.ratePerNight;
          const surcharge = Math.round(base * currentMode.pct);
          const gross = base + surcharge;
          const discount = applyDirect10 ? Math.round(gross * PRICING_RULES.couponDiscountPct) : 0;
          const netNight = gross - discount;
          const gstRate = netNight <= PRICING_RULES.gstThresholdInr ? 5 : 18;
          const gstAmt = Math.round(netNight * (gstRate / 100));

          return (
            <article
              key={room.id}
              className="flex flex-col overflow-hidden rounded-sm border border-ink/12 bg-mist-surface shadow-sm"
            >
              <div className="relative aspect-[4/3] w-full overflow-hidden bg-lake/10">
                <Image
                  src={room.image}
                  alt={room.imageAlt}
                  fill
                  sizes="(max-width: 768px) 100vw, 50vw"
                  className="object-cover"
                />
                <div className="absolute inset-x-0 bottom-0 flex items-center justify-between bg-gradient-to-t from-ink/85 to-transparent px-4 py-3 text-xs text-white">
                  <span>{room.viewLabel}</span>
                  <span className="rounded-sm bg-gold px-2 py-0.5 font-semibold text-ink">
                    {room.totalInventory} rooms
                  </span>
                </div>
              </div>

              <div className="flex flex-1 flex-col justify-between p-6">
                <div>
                  <div className="flex flex-wrap items-baseline justify-between gap-2">
                    <h2 className="font-display text-2xl font-semibold text-lake">{room.name}</h2>
                    <span className="text-xs font-medium text-deodar">{room.sizeSqFt} sq.ft · {room.bedType}</span>
                  </div>
                  <p className="mt-2 text-sm text-ink/85">{room.description}</p>

                  <ul className="mt-4 grid grid-cols-1 gap-1.5 text-xs text-ink/80 sm:grid-cols-2">
                    {room.amenities.slice(0, 4).map((am) => (
                      <li key={am} className="flex items-start gap-1.5">
                        <span aria-hidden="true" className="text-geru">•</span>
                        <span>{am}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="mt-6 border-t border-ink/12 pt-4">
                  <div className="flex flex-wrap items-end justify-between gap-3">
                    <div>
                      <p className="text-xs text-ink/70">Capacity: {room.capacityLabel}</p>
                      <div className="mt-1 flex items-baseline gap-2">
                        <span className="font-display text-2xl font-semibold text-lake">
                          {formatInr(netNight)}
                        </span>
                        {applyDirect10 && (
                          <span className="text-xs text-ink/55 line-through">{formatInr(gross)}</span>
                        )}
                        <span className="text-xs text-ink/75">/ night</span>
                      </div>
                      <p className="text-xs text-deodar font-medium">
                        + {formatInr(gstAmt)} GST ({gstRate}% slab)
                      </p>
                    </div>

                    <div className="flex gap-2">
                      <Link
                        href={`/rooms/${room.slug}`}
                        className="inline-flex min-h-[44px] items-center rounded-sm border border-lake px-4 text-sm font-semibold text-lake hover:bg-lake hover:text-white"
                      >
                        View Room
                      </Link>
                      <Link
                        href={`/book?room=${room.slug}`}
                        className="inline-flex min-h-[44px] items-center rounded-sm bg-geru px-4 text-sm font-semibold text-white hover:bg-geru/90"
                      >
                        Book Direct
                      </Link>
                    </div>
                  </div>
                </div>
              </div>
            </article>
          );
        })}
      </div>
    </div>
  );
}
