"use client";

import { useMemo, useState, useSyncExternalStore } from "react";
import { RESORT_INFO, ROOMS, type RoomId } from "@/config/resort";
import {
  addDaysYmd,
  enumerateNights,
  formatInr,
  getTodayIstYmd,
} from "@/lib/booking-engine";
import {
  addBlockedDateRange,
  cancelBooking,
  getCachedDemoState,
  getServerDemoSnapshot,
  removeBlockedDateRange,
  resetDemoState,
  setAdminSignedIn,
  subscribeStore,
  updateBookingStatus,
  updateRoomRate,
} from "@/lib/booking-store";

function noopSubscribe() {
  return () => {};
}

export function AdminDashboardClient() {
  const today = useSyncExternalStore(
    noopSubscribe,
    () => getTodayIstYmd(),
    () => "2026-12-22"
  );
  const state = useSyncExternalStore(
    subscribeStore,
    getCachedDemoState,
    getServerDemoSnapshot
  );

  const [email, setEmail] = useState("");
  const [pin, setPin] = useState("");
  const [loginError, setLoginError] = useState<string | null>(null);
  const [statusFilter, setStatusFilter] = useState<string>("all");

  const [rateEdits, setRateEdits] = useState<Partial<Record<RoomId, string>>>({});
  const [blockRoomId, setBlockRoomId] = useState<RoomId | "all">("all");
  const [customBlockStart, setCustomBlockStart] = useState<string | null>(null);
  const [customBlockEnd, setCustomBlockEnd] = useState<string | null>(null);
  const [blockReason, setBlockReason] = useState("Private family function");
  const [adminToast, setAdminToast] = useState<string | null>(null);

  const blockStart = customBlockStart ?? addDaysYmd(today, 4);
  const blockEnd = customBlockEnd ?? addDaysYmd(today, 6);

  const next14Days = useMemo(
    () => enumerateNights(today, addDaysYmd(today, 14)),
    [today]
  );

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    if (
      email.trim().toLowerCase() === RESORT_INFO.demoCredentials.email &&
      pin.trim() === RESORT_INFO.demoCredentials.pin
    ) {
      setLoginError(null);
      setAdminSignedIn(true);
    } else {
      setLoginError("Invalid demo credentials. Use the owner login displayed on screen.");
    }
  };

  const quickFillDemo = () => {
    setEmail(RESORT_INFO.demoCredentials.email);
    setPin(RESORT_INFO.demoCredentials.pin);
    setLoginError(null);
  };

  if (!state.adminSignedIn) {
    return (
      <div className="mx-auto max-w-md rounded-sm border border-ink/15 bg-mist-surface p-6 sm:p-8 shadow-sm">
        <p className="text-xs font-semibold uppercase tracking-widest text-geru">
          Owner Access · {RESORT_INFO.ownerName}
        </p>
        <h2 className="font-display mt-1 text-2xl font-semibold text-lake">
          MS Hotels Admin Login
        </h2>

        <div className="mt-4 rounded-sm border border-gold/60 bg-gold/15 p-3.5 text-xs text-ink">
          <div className="flex items-center justify-between gap-2">
            <strong>Demo Login Credentials:</strong>
            <button
              type="button"
              onClick={quickFillDemo}
              className="font-semibold text-geru underline underline-offset-2"
            >
              Auto-fill
            </button>
          </div>
          <p className="mt-1">
            Email: <code>{RESORT_INFO.demoCredentials.email}</code>
          </p>
          <p>
            Password: <code>{RESORT_INFO.demoCredentials.pin}</code>
          </p>
        </div>

        <form onSubmit={handleLogin} className="mt-5 space-y-4">
          <div>
            <label htmlFor="adm-email" className="block text-xs font-semibold uppercase text-lake">
              Owner Email
            </label>
            <input
              id="adm-email"
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder={RESORT_INFO.demoCredentials.email}
              className="mt-1 min-h-[44px] w-full rounded-sm border border-ink/20 bg-white px-3 text-sm"
            />
          </div>
          <div>
            <label htmlFor="adm-pin" className="block text-xs font-semibold uppercase text-lake">
              Password
            </label>
            <input
              id="adm-pin"
              type="password"
              required
              value={pin}
              onChange={(e) => setPin(e.target.value)}
              placeholder="••••••••"
              className="mt-1 min-h-[44px] w-full rounded-sm border border-ink/20 bg-white px-3 text-sm"
            />
          </div>

          {loginError && (
            <p role="alert" className="rounded-sm bg-geru/10 px-3 py-2 text-xs font-semibold text-geru">
              {loginError}
            </p>
          )}

          <button
            type="submit"
            className="min-h-[44px] w-full rounded-sm bg-geru px-5 text-sm font-semibold text-white hover:bg-geru/90"
          >
            Sign In to Dashboard
          </button>
        </form>
      </div>
    );
  }

  const activeBookings = state.bookings.filter((b) => b.status !== "cancelled");
  const cancelledBookings = state.bookings.filter((b) => b.status === "cancelled");
  const arrivalsToday = activeBookings.filter((b) => b.checkIn === today);
  const departuresToday = activeBookings.filter((b) => b.checkOut === today);

  const grossRevenue = activeBookings.reduce((s, b) => s + b.pricing.grandTotal, 0);
  const roomGstRevenue = activeBookings.reduce((s, b) => s + b.pricing.roomGstTotal, 0);
  const cancellationFees = cancelledBookings.reduce((s, b) => s + (b.cancellationFee ?? 0), 0);

  const filteredBookings =
    statusFilter === "all"
      ? state.bookings
      : state.bookings.filter((b) => b.status === statusFilter);

  const handleRateSave = (id: RoomId) => {
    const raw = rateEdits[id] ?? String(state.rateOverrides[id]);
    const val = Number(raw);
    if (!Number.isFinite(val) || val < 500) return;
    updateRoomRate(id, val);
    setAdminToast(
      `Updated base rate for ${ROOMS.find((r) => r.id === id)?.name} to ${formatInr(val)}.`
    );
  };

  const handleBlockDates = (e: React.FormEvent) => {
    e.preventDefault();
    if (!blockStart || !blockEnd || blockEnd <= blockStart) {
      setAdminToast("Block end date must be after start date.");
      return;
    }
    addBlockedDateRange({
      roomId: blockRoomId,
      startDate: blockStart,
      endDate: blockEnd,
      reason: blockReason.trim() || "Owner hold",
    });
    setAdminToast("Dates blocked successfully.");
  };

  return (
    <div className="space-y-8">
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-sm border border-ink/15 bg-mist-surface p-4">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wider text-geru">
            Signed in as {RESORT_INFO.ownerName}
          </p>
          <p className="text-sm text-ink/80">
            Local demo store synchronized in real time with <code>/rooms</code>, <code>/book</code>,
            and <code>/manage-booking</code>.
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => {
              resetDemoState();
              setRateEdits({});
              setAdminToast("Demo bookings, rates, and blocked dates reset to default.");
            }}
            className="min-h-[40px] rounded-sm border border-lake px-3.5 text-xs font-semibold text-lake hover:bg-lake hover:text-white"
          >
            Reset Demo Data
          </button>
          <button
            type="button"
            onClick={() => setAdminSignedIn(false)}
            className="min-h-[40px] rounded-sm border border-ink/25 px-3.5 text-xs font-semibold text-ink hover:border-geru hover:text-geru"
          >
            Sign Out
          </button>
        </div>
      </div>

      {adminToast && (
        <div role="status" className="rounded-sm border border-deodar bg-deodar/10 px-4 py-2.5 text-sm font-semibold text-deodar">
          {adminToast}
        </div>
      )}

      <section aria-labelledby="adm-kpi-heading">
        <h2 id="adm-kpi-heading" className="sr-only">Revenue and occupancy summary</h2>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <div className="rounded-sm border border-ink/12 bg-white p-5">
            <p className="text-xs font-semibold uppercase text-ink/65">Active Booking Value</p>
            <p className="font-display mt-1 text-3xl font-semibold text-lake">
              {formatInr(grossRevenue)}
            </p>
            <p className="mt-1 text-xs text-deodar">
              Incl. {formatInr(roomGstRevenue)} room GST
            </p>
          </div>
          <div className="rounded-sm border border-ink/12 bg-white p-5">
            <p className="text-xs font-semibold uppercase text-ink/65">Active Bookings</p>
            <p className="font-display mt-1 text-3xl font-semibold text-lake">
              {activeBookings.length}
            </p>
            <p className="mt-1 text-xs text-ink/70">
              {cancelledBookings.length} cancelled ({formatInr(cancellationFees)} fee)
            </p>
          </div>
          <div className="rounded-sm border border-ink/12 bg-white p-5">
            <p className="text-xs font-semibold uppercase text-ink/65">Today&apos;s Arrivals</p>
            <p className="font-display mt-1 text-3xl font-semibold text-deodar">
              {arrivalsToday.length}
            </p>
            <p className="mt-1 text-xs text-ink/70">Date: {today}</p>
          </div>
          <div className="rounded-sm border border-ink/12 bg-white p-5">
            <p className="text-xs font-semibold uppercase text-ink/65">Today&apos;s Departures</p>
            <p className="font-display mt-1 text-3xl font-semibold text-geru">
              {departuresToday.length}
            </p>
            <p className="mt-1 text-xs text-ink/70">Check-out {RESORT_INFO.checkOutTime}</p>
          </div>
        </div>
      </section>

      <section aria-labelledby="adm-today-heading" className="grid gap-6 md:grid-cols-2">
        <div className="rounded-sm border border-ink/15 bg-mist-surface p-5">
          <h2 id="adm-today-heading" className="font-display text-xl font-semibold text-lake">
            Today&apos;s Arrivals ({today})
          </h2>
          {arrivalsToday.length === 0 ? (
            <p className="mt-3 text-sm text-ink/70">No arrivals scheduled for today.</p>
          ) : (
            <ul className="mt-3 space-y-3">
              {arrivalsToday.map((b) => (
                <li
                  key={b.id}
                  className="flex flex-wrap items-center justify-between gap-2 rounded-sm bg-white p-3.5 text-sm border border-ink/10"
                >
                  <div>
                    <strong className="text-lake">
                      {b.id} · {b.guestName}
                    </strong>
                    <p className="text-xs text-ink/75">
                      {b.roomsCount}× {b.roomName} · {b.guestPhone}
                    </p>
                  </div>
                  <button
                    type="button"
                    disabled={b.status === "checked-in"}
                    onClick={() => updateBookingStatus(b.id, "checked-in")}
                    className="min-h-[36px] rounded-sm bg-deodar px-3 text-xs font-semibold text-white disabled:bg-ink/20"
                  >
                    {b.status === "checked-in" ? "Checked In" : "Mark Check-In"}
                  </button>
                </li>
              ))}
            </ul>
          )}
        </div>

        <div className="rounded-sm border border-ink/15 bg-mist-surface p-5">
          <h2 className="font-display text-xl font-semibold text-lake">
            Today&apos;s Departures ({today})
          </h2>
          {departuresToday.length === 0 ? (
            <p className="mt-3 text-sm text-ink/70">No check-outs scheduled for today.</p>
          ) : (
            <ul className="mt-3 space-y-3">
              {departuresToday.map((b) => (
                <li
                  key={b.id}
                  className="flex flex-wrap items-center justify-between gap-2 rounded-sm bg-white p-3.5 text-sm border border-ink/10"
                >
                  <div>
                    <strong className="text-lake">
                      {b.id} · {b.guestName}
                    </strong>
                    <p className="text-xs text-ink/75">
                      {b.roomsCount}× {b.roomName} · Due:{" "}
                      {b.paymentMethod === "pay-at-hotel"
                        ? formatInr(b.pricing.grandTotal)
                        : "Settled"}
                    </p>
                  </div>
                  <button
                    type="button"
                    disabled={b.status === "checked-out"}
                    onClick={() => updateBookingStatus(b.id, "checked-out")}
                    className="min-h-[36px] rounded-sm bg-lake px-3 text-xs font-semibold text-white disabled:bg-ink/20"
                  >
                    {b.status === "checked-out" ? "Checked Out" : "Mark Check-Out"}
                  </button>
                </li>
              ))}
            </ul>
          )}
        </div>
      </section>

      <section aria-labelledby="adm-cal-heading" className="rounded-sm border border-ink/15 bg-white p-5">
        <h2 id="adm-cal-heading" className="font-display text-2xl font-semibold text-lake">
          14-Day Occupancy Calendar
        </h2>
        <p className="mt-1 text-xs text-ink/75">
          Shows booked / total inventory per room category (and owner-blocked dates).
        </p>

        <div className="mt-4 overflow-x-auto">
          <table className="w-full min-w-[760px] border-collapse text-xs">
            <thead>
              <tr className="border-b border-ink/15 bg-mist text-left">
                <th scope="col" className="p-2.5 font-semibold text-lake">Room Category</th>
                {next14Days.map((d) => (
                  <th key={d} scope="col" className="p-2 text-center font-semibold text-ink/80">
                    {d.slice(5)}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-ink/10">
              {ROOMS.map((room) => (
                <tr key={room.id}>
                  <th scope="row" className="p-2.5 text-left font-semibold text-ink">
                    {room.name} ({room.totalInventory})
                  </th>
                  {next14Days.map((day) => {
                    const blocked = state.blockedRanges.some(
                      (b) =>
                        (b.roomId === "all" || b.roomId === room.id) &&
                        day >= b.startDate &&
                        day < b.endDate
                    );
                    const bookedCount = activeBookings
                      .filter(
                        (bk) =>
                          bk.roomId === room.id && day >= bk.checkIn && day < bk.checkOut
                      )
                      .reduce((s, bk) => s + bk.roomsCount, 0);

                    return (
                      <td
                        key={day}
                        className={`p-2 text-center font-semibold ${
                          blocked
                            ? "bg-geru/20 text-geru"
                            : bookedCount >= room.totalInventory
                              ? "bg-gold/35 text-ink"
                              : bookedCount > 0
                                ? "bg-deodar/15 text-deodar"
                                : "text-ink/50"
                        }`}
                      >
                        {blocked ? "BLK" : `${bookedCount}/${room.totalInventory}`}
                      </td>
                    );
                  })}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      <div className="grid gap-6 lg:grid-cols-2">
        <section aria-labelledby="adm-rates-heading" className="rounded-sm border border-ink/15 bg-mist-surface p-5">
          <h2 id="adm-rates-heading" className="font-display text-2xl font-semibold text-lake">
            Change Base Room Rates
          </h2>
          <div className="mt-4 space-y-3">
            {ROOMS.map((r) => (
              <div
                key={r.id}
                className="flex flex-wrap items-center justify-between gap-2 rounded-sm bg-white p-3 border border-ink/10"
              >
                <label htmlFor={`rate-${r.id}`} className="text-sm font-semibold text-ink">
                  {r.name}
                </label>
                <div className="flex items-center gap-2">
                  <input
                    id={`rate-${r.id}`}
                    type="number"
                    min={500}
                    step={100}
                    value={rateEdits[r.id] ?? String(state.rateOverrides[r.id])}
                    onChange={(e) =>
                      setRateEdits((prev) => ({ ...prev, [r.id]: e.target.value }))
                    }
                    className="min-h-[40px] w-28 rounded-sm border border-ink/20 px-2.5 text-sm font-semibold"
                  />
                  <button
                    type="button"
                    onClick={() => handleRateSave(r.id)}
                    className="min-h-[40px] rounded-sm bg-lake px-3 text-xs font-semibold text-white hover:bg-lake/90"
                  >
                    Save
                  </button>
                </div>
              </div>
            ))}
          </div>
        </section>

        <section aria-labelledby="adm-block-heading" className="rounded-sm border border-ink/15 bg-mist-surface p-5">
          <h2 id="adm-block-heading" className="font-display text-2xl font-semibold text-lake">
            Block / Hold Dates
          </h2>
          <form onSubmit={handleBlockDates} className="mt-4 grid gap-3 sm:grid-cols-2">
            <div className="sm:col-span-2">
              <label htmlFor="blk-room" className="block text-xs font-semibold uppercase text-lake">
                Room Scope
              </label>
              <select
                id="blk-room"
                value={blockRoomId}
                onChange={(e) => setBlockRoomId(e.target.value as RoomId | "all")}
                className="mt-1 min-h-[40px] w-full rounded-sm border border-ink/20 bg-white px-3 text-sm"
              >
                <option value="all">All Rooms (Full Property Hold)</option>
                {ROOMS.map((r) => (
                  <option key={r.id} value={r.id}>
                    {r.name}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label htmlFor="blk-start" className="block text-xs font-semibold uppercase text-lake">
                From Date
              </label>
              <input
                id="blk-start"
                type="date"
                value={blockStart}
                onChange={(e) => setCustomBlockStart(e.target.value)}
                className="mt-1 min-h-[40px] w-full rounded-sm border border-ink/20 bg-white px-2.5 text-sm"
              />
            </div>
            <div>
              <label htmlFor="blk-end" className="block text-xs font-semibold uppercase text-lake">
                Until (Check-out)
              </label>
              <input
                id="blk-end"
                type="date"
                value={blockEnd}
                onChange={(e) => setCustomBlockEnd(e.target.value)}
                className="mt-1 min-h-[40px] w-full rounded-sm border border-ink/20 bg-white px-2.5 text-sm"
              />
            </div>
            <div className="sm:col-span-2">
              <label htmlFor="blk-reason" className="block text-xs font-semibold uppercase text-lake">
                Reason
              </label>
              <input
                id="blk-reason"
                type="text"
                value={blockReason}
                onChange={(e) => setBlockReason(e.target.value)}
                className="mt-1 min-h-[40px] w-full rounded-sm border border-ink/20 bg-white px-3 text-sm"
              />
            </div>
            <div className="sm:col-span-2">
              <button
                type="submit"
                className="min-h-[40px] rounded-sm bg-geru px-4 text-xs font-semibold text-white"
              >
                Add Date Block
              </button>
            </div>
          </form>

          {state.blockedRanges.length > 0 && (
            <ul className="mt-4 space-y-2 border-t border-ink/10 pt-3 text-xs">
              {state.blockedRanges.map((blk) => (
                <li
                  key={blk.id}
                  className="flex items-center justify-between gap-2 rounded-sm bg-white px-3 py-2 border border-ink/10"
                >
                  <span>
                    <strong>{blk.roomId === "all" ? "All Rooms" : blk.roomId}</strong>:{" "}
                    {blk.startDate} → {blk.endDate} ({blk.reason})
                  </span>
                  <button
                    type="button"
                    onClick={() => removeBlockedDateRange(blk.id)}
                    className="font-semibold text-geru underline"
                  >
                    Unblock
                  </button>
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>

      <section aria-labelledby="adm-bookings-heading" className="rounded-sm border border-ink/15 bg-white p-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 id="adm-bookings-heading" className="font-display text-2xl font-semibold text-lake">
            All Bookings ({filteredBookings.length})
          </h2>
          <div className="flex flex-wrap gap-2">
            {["all", "confirmed", "checked-in", "checked-out", "cancelled"].map((st) => (
              <button
                key={st}
                type="button"
                onClick={() => setStatusFilter(st)}
                className={`min-h-[36px] rounded-sm border px-3 text-xs font-semibold capitalize ${
                  statusFilter === st
                    ? "border-lake bg-lake text-white"
                    : "border-ink/20 text-ink"
                }`}
              >
                {st}
              </button>
            ))}
          </div>
        </div>

        <div className="mt-4 overflow-x-auto">
          <table className="w-full min-w-[720px] border-collapse text-left text-sm">
            <thead>
              <tr className="border-b border-ink/15 bg-mist text-xs uppercase text-lake">
                <th scope="col" className="p-3">ID</th>
                <th scope="col" className="p-3">Guest</th>
                <th scope="col" className="p-3">Room &amp; Dates</th>
                <th scope="col" className="p-3">Total (GST)</th>
                <th scope="col" className="p-3">Status</th>
                <th scope="col" className="p-3">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-ink/10">
              {filteredBookings.map((b) => (
                <tr key={b.id}>
                  <td className="p-3 font-semibold text-lake">{b.id}</td>
                  <td className="p-3">
                    <div className="font-medium text-ink">{b.guestName}</div>
                    <div className="text-xs text-ink/70">{b.guestPhone}</div>
                  </td>
                  <td className="p-3 text-xs">
                    <div className="font-semibold text-ink">
                      {b.roomsCount}× {b.roomName}
                    </div>
                    <div className="text-ink/75">
                      {b.checkIn} → {b.checkOut} ({b.nightsCount}n)
                    </div>
                  </td>
                  <td className="p-3 text-xs">
                    <div className="font-semibold text-lake">{formatInr(b.pricing.grandTotal)}</div>
                    <div className="text-ink/70">GST {formatInr(b.pricing.roomGstTotal)}</div>
                  </td>
                  <td className="p-3">
                    <span
                      className={`inline-block rounded-sm px-2 py-0.5 text-[11px] font-bold uppercase ${
                        b.status === "cancelled"
                          ? "bg-geru/15 text-geru"
                          : b.status === "checked-in"
                            ? "bg-deodar/20 text-deodar"
                            : "bg-gold/30 text-ink"
                      }`}
                    >
                      {b.status}
                    </span>
                  </td>
                  <td className="p-3">
                    {b.status !== "cancelled" && (
                      <div className="flex flex-wrap gap-2">
                        {b.status === "confirmed" && (
                          <button
                            type="button"
                            onClick={() => updateBookingStatus(b.id, "checked-in")}
                            className="rounded-sm bg-deodar px-2.5 py-1 text-xs font-semibold text-white"
                          >
                            Check In
                          </button>
                        )}
                        <button
                          type="button"
                          onClick={() => {
                            cancelBooking(b.id);
                            setAdminToast(`Cancelled ${b.id} and restored room availability.`);
                          }}
                          className="rounded-sm border border-geru px-2.5 py-1 text-xs font-semibold text-geru hover:bg-geru hover:text-white"
                        >
                          Cancel
                        </button>
                      </div>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}
