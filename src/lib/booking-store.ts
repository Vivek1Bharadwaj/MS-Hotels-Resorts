import {
  PRICING_RULES,
  ROOMS,
  type MealPlanId,
  type RoomId,
} from "../config/resort";
import {
  addDaysYmd,
  calculateBookingQuote,
  evaluateCancellation,
  getAvailableRoomsForDates,
  getTodayIstYmd,
  type BlockedDateRange,
  type BookingRecord,
  type BookingStatus,
  type PaymentMethod,
} from "./booking-engine";

export interface DemoStoreState {
  version: number;
  bookings: BookingRecord[];
  blockedRanges: BlockedDateRange[];
  rateOverrides: Record<RoomId, number>;
  enquiries: EnquiryRecord[];
  adminSignedIn: boolean;
}

export interface EnquiryRecord {
  id: string;
  createdAt: string;
  kind: "wedding" | "contact";
  name: string;
  phone: string;
  email: string;
  eventDate?: string;
  guestsEstimate?: string;
  message: string;
}

export interface CreateBookingPayload {
  idempotencyKey: string;
  roomId: RoomId;
  checkIn: string;
  checkOut: string;
  adults: number;
  children: number;
  roomsCount: number;
  extraBedsCount: number;
  mealPlan: MealPlanId;
  addOnIds: string[];
  couponCode?: string;
  guestName: string;
  guestPhone: string;
  guestEmail: string;
  specialRequests?: string;
  paymentMethod: PaymentMethod;
}

const STORAGE_KEY = "ms_hotels_nainital_demo_v1";
const STORE_EVENT = "ms-hotels-store-updated";
const SERVER_SEED_DATE = "2026-12-22";
const SERVER_SNAPSHOT: DemoStoreState = buildSeedState(SERVER_SEED_DATE);

let cachedRawJson: string | null = null;
let cachedStateRef: DemoStoreState | null = null;

export function getServerDemoSnapshot(): DemoStoreState {
  return SERVER_SNAPSHOT;
}

export function getCachedDemoState(): DemoStoreState {
  if (typeof window === "undefined") {
    return SERVER_SNAPSHOT;
  }
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (raw && raw === cachedRawJson && cachedStateRef) {
      return cachedStateRef;
    }
    const next = loadDemoState();
    cachedRawJson = window.localStorage.getItem(STORAGE_KEY);
    cachedStateRef = next;
    return next;
  } catch {
    return SERVER_SNAPSHOT;
  }
}

export function normalizePhone(phone: string): string {
  const digits = phone.replace(/\D/g, "");
  if (digits.length > 10 && digits.startsWith("91")) return digits.slice(2);
  if (digits.length > 10 && digits.startsWith("0")) return digits.slice(1);
  return digits;
}

function defaultRates(): Record<RoomId, number> {
  return {
    "deluxe-mountain-view": 3500,
    "premium-lake-view": 5200,
    "family-suite": 6900,
    "royal-lake-suite": 9500,
  };
}

