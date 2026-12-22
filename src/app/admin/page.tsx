import type { Metadata } from "next";
import { AdminDashboardClient } from "@/components/AdminDashboardClient";
import { AipanBorderStrip } from "@/components/AipanMotif";
import { RESORT_INFO } from "@/config/resort";

export const metadata: Metadata = {
  title: "Owner Dashboard (/admin)",
  description: `Demo operations dashboard for ${RESORT_INFO.ownerName} at ${RESORT_INFO.name}.`,
  robots: { index: false, follow: false },
};

export default function AdminPage() {
  return (
    <>
      <section className="bg-lake py-8 text-mist">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <p className="text-xs font-semibold uppercase tracking-widest text-gold">
            Property Operations Console
          </p>
          <h1 className="font-display mt-1 text-3xl font-semibold text-white sm:text-4xl">
            Owner Dashboard
          </h1>
        </div>
      </section>
      <AipanBorderStrip />

      <section className="bg-mist py-8 sm:py-12">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <AdminDashboardClient />
        </div>
      </section>
    </>
  );
}
