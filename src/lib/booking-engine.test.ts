import assert from "node:assert/strict";
import test from "node:test";
import {
  calculateBookingQuote,
  evaluateCancellation,
  getAvailableRoomsForDates,
} from "../lib/booking-engine";
import {
  buildSeedState,
  cancelBookingInState,
  createBookingInState,
  findBookingByIdAndPhone,
} from "../lib/booking-store";

const TODAY = "2026-12-10";

test("GST slab: 5% at or below ₹7,500 per room-night and 18% above ₹7,500", () => {
  // Family Suite is ₹6,900 on a Thursday weekday (2026-12-10) -> <= 7,500 -> 5% GST
  const lowGstQuote = calculateBookingQuote(
    {
      roomId: "family-suite",
      checkIn: "2026-12-10",
      checkOut: "2026-12-11",
      adults: 2,
      children: 2,
      roomsCount: 1,
      extraBedsCount: 0,
      mealPlan: "none",
      addOnIds: [],
    },
    { todayYmd: TODAY }
  );
  assert.equal(lowGstQuote.valid, true);
  assert.equal(lowGstQuote.roomTaxableSubtotal, 6900);
  assert.equal(lowGstQuote.roomGstTotal, Math.round(6900 * 0.05));
  assert.deepEqual(lowGstQuote.gstRatesUsed, [0.05]);

  // Royal Lake Suite is ₹9,500 on weekday (even with DIRECT10 -> ₹8,550 > 7,500) -> 18% GST
  const highGstQuote = calculateBookingQuote(
    {
      roomId: "royal-lake-suite",
      checkIn: "2026-12-10",
      checkOut: "2026-12-11",
      adults: 2,
      children: 0,
      roomsCount: 1,
      extraBedsCount: 0,
      mealPlan: "none",
      addOnIds: [],
      couponCode: "DIRECT10",
    },
    { todayYmd: TODAY }
  );
  assert.equal(highGstQuote.valid, true);
  assert.equal(highGstQuote.roomTaxableSubtotal, 8550);
  assert.equal(highGstQuote.roomGstTotal, Math.round(8550 * 0.18));
  assert.deepEqual(highGstQuote.gstRatesUsed, [0.18]);
});

test("Surcharges: Fri/Sat +15% and Peak +25% stack additively, and DIRECT10 crosses ₹7,500 boundary accurately", () => {
  // 2026-12-25 is Friday inside Peak season (Dec 24 - Jan 2): +15% +25% = +40% on Deluxe ₹3,500 = ₹4,900
  const peakWeekend = calculateBookingQuote(
    {
      roomId: "deluxe-mountain-view",
      checkIn: "2026-12-25",
      checkOut: "2026-12-26",
      adults: 2,
      children: 0,
      roomsCount: 1,
      extraBedsCount: 0,
      mealPlan: "breakfast",
      addOnIds: ["boating"],
    },
    { todayYmd: TODAY }
  );
  assert.equal(peakWeekend.surchargeTotal, Math.round(3500 * 0.15) + Math.round(3500 * 0.25));
  assert.equal(peakWeekend.roomTaxableSubtotal, 4900);
  assert.equal(peakWeekend.roomGstTotal, Math.round(4900 * 0.05));
  assert.equal(peakWeekend.mealsTotal, 700); // 2 guests * ₹350
  assert.equal(peakWeekend.addOnsTotal, 500);

  // Family Suite ₹6,900 on Friday 2026-12-11 (+15% = ₹7,935 > 7,500 -> 18% GST)
  const familyFriday = calculateBookingQuote(
    {
      roomId: "family-suite",
      checkIn: "2026-12-11",
      checkOut: "2026-12-12",
      adults: 4,
      children: 0,
      roomsCount: 1,
      extraBedsCount: 0,
      mealPlan: "none",
      addOnIds: [],
    },
    { todayYmd: TODAY }
  );
  assert.equal(familyFriday.roomTaxableSubtotal, 7935);
  assert.deepEqual(familyFriday.gstRatesUsed, [0.18]);

  // Same Friday with DIRECT10 (-10% = ₹7,141 <= 7,500 -> drops back to 5% GST)
  const familyFridayDiscounted = calculateBookingQuote(
    {
      roomId: "family-suite",
      checkIn: "2026-12-11",
      checkOut: "2026-12-12",
      adults: 4,
      children: 0,
      roomsCount: 1,
      extraBedsCount: 0,
      mealPlan: "none",
      addOnIds: [],
      couponCode: "DIRECT10",
    },
    { todayYmd: TODAY }
  );
  assert.equal(familyFridayDiscounted.roomTaxableSubtotal, 7141);
  assert.deepEqual(familyFridayDiscounted.gstRatesUsed, [0.05]);
});