export function buildSeedState(todayYmd: string = getTodayIstYmd()): DemoStoreState {
  const rates = defaultRates();

  const makeSeedBooking = (params: {
    id: string;
    roomId: RoomId;
    checkIn: string;
    checkOut: string;
    adults: number;
    children: number;
    roomsCount: number;
    extraBedsCount: number;
    mealPlan: MealPlanId;
    addOnIds: string[];
    couponCode?: string;
    guestName: string;
    guestPhone: string;
    guestEmail: string;
    paymentMethod: PaymentMethod;
    status: BookingStatus;
    specialRequests?: string;
  }): BookingRecord => {
    const room = ROOMS.find((r) => r.id === params.roomId)!;
    const q = calculateBookingQuote(
      {
        roomId: params.roomId,
        checkIn: params.checkIn,
        checkOut: params.checkOut,
        adults: params.adults,
        children: params.children,
        roomsCount: params.roomsCount,
        extraBedsCount: params.extraBedsCount,
        mealPlan: params.mealPlan,
        addOnIds: params.addOnIds,
        couponCode: params.couponCode,
        rateOverride: rates[params.roomId],
      },
      { todayYmd: addDaysYmd(todayYmd, -30) }
    );
    return {
      id: params.id,
      idempotencyKey: `seed-${params.id}`,
      createdAt: `${addDaysYmd(todayYmd, -5)}T10:00:00.000Z`,
      roomId: params.roomId,
      roomName: room.name,
      checkIn: params.checkIn,
      checkOut: params.checkOut,
      nightsCount: q.nightsCount,
      roomsCount: params.roomsCount,
      extraBedsCount: params.extraBedsCount,
      adults: params.adults,
      children: params.children,
      mealPlan: params.mealPlan,
      addOnIds: params.addOnIds,
      couponApplied: q.couponStatus === "applied" ? PRICING_RULES.couponCode : null,
      guestName: params.guestName,
      guestPhone: params.guestPhone,
      guestEmail: params.guestEmail,
      specialRequests: params.specialRequests ?? "",
      paymentMethod: params.paymentMethod,
      status: params.status,
      pricing: {
        baseRoomSubtotal: q.baseRoomSubtotal,
        surchargeTotal: q.surchargeTotal,
        discountTotal: q.discountTotal,
        extraBedTotal: q.extraBedTotal,
        roomTaxableSubtotal: q.roomTaxableSubtotal,
        roomGstTotal: q.roomGstTotal,
        mealsTotal: q.mealsTotal,
        addOnsTotal: q.addOnsTotal,
        grandTotal: q.grandTotal,
        firstNightChargeWithGst: q.firstNightChargeWithGst,
      },
    };
  };

  return {
    version: 1,
    rateOverrides: rates,
    blockedRanges: [
      {
        id: "blk-sample-maint",
        roomId: "deluxe-mountain-view",
        startDate: addDaysYmd(todayYmd, 18),
        endDate: addDaysYmd(todayYmd, 20),
        reason: "Sample: Roof & timber polish maintenance",
      },
    ],
    bookings: [
      makeSeedBooking({
        id: "MSH-2601",
        roomId: "deluxe-mountain-view",
        checkIn: todayYmd,
        checkOut: addDaysYmd(todayYmd, 2),
        adults: 2,
        children: 0,
        roomsCount: 1,
        extraBedsCount: 0,
        mealPlan: "breakfast",
        addOnIds: ["kathgodam-pickup"],
        guestName: "Siddharth Rawat (Sample)",
        guestPhone: "+91 98100 11111",
        guestEmail: "sample1@example.com",
        paymentMethod: "upi",
        status: "confirmed",
        specialRequests: "Arriving via morning Shatabdi",
      }),
      makeSeedBooking({
        id: "MSH-2602",
        roomId: "premium-lake-view",
        checkIn: addDaysYmd(todayYmd, -2),
        checkOut: todayYmd,
        adults: 2,
        children: 1,
        roomsCount: 1,
        extraBedsCount: 0,
        mealPlan: "map",
        addOnIds: ["boating"],
        guestName: "Meenakshi Joshi (Sample)",
        guestPhone: "+91 98100 22222",
        guestEmail: "sample2@example.com",
        paymentMethod: "pay-at-hotel",
        status: "checked-in",
      }),
      makeSeedBooking({
        id: "MSH-2603",
        roomId: "family-suite",
        checkIn: addDaysYmd(todayYmd, -1),
        checkOut: addDaysYmd(todayYmd, 2),
        adults: 2,
        children: 2,
        roomsCount: 1,
        extraBedsCount: 0,
        mealPlan: "map",
        addOnIds: ["sightseeing-taxi", "bonfire"],
        guestName: "Rajesh Kapoor Family (Sample)",
        guestPhone: "+91 98100 33333",
        guestEmail: "sample3@example.com",
        paymentMethod: "card",
        status: "checked-in",
      }),
      makeSeedBooking({
        id: "MSH-2604",
        roomId: "royal-lake-suite",
        checkIn: addDaysYmd(todayYmd, 9),
        checkOut: addDaysYmd(todayYmd, 11),
        adults: 2,
        children: 0,
        roomsCount: 1,
        extraBedsCount: 0,
        mealPlan: "map",
        addOnIds: ["candlelight-dinner", "boating"],
        couponCode: "DIRECT10",
        guestName: "Ananya & Kabir Mehta (Sample)",
        guestPhone: "+91 98100 44444",
        guestEmail: "sample4@example.com",
        paymentMethod: "upi",
        status: "confirmed",
      }),
    ],
    enquiries: [],
    adminSignedIn: false,
  };
}

export function loadDemoState(): DemoStoreState {
  if (typeof window === "undefined") {
    return buildSeedState();
  }
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      const seed = buildSeedState();
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(seed));
      return seed;
    }
    const parsed = JSON.parse(raw) as Partial<DemoStoreState>;
    if (!parsed || !Array.isArray(parsed.bookings) || !parsed.rateOverrides) {
      const seed = buildSeedState();
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(seed));
      return seed;
    }
    return {
      version: 1,
      bookings: parsed.bookings,
      blockedRanges: Array.isArray(parsed.blockedRanges) ? parsed.blockedRanges : [],
      rateOverrides: { ...defaultRates(), ...parsed.rateOverrides },
      enquiries: Array.isArray(parsed.enquiries) ? parsed.enquiries : [],
      adminSignedIn: Boolean(parsed.adminSignedIn),
    };
  } catch {
    return buildSeedState();
  }
}

