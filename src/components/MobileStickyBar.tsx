"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { RESORT_INFO } from "@/config/resort";

export function MobileStickyBar() {
  const pathname = usePathname();
  if (pathname?.startsWith("/book") || pathname?.startsWith("/admin")) {
    return null;
  }

  const whatsappUrl = `https://wa.me/${RESORT_INFO.whatsappNumber}?text=${encodeURIComponent(
    "Namaste! I would like to enquire about a stay at MS Hotels and Resort, Nainital."
  )}`;

  return (
    <div className="no-print fixed inset-x-0 bottom-0 z-30 border-t border-ink/15 bg-mist/95 px-3 py-2 backdrop-blur-md md:hidden">
      <div className="mx-auto flex max-w-md items-center gap-2.5">
        <Link
          href="/book"
          className="flex min-h-[44px] flex-1 items-center justify-center rounded-sm bg-geru px-4 text-sm font-semibold text-white shadow-sm"
        >
          Book Now
        </Link>
        <a
          href={whatsappUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="flex min-h-[44px] flex-1 items-center justify-center rounded-sm border border-deodar bg-deodar px-4 text-sm font-semibold text-white"
        >
          WhatsApp
        </a>
      </div>
    </div>
  );
}
