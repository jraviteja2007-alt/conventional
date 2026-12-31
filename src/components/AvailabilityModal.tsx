'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import {
  Calendar,
  X,
  Users,
  ArrowRight,
  CheckCircle2,
  AlertCircle,
  Sparkles,
  Camera,
} from 'lucide-react';
import { Hall } from '@/types';
import { guestCountError, hallCapacity, isPastISODate, todayISO } from '@/lib/booking-rules';

interface AvailabilityModalProps {
  isOpen: boolean;
  onClose: () => void;
  halls?: Hall[];
}

const BACKDROP_GALLERY_IMAGES = [
  { src: '/images/hero_mandapam.jpg', title: 'Grand Mandapam' },
  { src: '/images/grand_auditorium.jpg', title: 'Pillarless Hall' },
  { src: '/images/dining_buffet.jpg', title: 'Dining Buffet' },
  { src: '/images/mandapam_kalasam.jpg', title: 'Vedic Mandapam' },
  { src: '/images/reception_stage.jpg', title: 'Reception Stage' },
  { src: '/images/sangeet_stage.jpg', title: 'Sangeet Lights' },
  { src: '/images/bridal_suite.jpg', title: 'Bridal Suite' },
  { src: '/images/exterior_facade.jpg', title: 'Campus Facade' },
];