export function saveDemoState(state: DemoStoreState): void {
  if (typeof window === "undefined") return;
  window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  window.dispatchEvent(new CustomEvent(STORE_EVENT));
}

export function subscribeStore(listener: () => void): () => void {
  if (typeof window === "undefined") return () => {};
  const onStorage = (ev: StorageEvent) => {
    if (ev.key === STORAGE_KEY) listener();
  };
  window.addEventListener(STORE_EVENT, listener);
  window.addEventListener("storage", onStorage);
  return () => {
    window.removeEventListener(STORE_EVENT, listener);
    window.removeEventListener("storage", onStorage);
  };
}

export function resetDemoState(): DemoStoreState {
  const seed = buildSeedState();
  saveDemoState(seed);
  return seed;
}

export function createBookingInState(
  state: DemoStoreState,
  payload: CreateBookingPayload,
  todayYmd: string = getTodayIstYmd()
): { ok: true; state: DemoStoreState; booking: BookingRecord; duplicate: boolean } | { ok: false; error: string } {
  // Idempotency check prevents duplicate bookings from double-click, refresh, or Back
  const existing = state.bookings.find((b) => b.idempotencyKey === payload.idempotencyKey);
  if (existing) {
    return { ok: true, state, booking: existing, duplicate: true };
  }

  const room = ROOMS.find((r) => r.id === payload.roomId);
  if (!room) return { ok: false, error: "Selected room type does not exist." };

  if (!payload.guestName.trim() || normalizePhone(payload.guestPhone).length < 8) {
    return { ok: false, error: "Please enter guest name and a valid phone number." };
  }

  const rateOverride = state.rateOverrides[payload.roomId] ?? room.ratePerNight;
  const quote = calculateBookingQuote(
    {
      roomId: payload.roomId,
      checkIn: payload.checkIn,
      checkOut: payload.checkOut,
      adults: payload.adults,
      children: payload.children,
      roomsCount: payload.roomsCount,
      extraBedsCount: payload.extraBedsCount,
      mealPlan: payload.mealPlan,
      addOnIds: payload.addOnIds,
      couponCode: payload.couponCode,
      rateOverride,
    },
    { todayYmd }
  );

  if (!quote.valid) {
    return { ok: false, error: quote.errors[0] || "Booking parameters are invalid." };
  }

  const { availableRooms, blockedReason } = getAvailableRoomsForDates({
    roomId: payload.roomId,
    checkIn: payload.checkIn,
    checkOut: payload.checkOut,
    bookings: state.bookings,
    blockedRanges: state.blockedRanges,
    totalInventory: room.totalInventory,
  });

  if (blockedReason) {
    return { ok: false, error: `Selected dates are unavailable: ${blockedReason}.` };
  }
  if (payload.roomsCount > availableRooms) {
    return {
      ok: false,
      error:
        availableRooms === 0
          ? `${room.name} is sold out for the selected dates.`
          : `Only ${availableRooms} ${room.name} room${availableRooms > 1 ? "s" : ""} remaining for these dates.`,
    };
  }

  const nextNum = 2605 + state.bookings.length + Math.floor(Math.random() * 90);
  const bookingId = `MSH-${nextNum}`;

  const booking: BookingRecord = {
    id: bookingId,
    idempotencyKey: payload.idempotencyKey,
    createdAt: new Date().toISOString(),
    roomId: payload.roomId,
    roomName: room.name,
    checkIn: payload.checkIn,
    checkOut: payload.checkOut,
    nightsCount: quote.nightsCount,
    roomsCount: payload.roomsCount,
    extraBedsCount: payload.extraBedsCount,
    adults: payload.adults,
    children: payload.children,
    mealPlan: payload.mealPlan,
    addOnIds: Array.from(new Set(payload.addOnIds)),
    couponApplied: quote.couponStatus === "applied" ? PRICING_RULES.couponCode : null,
    guestName: payload.guestName.trim(),
    guestPhone: payload.guestPhone.trim(),
    guestEmail: payload.guestEmail.trim(),
    specialRequests: (payload.specialRequests ?? "").trim(),
    paymentMethod: payload.paymentMethod,
    status: "confirmed",
    pricing: {
      baseRoomSubtotal: quote.baseRoomSubtotal,
      surchargeTotal: quote.surchargeTotal,
      discountTotal: quote.discountTotal,
      extraBedTotal: quote.extraBedTotal,
      roomTaxableSubtotal: quote.roomTaxableSubtotal,
      roomGstTotal: quote.roomGstTotal,
      mealsTotal: quote.mealsTotal,
      addOnsTotal: quote.addOnsTotal,
      grandTotal: quote.grandTotal,
      firstNightChargeWithGst: quote.firstNightChargeWithGst,
    },
  };

  const nextState: DemoStoreState = {
    ...state,
    bookings: [booking, ...state.bookings],
  };
  return { ok: true, state: nextState, booking, duplicate: false };
}

