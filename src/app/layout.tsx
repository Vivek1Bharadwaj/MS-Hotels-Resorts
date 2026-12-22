import type { Metadata } from "next";
import { Eczar, Mukta } from "next/font/google";
import { MobileStickyBar } from "@/components/MobileStickyBar";
import { SiteFooter } from "@/components/SiteFooter";
import { SiteHeader } from "@/components/SiteHeader";
import { SmoothScrollProvider } from "@/components/SmoothScrollProvider";
import { RESORT_INFO } from "@/config/resort";
import { isDemoModeServer } from "@/lib/seo";
import "./globals.css";

const eczar = Eczar({
  subsets: ["latin"],
  weight: ["500", "600", "700"],
  variable: "--font-eczar",
  display: "swap",
});

const mukta = Mukta({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-mukta",
  display: "swap",
});

export function generateMetadata(): Metadata {
  const demoMode = isDemoModeServer();
  return {
    metadataBase: new URL(RESORT_INFO.siteUrl),
    title: {
      default: `${RESORT_INFO.name} | Lake View Hotel in Nainital`,
      template: `%s | ${RESORT_INFO.name}`,
    },
    description:
      "Stay overlooking Naini Lake in Mallital. Warm mountain & lake-view rooms, family suites, Kumaoni dining, and instant direct booking with code DIRECT10.",
    robots: demoMode
      ? { index: false, follow: false, googleBot: { index: false, follow: false } }
      : { index: true, follow: true },
  };
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const demoMode = isDemoModeServer();

  return (
    <html lang="en" className={`${eczar.variable} ${mukta.variable}`}>
      <body className="flex min-h-screen flex-col bg-mist text-ink antialiased pb-16 md:pb-0">
        <a href="#main-content" className="skip-link">
          Skip to main content
        </a>
        <SmoothScrollProvider />
        <SiteHeader demoMode={demoMode} />
        <main id="main-content" className="flex-1">
          {children}
        </main>
        <SiteFooter demoMode={demoMode} />
        <MobileStickyBar />
      </body>
    </html>
  );
}