export default function AvailabilityModal({ isOpen, onClose, halls = [] }: AvailabilityModalProps) {
  const router = useRouter();

  const [selectedHall, setSelectedHall] = useState(halls[0]?.id || 'hall-grand-kalyana');
  const [eventType, setEventType] = useState('Royal Wedding & Reception');
  const [eventDate, setEventDate] = useState(() => todayISO());
  const [timeSlot, setTimeSlot] = useState<'MORNING' | 'EVENING' | 'FULL_DAY'>('FULL_DAY');
  const [guestCount, setGuestCount] = useState('800');
  const [checking, setChecking] = useState(false);
  const [checkResult, setCheckResult] = useState<{
    available: boolean;
    message: string;
  } | null>(null);

  if (!isOpen) return null;

  const handleCheckAvailability = async (e: React.FormEvent) => {
    e.preventDefault();
    if (isPastISODate(eventDate)) {
      setCheckResult({ available: false, message: 'Event date cannot be in the past. Please choose today or a future date.' });
      return;
    }
    const guestErr = guestCountError(Number(guestCount), hallCapacity(halls.find((h) => h.id === selectedHall)));
    if (guestErr) {
      setCheckResult({ available: false, message: guestErr });
      return;
    }
    setChecking(true);
    setCheckResult(null);

    try {
      const res = await fetch(`/api/availability?hallId=${selectedHall}&date=${eventDate}&slot=${timeSlot}`);
      const data = await res.json();
      if (res.ok) {
        setCheckResult({
          available: data.available,
          message: data.message,
        });
      } else {
        setCheckResult({
          available: false,
          message: data.error || 'Failed to check availability',
        });
      }
    } catch {
      setCheckResult({
        available: false,
        message: 'Could not connect to availability service. Please try again.',
      });
    } finally {
      setChecking(false);
    }
  };

  const handleProceedToBook = () => {
    onClose();
    router.push(
      `/book?hallId=${selectedHall}&eventType=${encodeURIComponent(eventType)}&eventDate=${eventDate}&timeSlot=${timeSlot}&guestCount=${guestCount}`
    );
  };

  return (
    <div
      onClick={onClose}
      className="fixed inset-0 z-50 flex items-center justify-center p-4 overflow-y-auto animate-in fade-in duration-300"
    >
      {/* BACKGROUND PHOTOS GALLERY BACKDROP (Instead of solid black) */}
      <div className="fixed inset-0 z-0 overflow-hidden pointer-events-none select-none">
        {/* Dynamic Gallery Grid in Background */}
        <div className="absolute inset-0 grid grid-cols-2 md:grid-cols-4 grid-rows-2 gap-2 p-2 scale-105 filter brightness-75 contrast-105">
          {BACKDROP_GALLERY_IMAGES.map((img, idx) => (
            <div key={idx} className="relative w-full h-full rounded-xl overflow-hidden shadow-2xl">
              <img
                src={img.src}
                alt={img.title}
                className="w-full h-full object-cover object-center animate-pulse"
                style={{ animationDuration: `${6 + idx * 2}s` }}
              />
              <div className="absolute bottom-2 left-2 px-2 py-0.5 rounded bg-black/60 text-[10px] text-[#A64857] font-serif font-semibold backdrop-blur-sm">
                {img.title}
              </div>
            </div>
          ))}
        </div>

        {/* Ambient Luxury Dark Vignette & Gold Tint */}
        <div className="absolute inset-0 bg-gradient-to-b from-slate-950/85 via-slate-950/65 to-slate-950/90 backdrop-blur-[3px]" />
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,transparent_20%,rgba(2,6,23,0.85)_100%)]" />

        {/* Floating Gallery Indicator Pill at Top */}
        <div className="absolute top-4 left-1/2 -translate-x-1/2 px-4 py-1.5 rounded-full bg-white/95 border border-[#E2A8B2] text-[#8F3A49] text-xs font-semibold flex items-center gap-2 shadow-2xl backdrop-blur-md">
          <Camera className="w-3.5 h-3.5 text-[#9E4554]" />
          <span>AKHEEL EVENTS Convention Hall Preview</span>
        </div>
      </div>

      {/* MODAL CARD */}
      <div
        onClick={(e) => e.stopPropagation()}
        className="relative z-10 bg-[#FFF8F9]/95 backdrop-blur-2xl border-2 border-[#D995A0] rounded-3xl max-w-lg w-full p-6 sm:p-8 shadow-2xl text-[#142347] animate-in zoom-in-95 duration-200 ring-1 ring-white/15 my-8"
      >
        {/* Top Header */}
        <div className="flex justify-between items-start border-b border-white/10 pb-4 mb-5">
          <div className="space-y-1">
            <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-[#F8DCE1] border border-[#E2A8B2] text-[#A64857] text-[11px] font-bold uppercase tracking-wider">
              <Sparkles className="w-3 h-3 text-[#9E4554]" />
              <span>Real-Time Slot Engine</span>
            </div>
            <h3 className="text-xl sm:text-2xl font-serif font-bold text-[#142347] flex items-center gap-2">
              <Calendar className="w-5 h-5 text-[#9E4554]" />
              <span>Check Hall Availability</span>
            </h3>
            <p className="text-xs text-[#364468]">
              Select date, space & slot for immediate live booking status
            </p>
          </div>

          <button
            onClick={onClose}
            className="p-2 rounded-xl bg-white border border-[#E8BFC6] hover:border-[#B85D6B]/50 hover:bg-[#F9DDE2] text-[#364468] hover:text-[#142347] transition-colors"
            aria-label="Close modal"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Form */}
        <form onSubmit={handleCheckAvailability} className="space-y-4">
          <div>
            <label
              htmlFor="avail-hall"
              className="block text-xs font-semibold text-[#233359] uppercase tracking-wider mb-1.5"
            >
              Select Hall / Space
            </label>
            <select
              id="avail-hall"
              name="hallId"
              value={selectedHall}
              onChange={(e) => setSelectedHall(e.target.value)}
              className="w-full bg-white border border-[#DFB0B8] focus:border-[#142347] rounded-xl px-3.5 py-2.5 text-sm text-[#142347] focus:outline-none"
            >
              {halls.map((h) => (
                <option key={h.id} value={h.id}>
                  {h.name} ({h.capacitySeated} Seating)
                </option>
              ))}
            </select>
          </div>

          <div>
            <label
              htmlFor="avail-event-type"
              className="block text-xs font-semibold text-[#233359] uppercase tracking-wider mb-1.5"
            >
              Event Type
            </label>
            <select
              id="avail-event-type"
              name="eventType"
              value={eventType}
              onChange={(e) => setEventType(e.target.value)}
              className="w-full bg-white border border-[#DFB0B8] focus:border-[#142347] rounded-xl px-3.5 py-2.5 text-sm text-[#142347] focus:outline-none"
            >
              <option value="Royal Wedding & Reception">Royal Wedding & Reception</option>
              <option value="Wedding Muhurtham">Wedding Muhurtham (Morning)</option>
              <option value="Evening Reception & Dinner">Evening Reception & Dinner</option>
              <option value="Engagement / Sangeet Ceremony">Engagement / Sangeet Ceremony</option>
              <option value="Half-Saree / Dhoti Ceremony">Half-Saree / Dhoti Ceremony</option>
              <option value="Birthday / Anniversary Milestone">Birthday / Anniversary Milestone</option>
              <option value="Corporate Seminar / Conference">Corporate Seminar / Conference</option>
              <option value="Other Auspicious Event">Other Auspicious Event</option>
            </select>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label
                htmlFor="avail-date"
                className="block text-xs font-semibold text-[#233359] uppercase tracking-wider mb-1.5"
              >
                Event Date
              </label>
              <input
                id="avail-date"
                name="eventDate"
                type="date"
                required
                min={todayISO()}
                value={eventDate}
                onChange={(e) => setEventDate(e.target.value)}
                className="w-full bg-white border border-[#DFB0B8] focus:border-[#142347] rounded-xl px-3.5 py-2 text-sm text-[#142347] focus:outline-none [color-scheme:light]"
              />
            </div>

            <div>
              <label
                htmlFor="avail-slot"
                className="block text-xs font-semibold text-[#233359] uppercase tracking-wider mb-1.5"
              >
                Time Slot
              </label>
              <select
                id="avail-slot"
                name="timeSlot"
                value={timeSlot}
                onChange={(e) => setTimeSlot(e.target.value as any)}
                className="w-full bg-white border border-[#DFB0B8] focus:border-[#142347] rounded-xl px-3.5 py-2 text-sm text-[#142347] focus:outline-none"
              >
                <option value="FULL_DAY">Full Day (6 AM - 11 PM)</option>
                <option value="MORNING">Morning (6 AM - 2 PM)</option>
                <option value="EVENING">Evening (4 PM - 11 PM)</option>
              </select>
            </div>
          </div>

          <div>
            <label
              htmlFor="avail-guests"
              className="block text-xs font-semibold text-[#233359] uppercase tracking-wider mb-1.5"
            >
              Expected Guests
            </label>
            <div className="relative">
              <input
                id="avail-guests"
                name="guestCount"
                type="number"
                value={guestCount}
                min="50"
                max={hallCapacity(halls.find((h) => h.id === selectedHall)) ?? 10000}
                step="50"
                onChange={(e) => setGuestCount(e.target.value)}
                className="w-full bg-white border border-[#DFB0B8] focus:border-[#142347] rounded-xl px-3.5 py-2 text-sm text-[#142347] focus:outline-none pl-9"
              />
              <Users className="w-4 h-4 text-[#625565] absolute left-3 top-2.5" />
            </div>
          </div>

          <button
            type="submit"
            disabled={checking}
            className="w-full py-3.5 px-4 rounded-xl bg-gradient-to-r from-[#F4C4CB] via-[#EBAEB6] to-[#DF97A2] hover:from-[#FCE0E4] hover:to-[#EAA8B2] text-[#142347] font-bold text-xs uppercase tracking-wider shadow-lg shadow-[#D995A0]/30 flex items-center justify-center gap-2 hover:scale-[1.01] active:scale-[0.99] transition-all"
          >
            {checking ? (
              <span>Checking Live Slot...</span>
            ) : (
              <>
                <Calendar className="w-4 h-4 text-[#142347]" />
                <span>Verify Slot Availability</span>
              </>
            )}
          </button>
        </form>

        {/* Result Banner */}
        {checkResult && (
          <div
            className={`mt-4 p-4 rounded-2xl border text-xs animate-in fade-in duration-200 ${
              checkResult.available
                ? 'bg-emerald-50/90 border-emerald-500/50 text-emerald-100 shadow-xl'
                : 'bg-rose-50/90 border-rose-500/50 text-rose-100 shadow-xl'
            }`}
          >
            <div className="flex items-start gap-2.5">
              {checkResult.available ? (
                <CheckCircle2 className="w-5 h-5 text-emerald-700 shrink-0 mt-0.5" />
              ) : (
                <AlertCircle className="w-5 h-5 text-rose-700 shrink-0 mt-0.5" />
              )}
              <div className="space-y-2 flex-1">
                <p className="font-semibold text-sm leading-snug">{checkResult.message}</p>
                {checkResult.available && (
                  <button
                    onClick={handleProceedToBook}
                    className="w-full py-2.5 px-3 rounded-xl bg-gradient-to-r from-emerald-500 to-emerald-600 hover:from-emerald-400 hover:to-emerald-500 text-[#142347] font-bold text-xs uppercase tracking-wider flex items-center justify-center gap-1.5 transition-all shadow-md"
                  >
                    <span>Proceed to Book This Date</span>
                    <ArrowRight className="w-4 h-4" />
                  </button>
                )}
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
