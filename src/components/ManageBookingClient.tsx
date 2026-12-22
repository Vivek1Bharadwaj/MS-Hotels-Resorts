"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useState, useSyncExternalStore } from "react";
import { MEAL_PLANS, RESORT_INFO } from "@/config/resort";
import { evaluateCancellation, formatInr, getTodayIstYmd } from "@/lib/booking-engine";
import {
  cancelBooking,
  findBookingByIdAndPhone,
  getCachedDemoState,
  getServerDemoSnapshot,
  subscribeStore,
} from "@/lib/booking-store";

function noopSubscribe() {
  return () => {};
}

export function ManageBookingClient() {
  const searchParams = useSearchParams();
  const initialId = searchParams.get("id") ?? "";
  const initialPhone = searchParams.get("phone") ?? "";

  const storeState = useSyncExternalStore(
    subscribeStore,
    getCachedDemoState,
    getServerDemoSnapshot
  );
  const todayYmd = useSyncExternalStore(
    noopSubscribe,
    () => getTodayIstYmd(),
    () => "2026-12-22"
  );

  const [bookingId, setBookingId] = useState(initialId);
  const [phone, setPhone] = useState(initialPhone);
  const [searchedKey, setSearchedKey] = useState<{ id: string; phone: string } | null>(
    initialId && initialPhone ? { id: initialId, phone: initialPhone } : null
  );
  const [confirmCancelOpen, setConfirmCancelOpen] = useState(false);
  const [cancelMessage, setCancelMessage] = useState<string | null>(null);
  const [cancelError, setCancelError] = useState<string | null>(null);

  const found = searchedKey
    ? findBookingByIdAndPhone(searchedKey.id, searchedKey.phone, storeState)
    : null;
  const lookupError =
    searchedKey && !found
      ? "No matching booking found. Double-check your Booking ID (e.g. MSH-2604) and phone number."
      : null;

  const handleLookup = (e: React.FormEvent) => {
    e.preventDefault();
    setCancelMessage(null);
    setCancelError(null);
    setConfirmCancelOpen(false);
    setSearchedKey({ id: bookingId, phone });
  };

  const handleSampleFill = () => {
    const seed =
      storeState.bookings.find((b) => b.status === "confirmed") ?? storeState.bookings[0];
    if (!seed) return;
    setBookingId(seed.id);
    setPhone(seed.guestPhone);
    setSearchedKey({ id: seed.id, phone: seed.guestPhone });
    setCancelMessage(null);
    setCancelError(null);
    setConfirmCancelOpen(false);
  };

  const handleConfirmCancel = () => {
    if (!found) return;
    const res = cancelBooking(found.id);
    if (!res.ok) {
      setCancelError(res.error);
      return;
    }
    setConfirmCancelOpen(false);
    setCancelError(null);
    setCancelMessage(
      res.fee === 0
        ? `Booking ${res.booking.id} cancelled free of charge. Room inventory has been restored.`
        : `Booking ${res.booking.id} cancelled with 1-night retention charge of ${formatInr(
            res.fee
          )}. Room inventory has been restored.`
    );
  };

  const terms = found ? evaluateCancellation(found, todayYmd) : null;
  const mealInfo = found ? MEAL_PLANS.find((m) => m.id === found.mealPlan) : null;

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <form
        onSubmit={handleLookup}
        className="no-print rounded-sm border border-ink/15 bg-mist-surface p-6 shadow-sm"
      >
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="font-display text-2xl font-semibold text-lake">
            Find Your Reservation
          </h2>
          <button
            type="button"
            onClick={handleSampleFill}
            className="text-xs font-semibold text-geru underline underline-offset-2"
          >
            Fill a sample booking
          </button>
        </div>

        <div className="mt-4 grid gap-4 sm:grid-cols-2">
          <div>
            <label htmlFor="mb-id" className="block text-xs font-semibold uppercase text-lake">
              Booking ID *
            </label>
            <input
              id="mb-id"
              type="text"
              required
              value={bookingId}
              onChange={(e) => setBookingId(e.target.value)}
              placeholder="e.g. MSH-2604"
              className="mt-1 min-h-[44px] w-full rounded-sm border border-ink/20 bg-white px-3 text-sm uppercase"
            />
          </div>
          <div>
            <label htmlFor="mb-phone" className="block text-xs font-semibold uppercase text-lake">
              Registered Phone Number *
            </label>
            <input
              id="mb-phone"
              type="tel"
              required
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              placeholder="e.g. 98100 44444"
              className="mt-1 min-h-[44px] w-full rounded-sm border border-ink/20 bg-white px-3 text-sm"
            />
          </div>
        </div>

        {(lookupError || cancelError) && (
          <p role="alert" className="mt-3 rounded-sm bg-geru/10 px-3 py-2 text-sm font-semibold text-geru">
            {cancelError || lookupError}
          </p>
        )}

        <button
          type="submit"
          className="mt-4 min-h-[44px] rounded-sm bg-geru px-6 text-sm font-semibold text-white hover:bg-geru/90"
        >
          Look Up Booking
        </button>
      </form>

      {cancelMessage && (
        <div role="status" className="rounded-sm border border-deodar bg-deodar/10 p-4 text-sm font-semibold text-deodar">
          {cancelMessage}
        </div>
      )}

      {found && (
        <div className="print-receipt rounded-sm border border-ink/15 bg-white p-6 shadow-sm">
          <div className="flex flex-wrap items-start justify-between gap-3 border-b border-ink/10 pb-4">
            <div>
              <p className="text-xs font-semibold uppercase tracking-wider text-geru">
                Booking Reference
              </p>
              <h3 className="font-display text-2xl font-semibold text-lake">{found.id}</h3>
            </div>
            <span
              className={`rounded-sm px-3 py-1 text-xs font-bold uppercase ${
                found.status === "cancelled"
                  ? "bg-geru/15 text-geru"
                  : "bg-deodar/15 text-deodar"
              }`}
            >
              {found.status}
            </span>
          </div>

          <dl className="mt-4 grid gap-3 text-sm sm:grid-cols-2">
            <div>
              <dt className="text-xs text-ink/70">Guest</dt>
              <dd className="font-semibold text-ink">{found.guestName}</dd>
            </div>
            <div>
              <dt className="text-xs text-ink/70">Phone</dt>
              <dd className="font-semibold text-ink">{found.guestPhone}</dd>
            </div>
            <div>
              <dt className="text-xs text-ink/70">Room &amp; Meals</dt>
              <dd className="font-semibold text-ink">
                {found.roomsCount} × {found.roomName} ({mealInfo?.name})
              </dd>
            </div>
            <div>
              <dt className="text-xs text-ink/70">Dates</dt>
              <dd className="font-semibold text-ink">
                {found.checkIn} → {found.checkOut} ({found.nightsCount} nights)
              </dd>
            </div>
            <div>
              <dt className="text-xs text-ink/70">Room GST</dt>
              <dd className="font-semibold text-lake">{formatInr(found.pricing.roomGstTotal)}</dd>
            </div>
            <div>
              <dt className="text-xs text-ink/70">Total Amount</dt>
              <dd className="font-display text-xl font-semibold text-lake">
                {formatInr(found.pricing.grandTotal)}
              </dd>
            </div>
          </dl>

          {found.status !== "cancelled" && terms && (
            <div className="no-print mt-6 border-t border-ink/10 pt-5 space-y-4">
              <p className="rounded-sm bg-mist p-3 text-xs text-ink/85">
                <strong>Cancellation Terms:</strong> {terms.policyNote}
              </p>

              <div className="flex flex-wrap gap-3">
                <button
                  type="button"
                  onClick={() => window.print()}
                  className="min-h-[44px] rounded-sm border border-lake px-4 text-sm font-semibold text-lake hover:bg-lake hover:text-white"
                >
                  Print Receipt
                </button>
                <a
                  href={`https://wa.me/${RESORT_INFO.whatsappNumber}?text=${encodeURIComponent(
                    `Namaste! Enquiry regarding booking ${found.id} (${found.checkIn} to ${found.checkOut}).`
                  )}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex min-h-[44px] items-center rounded-sm bg-deodar px-4 text-sm font-semibold text-white"
                >
                  WhatsApp Desk
                </a>
                {!confirmCancelOpen && (
                  <button
                    type="button"
                    onClick={() => setConfirmCancelOpen(true)}
                    className="min-h-[44px] rounded-sm border border-geru px-4 text-sm font-semibold text-geru hover:bg-geru hover:text-white"
                  >
                    Cancel Booking
                  </button>
                )}
              </div>

              {confirmCancelOpen && (
                <div className="rounded-sm border-2 border-geru bg-geru/5 p-4">
                  <p className="text-sm font-semibold text-geru">
                    Confirm cancellation of {found.id}?{" "}
                    {terms.isFree
                      ? "No cancellation fee applies."
                      : `One-night fee of ${formatInr(terms.fee)} applies.`}
                  </p>
                  <div className="mt-3 flex gap-3">
                    <button
                      type="button"
                      onClick={handleConfirmCancel}
                      className="min-h-[40px] rounded-sm bg-geru px-4 text-xs font-semibold text-white"
                    >
                      Yes, Cancel Booking
                    </button>
                    <button
                      type="button"
                      onClick={() => setConfirmCancelOpen(false)}
                      className="min-h-[40px] rounded-sm border border-ink/25 px-4 text-xs font-semibold text-ink"
                    >
                      Keep Booking
                    </button>
                  </div>
                </div>
              )}
            </div>
          )}

          {found.status === "cancelled" && (
            <div className="no-print mt-5 border-t border-ink/10 pt-4 text-sm text-ink/80">
              Cancelled fee recorded:{" "}
              <strong>{formatInr(found.cancellationFee ?? 0)}</strong>.{" "}
              <Link href="/book" className="font-semibold text-geru underline">
                Book new dates
              </Link>
              .
            </div>
          )}
        </div>
      )}
    </div>
  );
}