export function createBooking(payload: CreateBookingPayload) {
  const current = loadDemoState();
  const res = createBookingInState(current, payload);
  if (res.ok && !res.duplicate) {
    saveDemoState(res.state);
  }
  return res;
}

export function findBookingByIdAndPhone(
  bookingId: string,
  phone: string,
  stateOverride?: DemoStoreState
): BookingRecord | null {
  const state = stateOverride ?? loadDemoState();
  const idClean = bookingId.trim().toUpperCase();
  const phoneClean = normalizePhone(phone);
  if (!idClean || phoneClean.length < 6) return null;
  return (
    state.bookings.find(
      (b) => b.id.toUpperCase() === idClean && normalizePhone(b.guestPhone) === phoneClean
    ) ?? null
  );
}

export function cancelBookingInState(
  state: DemoStoreState,
  bookingId: string,
  cancelYmd: string = getTodayIstYmd()
): { ok: true; state: DemoStoreState; booking: BookingRecord; fee: number } | { ok: false; error: string } {
  const target = state.bookings.find((b) => b.id === bookingId);
  if (!target) return { ok: false, error: "Booking not found." };
  if (target.status === "cancelled") return { ok: false, error: "Booking is already cancelled." };

  const terms = evaluateCancellation(target, cancelYmd);
  const updated: BookingRecord = {
    ...target,
    status: "cancelled",
    cancelledAt: new Date().toISOString(),
    cancellationFee: terms.fee,
  };
  const nextState: DemoStoreState = {
    ...state,
    bookings: state.bookings.map((b) => (b.id === bookingId ? updated : b)),
  };
  return { ok: true, state: nextState, booking: updated, fee: terms.fee };
}

export function cancelBooking(bookingId: string) {
  const state = loadDemoState();
  const res = cancelBookingInState(state, bookingId);
  if (res.ok) saveDemoState(res.state);
  return res;
}

export function updateBookingStatus(bookingId: string, status: BookingStatus): DemoStoreState {
  const state = loadDemoState();
  const next: DemoStoreState = {
    ...state,
    bookings: state.bookings.map((b) => (b.id === bookingId ? { ...b, status } : b)),
  };
  saveDemoState(next);
  return next;
}

export function updateRoomRate(roomId: RoomId, ratePerNight: number): DemoStoreState {
  const state = loadDemoState();
  const safeRate = Math.max(500, Math.round(ratePerNight));
  const next: DemoStoreState = {
    ...state,
    rateOverrides: { ...state.rateOverrides, [roomId]: safeRate },
  };
  saveDemoState(next);
  return next;
}

export function addBlockedDateRange(range: Omit<BlockedDateRange, "id">): DemoStoreState {
  const state = loadDemoState();
  const item: BlockedDateRange = {
    ...range,
    id: `blk-${Date.now()}`,
  };
  const next: DemoStoreState = {
    ...state,
    blockedRanges: [item, ...state.blockedRanges],
  };
  saveDemoState(next);
  return next;
}

export function removeBlockedDateRange(id: string): DemoStoreState {
  const state = loadDemoState();
  const next: DemoStoreState = {
    ...state,
    blockedRanges: state.blockedRanges.filter((b) => b.id !== id),
  };
  saveDemoState(next);
  return next;
}

export function setAdminSignedIn(signedIn: boolean): DemoStoreState {
  const state = loadDemoState();
  const next: DemoStoreState = { ...state, adminSignedIn: signedIn };
  saveDemoState(next);
  return next;
}

export function addEnquiry(entry: Omit<EnquiryRecord, "id" | "createdAt">): EnquiryRecord {
  const state = loadDemoState();
  const rec: EnquiryRecord = {
    ...entry,
    id: `ENQ-${Date.now().toString().slice(-5)}`,
    createdAt: new Date().toISOString(),
  };
  saveDemoState({
    ...state,
    enquiries: [rec, ...state.enquiries],
  });
  return rec;
}
