'use client';

import React, { useState, useEffect, useId } from 'react';
import Link from 'next/link';
import {
  Send,
  CheckCircle2,
  Check,
  Building2,
  ClipboardList,
  Layers,
  AlertCircle,
} from 'lucide-react';
import {
  EventCategory,
  EventEnquiry,
  EventEnquiryType,
  EventPackage,
  EventServiceItem,
  Hall,
  TimeSlot,
} from '@/types';
import {
  hallCapacity,
  todayISO,
  validateContactAndEvent,
} from '@/lib/booking-rules';

interface EventEnquiryFormProps {
  defaultMode?: EventEnquiryType;
  defaultCategory?: string;
  defaultPackageId?: string;
  defaultHallId?: string;
  allowModeSwitch?: boolean;
  onSubmitted?: (enquiry: EventEnquiry) => void;
}

export default function EventEnquiryForm({
  defaultMode = 'EVENT_MANAGEMENT',
  defaultCategory = '',
  defaultPackageId = '',
  defaultHallId = '',
  allowModeSwitch = true,
  onSubmitted,
}: EventEnquiryFormProps) {
  const uid = useId();
  const [enquiryType, setEnquiryType] = useState<EventEnquiryType>(defaultMode);
  const [categories, setCategories] = useState<EventCategory[]>([]);
  const [services, setServices] = useState<EventServiceItem[]>([]);
  const [eventPackages, setEventPackages] = useState<EventPackage[]>([]);
  const [halls, setHalls] = useState<Hall[]>([]);

  const [customerName, setCustomerName] = useState('');
  const [customerPhone, setCustomerPhone] = useState('');
  const [customerEmail, setCustomerEmail] = useState('');
  const [eventCategory, setEventCategory] = useState(defaultCategory || 'Weddings');
  const [preferredDate, setPreferredDate] = useState('');
  const [guestCount, setGuestCount] = useState('300');
  const [preferredLocation, setPreferredLocation] = useState('');
  const [hallId, setHallId] = useState(defaultHallId || 'hall-grand-kalyana');
  const [timeSlot, setTimeSlot] = useState<TimeSlot>('FULL_DAY');
  const [packageId, setPackageId] = useState(defaultPackageId || '');
  const [selectedServiceIds, setSelectedServiceIds] = useState<string[]>([]);
  const [estimatedBudget, setEstimatedBudget] = useState('');
  const [additionalRequirements, setAdditionalRequirements] = useState('');

  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
  const [createdEnquiry, setCreatedEnquiry] = useState<EventEnquiry | null>(null);

  useEffect(() => {
    setEnquiryType(defaultMode);
  }, [defaultMode]);

  useEffect(() => {
    if (defaultCategory) setEventCategory(defaultCategory);
  }, [defaultCategory]);

  useEffect(() => {
    if (defaultPackageId) setPackageId(defaultPackageId);
  }, [defaultPackageId]);

  useEffect(() => {
    Promise.all([
      fetch('/api/event-categories?activeOnly=true').then((r) => r.json()),
      fetch('/api/event-services?activeOnly=true').then((r) => r.json()),
      fetch('/api/event-packages?activeOnly=true').then((r) => r.json()),
      fetch('/api/halls').then((r) => r.json()),
    ])
      .then(([cats, srvs, pkgs, hallList]) => {
        if (Array.isArray(cats) && cats.length > 0) {
          setCategories(cats);
          if (!defaultCategory) setEventCategory(cats[0].title);
        }
        if (Array.isArray(srvs)) setServices(srvs);
        if (Array.isArray(pkgs)) setEventPackages(pkgs);
        if (Array.isArray(hallList)) {
          setHalls(hallList);
          if (!defaultHallId && hallList[0]) setHallId(hallList[0].id);
        }
      })
      .catch((err) => console.error('Failed to load event enquiry master data', err));
  }, [defaultCategory, defaultHallId]);

  const toggleService = (id: string) => {
    setSelectedServiceIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');

    const selectedHallForValidation =
      enquiryType === 'COMPLETE_SOLUTION' || enquiryType === 'HALL_ONLY'
        ? halls.find((h) => h.id === hallId)
        : undefined;
    const errors = validateContactAndEvent({
      customerName,
      customerPhone,
      customerEmail,
      eventDate: preferredDate || undefined,
      guestCount: guestCount === '' ? undefined : Number(guestCount),
      capacityFloating: hallCapacity(selectedHallForValidation),
    });
    // validateContactAndEvent names the date field eventDate; map to this form.
    if (errors.eventDate) errors.preferredDate = errors.eventDate;
    setFieldErrors(errors);
    if (Object.keys(errors).length > 0) {
      setErrorMsg(Object.values(errors)[0]);
      return;
    }

    setSubmitting(true);
    try {
      const selectedHall = halls.find((h) => h.id === hallId);
      const selectedPkg = eventPackages.find((p) => p.id === packageId);
      const selectedServiceNames = services
        .filter((s) => selectedServiceIds.includes(s.id))
        .map((s) => s.name);

      const res = await fetch('/api/event-enquiries', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          enquiryType,
          customerName,
          customerPhone,
          customerEmail,
          eventCategory,
          preferredDate,
          guestCount: parseInt(guestCount, 10) || undefined,
          preferredLocation:
            enquiryType === 'COMPLETE_SOLUTION'
              ? preferredLocation || `Akheel Events Convention Hall (${selectedHall?.name || ''})`
              : preferredLocation,
          hallId: enquiryType === 'COMPLETE_SOLUTION' || enquiryType === 'HALL_ONLY' ? hallId : undefined,
          hallName:
            enquiryType === 'COMPLETE_SOLUTION' || enquiryType === 'HALL_ONLY'
              ? selectedHall?.name
              : undefined,
          timeSlot: enquiryType === 'COMPLETE_SOLUTION' || enquiryType === 'HALL_ONLY' ? timeSlot : undefined,
          requiredServiceIds: selectedServiceIds,
          requiredServiceNames: selectedServiceNames,
          packageId: packageId || undefined,
          packageName: selectedPkg?.name || undefined,
          estimatedBudget,
          additionalRequirements,
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        setErrorMsg(data.error || 'Could not submit enquiry. Please try again.');
        return;
      }

      setCreatedEnquiry(data);
      if (onSubmitted) onSubmitted(data);
    } catch {
      setErrorMsg('Network error submitting enquiry. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  if (createdEnquiry) {
    return (
      <div className="py-10 px-6 text-center space-y-4 bg-white/95 border border-emerald-500/40 rounded-2xl">
        <div className="w-16 h-16 rounded-full bg-emerald-500/20 text-emerald-700 flex items-center justify-center mx-auto">
          <CheckCircle2 className="w-8 h-8" />
        </div>
        <div className="inline-block px-3 py-1 rounded-full bg-[#F8DCE1] border border-[#E2A8B2] text-[#A64857] font-mono text-xs font-bold">
          Ref: {createdEnquiry.enquiryNumber}
        </div>
        <h3 className="text-2xl font-serif font-bold text-[#142347]">
          Event Enquiry Submitted!
        </h3>
        <p className="text-sm text-[#364468] max-w-lg mx-auto">
          Thank you, <strong className="text-[#A64857]">{createdEnquiry.customerName}</strong>. We have recorded your{' '}
          <span className="text-[#142347] font-semibold">{createdEnquiry.eventCategory}</span> enquiry. Our team will review your requirements and prepare a tailored quotation for your approval.
        </p>
        <p className="text-[11px] text-[#625565] max-w-md mx-auto">
          Note: Submitting an enquiry does not lock a hall slot or confirm a booking. Confirmation occurs after quotation approval and advance payment.
        </p>

        <div className="flex flex-wrap justify-center gap-3 pt-2">
          <Link
            href="/my-bookings"
            className="px-5 py-2.5 rounded-xl bg-[#F0B4BE] hover:bg-[#E7A3AD] text-[#142347] font-bold text-xs uppercase tracking-wider"
          >
            Track Enquiry & Quotations
          </Link>
          <button
            type="button"
            onClick={() => {
              setCreatedEnquiry(null);
              setAdditionalRequirements('');
              setSelectedServiceIds([]);
            }}
            className="px-5 py-2.5 rounded-xl bg-[#F8DCE1] hover:bg-[#F2C6CE] text-[#142347] text-xs font-semibold"
          >
            Submit Another Enquiry
          </button>
        </div>
      </div>
    );
  }

  return (
    <form noValidate onSubmit={handleSubmit} className="space-y-5">
      {allowModeSwitch && (
        <div>
          <span className="block text-xs font-semibold text-[#364468] uppercase tracking-wider mb-2">
            Enquiry Type
          </span>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
            {[
              {
                id: 'EVENT_MANAGEMENT' as EventEnquiryType,
                label: 'Event Management Only',
                sub: 'Planning & services at any location',
                icon: ClipboardList,
              },
              {
                id: 'COMPLETE_SOLUTION' as EventEnquiryType,
                label: 'Hall + Event Management',
                sub: 'Combined venue & event planning',
                icon: Layers,
              },
              {
                id: 'HALL_ONLY' as EventEnquiryType,
                label: 'Convention Hall Enquiry',
                sub: 'Venue questions & custom dates',
                icon: Building2,
              },
            ].map((mode) => {
              const Icon = mode.icon;
              const active = enquiryType === mode.id;
              return (
                <button
                  key={mode.id}
                  type="button"
                  onClick={() => setEnquiryType(mode.id)}
                  className={`p-3 rounded-xl border text-left transition-all flex items-start gap-2.5 ${
                    active
                      ? 'bg-[#F8DCE1] border-[#C46B79] text-[#142347] shadow-md'
                      : 'bg-white/90 border-[#E8BFC6] text-[#625565] hover:text-[#142347]'
                  }`}
                >
                  <Icon
                    className={`w-4 h-4 mt-0.5 shrink-0 ${active ? 'text-[#9E4554]' : 'text-[#7B6B7A]'}`}
                  />
                  <div>
                    <div className="text-xs font-bold">{mode.label}</div>
                    <div className="text-[10px] text-[#625565]">{mode.sub}</div>
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      )}

      {/* Customer Basic Info */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div>
          <label
            htmlFor={`${uid}-name`}
            className="block text-xs font-semibold text-[#364468] uppercase tracking-wider mb-1.5"
          >
            Customer Name *
          </label>
          <input
            id={`${uid}-name`}
            name="customerName"
            autoComplete="name"
            type="text"
            required
            value={customerName}
            onChange={(e) => setCustomerName(e.target.value)}
            placeholder="Your full name"
            className="w-full bg-white border border-[#DFB0B8] focus:border-[#142347] rounded-xl px-3.5 py-2.5 text-sm text-[#142347] focus:outline-none"
          />
          {fieldErrors.customerName && (
            <p className="text-xs text-rose-700 mt-1.5" role="alert">{fieldErrors.customerName}</p>
          )}
        </div>

        <div>
          <label
            htmlFor={`${uid}-phone`}
            className="block text-xs font-semibold text-[#364468] uppercase tracking-wider mb-1.5"
          >
            Mobile Number *
          </label>
          <input
            id={`${uid}-phone`}
            name="customerPhone"
            autoComplete="tel"
            type="tel"
            required
            value={customerPhone}
            onChange={(e) => setCustomerPhone(e.target.value)}
            placeholder="+91 98480 12345"
            className="w-full bg-white border border-[#DFB0B8] focus:border-[#142347] rounded-xl px-3.5 py-2.5 text-sm text-[#142347] focus:outline-none"
          />
          {fieldErrors.customerPhone && (
            <p className="text-xs text-rose-700 mt-1.5" role="alert">{fieldErrors.customerPhone}</p>
          )}
        </div>

        <div>
          <label
            htmlFor={`${uid}-email`}
            className="block text-xs font-semibold text-[#364468] uppercase tracking-wider mb-1.5"
          >
            Email Address
          </label>
          <input
            id={`${uid}-email`}
            name="customerEmail"
            autoComplete="email"
            type="email"
            value={customerEmail}
            onChange={(e) => setCustomerEmail(e.target.value)}
            placeholder="name@example.com"
            className="w-full bg-white border border-[#DFB0B8] focus:border-[#142347] rounded-xl px-3.5 py-2.5 text-sm text-[#142347] focus:outline-none"
          />
          {fieldErrors.customerEmail && (
            <p className="text-xs text-rose-700 mt-1.5" role="alert">{fieldErrors.customerEmail}</p>
          )}
        </div>
      </div>

      {/* Event Details */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div>
          <label
            htmlFor={`${uid}-category`}
            className="block text-xs font-semibold text-[#364468] uppercase tracking-wider mb-1.5"
          >
            Event Category *
          </label>
          <select
            id={`${uid}-category`}
            name="eventCategory"
            value={eventCategory}
            onChange={(e) => setEventCategory(e.target.value)}
            className="w-full bg-white border border-[#DFB0B8] focus:border-[#142347] rounded-xl px-3.5 py-2.5 text-sm text-[#142347] focus:outline-none"
          >
            {categories.length > 0 ? (
              categories.map((cat) => (
                <option key={cat.id} value={cat.title}>
                  {cat.title}
                </option>
              ))
            ) : (
              <>
                <option value="Weddings">Weddings</option>
                <option value="Receptions">Receptions</option>
                <option value="Engagements">Engagements</option>
                <option value="Birthdays">Birthdays</option>
                <option value="Anniversaries">Anniversaries</option>
                <option value="Corporate Events">Corporate Events</option>
                <option value="Custom Events">Custom Events</option>
              </>
            )}
          </select>
        </div>

        <div>
          <label
            htmlFor={`${uid}-date`}
            className="block text-xs font-semibold text-[#364468] uppercase tracking-wider mb-1.5"
          >
            Preferred Event Date
          </label>
          <input
            id={`${uid}-date`}
            name="preferredDate"
            type="date"
            min={todayISO()}
            value={preferredDate}
            onChange={(e) => setPreferredDate(e.target.value)}
            className="w-full bg-white border border-[#DFB0B8] focus:border-[#142347] rounded-xl px-3.5 py-2.5 text-sm text-[#142347] focus:outline-none [color-scheme:light]"
          />
          {fieldErrors.preferredDate && (
            <p className="text-xs text-rose-700 mt-1.5" role="alert">{fieldErrors.preferredDate}</p>
          )}
        </div>

        <div>
          <label
            htmlFor={`${uid}-guests`}
            className="block text-xs font-semibold text-[#364468] uppercase tracking-wider mb-1.5"
          >
            Expected Guests
          </label>
          <input
            id={`${uid}-guests`}
            name="guestCount"
            type="number"
            min="1"
            max={
              enquiryType === 'COMPLETE_SOLUTION' || enquiryType === 'HALL_ONLY'
                ? hallCapacity(halls.find((h) => h.id === hallId)) ?? 10000
                : 10000
            }
            value={guestCount}
            onChange={(e) => setGuestCount(e.target.value)}
            placeholder="e.g. 500"
            className="w-full bg-white border border-[#DFB0B8] focus:border-[#142347] rounded-xl px-3.5 py-2.5 text-sm text-[#142347] focus:outline-none"
          />
          {fieldErrors.guestCount && (
            <p className="text-xs text-rose-700 mt-1.5" role="alert">{fieldErrors.guestCount}</p>
          )}
        </div>

        <div>
          <label
            htmlFor={`${uid}-budget`}
            className="block text-xs font-semibold text-[#364468] uppercase tracking-wider mb-1.5"
          >
            Estimated Budget
          </label>
          <input
            id={`${uid}-budget`}
            name="estimatedBudget"
            type="text"
            value={estimatedBudget}
            onChange={(e) => setEstimatedBudget(e.target.value)}
            placeholder="e.g. ₹1.5L – ₹3L / Flexible"
            className="w-full bg-white border border-[#DFB0B8] focus:border-[#142347] rounded-xl px-3.5 py-2.5 text-sm text-[#142347] focus:outline-none"
          />
        </div>
      </div>

      {/* Location or Hall + Slot Selection */}
      {(enquiryType === 'COMPLETE_SOLUTION' || enquiryType === 'HALL_ONLY') && halls.length > 0 ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 p-4 rounded-2xl bg-white/90 border border-[#E6B3BC]">
          <div>
            <label
              htmlFor={`${uid}-hall`}
              className="block text-xs font-semibold text-[#A64857] uppercase tracking-wider mb-1.5"
            >
              Preferred Convention Hall
            </label>
            <select
              id={`${uid}-hall`}
              name="hallId"
              value={hallId}
              onChange={(e) => setHallId(e.target.value)}
              className="w-full bg-[#FDF2F4] border border-[#DFB0B8] focus:border-[#142347] rounded-xl px-3.5 py-2.5 text-sm text-[#142347] focus:outline-none"
            >
              {halls.map((h) => (
                <option key={h.id} value={h.id}>
                  {h.name} ({h.capacitySeated} Seated)
                </option>
              ))}
            </select>
          </div>
          <div>
            <label
              htmlFor={`${uid}-slot`}
              className="block text-xs font-semibold text-[#A64857] uppercase tracking-wider mb-1.5"
            >
              Preferred Time Slot
            </label>
            <select
              id={`${uid}-slot`}
              name="timeSlot"
              value={timeSlot}
              onChange={(e) => setTimeSlot(e.target.value as TimeSlot)}
              className="w-full bg-[#FDF2F4] border border-[#DFB0B8] focus:border-[#142347] rounded-xl px-3.5 py-2.5 text-sm text-[#142347] focus:outline-none"
            >
              <option value="FULL_DAY">Full Day</option>
              <option value="MORNING">Morning Slot</option>
              <option value="EVENING">Evening Slot</option>
            </select>
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label
              htmlFor={`${uid}-location`}
              className="block text-xs font-semibold text-[#364468] uppercase tracking-wider mb-1.5"
            >
              Preferred Location / Venue
            </label>
            <input
              id={`${uid}-location`}
              name="preferredLocation"
              type="text"
              value={preferredLocation}
              onChange={(e) => setPreferredLocation(e.target.value)}
              placeholder="e.g. Tangutur, Ongole, or Akheel Convention Hall"
              className="w-full bg-white border border-[#DFB0B8] focus:border-[#142347] rounded-xl px-3.5 py-2.5 text-sm text-[#142347] focus:outline-none"
            />
          </div>

          {eventPackages.length > 0 && (
            <div>
              <label
                htmlFor={`${uid}-package`}
                className="block text-xs font-semibold text-[#364468] uppercase tracking-wider mb-1.5"
              >
                Event Package Reference (Optional)
              </label>
              <select
                id={`${uid}-package`}
                name="packageId"
                value={packageId}
                onChange={(e) => setPackageId(e.target.value)}
                className="w-full bg-white border border-[#DFB0B8] focus:border-[#142347] rounded-xl px-3.5 py-2.5 text-sm text-[#142347] focus:outline-none"
              >
                <option value="">Custom Requirements (No Package Selected)</option>
                {eventPackages.map((ep) => (
                  <option key={ep.id} value={ep.id}>
                    {ep.name} ({ep.eventCategoryName})
                  </option>
                ))}
              </select>
            </div>
          )}
        </div>
      )}

      {/* Required Services Selection (Configurable from Admin!) */}
      {enquiryType !== 'HALL_ONLY' && services.length > 0 && (
        <div>
          <span className="block text-xs font-semibold text-[#364468] uppercase tracking-wider mb-2">
            Required Event Planning Services (Select all needed)
          </span>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            {services.map((srv) => {
              const checked = selectedServiceIds.includes(srv.id);
              return (
                <button
                  key={srv.id}
                  type="button"
                  onClick={() => toggleService(srv.id)}
                  className={`p-3 rounded-xl border text-left transition-all flex items-start justify-between gap-2 ${
                    checked
                      ? 'bg-[#F8DCE1] border-[#C46B79] text-[#142347]'
                      : 'bg-[#FFF8F9] border-[#E8BFC6] text-[#364468] hover:border-[#C97C88]'
                  }`}
                >
                  <div>
                    <div className="text-xs font-bold">{srv.name}</div>
                    <div className="text-[10px] text-[#625565]">{srv.categoryLabel}</div>
                  </div>
                  <div
                    className={`w-5 h-5 rounded-md border flex items-center justify-center shrink-0 mt-0.5 ${
                      checked
                        ? 'bg-[#F0B4BE] border-[#B85D6B] text-[#142347]'
                        : 'border-[#DFB0B8] text-transparent'
                    }`}
                  >
                    <Check className="w-3.5 h-3.5 stroke-[3]" />
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      )}

      {/* Additional Requirements */}
      <div>
        <label
          htmlFor={`${uid}-notes`}
          className="block text-xs font-semibold text-[#364468] uppercase tracking-wider mb-1.5"
        >
          Additional Requirements / Notes
        </label>
        <textarea
          id={`${uid}-notes`}
          name="additionalRequirements"
          rows={3}
          value={additionalRequirements}
          onChange={(e) => setAdditionalRequirements(e.target.value)}
          placeholder="Describe your theme preferences, schedule, decor concepts, or specific questions..."
          className="w-full bg-white border border-[#DFB0B8] focus:border-[#142347] rounded-xl px-3.5 py-2.5 text-sm text-[#142347] focus:outline-none"
        />
      </div>

      {errorMsg && (
        <div className="p-3 rounded-xl bg-rose-50 border border-rose-500/40 text-rose-800 text-xs flex items-center gap-2">
          <AlertCircle className="w-4 h-4 text-rose-700 shrink-0" />
          <span>{errorMsg}</span>
        </div>
      )}

      <div className="space-y-2">
        <button
          type="submit"
          disabled={submitting}
          className="w-full py-3.5 px-4 rounded-xl bg-gradient-to-r from-[#F4C4CB] to-[#DF97A2] hover:from-[#FCE0E4] hover:to-[#EAA8B2] text-[#142347] font-bold text-xs uppercase tracking-wider shadow-lg shadow-[#D995A0]/25 flex items-center justify-center gap-2 transition-all disabled:opacity-60"
        >
          {submitting ? (
            <span>Submitting Enquiry...</span>
          ) : (
            <>
              <Send className="w-4 h-4" />
              <span>
                {enquiryType === 'COMPLETE_SOLUTION'
                  ? 'Request Combined Hall & Event Quotation'
                  : 'Submit Event Enquiry & Request Quote'}
              </span>
            </>
          )}
        </button>
        <p className="text-[11px] text-[#7B6B7A] text-center">
          Submitting an enquiry initiates consultation & quotation—no payment or slot lock is made until you approve.
        </p>
      </div>
    </form>
  );
}
