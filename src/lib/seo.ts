import type { Metadata } from "next";
import { FAQ_ITEMS, RESORT_INFO, ROOMS, type RoomConfig } from "@/config/resort";

export function isDemoModeServer(): boolean {
  return process.env.NEXT_PUBLIC_DEMO_MODE !== "false";
}

export function buildPageMetadata(params: {
  title: string;
  description: string;
  path: string;
  image?: string;
}): Metadata {
  const demo = isDemoModeServer();
  const fullUrl = new URL(params.path, RESORT_INFO.siteUrl).toString();
  const ogImage = params.image || "/images/hero-naini-dawn.webp";

  return {
    title: params.title,
    description: params.description,
    alternates: {
      canonical: params.path,
    },
    robots: demo
      ? { index: false, follow: false, googleBot: { index: false, follow: false } }
      : { index: true, follow: true },
    openGraph: {
      title: params.title,
      description: params.description,
      url: fullUrl,
      siteName: RESORT_INFO.name,
      locale: "en_IN",
      type: "website",
      images: [{ url: ogImage, width: 1440, height: 810, alt: params.title }],
    },
    twitter: {
      card: "summary_large_image",
      title: params.title,
      description: params.description,
      images: [ogImage],
    },
  };
}

export function buildHotelJsonLd() {
  return {
    "@context": "https://schema.org",
    "@type": "Hotel",
    name: RESORT_INFO.name,
    description:
      "Warm lake-facing hotel in Nainital offering mountain and Naini Lake view rooms, family suites, Kumaoni dining, and direct booking near Mallital.",
    url: RESORT_INFO.siteUrl,
    telephone: RESORT_INFO.phoneDisplay,
    email: RESORT_INFO.email,
    priceRange: "₹3,500 – ₹9,500",
    checkinTime: "13:00",
    checkoutTime: "11:00",
    image: [
      `${RESORT_INFO.siteUrl}/images/hero-naini-dawn.webp`,
      `${RESORT_INFO.siteUrl}/images/room-royal-lake-suite.webp`,
      `${RESORT_INFO.siteUrl}/images/room-premium-lake.webp`,
    ],
    address: {
      "@type": "PostalAddress",
      streetAddress: "Mallital",
      addressLocality: "Nainital",
      addressRegion: "Uttarakhand",
      postalCode: "263001",
      addressCountry: "IN",
    },
    amenityFeature: [
      { "@type": "LocationFeatureSpecification", name: "Naini Lake View Balconies", value: true },
      { "@type": "LocationFeatureSpecification", name: "Kumaoni & North Indian Kitchen", value: true },
      { "@type": "LocationFeatureSpecification", name: "Guest Parking", value: true },
      { "@type": "LocationFeatureSpecification", name: "Free Wi-Fi", value: true },
      { "@type": "LocationFeatureSpecification", name: "24/7 Hot Water & Room Heaters", value: true },
    ],
    containsPlace: ROOMS.map((r) => ({
      "@type": "HotelRoom",
      name: r.name,
      url: `${RESORT_INFO.siteUrl}/rooms/${r.slug}`,
    })),
  };
}

export function buildHotelRoomJsonLd(room: RoomConfig) {
  return {
    "@context": "https://schema.org",
    "@type": "HotelRoom",
    name: `${room.name} — ${RESORT_INFO.name}`,
    description: room.description,
    url: `${RESORT_INFO.siteUrl}/rooms/${room.slug}`,
    image: `${RESORT_INFO.siteUrl}${room.image}`,
    occupancy: {
      "@type": "QuantitativeValue",
      maxValue: room.baseMaxGuests + 1,
    },
    bed: {
      "@type": "BedDetails",
      typeOfBed: room.bedType,
    },
    offers: {
      "@type": "Offer",
      priceCurrency: "INR",
      price: room.ratePerNight,
      availability: "https://schema.org/InStock",
      url: `${RESORT_INFO.siteUrl}/book?room=${room.slug}`,
    },
  };
}

export function buildFaqJsonLd() {
  return {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: FAQ_ITEMS.map((item) => ({
      "@type": "Question",
      name: item.q,
      acceptedAnswer: {
        "@type": "Answer",
        text: item.a,
      },
    })),
  };
}

export function buildBreadcrumbJsonLd(items: Array<{ name: string; path: string }>) {
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: items.map((item, idx) => ({
      "@type": "ListItem",
      position: idx + 1,
      name: item.name,
      item: `${RESORT_INFO.siteUrl}${item.path}`,
    })),
  };
}
