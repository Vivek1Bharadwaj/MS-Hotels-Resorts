import {
  ADD_ONS,
  MEAL_PLANS,
  PRICING_RULES,
  ROOMS,
  type MealPlanId,
  type RoomConfig,
  type RoomId,
} from "../config/resort";

export type PaymentMethod = "upi" | "card" | "pay-at-hotel";
export type BookingStatus = "confirmed" | "checked-in" | "checked-out" | "cancelled";

export interface BlockedDateRange {
  id: string;
  roomId: RoomId | "all";
  startDate: string; // YYYY-MM-DD inclusive
  endDate: string; // YYYY-MM-DD exclusive (last blocked night is day before endDate)
  reason: string;
}

export interface BookingRecord {
  id: string;
  idempotencyKey: string;
  createdAt: string;
  roomId: RoomId;
  roomName: string;
  checkIn: string;
  checkOut: string;
  nightsCount: number;
  roomsCount: number;
  extraBedsCount: number;
  adults: number;
  children: number;
  mealPlan: MealPlanId;
  addOnIds: string[];
  couponApplied: string | null;
  guestName: string;
  guestPhone: string;
  guestEmail: string;
  specialRequests: string;
  paymentMethod: PaymentMethod;
  status: BookingStatus;
  pricing: {
    baseRoomSubtotal: number;
    surchargeTotal: number;
    discountTotal: number;
    extraBedTotal: number;
    roomTaxableSubtotal: number;
    roomGstTotal: number;
    mealsTotal: number;
    addOnsTotal: number;
    grandTotal: number;
    firstNightChargeWithGst: number;
  };
  cancelledAt?: string;
  cancellationFee?: number;
}

export interface PerRoomNightCharge {
  roomIndex: number;
  hasExtraBed: boolean;
  baseRate: number;
  weekendSurcharge: number;
  peakSurcharge: number;
  discount: number;
  extraBedFee: number;
  taxableAmount: number;
  gstRate: number;
  gstAmount: number;
}

export interface NightBreakdown {
  date: string;
  isWeekend: boolean;
  isPeak: boolean;
  roomCharges: PerRoomNightCharge[];
  nightRoomSubtotal: number;
  nightGstTotal: number;
}

export interface QuoteInput {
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
  rateOverride?: number;
}

export interface QuoteResult {
  valid: boolean;
  errors: string[];
  couponStatus: "none" | "applied" | "invalid";
  nightsCount: number;
  nights: NightBreakdown[];
  baseRoomSubtotal: number;
  surchargeTotal: number;
  discountTotal: number;
  extraBedTotal: number;
  roomTaxableSubtotal: number;
  roomGstTotal: number;
  gstRatesUsed: number[];
  mealsTotal: number;
  addOnsTotal: number;
  grandTotal: number;
  firstNightChargeWithGst: number;
  maxBaseAdults: number;
  maxBaseTotal: number;
  maxAllowedAdults: number;
  maxAllowedTotal: number;
}

const YMD_RE = /^\d{4}-\d{2}-\d{2}$/;

export function parseYmdUtc(ymd: string): Date {
  if (!YMD_RE.test(ymd)) {
    throw new Error(`Invalid YYYY-MM-DD date: ${ymd}`);
  }
  const [y, m, d] = ymd.split("-").map(Number);
  const dt = new Date(Date.UTC(y, m - 1, d));
  if (dt.getUTCFullYear() !== y || dt.getUTCMonth() !== m - 1 || dt.getUTCDate() !== d) {
    throw new Error(`Invalid calendar date: ${ymd}`);
  }
  return dt;
}

