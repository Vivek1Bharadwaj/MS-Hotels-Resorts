import Link from "next/link";
import { AipanBorderStrip } from "@/components/AipanMotif";
import { RESORT_INFO } from "@/config/resort";

export function SiteFooter({ demoMode }: { demoMode: boolean }) {
  return (
    <footer className="no-print bg-lake text-mist">
      <AipanBorderStrip />
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="grid gap-10 md:grid-cols-2 lg:grid-cols-4">
          <div>
            <p className="font-display text-2xl font-semibold text-white">
              {RESORT_INFO.name}
            </p>
            <p className="mt-2 text-sm text-mist/85">
              {RESORT_INFO.address}
              <span className="ml-1.5 inline-block rounded bg-gold px-1.5 py-0.5 text-[11px] font-semibold text-ink">
                Sample
              </span>
            </p>
            <p className="mt-3 text-sm text-mist/80">
              Owned by {RESORT_INFO.ownerName}. Check-in {RESORT_INFO.checkInTime} · Check-out{" "}
              {RESORT_INFO.checkOutTime}.
            </p>
            <div className="mt-4 space-y-1 text-sm">
              <p>
                Phone / WhatsApp:{" "}
                <a href={RESORT_INFO.phoneHref} className="text-gold underline underline-offset-2 hover:text-white">
                  {RESORT_INFO.phoneDisplay}
                </a>
              </p>
              <p>
                Email:{" "}
                <a href={`mailto:${RESORT_INFO.email}`} className="text-gold underline underline-offset-2 hover:text-white">
                  {RESORT_INFO.email}
                </a>
              </p>
            </div>
          </div>

          <div>
            <h2 className="font-display text-lg font-semibold text-white">Stay &amp; Dining</h2>
            <ul className="mt-3 space-y-2 text-sm text-mist/85">
              <li>
                <Link href="/rooms" className="hover:text-gold">
                  Rooms &amp; Rates
                </Link>
              </li>
              <li>
                <Link href="/packages" className="hover:text-gold">
                  Nainital Packages
                </Link>
              </li>
              <li>
                <Link href="/dining" className="hover:text-gold">
                  Kumaoni Dining &amp; Chai
                </Link>
              </li>
              <li>
                <Link href="/weddings" className="hover:text-gold">
                  Weddings &amp; Events
                </Link>
              </li>
              <li>
                <Link href="/gallery" className="hover:text-gold">
                  Photo Gallery
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h2 className="font-display text-lg font-semibold text-white">Plan Your Trip</h2>
            <ul className="mt-3 space-y-2 text-sm text-mist/85">
              <li>
                <Link href="/explore-nainital" className="hover:text-gold">
                  Explore Nainital Guide
                </Link>
              </li>
              <li>
                <Link href="/book" className="hover:text-gold">
                  Direct Room Booking (DIRECT10)
                </Link>
              </li>
              <li>
                <Link href="/manage-booking" className="hover:text-gold">
                  Manage or Cancel Booking
                </Link>
              </li>
              <li>
                <Link href="/about" className="hover:text-gold">
                  About MS Hotels
                </Link>
              </li>
              <li>
                <Link href="/contact" className="hover:text-gold">
                  Contact &amp; Directions
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h2 className="font-display text-lg font-semibold text-white">Policies &amp; Demo</h2>
            <ul className="mt-3 space-y-2 text-sm text-mist/85">
              <li>
                <Link href="/cancellation" className="hover:text-gold">
                  Cancellation Policy
                </Link>
              </li>
              <li>
                <Link href="/privacy" className="hover:text-gold">
                  Privacy Policy
                </Link>
              </li>
              <li>
                <Link href="/terms" className="hover:text-gold">
                  Terms &amp; Check-in Rules
                </Link>
              </li>
              <li>
                <Link href="/admin" className="text-gold hover:underline">
                  Owner Dashboard (/admin)
                </Link>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-10 flex flex-col justify-between gap-4 border-t border-mist/15 pt-6 text-xs text-mist/75 sm:flex-row sm:items-center">
          <p>{RESORT_INFO.imageCreditNote}</p>
          <p>
            © 2026 {RESORT_INFO.name}
            {demoMode ? " · Demo Mode (noindex active)" : ""}
          </p>
        </div>
      </div>
    </footer>
  );
}
