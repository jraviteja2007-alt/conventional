'use client';

import React, { useState, useEffect, Suspense } from 'react';
import { useSearchParams } from 'next/navigation';
import Link from 'next/link';
import confetti from 'canvas-confetti';
import {
  Users,
  CheckCircle2,
  Sparkles,
  ArrowRight,
  ArrowLeft,
  CreditCard,
  Tag,
  ShieldCheck,
  Printer,
  Check,
  AlertCircle,
  QrCode,
  Building2,
  Receipt,
  Clock,
  ClipboardList,
  Layers,
} from 'lucide-react';
import {
  AdditionalService,
  Booking,
  BookingStatus,
  Hall,
  Package,
  PaymentStatus,
  SiteSettings,
  TimeSlot,
} from '@/types';
import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';
import EventEnquiryForm from '@/components/EventEnquiryForm';

type BookingMode = 'hall' | 'event' | 'complete';

function BookingContent() {
  const searchParams = useSearchParams();

  const paramMode = searchParams.get('mode') as BookingMode | null;
  const paramHallId = searchParams.get('hallId');
  const paramDate = searchParams.get('eventDate');
  const paramSlot = searchParams.get('timeSlot') as TimeSlot | null;
  const paramPackageId = searchParams.get('packageId');
  const paramEventPackageId = searchParams.get('eventPackageId');
  const paramCategory = searchParams.get('category');
  const paramGuests = searchParams.get('guestCount');
  const paramEventType = searchParams.get('eventType');

  const initialMode: BookingMode =
    paramMode && ['hall', 'event', 'complete'].includes(paramMode)
      ? paramMode
      : paramEventPackageId || paramCategory
        ? 'event'
        : 'hall';

  const [bookingMode, setBookingMode] = useState<BookingMode>(initialMode);

  useEffect(() => {
    if (paramMode && ['hall', 'event', 'complete'].includes(paramMode)) {
      setBookingMode(paramMode);
    }
  }, [paramMode]);

  // Multi-step State for Hall Booking
  const [currentStep, setCurrentStep] = useState(1);
  const [loadingData, setLoadingData] = useState(true);
  const [settings, setSettings] = useState<SiteSettings | null>(null);
  const [halls, setHalls] = useState<Hall[]>([]);
  const [packages, setPackages] = useState<Package[]>([]);
  const [services, setServices] = useState<AdditionalService[]>([]);

  // Form selections
  const [hallId, setHallId] = useState(paramHallId || 'hall-grand-kalyana');
  const [eventDate, setEventDate] = useState(paramDate || '2026-10-25');
  const [timeSlot, setTimeSlot] = useState<TimeSlot>(paramSlot || 'FULL_DAY');
  const [guestCount, setGuestCount] = useState<number>(
    paramGuests ? parseInt(paramGuests, 10) : 800
  );
  const [eventType, setEventType] = useState(paramEventType || 'Royal Wedding & Reception');
  const [packageId, setPackageId] = useState(paramPackageId || 'pkg-gold');
  const [selectedServices, setSelectedServices] = useState<
    {
      id: string;
      name: string;
      price: number;
    }[]
  >([]);

  // Customer Details
  const [customerName, setCustomerName] = useState('');
  const [customerPhone, setCustomerPhone] = useState('');
  const [customerEmail, setCustomerEmail] = useState('');
  const [customerAddress, setCustomerAddress] = useState('');
  const [customerNotes, setCustomerNotes] = useState('');

  // Coupon & Payment
  const [couponCode, setCouponCode] = useState('');
  const [couponDiscount, setCouponDiscount] = useState(0);
  const [couponMsg, setCouponMsg] = useState<{ valid: boolean; text: string } | null>(null);
  const [paymentOption, setPaymentOption] = useState<'ADVANCE' | 'FULL'>('ADVANCE');
  const [paymentMethod] = useState('Razorpay UPI / Cards');

  // Availability state
  const [checkingAvailability, setCheckingAvailability] = useState(false);
  const [availabilityError, setAvailabilityError] = useState<string | null>(null);

  // Submission state
  const [submitting, setSubmitting] = useState(false);
  const [confirmedBooking, setConfirmedBooking] = useState<Booking | null>(null);

  useEffect(() => {
    async function initData() {
      try {
        const [setRes, hallRes, pkgRes, srvRes] = await Promise.all([
          fetch('/api/settings'),
          fetch('/api/halls'),
          fetch('/api/packages'),
          fetch('/api/services'),
        ]);

        if (setRes.ok) setSettings(await setRes.json());
        if (hallRes.ok) {
          const hData = await hallRes.json();
          setHalls(hData);
          if (paramHallId) setHallId(paramHallId);
        }
        if (pkgRes.ok) {
          const pData = await pkgRes.json();
          setPackages(pData);
          if (paramPackageId) setPackageId(paramPackageId);
        }
        if (srvRes.ok) setServices(await srvRes.json());
      } catch (err) {
        console.error('Failed to load booking master data', err);
      } finally {
        setLoadingData(false);
      }
    }
    initData();
  }, [paramHallId, paramPackageId]);

  const brandName = settings?.name || 'AKHEEL EVENTS';
  const selectedHall = halls.find((h) => h.id === hallId) || halls[0];
  const selectedPackage = packages.find((p) => p.id === packageId);

  const calculatePricing = () => {
    let basePrice = 0;
    if (timeSlot === 'MORNING') basePrice = selectedHall?.basePriceMorning || 85000;
    else if (timeSlot === 'EVENING') basePrice = selectedHall?.basePriceEvening || 110000;
    else basePrice = selectedHall?.basePriceFullDay || 175000;

    const pkgPrice = selectedPackage ? selectedPackage.price : 0;
    const servicesTotal = selectedServices.reduce((sum, s) => sum + s.price, 0);

    const subtotal = Math.max(basePrice, pkgPrice) + servicesTotal;
    const taxableAmount = Math.max(0, subtotal - couponDiscount);
    const gstPercent = settings?.gstPercentage ?? 18;
    const gstAmount = Math.round((taxableAmount * gstPercent) / 100);
    const grandTotal = taxableAmount + gstAmount;

    const advancePercent = settings?.advancePercentage ?? 25;
    const advanceRequired = Math.round((grandTotal * advancePercent) / 100);

    return {
      hallBasePrice: basePrice,
      packagePrice: pkgPrice,
      servicesTotal,
      subtotal,
      discountAmount: couponDiscount,
      discountCode: couponDiscount > 0 ? couponCode : undefined,
      taxableAmount,
      gstPercent,
      gstAmount,
      grandTotal,
      advanceRequired,
      advancePaid: paymentOption === 'FULL' ? grandTotal : advanceRequired,
      balanceRemaining: paymentOption === 'FULL' ? 0 : grandTotal - advanceRequired,
    };
  };

  const pricing = calculatePricing();

  const handleValidateSlot = async () => {
    setCheckingAvailability(true);
    setAvailabilityError(null);

    try {
      const res = await fetch(`/api/availability?hallId=${hallId}&date=${eventDate}&slot=${timeSlot}`);
      const data = await res.json();
      if (!data.available) {
        setAvailabilityError(data.message || 'Selected slot is already reserved.');
        return false;
      }
      return true;
    } catch {
      setAvailabilityError('Failed to verify slot availability. Please try again.');
      return false;
    } finally {
      setCheckingAvailability(false);
    }
  };

  const handleNextFromStep1 = async () => {
    const isAvailable = await handleValidateSlot();
    if (isAvailable) {
      setCurrentStep(2);
    }
  };

  const toggleService = (srv: AdditionalService) => {
    const exists = selectedServices.some((s) => s.id === srv.id);
    if (exists) {
      setSelectedServices(selectedServices.filter((s) => s.id !== srv.id));
    } else {
      let finalPrice = srv.price;
      if (srv.priceUnit === 'per_guest') {
        finalPrice = srv.price * guestCount;
      }
      setSelectedServices([...selectedServices, { id: srv.id, name: srv.name, price: finalPrice }]);
    }
  };

  const handleApplyCoupon = async () => {
    if (!couponCode.trim()) return;
    try {
      const res = await fetch('/api/coupons/validate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          code: couponCode,
          amount: Math.max(pricing.hallBasePrice, pricing.packagePrice) + pricing.servicesTotal,
        }),
      });

      const data = await res.json();
      if (res.ok && data.valid) {
        setCouponDiscount(data.discountAmount);
        setCouponMsg({ valid: true, text: data.message });
      } else {
        setCouponDiscount(0);
        setCouponMsg({ valid: false, text: data.message || 'Invalid coupon code' });
      }
    } catch {
      setCouponMsg({ valid: false, text: 'Coupon check failed' });
    }
  };

  const handleConfirmBooking = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);

    try {
      const payload = {
        hallId,
        hallName: selectedHall?.name || 'Grand Kalyana Mandapam',
        customerName,
        customerEmail,
        customerPhone,
        customerAddress,
        customerNotes,
        eventType,
        eventDate,
        timeSlot,
        guestCount,
        packageId: selectedPackage?.id,
        packageName: selectedPackage?.name,
        selectedServices,
        pricing,
        bookingStatus: 'CONFIRMED' as BookingStatus,
        paymentStatus: paymentOption === 'FULL' ? ('PAID' as PaymentStatus) : ('PARTIAL' as PaymentStatus),
        paymentMethod,
        transactionId: `TXN-RAZOR-${Math.floor(100000 + Math.random() * 900000)}`,
      };

      const res = await fetch('/api/bookings', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });

      if (res.ok) {
        const booking = await res.json();
        setConfirmedBooking(booking);
        setCurrentStep(5);
        confetti({
          particleCount: 120,
          spread: 70,
          origin: { y: 0.6 },
        });
      } else {
        const err = await res.json();
        alert(err.error || 'Failed to complete booking. Slot might have been taken.');
      }
    } catch (err: any) {
      alert('Error saving booking: ' + err.message);
    } finally {
      setSubmitting(false);
    }
  };

  if (loadingData) {
    return (
      <div className="min-h-screen bg-slate-950 flex flex-col items-center justify-center text-white">
        <div className="w-12 h-12 border-4 border-amber-400 border-t-transparent rounded-full animate-spin mb-4" />
        <p className="font-serif text-lg tracking-wide">Loading {brandName} Portal...</p>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-950 text-white flex flex-col justify-between">
      <Navbar settings={settings || undefined} />

      <main className="flex-1 max-w-6xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
        {/* 3-Journey Choice Hub (Hidden once hall booking is confirmed) */}
        {currentStep < 5 && (
          <div className="space-y-4">
            <div className="text-center space-y-2">
              <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-amber-500/10 border border-amber-500/30 text-amber-300 text-xs font-semibold uppercase tracking-wider">
                <Sparkles className="w-3.5 h-3.5" />
                <span>{brandName} — Choose Your Service Path</span>
              </div>
              <h1 className="text-3xl sm:text-4xl font-serif font-bold text-white tracking-tight">
                Book a Hall or Request Event Management
              </h1>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <button
                type="button"
                onClick={() => setBookingMode('hall')}
                className={`p-5 rounded-2xl border text-left transition-all flex items-start gap-3 ${bookingMode === 'hall'
                    ? 'bg-amber-500/15 border-amber-400 ring-2 ring-amber-400/20 shadow-xl'
                    : 'bg-slate-900/70 border-slate-800 hover:border-slate-700'
                  }`}
              >
                <div className="p-2.5 rounded-xl bg-amber-500/20 text-amber-400 shrink-0">
                  <Building2 className="w-5 h-5" />
                </div>
                <div>
                  <div className="font-serif font-bold text-base text-white">
                    1. Convention Hall Booking
                  </div>
                  <p className="text-xs text-slate-400 mt-1">
                    Check live slot availability, choose a hall package, and reserve your venue dates.
                  </p>
                </div>
              </button>

              <button
                type="button"
                onClick={() => setBookingMode('event')}
                className={`p-5 rounded-2xl border text-left transition-all flex items-start gap-3 ${bookingMode === 'event'
                    ? 'bg-rose-500/15 border-rose-400 ring-2 ring-rose-400/20 shadow-xl'
                    : 'bg-slate-900/70 border-slate-800 hover:border-slate-700'
                  }`}
              >
                <div className="p-2.5 rounded-xl bg-rose-500/20 text-rose-400 shrink-0">
                  <ClipboardList className="w-5 h-5" />
                </div>
                <div>
                  <div className="font-serif font-bold text-base text-white">
                    2. Event Management Enquiry
                  </div>
                  <p className="text-xs text-slate-400 mt-1">
                    Submit event planning requirements without booking a hall and receive a custom quotation.
                  </p>
                </div>
              </button>

              <button
                type="button"
                onClick={() => setBookingMode('complete')}
                className={`p-5 rounded-2xl border text-left transition-all flex items-start gap-3 ${bookingMode === 'complete'
                    ? 'bg-emerald-500/15 border-emerald-400 ring-2 ring-emerald-400/20 shadow-xl'
                    : 'bg-slate-900/70 border-slate-800 hover:border-slate-700'
                  }`}
              >
                <div className="p-2.5 rounded-xl bg-emerald-500/20 text-emerald-400 shrink-0">
                  <Layers className="w-5 h-5" />
                </div>
                <div>
                  <div className="font-serif font-bold text-base text-white">
                    3. Complete Event Solution
                  </div>
                  <p className="text-xs text-slate-400 mt-1">
                    Combine our Convention Hall + Event Planning Services for a unified quotation.
                  </p>
                </div>
              </button>
            </div>
          </div>
        )}

        {/* JOURNEY B & C: EVENT MANAGEMENT ENQUIRY / COMPLETE SOLUTION */}
        {(bookingMode === 'event' || bookingMode === 'complete') && currentStep < 5 && (
          <div className="bg-slate-900/90 border border-slate-800 rounded-3xl p-6 sm:p-9 shadow-2xl space-y-6 animate-in fade-in">
            <div className="border-b border-slate-800 pb-4">
              <h2 className="text-2xl font-serif font-bold text-white flex items-center gap-2">
                {bookingMode === 'complete' ? (
                  <Layers className="w-6 h-6 text-emerald-400" />
                ) : (
                  <ClipboardList className="w-6 h-6 text-rose-400" />
                )}
                <span>
                  {bookingMode === 'complete'
                    ? 'Complete Event Solution (Convention Hall + Event Management)'
                    : 'Event Planning & Management Enquiry'}
                </span>
              </h2>
              <p className="text-xs text-slate-400 mt-1">
                {bookingMode === 'complete'
                  ? 'Select your preferred convention hall, event date, and planning services to receive a combined quotation.'
                  : 'Tell us about your event category, preferred date, location, and required planning services.'}
              </p>
            </div>

            <EventEnquiryForm
              defaultMode={bookingMode === 'complete' ? 'COMPLETE_SOLUTION' : 'EVENT_MANAGEMENT'}
              defaultCategory={paramCategory || ''}
              defaultPackageId={paramEventPackageId || ''}
              defaultHallId={paramHallId || ''}
              allowModeSwitch={false}
            />
          </div>
        )}

        {/* JOURNEY A: CONVENTION HALL BOOKING WIZARD */}
        {bookingMode === 'hall' && (
          <>
            {currentStep < 5 && (
              <div className="flex items-center justify-center max-w-2xl mx-auto pt-2">
                {[
                  { step: 1, label: 'Hall & Date' },
                  { step: 2, label: 'Packages' },
                  { step: 3, label: 'Add-ons' },
                  { step: 4, label: 'Checkout' },
                ].map((s, idx) => {
                  const isActive = currentStep === s.step;
                  const isPassed = currentStep > s.step;
                  return (
                    <React.Fragment key={s.step}>
                      <div className="flex flex-col items-center gap-1.5">
                        <div
                          className={`w-9 h-9 rounded-full flex items-center justify-center font-bold text-xs transition-all ${isPassed
                              ? 'bg-emerald-500 text-slate-950 shadow-md shadow-emerald-500/20'
                              : isActive
                                ? 'bg-amber-500 text-slate-950 ring-4 ring-amber-500/20 shadow-lg shadow-amber-500/30'
                                : 'bg-slate-800 text-slate-400 border border-slate-700'
                            }`}
                        >
                          {isPassed ? <Check className="w-4 h-4 stroke-[3]" /> : s.step}
                        </div>
                        <span
                          className={`text-[11px] font-medium hidden sm:block ${isActive ? 'text-amber-400 font-bold' : 'text-slate-400'
                            }`}
                        >
                          {s.label}
                        </span>
                      </div>
                      {idx < 3 && (
                        <div
                          className={`flex-1 h-0.5 mx-2 -mt-4 transition-all ${isPassed ? 'bg-emerald-500' : 'bg-slate-800'
                            }`}
                        />
                      )}
                    </React.Fragment>
                  );
                })}
              </div>
            )}

            {/* STEP 1: Hall, Date, Slot & Guests */}
            {currentStep === 1 && (
              <div className="bg-slate-900/90 border border-slate-800 rounded-3xl p-6 sm:p-9 shadow-2xl space-y-8 animate-in fade-in">
                <div className="border-b border-slate-800 pb-4">
                  <h2 className="text-xl font-serif font-bold text-white flex items-center gap-2">
                    <Building2 className="w-5 h-5 text-amber-400" />
                    <span>Step 1: Select Convention Hall Space &amp; Time Slot</span>
                  </h2>
                  <p className="text-xs text-slate-400 mt-1">
                    All hall bookings are backed by real-time slot conflict verification.
                  </p>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  {halls.map((h) => {
                    const selected = h.id === hallId;
                    return (
                      <div
                        key={h.id}
                        onClick={() => setHallId(h.id)}
                        className={`p-5 rounded-2xl border cursor-pointer transition-all flex flex-col justify-between ${selected
                            ? 'bg-amber-500/10 border-amber-400 ring-2 ring-amber-400/20 shadow-lg shadow-amber-500/10'
                            : 'bg-slate-950/80 border-slate-800 hover:border-slate-700'
                          }`}
                      >
                        <div>
                          <div className="flex justify-between items-start mb-2">
                            <h3 className="font-serif font-bold text-base text-white">{h.name}</h3>
                            {selected && <CheckCircle2 className="w-5 h-5 text-amber-400" />}
                          </div>
                          <p className="text-xs text-slate-400 line-clamp-2 mb-3">{h.description}</p>
                          <div className="space-y-1 text-xs text-slate-300">
                            <div className="flex items-center gap-1.5 text-amber-300">
                              <Users className="w-3.5 h-3.5" />
                              <span>
                                {h.capacitySeated} Seating / {h.capacityFloating} Floating
                              </span>
                            </div>
                            <div className="flex items-center gap-1.5 text-slate-400">
                              <Clock className="w-3.5 h-3.5" />
                              <span>Dining: {h.diningCapacity} Seated</span>
                            </div>
                          </div>
                        </div>

                        <div className="pt-4 mt-4 border-t border-slate-800 flex justify-between items-baseline">
                          <span className="text-[11px] text-slate-400">Starts at</span>
                          <strong className="text-amber-400 font-serif text-base">
                            ₹{h.basePriceMorning.toLocaleString('en-IN')}
                          </strong>
                        </div>
                      </div>
                    );
                  })}
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-6 pt-4 border-t border-slate-800">
                  <div>
                    <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-2">
                      Event Category
                    </label>
                    <select
                      value={eventType}
                      onChange={(e) => setEventType(e.target.value)}
                      className="w-full bg-slate-950 border border-slate-700 focus:border-amber-400 rounded-xl px-3.5 py-3 text-sm text-white focus:outline-none"
                    >
                      <option value="Royal Wedding & Reception">Royal Wedding &amp; Reception</option>
                      <option value="Wedding Muhurtham">Wedding Muhurtham</option>
                      <option value="Evening Reception & Dinner">Evening Reception &amp; Dinner</option>
                      <option value="Engagement & Sangeet">Engagement &amp; Sangeet</option>
                      <option value="Half-Saree / Dhoti Ceremony">Half-Saree / Dhoti Ceremony</option>
                      <option value="Birthday & Milestone">Birthday &amp; Milestone Party</option>
                      <option value="Corporate Seminar">Corporate Seminar &amp; Conclave</option>
                      <option value="Cultural / Other">Cultural / Other Function</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-2">
                      Event Date
                    </label>
                    <input
                      type="date"
                      value={eventDate}
                      min="2026-01-01"
                      onChange={(e) => setEventDate(e.target.value)}
                      className="w-full bg-slate-950 border border-slate-700 focus:border-amber-400 rounded-xl px-3.5 py-3 text-sm text-white focus:outline-none [color-scheme:dark]"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-2">
                      Booking Slot
                    </label>
                    <select
                      value={timeSlot}
                      onChange={(e) => setTimeSlot(e.target.value as TimeSlot)}
                      className="w-full bg-slate-950 border border-slate-700 focus:border-amber-400 rounded-xl px-3.5 py-3 text-sm text-white focus:outline-none"
                    >
                      <option value="FULL_DAY">Full Day (6:00 AM – 11:30 PM)</option>
                      <option value="MORNING">Morning (6:00 AM – 2:00 PM)</option>
                      <option value="EVENING">Evening (4:00 PM – 11:30 PM)</option>
                    </select>
                  </div>
                </div>

                <div className="pt-2">
                  <div className="flex justify-between items-center mb-2">
                    <label className="text-xs font-semibold text-slate-300 uppercase tracking-wider">
                      Expected Guest Attendance
                    </label>
                    <span className="text-amber-400 font-serif font-bold text-base">
                      {guestCount} Guests
                    </span>
                  </div>
                  <input
                    type="range"
                    min="100"
                    max="2000"
                    step="50"
                    value={guestCount}
                    onChange={(e) => setGuestCount(parseInt(e.target.value, 10))}
                    className="w-full h-2 bg-slate-800 rounded-lg appearance-none cursor-pointer accent-amber-500"
                  />
                  <div className="flex justify-between text-[11px] text-slate-500 mt-1">
                    <span>100 Guests</span>
                    <span>800 Guests</span>
                    <span>2,000+ Guests</span>
                  </div>
                </div>

                {availabilityError && (
                  <div className="p-4 rounded-xl bg-rose-950/80 border border-rose-500/40 text-rose-200 text-xs flex items-center gap-3">
                    <AlertCircle className="w-5 h-5 text-rose-400 shrink-0" />
                    <span>{availabilityError}</span>
                  </div>
                )}

                <div className="flex justify-end pt-4 border-t border-slate-800">
                  <button
                    type="button"
                    onClick={handleNextFromStep1}
                    disabled={checkingAvailability}
                    className="py-3.5 px-8 rounded-xl bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-400 hover:to-amber-500 text-slate-950 font-bold text-xs uppercase tracking-wider shadow-lg flex items-center gap-2"
                  >
                    {checkingAvailability ? (
                      <span>Checking Live Slot...</span>
                    ) : (
                      <>
                        <span>Next: Choose Package</span>
                        <ArrowRight className="w-4 h-4" />
                      </>
                    )}
                  </button>
                </div>
              </div>
            )}

            {/* STEP 2: Package Selection */}
            {currentStep === 2 && (
              <div className="bg-slate-900/90 border border-slate-800 rounded-3xl p-6 sm:p-9 shadow-2xl space-y-8 animate-in fade-in">
                <div className="border-b border-slate-800 pb-4">
                  <h2 className="text-xl font-serif font-bold text-white flex items-center gap-2">
                    <Sparkles className="w-5 h-5 text-amber-400" />
                    <span>Step 2: Choose Convention Hall Package</span>
                  </h2>
                  <p className="text-xs text-slate-400 mt-1">
                    Select a hall package or continue with base hall rental.
                  </p>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5">
                  {packages
                    .filter((p) => p.isActive !== false)
                    .map((pkg) => {
                      const selected = pkg.id === packageId;
                      return (
                        <div
                          key={pkg.id}
                          onClick={() => setPackageId(selected ? '' : pkg.id)}
                          className={`p-5 rounded-2xl border cursor-pointer transition-all flex flex-col justify-between ${selected
                              ? 'bg-amber-500/15 border-amber-400 ring-2 ring-amber-400/20 shadow-xl shadow-amber-500/20'
                              : 'bg-slate-950/80 border-slate-800 hover:border-slate-700'
                            }`}
                        >
                          <div>
                            <div className="flex justify-between items-start mb-2">
                              <span className="text-[10px] font-bold uppercase tracking-wider text-amber-400">
                                {pkg.badge || 'Package'}
                              </span>
                              {selected && <CheckCircle2 className="w-4 h-4 text-amber-400" />}
                            </div>

                            <h3 className="font-serif font-bold text-base text-white">{pkg.name}</h3>
                            <div className="text-2xl font-serif font-bold text-white my-3">
                              ₹{pkg.price.toLocaleString('en-IN')}
                            </div>

                            <p className="text-xs text-slate-400 mb-4">{pkg.description}</p>

                            <div className="space-y-2 border-t border-slate-800/80 pt-3">
                              <span className="text-[10px] uppercase font-bold text-slate-400">
                                Included:
                              </span>
                              {pkg.includedServices.slice(0, 4).map((s, idx) => (
                                <div
                                  key={idx}
                                  className="flex items-start gap-1.5 text-xs text-slate-300"
                                >
                                  <Check className="w-3.5 h-3.5 text-amber-400 shrink-0 mt-0.5" />
                                  <span className="line-clamp-1">{s}</span>
                                </div>
                              ))}
                            </div>
                          </div>

                          <div className="pt-4 mt-4 border-t border-slate-800">
                            <button
                              type="button"
                              className={`w-full py-2 rounded-lg text-xs font-bold uppercase ${selected
                                  ? 'bg-amber-500 text-slate-950'
                                  : 'bg-slate-800 text-slate-300'
                                }`}
                            >
                              {selected ? 'Selected' : 'Select'}
                            </button>
                          </div>
                        </div>
                      );
                    })}
                </div>

                <div className="flex justify-between pt-4 border-t border-slate-800">
                  <button
                    type="button"
                    onClick={() => setCurrentStep(1)}
                    className="py-3 px-6 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 font-semibold text-xs flex items-center gap-2"
                  >
                    <ArrowLeft className="w-4 h-4" />
                    <span>Back</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => setCurrentStep(3)}
                    className="py-3.5 px-8 rounded-xl bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-400 hover:to-amber-500 text-slate-950 font-bold text-xs uppercase tracking-wider shadow-lg flex items-center gap-2"
                  >
                    <span>Next: Add-on Services</span>
                    <ArrowRight className="w-4 h-4" />
                  </button>
                </div>
              </div>
            )}

            {/* STEP 3: Add-on Services */}
            {currentStep === 3 && (
              <div className="bg-slate-900/90 border border-slate-800 rounded-3xl p-6 sm:p-9 shadow-2xl space-y-8 animate-in fade-in">
                <div className="border-b border-slate-800 pb-4">
                  <h2 className="text-xl font-serif font-bold text-white flex items-center gap-2">
                    <Tag className="w-5 h-5 text-amber-400" />
                    <span>Step 3: Additional Hall Services (Optional)</span>
                  </h2>
                  <p className="text-xs text-slate-400 mt-1">
                    Add optional venue enhancements or skip directly to checkout.
                  </p>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {services.map((srv) => {
                    const isSelected = selectedServices.some((s) => s.id === srv.id);
                    return (
                      <div
                        key={srv.id}
                        onClick={() => toggleService(srv)}
                        className={`p-4 rounded-2xl border cursor-pointer transition-all flex items-start justify-between gap-4 ${isSelected
                            ? 'bg-amber-500/10 border-amber-400 ring-2 ring-amber-400/20'
                            : 'bg-slate-950/80 border-slate-800 hover:border-slate-700'
                          }`}
                      >
                        <div className="space-y-1.5 flex-1">
                          <div className="flex items-center gap-2">
                            <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-slate-800 text-amber-400 uppercase">
                              {srv.category}
                            </span>
                            <h4 className="font-serif font-bold text-sm text-white">{srv.name}</h4>
                          </div>
                          <p className="text-xs text-slate-400">{srv.description}</p>
                          <div className="text-sm font-serif font-bold text-amber-400 pt-1">
                            ₹{srv.price.toLocaleString('en-IN')}{' '}
                            <span className="text-[11px] font-sans text-slate-400">
                              {srv.priceUnit === 'per_guest'
                                ? `(₹${srv.price} x ${guestCount} guests)`
                                : `(${srv.priceUnit})`}
                            </span>
                          </div>
                        </div>

                        <div
                          className={`w-6 h-6 rounded-lg border flex items-center justify-center shrink-0 mt-1 transition-all ${isSelected
                              ? 'bg-amber-500 border-amber-500 text-slate-950'
                              : 'border-slate-700 text-transparent'
                            }`}
                        >
                          <Check className="w-4 h-4 stroke-[3]" />
                        </div>
                      </div>
                    );
                  })}
                </div>

                <div className="flex justify-between pt-4 border-t border-slate-800">
                  <button
                    type="button"
                    onClick={() => setCurrentStep(2)}
                    className="py-3 px-6 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 font-semibold text-xs flex items-center gap-2"
                  >
                    <ArrowLeft className="w-4 h-4" />
                    <span>Back</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => setCurrentStep(4)}
                    className="py-3.5 px-8 rounded-xl bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-400 hover:to-amber-500 text-slate-950 font-bold text-xs uppercase tracking-wider shadow-lg flex items-center gap-2"
                  >
                    <span>Next: Customer Details &amp; Checkout</span>
                    <ArrowRight className="w-4 h-4" />
                  </button>
                </div>
              </div>
            )}

            {/* STEP 4: Customer Details, Pricing Summary & Payment */}
            {currentStep === 4 && (
              <form
                onSubmit={handleConfirmBooking}
                className="bg-slate-900/90 border border-slate-800 rounded-3xl p-6 sm:p-9 shadow-2xl space-y-8 animate-in fade-in"
              >
                <div className="border-b border-slate-800 pb-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div>
                    <h2 className="text-xl font-serif font-bold text-white flex items-center gap-2">
                      <Receipt className="w-5 h-5 text-amber-400" />
                      <span>Step 4: Contact Information &amp; Booking Checkout</span>
                    </h2>
                    <p className="text-xs text-slate-400 mt-1">
                      Enter genuine contact details for booking confirmation and invoice generation.
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => setCurrentStep(3)}
                    className="self-start text-xs text-amber-400 hover:text-amber-300 font-semibold flex items-center gap-1"
                  >
                    <ArrowLeft className="w-3.5 h-3.5" />
                    <span>Modify Add-ons</span>
                  </button>
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
                  <div className="lg:col-span-7 space-y-4">
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div>
                        <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-1.5">
                          Full Name *
                        </label>
                        <input
                          type="text"
                          required
                          value={customerName}
                          onChange={(e) => setCustomerName(e.target.value)}
                          placeholder="e.g. Koteswara Rao Chowdary"
                          className="w-full bg-slate-950 border border-slate-700 focus:border-amber-400 rounded-xl px-3.5 py-2.5 text-sm text-white focus:outline-none"
                        />
                      </div>

                      <div>
                        <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-1.5">
                          Phone Number *
                        </label>
                        <input
                          type="tel"
                          required
                          value={customerPhone}
                          onChange={(e) => setCustomerPhone(e.target.value)}
                          placeholder="e.g. +91 98480 12345"
                          className="w-full bg-slate-950 border border-slate-700 focus:border-amber-400 rounded-xl px-3.5 py-2.5 text-sm text-white focus:outline-none"
                        />
                      </div>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div>
                        <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-1.5">
                          Email Address *
                        </label>
                        <input
                          type="email"
                          required
                          value={customerEmail}
                          onChange={(e) => setCustomerEmail(e.target.value)}
                          placeholder="e.g. name@example.com"
                          className="w-full bg-slate-950 border border-slate-700 focus:border-amber-400 rounded-xl px-3.5 py-2.5 text-sm text-white focus:outline-none"
                        />
                      </div>

                      <div>
                        <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-1.5">
                          Town / City &amp; Address
                        </label>
                        <input
                          type="text"
                          value={customerAddress}
                          onChange={(e) => setCustomerAddress(e.target.value)}
                          placeholder="e.g. Kondepi Road, Tangutur"
                          className="w-full bg-slate-950 border border-slate-700 focus:border-amber-400 rounded-xl px-3.5 py-2.5 text-sm text-white focus:outline-none"
                        />
                      </div>
                    </div>

                    <div>
                      <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-1.5">
                        Special Requests / Muhurtham Notes
                      </label>
                      <textarea
                        rows={2}
                        value={customerNotes}
                        onChange={(e) => setCustomerNotes(e.target.value)}
                        placeholder="Specify arrival time, extra room requirements, or special notes..."
                        className="w-full bg-slate-950 border border-slate-700 focus:border-amber-400 rounded-xl px-3.5 py-2.5 text-sm text-white focus:outline-none"
                      />
                    </div>

                    <div className="pt-2">
                      <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-1.5">
                        Promotional Coupon (e.g. AKHEELWELCOME, ROYAL10, FLAT5000)
                      </label>
                      <div className="flex gap-2">
                        <input
                          type="text"
                          value={couponCode}
                          onChange={(e) => setCouponCode(e.target.value.toUpperCase())}
                          placeholder="Enter Coupon Code"
                          className="flex-1 bg-slate-950 border border-slate-700 focus:border-amber-400 rounded-xl px-3.5 py-2 text-sm text-white focus:outline-none uppercase"
                        />
                        <button
                          type="button"
                          onClick={handleApplyCoupon}
                          className="px-5 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-amber-400 font-bold text-xs uppercase"
                        >
                          Apply
                        </button>
                      </div>
                      {couponMsg && (
                        <p
                          className={`text-xs mt-1.5 ${couponMsg.valid ? 'text-emerald-400' : 'text-rose-400'
                            }`}
                        >
                          {couponMsg.text}
                        </p>
                      )}
                    </div>

                    <div className="pt-4 border-t border-slate-800 space-y-3">
                      <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider">
                        Payment Schedule Preference
                      </label>
                      <div className="grid grid-cols-2 gap-3">
                        <div
                          onClick={() => setPaymentOption('ADVANCE')}
                          className={`p-3.5 rounded-xl border cursor-pointer text-xs ${paymentOption === 'ADVANCE'
                              ? 'bg-amber-500/15 border-amber-400 text-white'
                              : 'bg-slate-950 border-slate-800 text-slate-400'
                            }`}
                        >
                          <div className="font-bold text-amber-400">
                            Pay {settings?.advancePercentage ?? 25}% Advance
                          </div>
                          <div className="text-[11px] mt-1 text-slate-300">
                            ₹{pricing.advanceRequired.toLocaleString('en-IN')} (Locks your slot)
                          </div>
                        </div>

                        <div
                          onClick={() => setPaymentOption('FULL')}
                          className={`p-3.5 rounded-xl border cursor-pointer text-xs ${paymentOption === 'FULL'
                              ? 'bg-amber-500/15 border-amber-400 text-white'
                              : 'bg-slate-950 border-slate-800 text-slate-400'
                            }`}
                        >
                          <div className="font-bold text-white">Pay 100% Full Amount</div>
                          <div className="text-[11px] mt-1 text-slate-300">
                            ₹{pricing.grandTotal.toLocaleString('en-IN')} (Zero balance)
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Billing Summary */}
                  <div className="lg:col-span-5 bg-slate-950 rounded-2xl border border-slate-800 p-6 flex flex-col justify-between space-y-6">
                    <div>
                      <h3 className="font-serif font-bold text-lg text-white border-b border-slate-800 pb-3 mb-4">
                        Booking Price Breakdown
                      </h3>

                      <div className="space-y-3 text-xs">
                        <div className="flex justify-between text-slate-300">
                          <span>Venue: {selectedHall?.name}</span>
                          <span>₹{pricing.hallBasePrice.toLocaleString('en-IN')}</span>
                        </div>

                        {selectedPackage && (
                          <div className="flex justify-between text-slate-300">
                            <span>Package: {selectedPackage.name}</span>
                            <span>₹{selectedPackage.price.toLocaleString('en-IN')}</span>
                          </div>
                        )}

                        {pricing.servicesTotal > 0 && (
                          <div className="flex justify-between text-slate-300">
                            <span>Add-ons ({selectedServices.length} items)</span>
                            <span>₹{pricing.servicesTotal.toLocaleString('en-IN')}</span>
                          </div>
                        )}

                        {pricing.discountAmount > 0 && (
                          <div className="flex justify-between text-emerald-400 font-semibold">
                            <span>Discount ({pricing.discountCode})</span>
                            <span>- ₹{pricing.discountAmount.toLocaleString('en-IN')}</span>
                          </div>
                        )}

                        <div className="flex justify-between text-slate-400 pt-2 border-t border-slate-800">
                          <span>Taxable Value</span>
                          <span>₹{pricing.taxableAmount.toLocaleString('en-IN')}</span>
                        </div>

                        <div className="flex justify-between text-slate-400">
                          <span>Applicable GST ({pricing.gstPercent}%)</span>
                          <span>₹{pricing.gstAmount.toLocaleString('en-IN')}</span>
                        </div>

                        <div className="flex justify-between text-base font-serif font-bold text-white pt-3 border-t border-slate-700">
                          <span>Grand Total</span>
                          <span className="text-amber-400">
                            ₹{pricing.grandTotal.toLocaleString('en-IN')}
                          </span>
                        </div>

                        <div className="p-3 rounded-xl bg-slate-900 border border-amber-500/30 flex justify-between items-center text-xs mt-3">
                          <span className="font-semibold text-slate-300">Amount to Pay Now:</span>
                          <strong className="text-amber-400 font-serif text-base">
                            ₹{pricing.advancePaid.toLocaleString('en-IN')}
                          </strong>
                        </div>
                      </div>
                    </div>

                    <div className="space-y-3 pt-4 border-t border-slate-800">
                      <div className="flex items-center gap-2 text-[11px] text-slate-400">
                        <ShieldCheck className="w-4 h-4 text-emerald-400" />
                        <span>Protected Booking &amp; Instant Verification</span>
                      </div>

                      <button
                        type="submit"
                        disabled={submitting}
                        className="w-full py-4 px-4 rounded-xl bg-gradient-to-r from-amber-500 via-amber-400 to-amber-600 hover:from-amber-400 hover:to-amber-500 text-slate-950 font-bold text-xs uppercase tracking-wider shadow-xl shadow-amber-500/25 flex items-center justify-center gap-2 transition-all"
                      >
                        {submitting ? (
                          <span>Confirming Booking...</span>
                        ) : (
                          <>
                            <CreditCard className="w-4 h-4" />
                            <span>
                              Confirm &amp; Pay ₹{pricing.advancePaid.toLocaleString('en-IN')}
                            </span>
                          </>
                        )}
                      </button>
                    </div>
                  </div>
                </div>
              </form>
            )}

            {/* STEP 5: Booking Confirmation & Official Invoice Voucher */}
            {currentStep === 5 && confirmedBooking && (
              <div className="max-w-3xl mx-auto space-y-6 animate-in zoom-in-95 duration-300">
                <div className="bg-gradient-to-r from-emerald-950/80 via-slate-900 to-emerald-950/80 border border-emerald-500/40 rounded-3xl p-6 text-center space-y-3 shadow-2xl">
                  <div className="w-14 h-14 rounded-full bg-emerald-500/20 text-emerald-400 flex items-center justify-center mx-auto ring-8 ring-emerald-500/10">
                    <CheckCircle2 className="w-8 h-8" />
                  </div>
                  <h2 className="text-2xl sm:text-3xl font-serif font-bold text-white">
                    Booking Confirmed &amp; Slot Locked!
                  </h2>
                  <p className="text-xs text-slate-300 max-w-lg mx-auto">
                    Congratulations, <strong className="text-white">{confirmedBooking.customerName}</strong>! Your convention hall reservation with {brandName} has been confirmed.
                  </p>
                  <div className="inline-block px-4 py-1.5 rounded-full bg-slate-950 border border-amber-500/40 text-amber-300 font-mono text-sm font-bold tracking-wider">
                    Booking Ref: {confirmedBooking.bookingNumber}
                  </div>
                </div>

                {/* Printable Voucher */}
                <div
                  id="printable-voucher"
                  className="bg-white text-slate-950 rounded-3xl p-8 sm:p-10 shadow-2xl space-y-6 print:m-0 print:p-6"
                >
                  <div className="flex justify-between items-start border-b border-slate-200 pb-6">
                    <div>
                      <h3 className="font-serif font-bold text-2xl tracking-wide text-rose-950">
                        {brandName}
                      </h3>
                      <p className="text-xs font-semibold text-amber-700 uppercase">
                        {settings?.brandPositioning || 'Convention Hall & Event Management'}
                      </p>
                      <p className="text-xs text-slate-600 mt-1">{settings?.address}</p>
                      <p className="text-xs text-slate-600">
                        Phone: {settings?.phone} | Email: {settings?.email}
                      </p>
                    </div>

                    <div className="text-right">
                      <div className="text-xs font-bold uppercase tracking-wider text-amber-700">
                        Booking Voucher
                      </div>
                      <div className="text-lg font-mono font-bold text-slate-900 mt-0.5">
                        {confirmedBooking.bookingNumber}
                      </div>
                      <div className="text-xs text-slate-500">
                        Date: {new Date(confirmedBooking.createdAt).toLocaleDateString('en-IN')}
                      </div>
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-6 text-xs border-b border-slate-200 pb-6">
                    <div>
                      <span className="font-bold text-slate-500 uppercase tracking-wider block mb-1">
                        Customer Information:
                      </span>
                      <div className="font-bold text-sm text-slate-900">
                        {confirmedBooking.customerName}
                      </div>
                      <div className="text-slate-600">{confirmedBooking.customerPhone}</div>
                      <div className="text-slate-600">{confirmedBooking.customerEmail}</div>
                    </div>

                    <div>
                      <span className="font-bold text-slate-500 uppercase tracking-wider block mb-1">
                        Event Reservation Details:
                      </span>
                      <div className="font-bold text-sm text-rose-950">
                        {confirmedBooking.eventType}
                      </div>
                      <div className="text-slate-700">
                        <strong>Hall:</strong> {confirmedBooking.hallName}
                      </div>
                      <div className="text-slate-700">
                        <strong>Event Date:</strong> {confirmedBooking.eventDate} (
                        {confirmedBooking.timeSlot.replace('_', ' ')})
                      </div>
                      <div className="text-slate-700">
                        <strong>Expected Guests:</strong> {confirmedBooking.guestCount}
                      </div>
                    </div>
                  </div>

                  <table className="w-full text-left text-xs">
                    <thead>
                      <tr className="border-b border-slate-300 text-slate-600 font-bold uppercase">
                        <th className="py-2">Description</th>
                        <th className="py-2 text-right">Amount (INR)</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100 text-slate-800">
                      <tr>
                        <td className="py-2.5">
                          Base Venue Rental ({confirmedBooking.hallName} -{' '}
                          {confirmedBooking.timeSlot})
                        </td>
                        <td className="py-2.5 text-right font-medium">
                          ₹{confirmedBooking.pricing.hallBasePrice.toLocaleString('en-IN')}
                        </td>
                      </tr>
                      {confirmedBooking.packageName && (
                        <tr>
                          <td className="py-2.5">Package Bundle: {confirmedBooking.packageName}</td>
                          <td className="py-2.5 text-right font-medium">
                            ₹{confirmedBooking.pricing.packagePrice.toLocaleString('en-IN')}
                          </td>
                        </tr>
                      )}
                      {confirmedBooking.selectedServices.map((srv) => (
                        <tr key={srv.id}>
                          <td className="py-2.5">Service: {srv.name}</td>
                          <td className="py-2.5 text-right font-medium">
                            ₹{srv.price.toLocaleString('en-IN')}
                          </td>
                        </tr>
                      ))}
                      {confirmedBooking.pricing.discountAmount > 0 && (
                        <tr className="text-emerald-700">
                          <td className="py-2.5 font-bold">
                            Discount ({confirmedBooking.pricing.discountCode})
                          </td>
                          <td className="py-2.5 text-right font-bold">
                            - ₹{confirmedBooking.pricing.discountAmount.toLocaleString('en-IN')}
                          </td>
                        </tr>
                      )}
                      <tr>
                        <td className="py-2.5 text-slate-600">
                          GST ({confirmedBooking.pricing.gstPercent}%)
                        </td>
                        <td className="py-2.5 text-right font-medium">
                          ₹{confirmedBooking.pricing.gstAmount.toLocaleString('en-IN')}
                        </td>
                      </tr>
                      <tr className="border-t-2 border-slate-900 font-bold text-sm text-slate-950">
                        <td className="py-3">Grand Total (Inclusive of GST)</td>
                        <td className="py-3 text-right">
                          ₹{confirmedBooking.pricing.grandTotal.toLocaleString('en-IN')}
                        </td>
                      </tr>
                      <tr className="bg-emerald-50 text-emerald-950 font-bold text-xs">
                        <td className="py-2 px-2">
                          Advance Paid ({confirmedBooking.paymentMethod})
                        </td>
                        <td className="py-2 px-2 text-right">
                          ₹{confirmedBooking.pricing.advancePaid.toLocaleString('en-IN')}
                        </td>
                      </tr>
                      <tr className="text-slate-600 text-xs">
                        <td className="py-2 px-2">Balance Remaining</td>
                        <td className="py-2 px-2 text-right">
                          ₹{confirmedBooking.pricing.balanceRemaining.toLocaleString('en-IN')}
                        </td>
                      </tr>
                    </tbody>
                  </table>

                  <div className="pt-6 border-t border-slate-200 flex flex-col sm:flex-row items-center justify-between gap-4 text-[11px] text-slate-500">
                    <div className="flex items-center gap-3">
                      <div className="p-2 border border-slate-300 rounded-lg">
                        <QrCode className="w-10 h-10 text-slate-900" />
                      </div>
                      <div>
                        <span className="font-bold text-slate-800 block">Reservation Pass</span>
                        Present booking reference at venue entry
                      </div>
                    </div>

                    <div className="text-center sm:text-right">
                      <p>Authorized Signature: __________________</p>
                      <p className="mt-1 font-semibold text-slate-700">For {brandName}</p>
                    </div>
                  </div>
                </div>

                <div className="flex flex-wrap items-center justify-between gap-4 pt-4">
                  <Link
                    href="/my-bookings"
                    className="px-6 py-3 rounded-xl bg-slate-800 hover:bg-slate-700 text-white font-semibold text-xs flex items-center gap-2"
                  >
                    <span>View in Customer Portal</span>
                    <ArrowRight className="w-4 h-4" />
                  </Link>

                  <button
                    onClick={() => window.print()}
                    className="px-6 py-3 rounded-xl bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-400 hover:to-amber-500 text-slate-950 font-bold text-xs uppercase tracking-wider shadow-lg flex items-center gap-2"
                  >
                    <Printer className="w-4 h-4" />
                    <span>Print Official Invoice</span>
                  </button>
                </div>
              </div>
            )}
          </>
        )}
      </main>

      <Footer settings={settings || undefined} />
    </div>
  );
}

export default function BookingPage() {
  return (
    <Suspense fallback={<div className="min-h-screen bg-slate-950 text-white p-10">Loading...</div>}>
      <BookingContent />
    </Suspense>
  );
}
