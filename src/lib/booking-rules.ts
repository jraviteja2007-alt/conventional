import type { Booking, Hall, Package, TimeSlot } from '@/types';

/**
 * Shared booking rules used by the calendar, booking wizard, enquiry form
 * and the API routes so client and server can never disagree about
 * availability, pricing or validation.
 */

/** Local (not UTC) YYYY-MM-DD for a Date. */
export function toISODate(date: Date): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function todayISO(now: Date = new Date()): string {
  return toISODate(now);
}

/** Strict YYYY-MM-DD that is also a real calendar date. */
export function isValidISODate(value: unknown): value is string {
  if (typeof value !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const [y, m, d] = value.split('-').map(Number);
  const date = new Date(y, m - 1, d);
  return date.getFullYear() === y && date.getMonth() === m - 1 && date.getDate() === d;
}

export function isPastISODate(value: string, now: Date = new Date()): boolean {
  return isValidISODate(value) && value < todayISO(now);
}

/** First bookable default: today, or the supplied date if it is valid and not past. */
export function defaultEventDate(supplied?: string | null, now: Date = new Date()): string {
  if (supplied && isValidISODate(supplied) && !isPastISODate(supplied, now)) return supplied;
  return todayISO(now);
}

/** Two slots conflict if either is FULL_DAY or they are the same slot. */
export function slotsConflict(existing: TimeSlot, requested: TimeSlot): boolean {
  return existing === 'FULL_DAY' || requested === 'FULL_DAY' || existing === requested;
}

export function isSlotBooked(
  bookings: (Pick<Booking, 'hallId' | 'eventDate' | 'timeSlot' | 'bookingStatus'> & { id?: string })[],
  hallId: string,
  date: string,
  slot: TimeSlot,
  excludeBookingId?: string
): boolean {
  return bookings.some((b) => {
    if (b.hallId !== hallId || b.eventDate !== date || b.bookingStatus === 'CANCELLED') return false;
    if (excludeBookingId && b.id === excludeBookingId) return false;
    return slotsConflict(b.timeSlot, slot);
  });
}

export function packageSlot(pkg: Pick<Package, 'duration'>): TimeSlot {
  if (pkg.duration === 'Morning') return 'MORNING';
  if (pkg.duration === 'Evening') return 'EVENING';
  return 'FULL_DAY';
}

/** Event category implied by a hall package (only overrides the wedding default). */
export function packageEventType(pkg: Pick<Package, 'id' | 'name'>): string | null {
  if (/corporate|conference|conclave|seminar/i.test(`${pkg.id} ${pkg.name}`)) {
    return 'Corporate Seminar';
  }
  return null;
}

export interface PricingInput {
  hallBasePrice: number;
  packagePrice: number;
  servicesTotal: number;
  couponDiscount?: number;
  gstPercent?: number;
  advancePercent?: number;
  paymentOption?: 'ADVANCE' | 'FULL';
}

/**
 * Taxable value is the sum of every displayed charge line
 * (venue + package + add-ons) minus coupon discount.
 * NOTE (business rule to confirm): some package inclusions say hall rental
 * is included. Until the owner confirms packages replace venue rent, both
 * lines are charged and both are included in the taxable total so the
 * displayed lines always add up.
 */
export function calculatePricing(input: PricingInput) {
  const hallBasePrice = Math.max(0, input.hallBasePrice || 0);
  const packagePrice = Math.max(0, input.packagePrice || 0);
  const servicesTotal = Math.max(0, input.servicesTotal || 0);
  const couponDiscount = Math.max(0, input.couponDiscount || 0);
  const subtotal = hallBasePrice + packagePrice + servicesTotal;
  const discountAmount = Math.min(couponDiscount, subtotal);
  const taxableAmount = Math.max(0, subtotal - discountAmount);
  const gstPercent = input.gstPercent ?? 18;
  const gstAmount = Math.round((taxableAmount * gstPercent) / 100);
  const grandTotal = taxableAmount + gstAmount;
  const advancePercent = input.advancePercent ?? 25;
  const advanceRequired = Math.round((grandTotal * advancePercent) / 100);
  const full = input.paymentOption === 'FULL';
  return {
    hallBasePrice,
    packagePrice,
    servicesTotal,
    subtotal,
    discountAmount,
    taxableAmount,
    gstPercent,
    gstAmount,
    grandTotal,
    advanceRequired,
    advancePaid: full ? grandTotal : advanceRequired,
    balanceRemaining: full ? 0 : grandTotal - advanceRequired,
  };
}

/** Normalise an Indian mobile to 10 digits, or return null if invalid. */
export function normaliseIndianMobile(value: unknown): string | null {
  if (typeof value !== 'string' && typeof value !== 'number') return null;
  let digits = String(value).replace(/\D/g, '');
  if (digits.length === 12 && digits.startsWith('91')) digits = digits.slice(2);
  if (digits.length === 11 && digits.startsWith('0')) digits = digits.slice(1);
  if (!/^[6-9]\d{9}$/.test(digits)) return null;
  return digits;
}

export function isValidEmail(value: unknown): boolean {
  return typeof value === 'string' && /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(value.trim());
}

export const MAX_GUEST_COUNT = 10000;

export function guestCountError(
  guestCount: unknown,
  capacityFloating?: number
): string | null {
  const n = typeof guestCount === 'number' ? guestCount : Number(guestCount);
  if (!Number.isFinite(n) || !Number.isInteger(n) || n < 1) {
    return 'Please enter a valid guest count.';
  }
  const cap = capacityFloating && capacityFloating > 0 ? capacityFloating : MAX_GUEST_COUNT;
  if (n > cap) {
    return capacityFloating
      ? `Guest count ${n} exceeds this hall's capacity of ${cap} guests. Please reduce guests or choose a larger hall.`
      : `Guest count cannot exceed ${MAX_GUEST_COUNT}. Please contact us for very large events.`;
  }
  return null;
}

export interface ContactValidationInput {
  customerName?: unknown;
  customerPhone?: unknown;
  customerEmail?: unknown;
  /** Email is optional on enquiry forms, required on booking checkout. */
  emailRequired?: boolean;
  eventDate?: unknown;
  dateRequired?: boolean;
  guestCount?: unknown;
  capacityFloating?: number;
}

/** Returns field -> message. Empty object means valid. */
export function validateContactAndEvent(input: ContactValidationInput): Record<string, string> {
  const errors: Record<string, string> = {};
  if (typeof input.customerName !== 'string' || !input.customerName.trim()) {
    errors.customerName = 'Please enter your name.';
  }
  if (!normaliseIndianMobile(input.customerPhone)) {
    errors.customerPhone = 'Please enter a valid 10-digit Indian mobile number.';
  }
  const email = typeof input.customerEmail === 'string' ? input.customerEmail.trim() : '';
  if ((input.emailRequired || email) && !isValidEmail(email)) {
    errors.customerEmail = 'Please enter a valid email address.';
  }
  if (input.eventDate !== undefined && input.eventDate !== null && input.eventDate !== '') {
    if (!isValidISODate(input.eventDate)) {
      errors.eventDate = 'Please select a valid event date.';
    } else if (isPastISODate(input.eventDate)) {
      errors.eventDate = 'Event date cannot be in the past. Please choose today or a future date.';
    }
  } else if (input.dateRequired) {
    errors.eventDate = 'Please select an event date.';
  }
  if (input.guestCount !== undefined && input.guestCount !== null && input.guestCount !== '') {
    const err = guestCountError(input.guestCount, input.capacityFloating);
    if (err) errors.guestCount = err;
  }
  return errors;
}

export function hallCapacity(hall?: Pick<Hall, 'capacityFloating'> | null): number | undefined {
  return hall && hall.capacityFloating > 0 ? hall.capacityFloating : undefined;
}
