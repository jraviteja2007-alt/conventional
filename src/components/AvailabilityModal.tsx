'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import {
  Calendar,
  X,
  Users,
  Clock,
  ArrowRight,
  CheckCircle2,
  AlertCircle,
  Building2,
  Sparkles,
} from 'lucide-react';
import { Hall } from '@/types';

interface AvailabilityModalProps {
  isOpen: boolean;
  onClose: () => void;
  halls?: Hall[];
}

export default function AvailabilityModal({ isOpen, onClose, halls = [] }: AvailabilityModalProps) {
  const router = useRouter();

  const [selectedHall, setSelectedHall] = useState(halls[0]?.id || 'hall-grand-kalyana');
  const [eventType, setEventType] = useState('Royal Wedding & Reception');
  const [eventDate, setEventDate] = useState('2026-10-25');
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
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md animate-in fade-in duration-200"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="bg-slate-900 border border-amber-500/30 rounded-3xl max-w-lg w-full p-6 sm:p-8 shadow-2xl relative text-white animate-in zoom-in-95 duration-200"
      >
        {/* Header */}
        <div className="flex justify-between items-start border-b border-slate-800 pb-4 mb-5">
          <div className="space-y-1">
            <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-amber-500/15 border border-amber-500/30 text-amber-300 text-[11px] font-bold uppercase tracking-wider">
              <Sparkles className="w-3 h-3 text-amber-400" />
              <span>Real-Time Slot Engine</span>
            </div>
            <h3 className="text-xl font-serif font-bold text-white flex items-center gap-2">
              <Calendar className="w-5 h-5 text-amber-400" />
              <span>Check Hall Availability</span>
            </h3>
            <p className="text-xs text-slate-400">
              Select your tentative date & slot for instant confirmation
            </p>
          </div>

          <button
            onClick={onClose}
            className="p-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-white transition-colors"
            aria-label="Close modal"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Form */}
        <form onSubmit={handleCheckAvailability} className="space-y-4">
          <div>
            <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-1.5">
              Select Hall / Space
            </label>
            <select
              value={selectedHall}
              onChange={(e) => setSelectedHall(e.target.value)}
              className="w-full bg-slate-950 border border-slate-700 focus:border-amber-400 rounded-xl px-3.5 py-2.5 text-sm text-white focus:outline-none"
            >
              {halls.map((h) => (
                <option key={h.id} value={h.id}>
                  {h.name} ({h.capacitySeated} Seating)
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-1.5">
              Event Type
            </label>
            <select
              value={eventType}
              onChange={(e) => setEventType(e.target.value)}
              className="w-full bg-slate-950 border border-slate-700 focus:border-amber-400 rounded-xl px-3.5 py-2.5 text-sm text-white focus:outline-none"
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
              <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-1.5">
                Event Date
              </label>
              <input
                type="date"
                required
                min="2026-01-01"
                value={eventDate}
                onChange={(e) => setEventDate(e.target.value)}
                className="w-full bg-slate-950 border border-slate-700 focus:border-amber-400 rounded-xl px-3.5 py-2 text-sm text-white focus:outline-none [color-scheme:dark]"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-1.5">
                Time Slot
              </label>
              <select
                value={timeSlot}
                onChange={(e) => setTimeSlot(e.target.value as any)}
                className="w-full bg-slate-950 border border-slate-700 focus:border-amber-400 rounded-xl px-3.5 py-2 text-sm text-white focus:outline-none"
              >
                <option value="FULL_DAY">Full Day (6 AM - 11 PM)</option>
                <option value="MORNING">Morning (6 AM - 2 PM)</option>
                <option value="EVENING">Evening (4 PM - 11 PM)</option>
              </select>
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-1.5">
              Expected Guests
            </label>
            <div className="relative">
              <input
                type="number"
                value={guestCount}
                min="50"
                max="3000"
                step="50"
                onChange={(e) => setGuestCount(e.target.value)}
                className="w-full bg-slate-950 border border-slate-700 focus:border-amber-400 rounded-xl px-3.5 py-2 text-sm text-white focus:outline-none pl-9"
              />
              <Users className="w-4 h-4 text-slate-500 absolute left-3 top-2.5" />
            </div>
          </div>

          <button
            type="submit"
            disabled={checking}
            className="w-full py-3 px-4 rounded-xl bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-400 hover:to-amber-500 text-slate-950 font-bold text-xs uppercase tracking-wider shadow-lg shadow-amber-500/20 flex items-center justify-center gap-2 transition-all"
          >
            {checking ? (
              <span>Checking Live Slot...</span>
            ) : (
              <>
                <Calendar className="w-4 h-4" />
                <span>Verify Slot Availability</span>
              </>
            )}
          </button>
        </form>

        {/* Result Banner */}
        {checkResult && (
          <div
            className={`mt-4 p-3.5 rounded-xl border text-xs animate-in fade-in duration-200 ${
              checkResult.available
                ? 'bg-emerald-950/80 border-emerald-500/40 text-emerald-200'
                : 'bg-rose-950/80 border-rose-500/40 text-rose-200'
            }`}
          >
            <div className="flex items-start gap-2.5">
              {checkResult.available ? (
                <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
              ) : (
                <AlertCircle className="w-4 h-4 text-rose-400 shrink-0 mt-0.5" />
              )}
              <div className="space-y-2 flex-1">
                <p className="font-medium leading-relaxed">{checkResult.message}</p>
                {checkResult.available && (
                  <button
                    onClick={handleProceedToBook}
                    className="w-full py-2 px-3 rounded-lg bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold text-xs uppercase tracking-wider flex items-center justify-center gap-1.5 transition-all shadow"
                  >
                    <span>Proceed to Book This Date</span>
                    <ArrowRight className="w-3.5 h-3.5" />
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