test("Capacity validation, extra bed, availability drop/restore, overbooking guard & idempotency", () => {
  // Deluxe fits 2 adults without extra bed; 3 guests fails unless extraBed = 1
  const tooMany = calculateBookingQuote(
    {
      roomId: "deluxe-mountain-view",
      checkIn: "2026-12-15",
      checkOut: "2026-12-16",
      adults: 3,
      children: 0,
      roomsCount: 1,
      extraBedsCount: 0,
      mealPlan: "none",
      addOnIds: [],
    },
    { todayYmd: TODAY }
  );
  assert.equal(tooMany.valid, false);

  const withExtraBed = calculateBookingQuote(
    {
      roomId: "deluxe-mountain-view",
      checkIn: "2026-12-15",
      checkOut: "2026-12-16",
      adults: 3,
      children: 0,
      roomsCount: 1,
      extraBedsCount: 1,
      mealPlan: "none",
      addOnIds: [],
    },
    { todayYmd: TODAY }
  );
  assert.equal(withExtraBed.valid, true);
  assert.equal(withExtraBed.extraBedTotal, 1000);

  // Store lifecycle: Royal Lake Suite has 2 rooms total
  let state = buildSeedState(TODAY);
  const availBefore = getAvailableRoomsForDates({
    roomId: "royal-lake-suite",
    checkIn: "2026-12-14",
    checkOut: "2026-12-16",
    bookings: state.bookings,
    blockedRanges: state.blockedRanges,
  });
  assert.equal(availBefore.availableRooms, 2);

  // Book 2 rooms -> availability drops to 0
  const r1 = createBookingInState(
    state,
    {
      idempotencyKey: "key-1",
      roomId: "royal-lake-suite",
      checkIn: "2026-12-14",
      checkOut: "2026-12-16",
      adults: 4,
      children: 0,
      roomsCount: 2,
      extraBedsCount: 0,
      mealPlan: "breakfast",
      addOnIds: [],
      guestName: "Vikram Negi",
      guestPhone: "+91 98111 55555",
      guestEmail: "vikram@example.com",
      paymentMethod: "upi",
    },
    TODAY
  );
  assert.equal(r1.ok, true);
  if (!r1.ok) return;
  state = r1.state;

  // Duplicate submission with same idempotencyKey must NOT duplicate or fail
  const dup = createBookingInState(
    state,
    {
      idempotencyKey: "key-1",
      roomId: "royal-lake-suite",
      checkIn: "2026-12-14",
      checkOut: "2026-12-16",
      adults: 4,
      children: 0,
      roomsCount: 2,
      extraBedsCount: 0,
      mealPlan: "breakfast",
      addOnIds: [],
      guestName: "Vikram Negi",
      guestPhone: "+91 98111 55555",
      guestEmail: "vikram@example.com",
      paymentMethod: "upi",
    },
    TODAY
  );
  assert.equal(dup.ok, true);
  if (dup.ok) assert.equal(dup.duplicate, true);

  // New booking on same dates must be rejected (no overbooking)
  const overbook = createBookingInState(
    state,
    {
      idempotencyKey: "key-2",
      roomId: "royal-lake-suite",
      checkIn: "2026-12-15",
      checkOut: "2026-12-16",
      adults: 2,
      children: 0,
      roomsCount: 1,
      extraBedsCount: 0,
      mealPlan: "none",
      addOnIds: [],
      guestName: "Other Guest",
      guestPhone: "+91 98222 66666",
      guestEmail: "other@example.com",
      paymentMethod: "card",
    },
    TODAY
  );
  assert.equal(overbook.ok, false);

  // Lookup by ID + Phone and cancel (within 7 days -> 1 night charge)
  const found = findBookingByIdAndPhone(r1.booking.id, "9811155555", state);
  assert.ok(found);
  const terms = evaluateCancellation(found, TODAY);
  assert.equal(terms.isFree, false);
  assert.equal(terms.fee, found.pricing.firstNightChargeWithGst);

  const cancelled = cancelBookingInState(state, found.id, TODAY);
  assert.equal(cancelled.ok, true);
  if (!cancelled.ok) return;

  const availAfter = getAvailableRoomsForDates({
    roomId: "royal-lake-suite",
    checkIn: "2026-12-14",
    checkOut: "2026-12-16",
    bookings: cancelled.state.bookings,
    blockedRanges: cancelled.state.blockedRanges,
  });
  assert.equal(availAfter.availableRooms, 2);
});
