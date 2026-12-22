"use client";

import { useRouter } from "next/navigation";
import { useState, useSyncExternalStore } from "react";
import { addDaysYmd, diffDaysYmd, getTodayIstYmd } from "@/lib/booking-engine";

function noopSubscribe() {
  return () => {};
}

export function BookingBar({ compact = false }: { compact?: boolean }) {
  const router = useRouter();
  const today = useSyncExternalStore(
    noopSubscribe,
    () => getTodayIstYmd(),
    () => "2026-12-22"
  );

  const [userCheckIn, setUserCheckIn] = useState<string | null>(null);
  const [userCheckOut, setUserCheckOut] = useState<string | null>(null);
  const [adults, setAdults] = useState(2);
  const [children, setChildren] = useState(0);
  const [rooms, setRooms] = useState(1);
  const [error, setError] = useState<string | null>(null);

  const checkIn = userCheckIn ?? addDaysYmd(today, 1);
  const checkOut = userCheckOut ?? addDaysYmd(today, 3);

  const handleCheckInChange = (val: string) => {
    setUserCheckIn(val);
    setError(null);
    if (val && checkOut && diffDaysYmd(val, checkOut) <= 0) {
      setUserCheckOut(addDaysYmd(val, 1));
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!checkIn || !checkOut) {
      setError("Please select check-in and check-out dates.");
      return;
    }
    if (diffDaysYmd(today, checkIn) < 0) {
      setError("Check-in date cannot be in the past.");
      return;
    }
    if (diffDaysYmd(checkIn, checkOut) <= 0) {
      setError("Check-out must be at least 1 night after check-in.");
      return;
    }
    setError(null);
    const qs = new URLSearchParams({
      checkIn,
      checkOut,
      adults: String(adults),
      children: String(children),
      rooms: String(rooms),
    });
    router.push(`/book?${qs.toString()}`);
  };

  return (
    <form
      onSubmit={handleSubmit}
      aria-label="Check room availability"
      className={`w-full rounded-sm border border-gold/40 bg-mist-surface/95 text-ink shadow-xl backdrop-blur-md ${
        compact ? "p-3 sm:p-4" : "p-4 sm:p-5"
      }`}
    >
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-6 lg:items-end">
        <div>
          <label htmlFor="hb-checkin" className="block text-xs font-semibold uppercase tracking-wide text-lake">
            Check-in
          </label>
          <input
            id="hb-checkin"
            type="date"
            min={today}
            value={checkIn}
            onChange={(e) => handleCheckInChange(e.target.value)}
            required
            className="mt-1 min-h-[44px] w-full rounded-sm border border-ink/20 bg-white px-3 py-2 text-sm text-ink"
          />
        </div>

        <div>
          <label htmlFor="hb-checkout" className="block text-xs font-semibold uppercase tracking-wide text-lake">
            Check-out
          </label>
          <input
            id="hb-checkout"
            type="date"
            min={checkIn ? addDaysYmd(checkIn, 1) : addDaysYmd(today, 1)}
            value={checkOut}
            onChange={(e) => {
              setUserCheckOut(e.target.value);
              setError(null);
            }}
            required
            className="mt-1 min-h-[44px] w-full rounded-sm border border-ink/20 bg-white px-3 py-2 text-sm text-ink"
          />
        </div>

        <div className="grid grid-cols-3 gap-2 sm:col-span-2 lg:col-span-3">
          <div>
            <label htmlFor="hb-adults" className="block text-xs font-semibold uppercase tracking-wide text-lake">
              Adults
            </label>
            <select
              id="hb-adults"
              value={adults}
              onChange={(e) => setAdults(Number(e.target.value))}
              className="mt-1 min-h-[44px] w-full rounded-sm border border-ink/20 bg-white px-2.5 py-2 text-sm text-ink"
            >
              {[1, 2, 3, 4, 5, 6, 7, 8].map((n) => (
                <option key={n} value={n}>
                  {n} {n === 1 ? "Adult" : "Adults"}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label htmlFor="hb-children" className="block text-xs font-semibold uppercase tracking-wide text-lake">
              Children
            </label>
            <select
              id="hb-children"
              value={children}
              onChange={(e) => setChildren(Number(e.target.value))}
              className="mt-1 min-h-[44px] w-full rounded-sm border border-ink/20 bg-white px-2.5 py-2 text-sm text-ink"
            >
              {[0, 1, 2, 3, 4, 5, 6].map((n) => (
                <option key={n} value={n}>
                  {n} {n === 1 ? "Child" : "Children"}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label htmlFor="hb-rooms" className="block text-xs font-semibold uppercase tracking-wide text-lake">
              Rooms
            </label>
            <select
              id="hb-rooms"
              value={rooms}
              onChange={(e) => setRooms(Number(e.target.value))}
              className="mt-1 min-h-[44px] w-full rounded-sm border border-ink/20 bg-white px-2.5 py-2 text-sm text-ink"
            >
              {[1, 2, 3, 4].map((n) => (
                <option key={n} value={n}>
                  {n} {n === 1 ? "Room" : "Rooms"}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div>
          <button
            type="submit"
            className="min-h-[44px] w-full rounded-sm bg-geru px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-geru/90"
          >
            Check Availability
          </button>
        </div>
      </div>

      {error && (
        <p role="alert" className="mt-2 text-xs font-semibold text-geru">
          {error}
        </p>
      )}
    </form>
  );
}
