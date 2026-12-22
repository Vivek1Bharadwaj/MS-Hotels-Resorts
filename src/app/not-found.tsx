import Link from "next/link";
import { AipanCornerCrest } from "@/components/AipanMotif";

export default function NotFound() {
  return (
    <section className="bg-mist py-20">
      <div className="mx-auto max-w-xl px-4 text-center">
        <div className="mx-auto flex justify-center">
          <AipanCornerCrest className="h-12 w-12" />
        </div>
        <p className="mt-4 text-xs font-semibold uppercase tracking-widest text-geru">
          404 · Page Not Found
        </p>
        <h1 className="font-display mt-2 text-4xl font-semibold text-lake">
          Lost in the Nainital mist
        </h1>
        <p className="mt-3 text-base text-ink/80">
          The page you looked for isn&apos;t on this path. Return to the main sanctuary or explore
          our rooms and packages.
        </p>
        <div className="mt-6 flex flex-wrap justify-center gap-3">
          <Link
            href="/"
            className="inline-flex min-h-[44px] items-center rounded-sm bg-geru px-5 text-sm font-semibold text-white hover:bg-geru/90"
          >
            Back to Home
          </Link>
          <Link
            href="/rooms"
            className="inline-flex min-h-[44px] items-center rounded-sm border border-lake px-5 text-sm font-semibold text-lake hover:bg-lake hover:text-white"
          >
            Browse Rooms
          </Link>
        </div>
      </div>
    </section>
  );
}
