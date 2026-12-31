// Targeted logic tests for Critical fixes C1-C4.
// Run: node --experimental-strip-types scripts/test-booking-rules.mjs
import assert from 'node:assert';
import {
  calculatePricing,
  defaultEventDate,
  guestCountError,
  isPastISODate,
  isSlotBooked,
  normaliseIndianMobile,
  packageEventType,
  packageSlot,
  slotsConflict,
  validateContactAndEvent,
} from '../src/lib/booking-rules.ts';

// C1: Silver venue 175000 + package 65000 must both be taxable.
const silver = calculatePricing({ hallBasePrice: 175000, packagePrice: 65000, servicesTotal: 0 });
assert.equal(silver.subtotal, 240000);
assert.equal(silver.taxableAmount, 240000);
assert.equal(silver.gstAmount, 43200);
assert.equal(silver.grandTotal, 283200);
assert.equal(silver.advanceRequired, 70800);
assert.equal(silver.balanceRemaining, 212400);
// C1 with catering add-on 380 x 800 and a coupon.
const withAddon = calculatePricing({
  hallBasePrice: 175000, packagePrice: 65000, servicesTotal: 380 * 800, couponDiscount: 5000,
});
assert.equal(withAddon.subtotal, 544000);
assert.equal(withAddon.taxableAmount, 539000);
assert.equal(withAddon.grandTotal, 539000 + Math.round(539000 * 0.18));

// C2: package slot/category mapping + default date never past.
assert.equal(packageSlot({ duration: 'Morning' }), 'MORNING');
assert.equal(packageSlot({ duration: 'Full Day' }), 'FULL_DAY');
assert.equal(packageEventType({ id: 'pkg-corporate', name: 'Corporate & Conference Conclave' }), 'Corporate Seminar');
assert.equal(packageEventType({ id: 'pkg-silver', name: 'Silver Classic Package' }), null);
const now = new Date(2026, 11, 31);
assert.equal(defaultEventDate('2026-10-25', now), '2026-12-31');
assert.equal(defaultEventDate('2027-02-01', now), '2027-02-01');
assert.equal(defaultEventDate(null, now), '2026-12-31');

// C3: Full Day blocked by any half-day booking; half-days independent.
assert.equal(slotsConflict('EVENING', 'FULL_DAY'), true);
assert.equal(slotsConflict('MORNING', 'EVENING'), false);
const bookings = [
  { hallId: 'hall-grand-kalyana', eventDate: '2026-11-08', timeSlot: 'EVENING', bookingStatus: 'CONFIRMED' },
  { hallId: 'hall-grand-kalyana', eventDate: '2026-10-27', timeSlot: 'FULL_DAY', bookingStatus: 'CONFIRMED' },
  { hallId: 'hall-grand-kalyana', eventDate: '2026-10-25', timeSlot: 'FULL_DAY', bookingStatus: 'CANCELLED' },
];
assert.equal(isSlotBooked(bookings, 'hall-grand-kalyana', '2026-11-08', 'FULL_DAY'), true);
assert.equal(isSlotBooked(bookings, 'hall-grand-kalyana', '2026-11-08', 'MORNING'), false);
assert.equal(isSlotBooked(bookings, 'hall-grand-kalyana', '2026-10-27', 'MORNING'), true);
assert.equal(isSlotBooked(bookings, 'hall-grand-kalyana', '2026-10-25', 'FULL_DAY'), false);
assert.equal(isPastISODate('2026-10-25', now), true);

// C4: validation.
assert.equal(normaliseIndianMobile('123'), null);
assert.equal(normaliseIndianMobile('+91 98480 12345'), '9848012345');
assert.equal(normaliseIndianMobile('09848012345'), '9848012345');
assert.ok(guestCountError(999999, 1500));
assert.ok(guestCountError(800, 500));
assert.equal(guestCountError(300, 500), null);
const bad = validateContactAndEvent({
  customerName: 'Test', customerPhone: '123', customerEmail: 'not-an-email',
  emailRequired: true, eventDate: '2020-01-01', dateRequired: true,
  guestCount: 999999, capacityFloating: 1500,
});
assert.ok(bad.customerPhone && bad.customerEmail && bad.eventDate && bad.guestCount);
const good = validateContactAndEvent({
  customerName: 'Test', customerPhone: '9848012345', customerEmail: 'a@example.com',
  emailRequired: true, eventDate: '2027-02-01', dateRequired: true,
  guestCount: 300, capacityFloating: 500,
});
assert.deepEqual(good, {});

console.log('All booking-rules tests passed (C1 price, C2 defaults, C3 slots, C4 validation).');