export function formatYmdUtc(dt: Date): string {
  const y = dt.getUTCFullYear();
  const m = String(dt.getUTCMonth() + 1).padStart(2, "0");
  const d = String(dt.getUTCDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

export function addDaysYmd(ymd: string, days: number): string {
  const dt = parseYmdUtc(ymd);
  dt.setUTCDate(dt.getUTCDate() + days);
  return formatYmdUtc(dt);
}

export function diffDaysYmd(fromYmd: string, toYmd: string): number {
  const a = parseYmdUtc(fromYmd).getTime();
  const b = parseYmdUtc(toYmd).getTime();
  return Math.round((b - a) / 86_400_000);
}

export function enumerateNights(checkIn: string, checkOut: string): string[] {
  const count = diffDaysYmd(checkIn, checkOut);
  if (count <= 0) return [];
  const nights: string[] = [];
  for (let i = 0; i < count; i++) {
    nights.push(addDaysYmd(checkIn, i));
  }
  return nights;
}

export function isWeekendNight(ymd: string): boolean {
  const day = parseYmdUtc(ymd).getUTCDay();
  return day === 5 || day === 6; // Friday (5) or Saturday (6)
}

export function isPeakNight(ymd: string): boolean {
  const dt = parseYmdUtc(ymd);
  const month = dt.getUTCMonth() + 1;
  const day = dt.getUTCDate();
  const summerPeak = (month === 4 && day >= 15) || month === 5 || month === 6;
  const winterPeak = (month === 12 && day >= 24) || (month === 1 && day <= 2);
  return summerPeak || winterPeak;
}

export function computeRoomNightCharge(params: {
  baseRate: number;
  ymd: string;
  hasExtraBed: boolean;
  couponApplied: boolean;
  roomIndex: number;
}): PerRoomNightCharge {
  const weekend = isWeekendNight(params.ymd);
  const peak = isPeakNight(params.ymd);
  const weekendSurcharge = weekend
    ? Math.round(params.baseRate * PRICING_RULES.weekendSurchargePct)
    : 0;
  const peakSurcharge = peak
    ? Math.round(params.baseRate * PRICING_RULES.peakSurchargePct)
    : 0;
  const grossRoomRate = params.baseRate + weekendSurcharge + peakSurcharge;
  const discount = params.couponApplied
    ? Math.round(grossRoomRate * PRICING_RULES.couponDiscountPct)
    : 0;
  const roomAfterDiscount = grossRoomRate - discount;
  const extraBedFee = params.hasExtraBed ? PRICING_RULES.extraBedPerNight : 0;
  const taxableAmount = roomAfterDiscount + extraBedFee;
  const gstRate =
    taxableAmount <= PRICING_RULES.gstThresholdInr
      ? PRICING_RULES.gstLowRate
      : PRICING_RULES.gstHighRate;
  const gstAmount = Math.round(taxableAmount * gstRate);

  return {
    roomIndex: params.roomIndex,
    hasExtraBed: params.hasExtraBed,
    baseRate: params.baseRate,
    weekendSurcharge,
    peakSurcharge,
    discount,
    extraBedFee,
    taxableAmount,
    gstRate,
    gstAmount,
  };
}

export function getTodayIstYmd(now: Date = new Date()): string {
  // India Standard Time (UTC+5:30) calendar day for consistent India hotel check-in validation
  const istMs = now.getTime() + 330 * 60_000;
  return formatYmdUtc(new Date(istMs));
}

export function calculateBookingQuote(
  input: QuoteInput,
  options?: { todayYmd?: string; roomsCatalog?: RoomConfig[] }
): QuoteResult {
  const catalog = options?.roomsCatalog ?? ROOMS;
  const room = catalog.find((r) => r.id === input.roomId);
  const todayYmd = options?.todayYmd ?? getTodayIstYmd();
  const errors: string[] = [];

  if (!room) {
    return {
      valid: false,
      errors: ["Selected room category does not exist."],
      couponStatus: "none",
      nightsCount: 0,
      nights: [],
      baseRoomSubtotal: 0,
      surchargeTotal: 0,
      discountTotal: 0,
      extraBedTotal: 0,
      roomTaxableSubtotal: 0,
      roomGstTotal: 0,
      gstRatesUsed: [],
      mealsTotal: 0,
      addOnsTotal: 0,
      grandTotal: 0,
      firstNightChargeWithGst: 0,
      maxBaseAdults: 0,
      maxBaseTotal: 0,
      maxAllowedAdults: 0,
      maxAllowedTotal: 0,
    };
  }

  let checkInValid = true;
  let checkOutValid = true;
  try {
    parseYmdUtc(input.checkIn);
  } catch {
    checkInValid = false;
    errors.push("Please select a valid check-in date.");
  }
  try {
    parseYmdUtc(input.checkOut);
  } catch {
    checkOutValid = false;
    errors.push("Please select a valid check-out date.");
  }

  if (checkInValid && diffDaysYmd(todayYmd, input.checkIn) < 0) {
    errors.push("Check-in date cannot be in the past.");
  }

  const nightsList = checkInValid && checkOutValid ? enumerateNights(input.checkIn, input.checkOut) : [];
  if (checkInValid && checkOutValid && nightsList.length <= 0) {
    errors.push("Check-out date must be after check-in date.");
  }

  const roomsCount = Math.max(1, Math.floor(input.roomsCount));
  const extraBedsCount = Math.max(0, Math.min(roomsCount, Math.floor(input.extraBedsCount)));
  const adults = Math.max(0, Math.floor(input.adults));
  const children = Math.max(0, Math.floor(input.children));

  const maxBaseAdults = room.baseAdults * roomsCount;
  const maxBaseTotal = room.baseMaxGuests * roomsCount;
  const maxAllowedAdults = maxBaseAdults + extraBedsCount;
  const maxAllowedTotal = maxBaseTotal + extraBedsCount;

  if (adults < 1) {
    errors.push("At least 1 adult is required.");
  }
  if (adults > maxAllowedAdults || adults + children > maxAllowedTotal) {
    errors.push(
      `${roomsCount} ${room.name} room${roomsCount > 1 ? "s" : ""} fit up to ${maxAllowedTotal} guests (${maxAllowedAdults} adults max${extraBedsCount > 0 ? " incl. extra bed" : ""}). Add an extra bed or another room.`
    );
  }

  const trimmedCoupon = (input.couponCode ?? "").trim().toUpperCase();
  const couponApplied = trimmedCoupon === PRICING_RULES.couponCode;
  const couponStatus: QuoteResult["couponStatus"] = !trimmedCoupon
    ? "none"
    : couponApplied
      ? "applied"
      : "invalid";

  const baseRate = input.rateOverride ?? room.ratePerNight;
  const effectiveNights = nightsList.length > 0 ? nightsList : [];
  const nights: NightBreakdown[] = [];
  const gstRatesSet = new Set<number>();

  let baseRoomSubtotal = 0;
  let surchargeTotal = 0;
  let discountTotal = 0;
  let extraBedTotal = 0;
  let roomTaxableSubtotal = 0;
  let roomGstTotal = 0;

  for (const ymd of effectiveNights) {
    const weekend = isWeekendNight(ymd);
    const peak = isPeakNight(ymd);
    const roomCharges: PerRoomNightCharge[] = [];
    let nightRoomSubtotal = 0;
    let nightGstTotal = 0;

    for (let idx = 0; idx < roomsCount; idx++) {
      const hasExtraBed = idx < extraBedsCount;
      const c = computeRoomNightCharge({
        baseRate,
        ymd,
        hasExtraBed,
        couponApplied,
        roomIndex: idx,
      });
      roomCharges.push(c);
      baseRoomSubtotal += c.baseRate;
      surchargeTotal += c.weekendSurcharge + c.peakSurcharge;
      discountTotal += c.discount;
      extraBedTotal += c.extraBedFee;
      roomTaxableSubtotal += c.taxableAmount;
      roomGstTotal += c.gstAmount;
      nightRoomSubtotal += c.taxableAmount;
      nightGstTotal += c.gstAmount;
      gstRatesSet.add(c.gstRate);
    }

    nights.push({
      date: ymd,
      isWeekend: weekend,
      isPeak: peak,
      roomCharges,
      nightRoomSubtotal,
      nightGstTotal,
    });
  }

  const mealConfig = MEAL_PLANS.find((m) => m.id === input.mealPlan) ?? MEAL_PLANS[0];
  const totalGuests = adults + children;
  const mealsTotal = mealConfig.pricePerGuestPerNight * totalGuests * effectiveNights.length;

  const uniqueAddOns = Array.from(new Set(input.addOnIds));
  const addOnsTotal = uniqueAddOns.reduce((sum, id) => {
    const found = ADD_ONS.find((a) => a.id === id);
    return sum + (found ? found.price : 0);
  }, 0);

  const grandTotal = roomTaxableSubtotal + roomGstTotal + mealsTotal + addOnsTotal;
  const firstNightChargeWithGst =
    nights.length > 0 ? nights[0].nightRoomSubtotal + nights[0].nightGstTotal : 0;

  return {
    valid: errors.length === 0,
    errors,
    couponStatus,
    nightsCount: effectiveNights.length,
    nights,
    baseRoomSubtotal,
    surchargeTotal,
    discountTotal,
    extraBedTotal,
    roomTaxableSubtotal,
    roomGstTotal,
    gstRatesUsed: Array.from(gstRatesSet).sort((a, b) => a - b),
    mealsTotal,
    addOnsTotal,
    grandTotal,
    firstNightChargeWithGst,
    maxBaseAdults,
    maxBaseTotal,
    maxAllowedAdults,
    maxAllowedTotal,
  };
}

export function getAvailableRoomsForDates(params: {
  roomId: RoomId;
  checkIn: string;
  checkOut: string;
  bookings: BookingRecord[];
  blockedRanges: BlockedDateRange[];
  totalInventory?: number;
}): { availableRooms: number; blockedReason: string | null } {
  const room = ROOMS.find((r) => r.id === params.roomId);
  if (!room) return { availableRooms: 0, blockedReason: "Unknown room type" };
  const totalInventory = params.totalInventory ?? room.totalInventory;
  const nights = enumerateNights(params.checkIn, params.checkOut);
  if (nights.length === 0) return { availableRooms: totalInventory, blockedReason: null };

  let minAvailable = totalInventory;
  const blockedReason: string | null = null;

  for (const night of nights) {
    const blocked = params.blockedRanges.find(
      (b) =>
        (b.roomId === "all" || b.roomId === params.roomId) &&
        night >= b.startDate &&
        night < b.endDate
    );
    if (blocked) {
      return { availableRooms: 0, blockedReason: blocked.reason || "Dates held by hotel administration" };
    }

    const occupied = params.bookings
      .filter(
        (bk) =>
          bk.roomId === params.roomId &&
          bk.status !== "cancelled" &&
          night >= bk.checkIn &&
          night < bk.checkOut
      )
      .reduce((sum, bk) => sum + bk.roomsCount, 0);

    const remaining = Math.max(0, totalInventory - occupied);
    if (remaining < minAvailable) {
      minAvailable = remaining;
    }
  }

  return { availableRooms: minAvailable, blockedReason };
}

export function evaluateCancellation(
  booking: BookingRecord,
  cancelYmd: string
): {
  isFree: boolean;
  daysBeforeCheckIn: number;
  fee: number;
  policyNote: string;
} {
  const daysBeforeCheckIn = diffDaysYmd(cancelYmd, booking.checkIn);
  if (daysBeforeCheckIn >= PRICING_RULES.freeCancellationDaysBeforeCheckIn) {
    return {
      isFree: true,
      daysBeforeCheckIn,
      fee: 0,
      policyNote: `Free cancellation (${daysBeforeCheckIn} days before check-in; policy allows free cancel up to 7 days prior).`,
    };
  }
  const fee = booking.pricing.firstNightChargeWithGst;
  return {
    isFree: false,
    daysBeforeCheckIn,
    fee,
    policyNote: `Within 7 days of check-in (${Math.max(0, daysBeforeCheckIn)} days left): 1 night's room charge of ₹${fee.toLocaleString("en-IN")} applies.`,
  };
}

export function formatInr(amount: number): string {
  return `₹${Math.round(amount).toLocaleString("en-IN")}`;
}
