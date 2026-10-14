'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import {
  Calendar as CalendarIcon,
  ChevronLeft,
  ChevronRight,
  Clock,
  CheckCircle2,
  XCircle,
  AlertTriangle,
  ArrowRight,
  Sparkles,
} from 'lucide-react';
import { Booking, Hall, TimeSlot } from '@/types';

interface AvailabilityCalendarProps {
  halls?: Hall[];
}

export default function AvailabilityCalendar({ halls }: AvailabilityCalendarProps) {
  const router = useRouter();
  const [selectedHallId, setSelectedHallId] = useState(halls?.[0]?.id || 'hall-grand-kalyana');
  const [currentDate, setCurrentDate] = useState(() => new Date(2026, 9, 1));
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [loading, setLoading] = useState(false);
  const [selectedDay, setSelectedDay] = useState<string | null>(null);

  // Fetch bookings for the selected hall
  useEffect(() => {
    async function loadBookings() {
      setLoading(true);
      try {
        const res = await fetch('/api/bookings');
        if (res.ok) {
          const data = await res.json();
          setBookings(data);
        }
      } catch (err) {
        console.error('Failed to load bookings', err);
      } finally {
        setLoading(false);
      }
    }
    loadBookings();
  }, []);

  const currentYear = currentDate.getFullYear();
  const currentMonth = currentDate.getMonth();

  const handlePrevMonth = () => {
    setCurrentDate(new Date(currentYear, currentMonth - 1, 1));
    setSelectedDay(null);
  };

  const handleNextMonth = () => {
    setCurrentDate(new Date(currentYear, currentMonth + 1, 1));
    setSelectedDay(null);
  };

  // Calendar Math
  const firstDayOfMonth = new Date(currentYear, currentMonth, 1).getDay();
  const daysInMonth = new Date(currentYear, currentMonth + 1, 0).getDate();

  const monthNames = [
    'January', 'February', 'March', 'April', 'May', 'June',
    'July', 'August', 'September', 'October', 'November', 'December',
  ];

  // Helper to format YYYY-MM-DD
  const formatDayString = (day: number) => {
    const mm = String(currentMonth + 1).padStart(2, '0');
    const dd = String(day).padStart(2, '0');
    return `${currentYear}-${mm}-${dd}`;
  };

  // Check bookings for a specific day
  const getDayStatus = (dateStr: string) => {
    const dayBookings = bookings.filter(
      (b) => b.hallId === selectedHallId && b.eventDate === dateStr && b.bookingStatus !== 'CANCELLED'
    );

    if (dayBookings.length === 0) {
      return { status: 'AVAILABLE', label: 'All Slots Available', color: 'bg-emerald-500/20 text-emerald-300 border-emerald-500/30' };
    }

    const hasFullDay = dayBookings.some((b) => b.timeSlot === 'FULL_DAY');
    if (hasFullDay) {
      return { status: 'BOOKED', label: 'Full Day Booked', color: 'bg-rose-500/20 text-rose-300 border-rose-500/40' };
    }

    const hasMorning = dayBookings.some((b) => b.timeSlot === 'MORNING');
    const hasEvening = dayBookings.some((b) => b.timeSlot === 'EVENING');

    if (hasMorning && hasEvening) {
      return { status: 'BOOKED', label: 'All Slots Booked', color: 'bg-rose-500/20 text-rose-300 border-rose-500/40' };
    }

    if (hasMorning) {
      return { status: 'PARTIAL', label: 'Evening Available', color: 'bg-amber-500/20 text-amber-300 border-amber-500/40' };
    }

    if (hasEvening) {
      return { status: 'PARTIAL', label: 'Morning Available', color: 'bg-amber-500/20 text-amber-300 border-amber-500/40' };
    }

    return { status: 'AVAILABLE', label: 'Available', color: 'bg-emerald-500/20 text-emerald-300 border-emerald-500/30' };
  };

  const selectedDayBookings = selectedDay
    ? bookings.filter((b) => b.hallId === selectedHallId && b.eventDate === selectedDay && b.bookingStatus !== 'CANCELLED')
    : [];

  const isSlotBooked = (slot: TimeSlot) => {
    if (!selectedDay) return false;
    return selectedDayBookings.some((b) => b.timeSlot === 'FULL_DAY' || b.timeSlot === slot);
  };

  return (
    <section id="availability" className="py-20 bg-slate-900/60 border-t border-b border-white/5 relative">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Section Heading */}
        <div className="text-center max-w-3xl mx-auto mb-12 space-y-3">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-amber-500/10 border border-amber-500/30 text-amber-300 text-xs font-semibold uppercase tracking-wider">
            <Sparkles className="w-3.5 h-3.5" />
            <span>Real-Time Calendar Engine</span>
          </div>
          <h2 className="text-3xl sm:text-4xl font-serif font-bold text-white tracking-tight">
            Hall Availability & Booking Calendar
          </h2>
          <p className="text-sm sm:text-base text-slate-400">
            Check live open slots for 2026-2027 wedding muhurthams and corporate events. Prevent double bookings and lock your preferred dates instantly.
          </p>

          {/* Hall Tabs */}
          <div className="flex flex-wrap justify-center gap-2 pt-4">
            {halls?.map((hall) => (
              <button
                key={hall.id}
                onClick={() => {
                  setSelectedHallId(hall.id);
                  setSelectedDay(null);
                }}
                className={`px-4 py-2 rounded-xl text-xs sm:text-sm font-semibold transition-all ${
                  selectedHallId === hall.id
                    ? 'bg-amber-500 text-slate-950 shadow-lg shadow-amber-500/25 font-bold'
                    : 'bg-slate-800 text-slate-300 hover:bg-slate-700 hover:text-white'
                }`}
              >
                {hall.name}
              </button>
            )) || (
              <button className="px-4 py-2 rounded-xl bg-amber-500 text-slate-950 font-bold text-sm">
                Grand Kalyana Mandapam
              </button>
            )}
          </div>
        </div>

        {/* Calendar Card */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 bg-slate-950/80 backdrop-blur-xl border border-slate-800 rounded-3xl p-6 sm:p-8 shadow-2xl">
          {/* Main Month Grid (8 Columns) */}
          <div className="lg:col-span-8 space-y-6">
            {/* Header with Month / Year Navigation */}
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-xl sm:text-2xl font-serif font-bold text-white">
                  {monthNames[currentMonth]} {currentYear}
                </h3>
                <p className="text-xs text-slate-400 mt-0.5">
                  Click on any date to inspect slot availability
                </p>
              </div>

              <div className="flex items-center space-x-2">
                <button
                  onClick={handlePrevMonth}
                  className="p-2 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 transition-colors"
                  aria-label="Previous Month"
                >
                  <ChevronLeft className="w-5 h-5" />
                </button>
                <button
                  onClick={handleNextMonth}
                  className="p-2 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 transition-colors"
                  aria-label="Next Month"
                >
                  <ChevronRight className="w-5 h-5" />
                </button>
              </div>
            </div>

            {/* Days of Week Header */}
            <div className="grid grid-cols-7 gap-1 sm:gap-2 text-center text-xs font-semibold text-slate-400 uppercase tracking-wider py-2 border-b border-slate-800">
              <span className="text-rose-400">Sun</span>
              <span>Mon</span>
              <span>Tue</span>
              <span>Wed</span>
              <span>Thu</span>
              <span>Fri</span>
              <span className="text-amber-400">Sat</span>
            </div>

            {/* Calendar Days Matrix */}
            <div className="grid grid-cols-7 gap-1.5 sm:gap-2.5">
              {/* Empty placeholder boxes before day 1 */}
              {Array.from({ length: firstDayOfMonth }).map((_, i) => (
                <div key={`empty-${i}`} className="h-16 sm:h-20 rounded-xl bg-slate-900/20 border border-transparent" />
              ))}

              {/* Month Days */}
              {Array.from({ length: daysInMonth }).map((_, i) => {
                const dayNumber = i + 1;
                const dateStr = formatDayString(dayNumber);
                const info = getDayStatus(dateStr);
                const isSelected = selectedDay === dateStr;

                return (
                  <button
                    key={dateStr}
                    onClick={() => setSelectedDay(dateStr)}
                    className={`h-16 sm:h-20 p-1.5 sm:p-2 rounded-xl border flex flex-col justify-between text-left transition-all relative group ${
                      isSelected
                        ? 'ring-2 ring-amber-400 border-amber-400 bg-amber-400/10'
                        : `${info.color} hover:scale-[1.02] active:scale-95`
                    }`}
                  >
                    <div className="flex justify-between items-center w-full">
                      <span className={`text-xs sm:text-sm font-bold ${isSelected ? 'text-amber-400' : 'text-slate-200'}`}>
                        {dayNumber}
                      </span>
                      <span
                        className={`w-2 h-2 rounded-full ${
                          info.status === 'AVAILABLE'
                            ? 'bg-emerald-400'
                            : info.status === 'PARTIAL'
                            ? 'bg-amber-400'
                            : 'bg-rose-500'
                        }`}
                      />
                    </div>

                    <div className="text-[10px] truncate hidden sm:block font-medium opacity-90">
                      {info.label}
                    </div>
                  </button>
                );
              })}
            </div>

            {/* Legend */}
            <div className="flex flex-wrap items-center gap-4 pt-4 border-t border-slate-800 text-xs text-slate-400">
              <div className="flex items-center gap-1.5">
                <span className="w-2.5 h-2.5 rounded-full bg-emerald-400" />
                <span>Available</span>
              </div>
              <div className="flex items-center gap-1.5">
                <span className="w-2.5 h-2.5 rounded-full bg-amber-400" />
                <span>Partial (1 Slot Free)</span>
              </div>
              <div className="flex items-center gap-1.5">
                <span className="w-2.5 h-2.5 rounded-full bg-rose-500" />
                <span>Booked / Reserved</span>
              </div>
            </div>
          </div>

          {/* Day Detail & Booking Sidebar (4 Columns) */}
          <div className="lg:col-span-4 bg-slate-900/90 rounded-2xl p-6 border border-slate-800 flex flex-col justify-between">
            <div className="space-y-5">
              <div>
                <h4 className="text-base font-serif font-bold text-white flex items-center gap-2">
                  <CalendarIcon className="w-4 h-4 text-amber-400" />
                  <span>Selected Date Slot Details</span>
                </h4>
                <p className="text-xs text-slate-400 mt-1">
                  {selectedDay ? `Inspecting ${selectedDay}` : 'Please tap a date from the calendar'}
                </p>
              </div>

              {selectedDay ? (
                <div className="space-y-3">
                  {/* Morning Slot */}
                  <div
                    className={`p-3.5 rounded-xl border flex items-center justify-between text-xs ${
                      isSlotBooked('MORNING')
                        ? 'bg-rose-950/40 border-rose-900/60 text-rose-300'
                        : 'bg-slate-950 border-emerald-500/30 text-emerald-300'
                    }`}
                  >
                    <div>
                      <div className="font-bold flex items-center gap-1.5">
                        <Clock className="w-3.5 h-3.5 text-amber-400" />
                        <span>Morning Slot</span>
                      </div>
                      <div className="text-[11px] text-slate-400 mt-0.5">6:00 AM – 2:00 PM (8 Hours)</div>
                    </div>
                    <div>
                      {isSlotBooked('MORNING') ? (
                        <span className="px-2 py-1 rounded bg-rose-500/20 text-rose-300 font-semibold text-[10px]">
                          Booked
                        </span>
                      ) : (
                        <span className="px-2 py-1 rounded bg-emerald-500/20 text-emerald-300 font-semibold text-[10px]">
                          Available
                        </span>
                      )}
                    </div>
                  </div>

                  {/* Evening Slot */}
                  <div
                    className={`p-3.5 rounded-xl border flex items-center justify-between text-xs ${
                      isSlotBooked('EVENING')
                        ? 'bg-rose-950/40 border-rose-900/60 text-rose-300'
                        : 'bg-slate-950 border-emerald-500/30 text-emerald-300'
                    }`}
                  >
                    <div>
                      <div className="font-bold flex items-center gap-1.5">
                        <Clock className="w-3.5 h-3.5 text-amber-400" />
                        <span>Evening Slot</span>
                      </div>
                      <div className="text-[11px] text-slate-400 mt-0.5">4:00 PM – 11:30 PM (7.5 Hours)</div>
                    </div>
                    <div>
                      {isSlotBooked('EVENING') ? (
                        <span className="px-2 py-1 rounded bg-rose-500/20 text-rose-300 font-semibold text-[10px]">
                          Booked
                        </span>
                      ) : (
                        <span className="px-2 py-1 rounded bg-emerald-500/20 text-emerald-300 font-semibold text-[10px]">
                          Available
                        </span>
                      )}
                    </div>
                  </div>

                  {/* Full Day Slot */}
                  <div
                    className={`p-3.5 rounded-xl border flex items-center justify-between text-xs ${
                      isSlotBooked('FULL_DAY')
                        ? 'bg-rose-950/40 border-rose-900/60 text-rose-300'
                        : 'bg-slate-950 border-emerald-500/30 text-emerald-300'
                    }`}
                  >
                    <div>
                      <div className="font-bold flex items-center gap-1.5">
                        <Clock className="w-3.5 h-3.5 text-amber-400" />
                        <span>Full Day Campus Pass</span>
                      </div>
                      <div className="text-[11px] text-slate-400 mt-0.5">6:00 AM – Next Morning (24 Hours)</div>
                    </div>
                    <div>
                      {isSlotBooked('FULL_DAY') ? (
                        <span className="px-2 py-1 rounded bg-rose-500/20 text-rose-300 font-semibold text-[10px]">
                          Booked
                        </span>
                      ) : (
                        <span className="px-2 py-1 rounded bg-emerald-500/20 text-emerald-300 font-semibold text-[10px]">
                          Available
                        </span>
                      )}
                    </div>
                  </div>
                </div>
              ) : (
                <div className="p-8 text-center border border-dashed border-slate-800 rounded-xl text-slate-400 text-xs">
                  <CalendarIcon className="w-8 h-8 mx-auto text-slate-600 mb-2" />
                  Select any date on the calendar to view its slot availability and book directly.
                </div>
              )}
            </div>

            {/* Direct Booking CTA */}
            <div className="pt-6 border-t border-slate-800 mt-6">
              {selectedDay ? (
                <button
                  onClick={() => router.push(`/book?hallId=${selectedHallId}&eventDate=${selectedDay}`)}
                  className="w-full py-3 px-4 rounded-xl bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-400 hover:to-amber-500 text-slate-950 font-bold text-xs uppercase tracking-wider shadow-lg flex items-center justify-center gap-2 transition-all"
                >
                  <span>Book for {selectedDay}</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              ) : (
                <Link
                  href="/book"
                  className="w-full py-3 px-4 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 font-bold text-xs uppercase tracking-wider flex items-center justify-center gap-2 transition-all text-center"
                >
                  <span>Custom Date Booking</span>
                  <ArrowRight className="w-4 h-4" />
                </Link>
              )}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
