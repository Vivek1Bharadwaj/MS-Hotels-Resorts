"use client";

import Image from "next/image";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useEffect, useMemo, useRef, useState, useSyncExternalStore } from "react";
import {
  ADD_ONS,
  MEAL_PLANS,
  PACKAGES,
  PRICING_RULES,
  RESORT_INFO,
  ROOMS,
  type MealPlanId,
  type RoomId,
} from "@/config/resort";
import {
  addDaysYmd,
  calculateBookingQuote,
  diffDaysYmd,
  formatInr,
  getAvailableRoomsForDates,
  getTodayIstYmd,
  type BookingRecord,
  type PaymentMethod,
} from "@/lib/booking-engine";
import {
  createBooking,
  getCachedDemoState,
  getServerDemoSnapshot,
  subscribeStore,
} from "@/lib/booking-store";

const STEPS = [
  { id: 1, label: "Dates & Guests" },
  { id: 2, label: "Select Room" },
  { id: 3, label: "Meals & Add-ons" },
  { id: 4, label: "Guest Details" },
  { id: 5, label: "Payment" },
] as const;

function noopSubscribe() {
  return () => {};
}

function AnimatedTotal({ value }: { value: number }) {
  const [displayed, setDisplayed] = useState(value);
  const prevRef = useRef(value);

  useEffect(() => {
    const startVal = prevRef.current;
    prevRef.current = value;
    if (startVal === value) return;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const duration = reduced ? 0 : 320;
    const startTime = performance.now();
    let raf = 0;
    const tick = (now: number) => {
      const t = duration === 0 ? 1 : Math.min(1, (now - startTime) / duration);
      setDisplayed(Math.round(startVal + (value - startVal) * t));
      if (t < 1) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [value]);

  return <span>{formatInr(displayed)}</span>;
}

export function BookingFlowClient() {
  const searchParams = useSearchParams();
  const today = useSyncExternalStore(
    noopSubscribe,
    () => getTodayIstYmd(),
    () => "2026-12-22"
  );
  const storeState = useSyncExternalStore(
    subscribeStore,
    getCachedDemoState,
    getServerDemoSnapshot
  );

  const initialDefaults = useMemo(() => {
    const t = today;
    const pCheckIn = searchParams.get("checkIn");
    const pCheckOut = searchParams.get("checkOut");
    const pAdults = searchParams.get("adults");
    const pChildren = searchParams.get("children");
    const pRooms = searchParams.get("rooms");
    const pRoom = searchParams.get("room") as RoomId | null;
    const pPkg = searchParams.get("pkg");

    let nextIn = addDaysYmd(t, 1);
    let nextOut = addDaysYmd(t, 3);
    if (pCheckIn && diffDaysYmd(t, pCheckIn) >= 0) nextIn = pCheckIn;
    if (pCheckOut && diffDaysYmd(nextIn, pCheckOut) > 0) {
      nextOut = pCheckOut;
    } else {
      nextOut = addDaysYmd(nextIn, 2);
    }

    let nextRoom: RoomId =
      pRoom && ROOMS.some((r) => r.id === pRoom) ? pRoom : "premium-lake-view";
    let nextMeal: MealPlanId = "breakfast";
    let nextAddOns: string[] = [];
    let nextAdults = pAdults ? Math.max(1, Math.min(8, Number(pAdults) || 2)) : 2;
    let nextChildren = pChildren ? Math.max(0, Math.min(6, Number(pChildren) || 0)) : 0;
    const nextRooms = pRooms ? Math.max(1, Math.min(4, Number(pRooms) || 1)) : 1;
    let nextStep = pCheckIn && pCheckOut ? 2 : 1;

    if (pPkg) {
      const pkg = PACKAGES.find((p) => p.slug === pPkg);
      if (pkg) {
        nextRoom = pkg.roomId;
        nextMeal = pkg.mealPlan;
        nextAddOns = [...pkg.addOnIds];
        nextOut = addDaysYmd(nextIn, pkg.nights);
        if (pkg.slug === "family") {
          nextAdults = 2;
          nextChildren = 2;
        } else {
          nextAdults = 2;
          nextChildren = 0;
        }
        nextStep = 2;
      }
    }

    return {
      step: nextStep,
      checkIn: nextIn,
      checkOut: nextOut,
      adults: nextAdults,
      children: nextChildren,
      roomsCount: nextRooms,
      roomId: nextRoom,
      mealPlan: nextMeal,
      addOnIds: nextAddOns,
    };
  }, [searchParams, today]);

  const [step, setStep] = useState(initialDefaults.step);
  const [checkIn, setCheckIn] = useState(initialDefaults.checkIn);
  const [checkOut, setCheckOut] = useState(initialDefaults.checkOut);
  const [adults, setAdults] = useState(initialDefaults.adults);
  const [children, setChildren] = useState(initialDefaults.children);
  const [roomsCount, setRoomsCount] = useState(initialDefaults.roomsCount);
  const [roomId, setRoomId] = useState<RoomId>(initialDefaults.roomId);
  const [extraBedsCount, setExtraBedsCount] = useState(0);
  const [mealPlan, setMealPlan] = useState<MealPlanId>(initialDefaults.mealPlan);
  const [addOnIds, setAddOnIds] = useState<string[]>(initialDefaults.addOnIds);
  const [couponInput, setCouponInput] = useState("");
  const [appliedCoupon, setAppliedCoupon] = useState("");

  const [guestName, setGuestName] = useState("");
  const [guestPhone, setGuestPhone] = useState("");
  const [guestEmail, setGuestEmail] = useState("");
  const [specialRequests, setSpecialRequests] = useState("");
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>("upi");

  const [submitError, setSubmitError] = useState<string | null>(null);
  const [confirmedId, setConfirmedId] = useState<string | null>(null);

  const idempotencyKeyRef = useRef<string>("");
  const submittingRef = useRef(false);

  useEffect(() => {
    if (!idempotencyKeyRef.current) {
      idempotencyKeyRef.current =
        typeof crypto !== "undefined" && typeof crypto.randomUUID === "function"
          ? crypto.randomUUID()
          : `key-${Date.now()}`;
    }
  }, []);

  const confirmedBooking: BookingRecord | null = useMemo(() => {
    if (confirmedId) {
      return storeState.bookings.find((b) => b.id === confirmedId) ?? null;
    }
    return null;
  }, [confirmedId, storeState.bookings]);

  const selectedRoom = ROOMS.find((r) => r.id === roomId) ?? ROOMS[0];

  const availabilityByRoom = useMemo(() => {
    const map: Record<RoomId, { availableRooms: number; blockedReason: string | null }> = {
      "deluxe-mountain-view": { availableRooms: 8, blockedReason: null },
      "premium-lake-view": { availableRooms: 6, blockedReason: null },
      "family-suite": { availableRooms: 4, blockedReason: null },
      "royal-lake-suite": { availableRooms: 2, blockedReason: null },
    };
    for (const r of ROOMS) {
      map[r.id] = getAvailableRoomsForDates({
        roomId: r.id,
        checkIn,
        checkOut,
        bookings: storeState.bookings,
        blockedRanges: storeState.blockedRanges,
        totalInventory: r.totalInventory,
      });
    }
    return map;
  }, [checkIn, checkOut, storeState.bookings, storeState.blockedRanges]);

  const quote = useMemo(() => {
    return calculateBookingQuote(
      {
        roomId,
        checkIn,
        checkOut,
        adults,
        children,
        roomsCount,
        extraBedsCount,
        mealPlan,
        addOnIds,
        couponCode: appliedCoupon,
        rateOverride: storeState.rateOverrides?.[roomId] ?? selectedRoom.ratePerNight,
      },
      { todayYmd: today }
    );
  }, [
    roomId,
    checkIn,
    checkOut,
    adults,
    children,
    roomsCount,
    extraBedsCount,
    mealPlan,
    addOnIds,
    appliedCoupon,
    storeState.rateOverrides,
    selectedRoom.ratePerNight,
    today,
  ]);

  const selectedRoomAvail = availabilityByRoom[roomId];
  const hasEnoughInventory =
    !selectedRoomAvail.blockedReason && selectedRoomAvail.availableRooms >= roomsCount;

  const handleCheckInUpdate = (val: string) => {
    setCheckIn(val);
    setSubmitError(null);
    if (val && checkOut && diffDaysYmd(val, checkOut) <= 0) {
      setCheckOut(addDaysYmd(val, 1));
    }
  };

  const toggleAddOn = (id: string) => {
    setAddOnIds((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]
    );
  };

  const applyCoupon = () => {
    setAppliedCoupon(couponInput.trim().toUpperCase());
  };

  const handleConfirmBooking = (e: React.FormEvent) => {
    e.preventDefault();
    if (submittingRef.current) return;
    setSubmitError(null);

    if (!quote.valid) {
      setSubmitError(quote.errors[0] || "Please review your stay dates and guest counts.");
      return;
    }
    if (!hasEnoughInventory) {
      setSubmitError(
        selectedRoomAvail.blockedReason ||
          `Only ${selectedRoomAvail.availableRooms} ${selectedRoom.name} rooms available for these dates.`
      );
      return;
    }

    submittingRef.current = true;
    const res = createBooking({
      idempotencyKey: idempotencyKeyRef.current,
      roomId,
      checkIn,
      checkOut,
      adults,
      children,
      roomsCount,
      extraBedsCount,
      mealPlan,
      addOnIds,
      couponCode: appliedCoupon,
      guestName,
      guestPhone,
      guestEmail,
      specialRequests,
      paymentMethod,
    });
    submittingRef.current = false;

    if (!res.ok) {
      setSubmitError(res.error);
      return;
    }

    setConfirmedId(res.booking.id);
  };

  const startFreshBooking = () => {
    setConfirmedId(null);
    setSubmitError(null);
    setStep(1);
    idempotencyKeyRef.current =
      typeof crypto !== "undefined" && typeof crypto.randomUUID === "function"
        ? crypto.randomUUID()
        : `key-${Date.now()}-${Math.random()}`;
  };

  if (confirmedBooking) {
    const shareText = `Namaste! Confirmed booking at ${RESORT_INFO.name}, Nainital:\nBooking ID: ${confirmedBooking.id}\nRoom: ${confirmedBooking.roomsCount}x ${confirmedBooking.roomName}\nCheck-in: ${confirmedBooking.checkIn} (${RESORT_INFO.checkInTime})\nCheck-out: ${confirmedBooking.checkOut} (${RESORT_INFO.checkOutTime})\nGuests: ${confirmedBooking.adults} Adults, ${confirmedBooking.children} Children\nTotal: ${formatInr(confirmedBooking.pricing.grandTotal)}`;
    const whatsappShareHref = `https://wa.me/${RESORT_INFO.whatsappNumber}?text=${encodeURIComponent(
      shareText
    )}`;
    const mealInfo = MEAL_PLANS.find((m) => m.id === confirmedBooking.mealPlan);

    return (
      <div className="mx-auto max-w-3xl space-y-6">
        <div className="print-receipt rounded-sm border-2 border-deodar bg-mist-surface p-6 sm:p-8 shadow-md">
          <div className="flex flex-wrap items-start justify-between gap-4 border-b border-ink/15 pb-5">
            <div className="flex items-center gap-4">
              <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-deodar text-white">
                <svg
                  viewBox="0 0 24 24"
                  className="h-7 w-7"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2.5"
                >
                  <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
                </svg>
              </div>
              <div>
                <p className="text-xs font-semibold uppercase tracking-widest text-deodar">
                  Booking Confirmed (Demo)
                </p>
                <h2 className="font-display text-3xl font-semibold text-lake">
                  {confirmedBooking.id}
                </h2>
              </div>
            </div>
            <div className="text-right text-xs text-ink/75">
              <strong className="block text-sm text-lake">{RESORT_INFO.name}</strong>
              <span>{RESORT_INFO.address} (Sample)</span>
            </div>
          </div>

          <div className="mt-6 grid gap-4 text-sm sm:grid-cols-2">
            <div className="rounded-sm bg-white p-4 border border-ink/10">
              <p className="text-xs font-semibold uppercase text-geru">Guest Details</p>
              <p className="mt-1 font-semibold text-ink">{confirmedBooking.guestName}</p>
              <p className="text-ink/80">{confirmedBooking.guestPhone}</p>
              {confirmedBooking.guestEmail && (
                <p className="text-ink/80">{confirmedBooking.guestEmail}</p>
              )}
              <p className="mt-2 text-xs text-ink/70">
                Payment Mode:{" "}
                <strong className="uppercase">{confirmedBooking.paymentMethod.replace(/-/g, " ")}</strong>
              </p>
            </div>

            <div className="rounded-sm bg-white p-4 border border-ink/10">
              <p className="text-xs font-semibold uppercase text-geru">Stay Summary</p>
              <p className="mt-1 font-semibold text-ink">
                {confirmedBooking.roomsCount} × {confirmedBooking.roomName}
              </p>
              <p className="text-ink/80">
                Check-in: {confirmedBooking.checkIn} ({RESORT_INFO.checkInTime})
              </p>
              <p className="text-ink/80">
                Check-out: {confirmedBooking.checkOut} ({RESORT_INFO.checkOutTime})
              </p>
              <p className="mt-1 text-xs text-ink/75">
                {confirmedBooking.nightsCount} night(s) · {confirmedBooking.adults} adults
                {confirmedBooking.children > 0 ? `, ${confirmedBooking.children} children` : ""}
                {confirmedBooking.extraBedsCount > 0
                  ? ` · ${confirmedBooking.extraBedsCount} extra bed(s)`
                  : ""}
              </p>
            </div>
          </div>

          <div className="mt-6 rounded-sm border border-ink/12 bg-white p-5 text-sm">
            <h3 className="font-display text-lg font-semibold text-lake">Itemized Tariff Receipt</h3>
            <dl className="mt-3 space-y-2">
              <div className="flex justify-between">
                <dt>Base Room Charges</dt>
                <dd>{formatInr(confirmedBooking.pricing.baseRoomSubtotal)}</dd>
              </div>
              {confirmedBooking.pricing.surchargeTotal > 0 && (
                <div className="flex justify-between text-ink/85">
                  <dt>Fri/Sat (+15%) &amp; Peak (+25%) Surcharges</dt>
                  <dd>+ {formatInr(confirmedBooking.pricing.surchargeTotal)}</dd>
                </div>
              )}
              {confirmedBooking.pricing.discountTotal > 0 && (
                <div className="flex justify-between text-deodar font-medium">
                  <dt>Coupon ({confirmedBooking.couponApplied})</dt>
                  <dd>− {formatInr(confirmedBooking.pricing.discountTotal)}</dd>
                </div>
              )}
              {confirmedBooking.pricing.extraBedTotal > 0 && (
                <div className="flex justify-between">
                  <dt>Extra Bed Charges</dt>
                  <dd>+ {formatInr(confirmedBooking.pricing.extraBedTotal)}</dd>
                </div>
              )}
              <div className="flex justify-between border-t border-ink/10 pt-2 font-semibold">
                <dt>Room GST (5% ≤ ₹7,500 / 18% &gt; ₹7,500 per room-night)</dt>
                <dd>{formatInr(confirmedBooking.pricing.roomGstTotal)}</dd>
              </div>
              {confirmedBooking.pricing.mealsTotal > 0 && (
                <div className="flex justify-between">
                  <dt>
                    Meals ({mealInfo?.name})
                    <span className="block text-[11px] text-ink/65">
                      Taxes on meals payable at hotel
                    </span>
                  </dt>
                  <dd>{formatInr(confirmedBooking.pricing.mealsTotal)}</dd>
                </div>
              )}
              {confirmedBooking.pricing.addOnsTotal > 0 && (
                <div className="flex justify-between">
                  <dt>
                    Add-on Services
                    <span className="block text-[11px] text-ink/65">
                      Taxes on add-ons payable at hotel
                    </span>
                  </dt>
                  <dd>{formatInr(confirmedBooking.pricing.addOnsTotal)}</dd>
                </div>
              )}
              <div className="flex justify-between border-t-2 border-lake pt-3 font-display text-xl font-semibold text-lake">
                <dt>Total Payable</dt>
                <dd>{formatInr(confirmedBooking.pricing.grandTotal)}</dd>
              </div>
            </dl>
            <p className="mt-4 text-xs text-ink/75">{RESORT_INFO.idPolicy}</p>
          </div>
        </div>

        <div className="no-print flex flex-wrap gap-3">
          <button
            type="button"
            onClick={() => window.print()}
            className="min-h-[44px] rounded-sm bg-lake px-5 text-sm font-semibold text-white hover:bg-lake/90"
          >
            Print / Save Receipt PDF
          </button>
          <a
            href={whatsappShareHref}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex min-h-[44px] items-center rounded-sm bg-deodar px-5 text-sm font-semibold text-white hover:bg-deodar/90"
          >
            Share on WhatsApp
          </a>
          <Link
            href={`/manage-booking?id=${confirmedBooking.id}&phone=${encodeURIComponent(
              confirmedBooking.guestPhone
            )}`}
            className="inline-flex min-h-[44px] items-center rounded-sm border border-lake px-4 text-sm font-semibold text-lake hover:bg-lake hover:text-white"
          >
            Manage / Cancel Booking
          </Link>
          <button
            type="button"
            onClick={startFreshBooking}
            className="min-h-[44px] rounded-sm border border-ink/25 px-4 text-sm font-semibold text-ink hover:border-lake"
          >
            Start Another Booking
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="grid gap-8 lg:grid-cols-12">
      <div className="lg:col-span-8">
        <ol aria-label="Booking progress" className="mb-6 grid grid-cols-2 gap-2 sm:grid-cols-5">
          {STEPS.map((s) => {
            const active = s.id === step;
            const done = s.id < step;
            return (
              <li key={s.id}>
                <button
                  type="button"
                  onClick={() => {
                    if (s.id <= step || (s.id <= 4 && quote.valid && hasEnoughInventory)) {
                      setStep(s.id);
                    }
                  }}
                  className={`flex min-h-[44px] w-full items-center gap-2 rounded-sm border px-3 py-2 text-left text-xs font-semibold transition-colors ${
                    active
                      ? "border-geru bg-geru text-white"
                      : done
                        ? "border-deodar bg-deodar/15 text-deodar"
                        : "border-ink/15 bg-mist-surface text-ink/70"
                  }`}
                >
                  <span className="inline-flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-white/20 text-[11px]">
                    {done ? "✓" : s.id}
                  </span>
                  <span className="truncate">{s.label}</span>
                </button>
              </li>
            );
          })}
        </ol>

        {step === 1 && (
          <section className="rounded-sm border border-ink/15 bg-mist-surface p-6 shadow-sm">
            <h2 className="font-display text-2xl font-semibold text-lake">
              1. Choose Stay Dates &amp; Guests
            </h2>
            <p className="mt-1 text-sm text-ink/80">
              Check-in {RESORT_INFO.checkInTime} · Check-out {RESORT_INFO.checkOutTime}. Past dates
              are disabled.
            </p>

            <div className="mt-5 grid gap-4 sm:grid-cols-2">
              <div>
                <label htmlFor="bk-checkin" className="block text-xs font-semibold uppercase text-lake">
                  Check-in Date
                </label>
                <input
                  id="bk-checkin"
                  type="date"
                  min={today}
                  value={checkIn}
                  onChange={(e) => handleCheckInUpdate(e.target.value)}
                  className="mt-1 min-h-[44px] w-full rounded-sm border border-ink/20 bg-white px-3 text-sm"
                />
              </div>
              <div>
                <label htmlFor="bk-checkout" className="block text-xs font-semibold uppercase text-lake">
                  Check-out Date
                </label>
                <input
                  id="bk-checkout"
                  type="date"
                  min={checkIn ? addDaysYmd(checkIn, 1) : addDaysYmd(today, 1)}
                  value={checkOut}
                  onChange={(e) => setCheckOut(e.target.value)}
                  className="mt-1 min-h-[44px] w-full rounded-sm border border-ink/20 bg-white px-3 text-sm"
                />
              </div>

              <div>
                <label htmlFor="bk-adults" className="block text-xs font-semibold uppercase text-lake">
                  Adults
                </label>
                <select
                  id="bk-adults"
                  value={adults}
                  onChange={(e) => setAdults(Number(e.target.value))}
                  className="mt-1 min-h-[44px] w-full rounded-sm border border-ink/20 bg-white px-3 text-sm"
                >
                  {[1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 12].map((n) => (
                    <option key={n} value={n}>
                      {n} {n === 1 ? "Adult" : "Adults"}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label htmlFor="bk-children" className="block text-xs font-semibold uppercase text-lake">
                  Children (Meals apply equally per guest)
                </label>
                <select
                  id="bk-children"
                  value={children}
                  onChange={(e) => setChildren(Number(e.target.value))}
                  className="mt-1 min-h-[44px] w-full rounded-sm border border-ink/20 bg-white px-3 text-sm"
                >
                  {[0, 1, 2, 3, 4, 5, 6, 8].map((n) => (
                    <option key={n} value={n}>
                      {n} {n === 1 ? "Child" : "Children"}
                    </option>
                  ))}
                </select>
              </div>

              <div className="sm:col-span-2">
                <label htmlFor="bk-rooms" className="block text-xs font-semibold uppercase text-lake">
                  Number of Rooms
                </label>
                <select
                  id="bk-rooms"
                  value={roomsCount}
                  onChange={(e) => {
                    const nextRooms = Number(e.target.value);
                    setRoomsCount(nextRooms);
                    if (extraBedsCount > nextRooms) setExtraBedsCount(nextRooms);
                  }}
                  className="mt-1 min-h-[44px] w-full rounded-sm border border-ink/20 bg-white px-3 text-sm"
                >
                  {[1, 2, 3, 4].map((n) => (
                    <option key={n} value={n}>
                      {n} {n === 1 ? "Room" : "Rooms"}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            {diffDaysYmd(checkIn, checkOut) <= 0 || diffDaysYmd(today, checkIn) < 0 ? (
              <p role="alert" className="mt-4 rounded-sm bg-geru/10 px-3 py-2 text-sm font-semibold text-geru">
                Check-in cannot be in the past, and check-out must be after check-in.
              </p>
            ) : (
              <div className="mt-6 flex justify-end">
                <button
                  type="button"
                  onClick={() => setStep(2)}
                  className="min-h-[44px] rounded-sm bg-geru px-6 text-sm font-semibold text-white hover:bg-geru/90"
                >
                  Continue to Available Rooms →
                </button>
              </div>
            )}
          </section>
        )}

        {step === 2 && (
          <section className="space-y-4 rounded-sm border border-ink/15 bg-mist-surface p-6 shadow-sm">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h2 className="font-display text-2xl font-semibold text-lake">
                2. Select Available Room
              </h2>
              <span className="text-xs font-semibold text-deodar">
                {quote.nightsCount} night(s) · {adults} adults, {children} children · {roomsCount} room(s)
              </span>
            </div>

            <div className="space-y-4">
              {ROOMS.map((r) => {
                const avail = availabilityByRoom[r.id];
                const rate = storeState.rateOverrides?.[r.id] ?? r.ratePerNight;
                const enoughRooms = !avail.blockedReason && avail.availableRooms >= roomsCount;
                const maxGuestsWithMaxExtraBed = r.baseMaxGuests * roomsCount + roomsCount;
                const maxAdultsWithMaxExtraBed = r.baseAdults * roomsCount + roomsCount;
                const fitsWithExtraBed =
                  adults + children <= maxGuestsWithMaxExtraBed &&
                  adults <= maxAdultsWithMaxExtraBed;
                const selected = r.id === roomId;

                return (
                  <div
                    key={r.id}
                    className={`rounded-sm border p-4 transition-colors ${
                      selected
                        ? "border-geru bg-white ring-1 ring-geru"
                        : "border-ink/15 bg-white/75"
                    }`}
                  >
                    <div className="grid gap-4 sm:grid-cols-12 sm:items-center">
                      <div className="relative aspect-[4/3] overflow-hidden rounded-sm sm:col-span-4">
                        <Image
                          src={r.image}
                          alt={r.imageAlt}
                          fill
                          sizes="(max-width: 640px) 100vw, 240px"
                          className="object-cover"
                        />
                      </div>

                      <div className="sm:col-span-8">
                        <div className="flex flex-wrap items-start justify-between gap-2">
                          <div>
                            <h3 className="font-display text-xl font-semibold text-lake">{r.name}</h3>
                            <p className="text-xs text-ink/75">{r.capacityLabel}</p>
                          </div>
                          <div className="text-right">
                            <span className="font-display text-xl font-semibold text-lake">
                              {formatInr(rate)}
                            </span>
                            <span className="block text-[11px] text-ink/70">base / night</span>
                          </div>
                        </div>

                        <p className="mt-2 text-sm text-ink/85">{r.summary}</p>

                        <div className="mt-3 flex flex-wrap items-center justify-between gap-2">
                          <span
                            className={`rounded-sm px-2.5 py-0.5 text-xs font-semibold ${
                              enoughRooms
                                ? "bg-deodar/15 text-deodar"
                                : "bg-geru/15 text-geru"
                            }`}
                          >
                            {avail.blockedReason
                              ? `Unavailable: ${avail.blockedReason}`
                              : `${avail.availableRooms} of ${r.totalInventory} rooms available`}
                          </span>

                          <button
                            type="button"
                            disabled={!enoughRooms}
                            onClick={() => {
                              setRoomId(r.id);
                              setExtraBedsCount(0);
                            }}
                            className={`min-h-[40px] rounded-sm px-4 text-xs font-semibold ${
                              !enoughRooms
                                ? "cursor-not-allowed bg-ink/15 text-ink/45"
                                : selected
                                  ? "bg-lake text-white"
                                  : "bg-geru text-white hover:bg-geru/90"
                            }`}
                          >
                            {selected ? "Selected" : "Choose Room"}
                          </button>
                        </div>

                        {!fitsWithExtraBed && (
                          <p className="mt-2 text-xs font-medium text-geru">
                            Exceeds max capacity ({maxGuestsWithMaxExtraBed} guests max across{" "}
                            {roomsCount} room{roomsCount > 1 ? "s" : ""}, even with extra beds).
                            Increase Rooms in Step 1 or pick Family Suite.
                          </p>
                        )}
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>

            <div className="rounded-sm border border-lake/20 bg-white p-4">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <label htmlFor="bk-extrabeds" className="font-semibold text-sm text-lake">
                    Optional Extra Beds for {selectedRoom.name} (₹1,000 / night each)
                  </label>
                  <p className="text-xs text-ink/75">
                    Max 1 extra bed per room; each extra bed adds +1 guest capacity.
                  </p>
                </div>
                <select
                  id="bk-extrabeds"
                  value={extraBedsCount}
                  onChange={(e) => setExtraBedsCount(Number(e.target.value))}
                  className="min-h-[44px] rounded-sm border border-ink/20 bg-mist-surface px-3 text-sm font-semibold"
                >
                  {Array.from({ length: roomsCount + 1 }, (_, n) => (
                    <option key={n} value={n}>
                      {n} Extra Bed{n === 1 ? "" : "s"}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            {(!quote.valid || !hasEnoughInventory) && (
              <div role="alert" className="rounded-sm border border-geru bg-geru/10 p-3 text-sm font-medium text-geru">
                {!hasEnoughInventory
                  ? selectedRoomAvail.blockedReason ||
                    `Only ${selectedRoomAvail.availableRooms} ${selectedRoom.name} room(s) left for these dates.`
                  : quote.errors[0]}
              </div>
            )}

            <div className="flex flex-wrap justify-between gap-3 pt-2">
              <button
                type="button"
                onClick={() => setStep(1)}
                className="min-h-[44px] rounded-sm border border-ink/25 px-4 text-sm font-semibold text-ink"
              >
                ← Back to Dates
              </button>
              <button
                type="button"
                disabled={!quote.valid || !hasEnoughInventory}
                onClick={() => setStep(3)}
                className="min-h-[44px] rounded-sm bg-geru px-6 text-sm font-semibold text-white disabled:cursor-not-allowed disabled:bg-ink/25"
              >
                Continue to Meals &amp; Add-ons →
              </button>
            </div>
          </section>
        )}

        {step === 3 && (
          <section className="space-y-6 rounded-sm border border-ink/15 bg-mist-surface p-6 shadow-sm">
            <h2 className="font-display text-2xl font-semibold text-lake">
              3. Meal Plan, Add-ons &amp; Direct Coupon
            </h2>

            <div>
              <h3 className="text-sm font-semibold uppercase tracking-wide text-deodar">
                Meal Plan ({adults + children} guests × {quote.nightsCount} nights)
              </h3>
              <div className="mt-2 grid gap-3 sm:grid-cols-3">
                {MEAL_PLANS.map((m) => {
                  const active = m.id === mealPlan;
                  return (
                    <button
                      key={m.id}
                      type="button"
                      onClick={() => setMealPlan(m.id)}
                      aria-pressed={active}
                      className={`rounded-sm border p-3.5 text-left transition-colors ${
                        active
                          ? "border-geru bg-white ring-1 ring-geru"
                          : "border-ink/15 bg-white/70 hover:border-lake"
                      }`}
                    >
                      <strong className="block text-sm text-lake">{m.name}</strong>
                      <span className="mt-0.5 block text-xs font-semibold text-geru">
                        {m.pricePerGuestPerNight === 0
                          ? "₹0"
                          : `₹${m.pricePerGuestPerNight}/guest/night`}
                      </span>
                      <p className="mt-1.5 text-xs text-ink/75">{m.summary}</p>
                    </button>
                  );
                })}
              </div>
            </div>

            <div>
              <h3 className="text-sm font-semibold uppercase tracking-wide text-deodar">
                Optional Add-ons (Taxes payable at hotel)
              </h3>
              <div className="mt-2 grid gap-3 sm:grid-cols-2">
                {ADD_ONS.map((ao) => {
                  const checked = addOnIds.includes(ao.id);
                  return (
                    <label
                      key={ao.id}
                      className={`flex cursor-pointer items-start gap-3 rounded-sm border p-3.5 ${
                        checked ? "border-lake bg-white" : "border-ink/15 bg-white/70"
                      }`}
                    >
                      <input
                        type="checkbox"
                        checked={checked}
                        onChange={() => toggleAddOn(ao.id)}
                        className="mt-1 h-4 w-4 accent-geru"
                      />
                      <span className="text-sm">
                        <strong className="block text-lake">
                          {ao.name} · {formatInr(ao.price)}
                        </strong>
                        <span className="block text-xs text-ink/75">
                          {ao.unitLabel} — {ao.description}
                        </span>
                      </span>
                    </label>
                  );
                })}
              </div>
            </div>

            <div className="rounded-sm border border-gold/40 bg-white p-4">
              <label htmlFor="bk-coupon" className="block text-xs font-semibold uppercase text-lake">
                Promo Code (Try DIRECT10 for 10% off room charges)
              </label>
              <div className="mt-2 flex flex-wrap gap-2">
                <input
                  id="bk-coupon"
                  type="text"
                  value={couponInput}
                  onChange={(e) => setCouponInput(e.target.value)}
                  placeholder="Enter DIRECT10"
                  className="min-h-[44px] flex-1 rounded-sm border border-ink/20 px-3 text-sm uppercase"
                />
                <button
                  type="button"
                  onClick={applyCoupon}
                  className="min-h-[44px] rounded-sm bg-lake px-4 text-sm font-semibold text-white hover:bg-lake/90"
                >
                  Apply Code
                </button>
              </div>
              {quote.couponStatus === "applied" && (
                <p className="mt-2 text-xs font-semibold text-deodar">
                  DIRECT10 applied: saved {formatInr(quote.discountTotal)} on room tariff.
                </p>
              )}
              {quote.couponStatus === "invalid" && (
                <p className="mt-2 text-xs font-semibold text-geru">
                  Invalid code. Try DIRECT10 for 10% direct booking discount.
                </p>
              )}
            </div>

            <div className="flex flex-wrap justify-between gap-3 pt-2">
              <button
                type="button"
                onClick={() => setStep(2)}
                className="min-h-[44px] rounded-sm border border-ink/25 px-4 text-sm font-semibold text-ink"
              >
                ← Back to Rooms
              </button>
              <button
                type="button"
                onClick={() => setStep(4)}
                className="min-h-[44px] rounded-sm bg-geru px-6 text-sm font-semibold text-white hover:bg-geru/90"
              >
                Continue to Guest Details →
              </button>
            </div>
          </section>
        )}

        {step === 4 && (
          <section className="space-y-5 rounded-sm border border-ink/15 bg-mist-surface p-6 shadow-sm">
            <h2 className="font-display text-2xl font-semibold text-lake">
              4. Primary Guest Details
            </h2>
            <p className="rounded-sm border-l-4 border-gold bg-white px-4 py-2.5 text-xs text-ink/85">
              <strong>Privacy Note:</strong> {RESORT_INFO.idPolicy} Never enter Aadhaar, Passport,
              card numbers, or UPI PINs here.
            </p>

            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label htmlFor="bk-name" className="block text-xs font-semibold uppercase text-lake">
                  Full Name *
                </label>
                <input
                  id="bk-name"
                  type="text"
                  required
                  value={guestName}
                  onChange={(e) => setGuestName(e.target.value)}
                  placeholder="e.g. Vivek Sharma"
                  className="mt-1 min-h-[44px] w-full rounded-sm border border-ink/20 bg-white px-3 text-sm"
                />
              </div>
              <div>
                <label htmlFor="bk-phone" className="block text-xs font-semibold uppercase text-lake">
                  Mobile / WhatsApp Number *
                </label>
                <input
                  id="bk-phone"
                  type="tel"
                  required
                  value={guestPhone}
                  onChange={(e) => setGuestPhone(e.target.value)}
                  placeholder="+91 98XXX XXXXX"
                  className="mt-1 min-h-[44px] w-full rounded-sm border border-ink/20 bg-white px-3 text-sm"
                />
              </div>
              <div className="sm:col-span-2">
                <label htmlFor="bk-email" className="block text-xs font-semibold uppercase text-lake">
                  Email Address (for receipt reference)
                </label>
                <input
                  id="bk-email"
                  type="email"
                  value={guestEmail}
                  onChange={(e) => setGuestEmail(e.target.value)}
                  placeholder="guest@example.com"
                  className="mt-1 min-h-[44px] w-full rounded-sm border border-ink/20 bg-white px-3 text-sm"
                />
              </div>
              <div className="sm:col-span-2">
                <label htmlFor="bk-requests" className="block text-xs font-semibold uppercase text-lake">
                  Arrival Time or Special Requests
                </label>
                <textarea
                  id="bk-requests"
                  rows={3}
                  value={specialRequests}
                  onChange={(e) => setSpecialRequests(e.target.value)}
                  placeholder="e.g. Arriving from Kathgodam at 2 PM, parking needed"
                  className="mt-1 w-full rounded-sm border border-ink/20 bg-white p-3 text-sm"
                />
              </div>
            </div>

            {(!guestName.trim() || guestPhone.replace(/\D/g, "").length < 8) && (
              <p className="text-xs text-ink/75">
                Enter your full name and a valid phone number (minimum 8 digits) to proceed.
              </p>
            )}

            <div className="flex flex-wrap justify-between gap-3 pt-2">
              <button
                type="button"
                onClick={() => setStep(3)}
                className="min-h-[44px] rounded-sm border border-ink/25 px-4 text-sm font-semibold text-ink"
              >
                ← Back to Meals &amp; Add-ons
              </button>
              <button
                type="button"
                disabled={!guestName.trim() || guestPhone.replace(/\D/g, "").length < 8}
                onClick={() => setStep(5)}
                className="min-h-[44px] rounded-sm bg-geru px-6 text-sm font-semibold text-white disabled:cursor-not-allowed disabled:bg-ink/25"
              >
                Review &amp; Simulated Payment →
              </button>
            </div>
          </section>
        )}

        {step === 5 && (
          <form
            onSubmit={handleConfirmBooking}
            className="space-y-5 rounded-sm border border-ink/15 bg-mist-surface p-6 shadow-sm"
          >
            <h2 className="font-display text-2xl font-semibold text-lake">
              5. Choose Simulated Payment Method
            </h2>
            <p className="rounded-sm border border-gold/50 bg-gold/15 px-4 py-2.5 text-xs font-medium text-ink">
              Demo Payment Step: Select UPI, Card, or Pay at Hotel. No real payment is processed and
              we never ask for card numbers or UPI PINs.
            </p>

            <div className="grid gap-3 sm:grid-cols-3">
              {[
                { id: "upi" as const, title: "UPI (Simulated)", desc: "Instant booking via UPI app flow" },
                { id: "card" as const, title: "Card (Simulated)", desc: "Visa / Mastercard / RuPay demo" },
                {
                  id: "pay-at-hotel" as const,
                  title: "Pay at Hotel",
                  desc: "Hold room & pay at Mallital desk",
                },
              ].map((pm) => {
                const active = paymentMethod === pm.id;
                return (
                  <button
                    key={pm.id}
                    type="button"
                    aria-pressed={active}
                    onClick={() => setPaymentMethod(pm.id)}
                    className={`rounded-sm border p-4 text-left transition-colors ${
                      active
                        ? "border-geru bg-white ring-1 ring-geru"
                        : "border-ink/15 bg-white/75 hover:border-lake"
                    }`}
                  >
                    <strong className="block text-sm text-lake">{pm.title}</strong>
                    <span className="mt-1 block text-xs text-ink/75">{pm.desc}</span>
                  </button>
                );
              })}
            </div>

            {submitError && (
              <div
                role="alert"
                className="rounded-sm border border-geru bg-geru/10 px-4 py-3 text-sm font-semibold text-geru"
              >
                {submitError}
              </div>
            )}

            <div className="flex flex-wrap justify-between gap-3 pt-2">
              <button
                type="button"
                onClick={() => setStep(4)}
                className="min-h-[44px] rounded-sm border border-ink/25 px-4 text-sm font-semibold text-ink"
              >
                ← Back to Guest Details
              </button>
              <button
                type="submit"
                className="min-h-[44px] rounded-sm bg-geru px-6 text-sm font-semibold text-white hover:bg-geru/90"
              >
                Confirm Booking ({formatInr(quote.grandTotal)})
              </button>
            </div>
          </form>
        )}
      </div>

      <aside className="lg:col-span-4">
        <div className="sticky top-24 rounded-sm border border-lake/20 bg-white p-5 shadow-md">
          <div className="border-b border-ink/10 pb-3">
            <p className="text-xs font-semibold uppercase tracking-wider text-geru">
              Live Price Breakdown
            </p>
            <h2 className="font-display text-2xl font-semibold text-lake">
              {roomsCount} × {selectedRoom.name}
            </h2>
            <p className="text-xs text-ink/75">
              {checkIn} → {checkOut} ({quote.nightsCount} night{quote.nightsCount === 1 ? "" : "s"})
              · {adults} adult{adults === 1 ? "" : "s"}
              {children > 0 ? `, ${children} child${children === 1 ? "" : "ren"}` : ""}
            </p>
          </div>

          <dl className="mt-4 space-y-2.5 text-sm">
            <div className="flex justify-between">
              <dt className="text-ink/80">Base Room Tariff</dt>
              <dd className="font-medium">{formatInr(quote.baseRoomSubtotal)}</dd>
            </div>

            {quote.surchargeTotal > 0 && (
              <div className="flex justify-between text-ink/85">
                <dt>Weekend / Peak Surcharge</dt>
                <dd>+ {formatInr(quote.surchargeTotal)}</dd>
              </div>
            )}

            {quote.discountTotal > 0 && (
              <div className="flex justify-between font-medium text-deodar">
                <dt>Coupon ({PRICING_RULES.couponCode} -10%)</dt>
                <dd>− {formatInr(quote.discountTotal)}</dd>
              </div>
            )}

            {quote.extraBedTotal > 0 && (
              <div className="flex justify-between">
                <dt>Extra Bed ({extraBedsCount} × ₹1,000/night)</dt>
                <dd>+ {formatInr(quote.extraBedTotal)}</dd>
              </div>
            )}

            <div className="flex justify-between border-t border-ink/10 pt-2.5">
              <dt className="font-medium text-lake">
                Room GST (
                {quote.gstRatesUsed.map((r) => `${Math.round(r * 100)}%`).join(" & ") || "5%"})
                <span className="block text-[11px] font-normal text-ink/65">
                  5% ≤ ₹7,500 · 18% &gt; ₹7,500 per room-night
                </span>
              </dt>
              <dd className="font-semibold text-lake">{formatInr(quote.roomGstTotal)}</dd>
            </div>

            {quote.mealsTotal > 0 && (
              <div className="flex justify-between">
                <dt>
                  Meals
                  <span className="block text-[11px] text-ink/65">
                    Taxes on meals payable at hotel
                  </span>
                </dt>
                <dd>{formatInr(quote.mealsTotal)}</dd>
              </div>
            )}

            {quote.addOnsTotal > 0 && (
              <div className="flex justify-between">
                <dt>
                  Selected Add-ons
                  <span className="block text-[11px] text-ink/65">
                    Taxes on add-ons payable at hotel
                  </span>
                </dt>
                <dd>{formatInr(quote.addOnsTotal)}</dd>
              </div>
            )}

            <div className="flex items-baseline justify-between border-t-2 border-lake pt-3 font-display text-xl font-semibold text-lake">
              <dt>Total Estimate</dt>
              <dd>
                <AnimatedTotal value={quote.grandTotal} />
              </dd>
            </div>
          </dl>

          {quote.nights.length > 0 && (
            <details className="mt-4 rounded-sm bg-mist p-3 text-xs">
              <summary className="cursor-pointer font-semibold text-lake">
                Night-by-night rate &amp; GST detail
              </summary>
              <ul className="mt-2 space-y-1.5 text-ink/80">
                {quote.nights.map((n) => (
                  <li key={n.date} className="flex justify-between gap-2">
                    <span>
                      {n.date}
                      {n.isWeekend ? " (Fri/Sat)" : ""}
                      {n.isPeak ? " (Peak)" : ""}
                    </span>
                    <span>
                      {formatInr(n.nightRoomSubtotal)} + {formatInr(n.nightGstTotal)} GST
                    </span>
                  </li>
                ))}
              </ul>
            </details>
          )}
        </div>
      </aside>
    </div>
  );
}
