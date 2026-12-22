"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState, useSyncExternalStore } from "react";
import { RESORT_INFO } from "@/config/resort";

const NAV_LINKS = [
  { href: "/rooms", label: "Rooms" },
  { href: "/packages", label: "Packages" },
  { href: "/dining", label: "Dining" },
  { href: "/weddings", label: "Weddings" },
  { href: "/explore-nainital", label: "Nainital" },
  { href: "/gallery", label: "Gallery" },
  { href: "/about", label: "About" },
  { href: "/contact", label: "Contact" },
];

const DEMO_STRIP_EVENT = "ms-demo-strip-change";

function subscribeDemoStrip(cb: () => void) {
  if (typeof window === "undefined") return () => {};
  window.addEventListener(DEMO_STRIP_EVENT, cb);
  return () => window.removeEventListener(DEMO_STRIP_EVENT, cb);
}

function getDemoStripHidden() {
  if (typeof window === "undefined") return false;
  try {
    return window.sessionStorage.getItem("ms_hide_demo_strip") === "1";
  } catch {
    return false;
  }
}

export function SiteHeader({ demoMode }: { demoMode: boolean }) {
  const pathname = usePathname();
  const [menuOpen, setMenuOpen] = useState(false);
  const hideDemoStrip = useSyncExternalStore(
    subscribeDemoStrip,
    getDemoStripHidden,
    () => false
  );

  useEffect(() => {
    if (!menuOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setMenuOpen(false);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [menuOpen]);

  const toggleDemoStrip = () => {
    try {
      window.sessionStorage.setItem("ms_hide_demo_strip", hideDemoStrip ? "0" : "1");
      window.dispatchEvent(new CustomEvent(DEMO_STRIP_EVENT));
    } catch {
      // ignore
    }
  };

  return (
    <header className="no-print sticky top-0 z-40 border-b border-ink/10 bg-mist/95 backdrop-blur-md">
      {demoMode && !hideDemoStrip && (
        <div className="bg-lake px-4 py-1.5 text-xs text-mist">
          <div className="mx-auto flex max-w-7xl items-center justify-between gap-3">
            <p className="truncate">
              <span className="mr-2 inline-block rounded bg-gold px-1.5 py-0.5 font-semibold text-ink">
                Demo with sample data
              </span>
              Rates, bookings and owner details are sample data for pitch preview (noindex active).
            </p>
            <div className="flex shrink-0 items-center gap-3">
              <Link href="/admin" className="underline underline-offset-2 hover:text-gold">
                Owner Admin
              </Link>
              <button
                type="button"
                onClick={toggleDemoStrip}
                className="rounded border border-mist/30 px-2 py-0.5 text-[11px] hover:bg-mist/10"
              >
                Hide strip
              </button>
            </div>
          </div>
        </div>
      )}

      <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-4 py-3 sm:px-6 lg:px-8">
        <Link
          href="/"
          className="group flex items-center gap-3 text-ink"
        >
          <span
            aria-hidden="true"
            className="flex h-10 w-10 items-center justify-center rounded-sm border border-geru/50 bg-lake text-gold transition-transform group-hover:scale-105"
          >
            <svg viewBox="0 0 32 32" className="h-6 w-6" fill="none">
              <path d="M16 4 L27 16 L16 28 L5 16 Z" stroke="#D9A441" strokeWidth="1.5" />
              <path d="M9 20 L16 11 L23 20" stroke="#E9EEF0" strokeWidth="1.5" strokeLinecap="round" />
              <circle cx="16" cy="17.5" r="1.5" fill="#D9A441" />
            </svg>
          </span>
          <span className="leading-tight">
            <span className="font-display block text-lg font-semibold text-lake sm:text-xl">
              {RESORT_INFO.name}
            </span>
            <span className="block text-xs tracking-wide text-ink/75">
              Mallital · Nainital
            </span>
          </span>
        </Link>

        <nav aria-label="Main navigation" className="hidden items-center gap-5 lg:flex">
          {NAV_LINKS.map((item) => {
            const active =
              pathname === item.href ||
              (item.href !== "/" && pathname?.startsWith(`${item.href}/`));
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`text-sm font-medium transition-colors ${
                  active
                    ? "text-geru underline decoration-2 underline-offset-4"
                    : "text-ink/85 hover:text-lake"
                }`}
              >
                {item.label}
              </Link>
            );
          })}
        </nav>

        <div className="flex items-center gap-2 sm:gap-3">
          <Link
            href="/manage-booking"
            className="hidden rounded-sm border border-ink/20 px-3 py-2 text-xs font-semibold text-ink transition-colors hover:border-lake hover:text-lake sm:inline-flex"
          >
            Manage Booking
          </Link>
          <Link
            href="/book"
            className="hidden min-h-[40px] items-center rounded-sm bg-geru px-4 py-2 text-sm font-semibold text-white transition-colors hover:bg-geru/90 sm:inline-flex"
          >
            Book Now
          </Link>
          <button
            type="button"
            aria-expanded={menuOpen}
            aria-controls="mobile-nav-drawer"
            aria-label={menuOpen ? "Close navigation menu" : "Open navigation menu"}
            onClick={() => setMenuOpen((v) => !v)}
            className="inline-flex min-h-[44px] min-w-[44px] items-center justify-center rounded-sm border border-ink/20 bg-mist-surface text-ink lg:hidden"
          >
            <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="2">
              {menuOpen ? (
                <path strokeLinecap="round" d="M6 6l12 12M18 6L6 18" />
              ) : (
                <path strokeLinecap="round" d="M4 7h16M4 12h16M4 17h16" />
              )}
            </svg>
          </button>
        </div>
      </div>

      {menuOpen && (
        <div
          id="mobile-nav-drawer"
          className="border-t border-ink/10 bg-mist-surface px-4 py-4 lg:hidden"
        >
          <nav aria-label="Mobile navigation" className="grid grid-cols-2 gap-2">
            {NAV_LINKS.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => setMenuOpen(false)}
                className="flex min-h-[44px] items-center rounded-sm px-3 py-2 text-sm font-medium text-ink hover:bg-mist"
              >
                {item.label}
              </Link>
            ))}
            <Link
              href="/manage-booking"
              onClick={() => setMenuOpen(false)}
              className="flex min-h-[44px] items-center rounded-sm px-3 py-2 text-sm font-medium text-lake hover:bg-mist"
            >
              Manage Booking
            </Link>
            <Link
              href="/admin"
              onClick={() => setMenuOpen(false)}
              className="flex min-h-[44px] items-center rounded-sm px-3 py-2 text-sm font-medium text-lake hover:bg-mist"
            >
              Owner Admin
            </Link>
          </nav>
          <div className="mt-3 flex gap-2 border-t border-ink/10 pt-3">
            <Link
              href="/book"
              onClick={() => setMenuOpen(false)}
              className="flex min-h-[44px] flex-1 items-center justify-center rounded-sm bg-geru px-4 text-sm font-semibold text-white"
            >
              Book Room Now
            </Link>
            <a
              href={RESORT_INFO.phoneHref}
              onClick={() => setMenuOpen(false)}
              className="flex min-h-[44px] items-center justify-center rounded-sm border border-lake px-4 text-sm font-semibold text-lake"
            >
              Call Desk
            </a>
          </div>
        </div>
      )}
    </header>
  );
}
