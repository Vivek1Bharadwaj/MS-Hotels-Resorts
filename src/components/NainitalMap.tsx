"use client";

import { useState } from "react";
import { NAINITAL_ATTRACTIONS } from "@/config/resort";

export function NainitalMap() {
  const [selectedId, setSelectedId] = useState<string>(NAINITAL_ATTRACTIONS[0].id);
  const selected =
    NAINITAL_ATTRACTIONS.find((a) => a.id === selectedId) ?? NAINITAL_ATTRACTIONS[0];

  return (
    <div className="grid gap-6 lg:grid-cols-12">
      <div className="lg:col-span-7">
        <div className="relative overflow-hidden rounded-sm border border-lake/20 bg-lake p-4 text-mist shadow-md">
          <div className="mb-3 flex flex-wrap items-center justify-between gap-2 text-xs">
            <span className="font-semibold uppercase tracking-wider text-gold">
              Mallital &amp; Naini Lake Walking Map (No API Key)
            </span>
            <span className="text-mist/75">Click any pin to inspect distance</span>
          </div>

          <div className="relative aspect-[16/10] w-full overflow-hidden rounded-sm bg-[#163d45]">
            <svg
              viewBox="0 0 800 500"
              className="h-full w-full"
              role="img"
              aria-label="Illustrated Nainital landmark map centered on Naini Lake and MS Hotels in Mallital"
            >
              {/* Contour hills */}
              <path
                d="M0 160 Q180 90 410 135 T800 110 L800 0 L0 0 Z"
                fill="#1F4D3A"
                fillOpacity="0.45"
              />
              <path
                d="M0 440 Q240 360 470 420 T800 390 L800 500 L0 500 Z"
                fill="#1F4D3A"
                fillOpacity="0.55"
              />

              {/* Crescent Naini Lake */}
              <path
                d="M210 240 C260 195 430 185 565 245 C610 265 615 315 545 325 C430 340 275 315 215 280 C190 268 190 252 210 240 Z"
                fill="#0D282E"
                stroke="#D9A441"
                strokeOpacity="0.4"
                strokeWidth="2"
              />
              <text x="370" y="272" fill="#E9EEF0" fillOpacity="0.7" fontSize="15" fontWeight="600">
                Naini Lake
              </text>

              {/* Mall Road & Thandi Sadak paths */}
              <path
                d="M235 205 Q410 175 585 240"
                stroke="#E9EEF0"
                strokeOpacity="0.55"
                strokeWidth="3"
                strokeDasharray="6 5"
                fill="none"
              />
              <text x="415" y="182" fill="#E9EEF0" fontSize="11">
                Mall Road (Walkable)
              </text>

              {/* Highway route note */}
              <text x="580" y="458" fill="#D9A441" fontSize="12" fontWeight="600">
                To Kathgodam (35 km) / Pantnagar (70 km) →
              </text>

              {/* MS Hotels Location Pin */}
              <g transform="translate(310, 145)">
                <circle cx="0" cy="0" r="14" fill="#9A3B26" stroke="#FFFFFF" strokeWidth="2.5" />
                <circle cx="0" cy="0" r="4" fill="#D9A441" />
                <rect x="18" y="-14" width="128" height="26" rx="3" fill="#16201E" fillOpacity="0.92" />
                <text x="26" y="4" fill="#FFFFFF" fontSize="12" fontWeight="700">
                  MS Hotels (Mallital)
                </text>
              </g>
            </svg>

            {/* Interactive keyboard-accessible pin buttons */}
            {NAINITAL_ATTRACTIONS.map((item) => {
              const active = item.id === selected.id;
              const shortLabel = item.name.split(" (")[0].split(" &")[0];
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setSelectedId(item.id)}
                  aria-pressed={active}
                  style={{ left: `${item.x}%`, top: `${item.y}%` }}
                  className={`absolute min-h-[26px] min-w-[26px] -translate-x-1/2 -translate-y-1/2 rounded-sm border px-2 py-1 text-[11px] font-semibold shadow-md transition-transform ${
                    active
                      ? "z-20 scale-105 border-white bg-gold text-ink"
                      : "z-10 border-gold/60 bg-ink/90 text-mist hover:bg-geru hover:text-white"
                  }`}
                >
                  {shortLabel}
                </button>
              );
            })}
          </div>

          <div className="mt-3 flex flex-wrap items-center justify-between gap-3 text-xs">
            <span className="text-mist/85">
              Coordinates ref: Mallital, Nainital (29.3919° N, 79.4542° E)
            </span>
            <div className="flex gap-3">
              <a
                href="https://www.openstreetmap.org/?mlat=29.3919&mlon=79.4542#map=15/29.3919/79.4542"
                target="_blank"
                rel="noopener noreferrer"
                className="font-semibold text-gold underline underline-offset-2"
              >
                OpenStreetMap ↗
              </a>
              <a
                href="https://www.google.com/maps/search/?api=1&query=Mallital+Nainital+Uttarakhand+263001"
                target="_blank"
                rel="noopener noreferrer"
                className="font-semibold text-mist underline underline-offset-2 hover:text-gold"
              >
                Google Maps ↗
              </a>
            </div>
          </div>
        </div>
      </div>

      <div className="flex flex-col justify-between rounded-sm border border-ink/12 bg-mist-surface p-5 lg:col-span-5">
        <div>
          <span className="inline-block rounded-sm bg-deodar px-2.5 py-0.5 text-xs font-semibold text-white">
            {selected.category} · {selected.distance}
          </span>
          <h3 className="font-display mt-3 text-2xl font-semibold text-lake">
            {selected.name}
          </h3>
          <p className="mt-2 text-sm text-ink/85">{selected.summary}</p>
          <p className="mt-3 rounded-sm border-l-4 border-geru bg-mist px-3 py-2 text-xs text-ink/85">
            <strong>Local Desk Tip:</strong> {selected.tip}
          </p>
        </div>

        <div className="mt-5 grid grid-cols-2 gap-2 border-t border-ink/10 pt-4 text-xs">
          {NAINITAL_ATTRACTIONS.map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => setSelectedId(item.id)}
              className={`min-h-[40px] rounded-sm border px-2.5 py-1.5 text-left font-medium transition-colors ${
                item.id === selected.id
                  ? "border-lake bg-lake text-white"
                  : "border-ink/15 bg-white text-ink hover:border-lake"
              }`}
            >
              {item.name.split(" (")[0]}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
