'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import {
  Calendar as CalendarIcon,
  ChevronLeft,
  ChevronRight,
  Clock,
  ArrowRight,
  Sparkles,
} from 'lucide-react';
import { Booking, Hall, TimeSlot } from '@/types';
import { isPastISODate, isSlotBooked as slotIsBooked } from '@/lib/booking-rules';

interface AvailabilityCalendarProps {
  halls?: Hall[];
}

export default function AvailabilityCalendar({ halls }: AvailabilityCalendarProps) {
  const router = useRouter();
  const [selectedHallId, setSelectedHallId] = useState(halls?.[0]?.id || 'hall-grand-kalyana');
  const [currentDate, setCurrentDate] = useState(() => { const now = new Date(); return new Date(now.getFullYear(), now.getMonth(), 1); });
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState(false);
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
        } else {
          setLoadError(true);
        }
      } catch (err) {
        console.error('Failed to load bookings', err);
        setLoadError(true);
      } finally {
        setLoading(false);
      }
    }
    loadBookings();
  }, []);

  const currentYear = currentDate.getFullYear();
  const currentMonth = currentDate.getMonth();

  const now = new Date();
  const minMonth = new Date(now.getFullYear(), now.getMonth(), 1);
  const maxMonth = new Date(now.getFullYear(), now.getMonth() + 12, 1);
  const canPrevMonth = currentDate > minMonth;
  const canNextMonth = currentDate < maxMonth;

  const handlePrevMonth = () => {
    if (!canPrevMonth) return;
    setCurrentDate(new Date(currentYear, currentMonth - 1, 1));
    setSelectedDay(null);
  };

  const handleNextMonth = () => {
    if (!canNextMonth) return;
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
    if (isPastISODate(dateStr)) {
      return { status: 'PAST', label: 'Past Date', color: 'bg-slate-200/60 text-slate-500 border-slate-300/60' };
    }
    if (loading) {
      return { status: 'LOADING', label: 'Loading…', color: 'bg-white/60 text-slate-500 border-[#E8BFC6]' };
    }
    const dayBookings = bookings.filter(
      (b) => b.hallId === selectedHallId && b.eventDate === dateStr && b.bookingStatus !== 'CANCELLED'
    );

    if (dayBookings.length === 0) {
      return { status: 'AVAILABLE', label: 'All Slots Available', color: 'bg-emerald-500/20 text-emerald-800 border-emerald-500/30' };
    }

    const hasFullDay = dayBookings.some((b) => b.timeSlot === 'FULL_DAY');
    if (hasFullDay) {
      return { status: 'BOOKED', label: 'Full Day Booked', color: 'bg-rose-500/20 text-rose-800 border-rose-500/40' };
    }

    const hasMorning = dayBookings.some((b) => b.timeSlot === 'MORNING');
    const hasEvening = dayBookings.some((b) => b.timeSlot === 'EVENING');

    if (hasMorning && hasEvening) {
      return { status: 'BOOKED', label: 'All Slots Booked', color: 'bg-rose-500/20 text-rose-800 border-rose-500/40' };
    }

    if (hasMorning) {
      return { status: 'PARTIAL', label: 'Evening Available', color: 'bg-[#F6CFD6] text-[#A64857] border-[#D995A0]' };
    }

    if (hasEvening) {
      return { status: 'PARTIAL', label: 'Morning Available', color: 'bg-[#F6CFD6] text-[#A64857] border-[#D995A0]' };
    }

    return { status: 'AVAILABLE', label: 'Available', color: 'bg-emerald-500/20 text-emerald-800 border-emerald-500/30' };
  };

  const isSlotBooked = (slot: TimeSlot) => {
    if (!selectedDay || loading || isPastISODate(selectedDay)) return true;
    return slotIsBooked(bookings, selectedHallId, selectedDay, slot);
  };
  const selectedDayBookable =
    !!selectedDay && !loading && !loadError && !isPastISODate(selectedDay) &&
    (!isSlotBooked('MORNING') || !isSlotBooked('EVENING'));
  // Pre-select the first free slot so a partial day never defaults to Full Day.
  const firstFreeSlot: TimeSlot = !isSlotBooked('MORNING')
    ? 'MORNING'
    : !isSlotBooked('EVENING')
      ? 'EVENING'
      : 'FULL_DAY';

  return (
    <section id="availability" className="py-14 sm:py-20 bg-[#FFF8F9] border-t border-b border-white/5 relative">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Section Heading */}
        <div className="text-center max-w-3xl mx-auto mb-8 sm:mb-12 space-y-3">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#FCE8EC] border border-[#E2A8B2] text-[#A64857] text-xs font-semibold uppercase tracking-wider">
            <Sparkles className="w-3.5 h-3.5" />
            <span>Real-Time Calendar Engine</span>
          </div>
          <h2 className="text-3xl sm:text-4xl font-serif font-bold text-[#142347] tracking-tight">
            Hall Availability & Booking Calendar
          </h2>
          <p className="text-sm sm:text-base text-[#625565]">
            Check live open slots for 2026-2027 wedding muhurthams and corporate events. Prevent double bookings and lock your preferred dates instantly.
          </p>

          {/* Hall Tabs */}
          <div className="flex overflow-x-auto sm:flex-wrap sm:justify-center gap-2 pt-3 pb-1 scrollbar-none">
            {halls?.map((hall) => (
              <button
                key={hall.id}
                onClick={() => {
                  setSelectedHallId(hall.id);
                  setSelectedDay(null);
                }}
                className={`shrink-0 px-3.5 sm:px-4 py-2 rounded-xl text-xs sm:text-sm font-semibold transition-all whitespace-nowrap ${
                  selectedHallId === hall.id
                    ? 'bg-[#F0B4BE] text-[#142347] shadow-lg shadow-[#D995A0]/30 font-bold'
                    : 'bg-[#F8DCE1] text-[#364468] hover:bg-[#F2C6CE] hover:text-[#142347]'
                }`}
              >
                {hall.name}
              </button>
            )) || (
              <button className="px-4 py-2 rounded-xl bg-[#F0B4BE] text-[#142347] font-bold text-sm">
                Grand Kalyana Mandapam
              </button>
            )}
          </div>
        </div>

        {/* Calendar Card */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 sm:gap-8 bg-[#FFF6F8]/95 backdrop-blur-xl border border-[#E8BFC6] rounded-3xl p-4 sm:p-8 shadow-2xl">
          {/* Main Month Grid (8 Columns) */}
          <div className="lg:col-span-8 space-y-6">
            {/* Header with Month / Year Navigation */}
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-xl sm:text-2xl font-serif font-bold text-[#142347]">
                  {monthNames[currentMonth]} {currentYear}
                </h3>
                <p className="text-xs text-[#625565] mt-0.5">
                  Click on any date to inspect slot availability
                </p>
              </div>

              <div className="flex items-center space-x-2">
                <button
                  onClick={handlePrevMonth}
                  disabled={!canPrevMonth}
                  className="p-2 rounded-lg bg-[#F8DCE1] hover:bg-[#F2C6CE] text-[#233359] transition-colors disabled:opacity-40 disabled:cursor-not-allowed"
                  aria-label="Previous Month"
                >
                  <ChevronLeft className="w-5 h-5" />
                </button>
                <button
                  onClick={handleNextMonth}
                  disabled={!canNextMonth}
                  className="p-2 rounded-lg bg-[#F8DCE1] hover:bg-[#F2C6CE] text-[#233359] transition-colors disabled:opacity-40 disabled:cursor-not-allowed"
                  aria-label="Next Month"
                >
                  <ChevronRight className="w-5 h-5" />
                </button>
              </div>
            </div>

            {loading && (
              <p className="text-xs text-[#625565]" role="status">Loading live availability…</p>
            )}
            {loadError && !loading && (
              <p className="text-xs text-rose-800" role="alert">
                Could not load live availability. Please refresh or call us before booking.
              </p>
            )}

            {/* Days of Week Header */}
            <div className="grid grid-cols-7 gap-1 sm:gap-2 text-center text-xs font-semibold text-[#625565] uppercase tracking-wider py-2 border-b border-[#E8BFC6]">
              <span className="text-rose-700">Sun</span>
              <span>Mon</span>
              <span>Tue</span>
              <span>Wed</span>
              <span>Thu</span>
              <span>Fri</span>
              <span className="text-[#9E4554]">Sat</span>
            </div>

            {/* Calendar Days Matrix */}
            <div className="grid grid-cols-7 gap-1 sm:gap-2.5">
              {/* Empty placeholder boxes before day 1 */}
              {Array.from({ length: firstDayOfMonth }).map((_, i) => (
                <div key={`empty-${i}`} className="h-12 sm:h-20 rounded-xl bg-white/20 border border-transparent" />
              ))}

              {/* Month Days */}
              {Array.from({ length: daysInMonth }).map((_, i) => {
                const dayNumber = i + 1;
                const dateStr = formatDayString(dayNumber);
                const info = getDayStatus(dateStr);
                const isSelected = selectedDay === dateStr;
                const isPast = info.status === 'PAST';

                return (
                  <button
                    key={dateStr}
                    disabled={isPast}
                    onClick={() => setSelectedDay(dateStr)}
                    className={`h-12 sm:h-20 p-1.5 sm:p-2 rounded-xl border flex flex-col justify-between text-left transition-all relative group disabled:cursor-not-allowed disabled:opacity-60 ${
                      isSelected
                        ? 'ring-2 ring-[#B85D6B] border-[#C46B79] bg-[#FCE8EC]'
                        : `${info.color} hover:scale-[1.02] active:scale-95`
                    }`}
                  >
                    <div className="flex justify-between items-center w-full">
                      <span className={`text-xs sm:text-sm font-bold ${isSelected ? 'text-[#9E4554]' : 'text-[#233359]'}`}>
                        {dayNumber}
                      </span>
                      <span
                        className={`w-2 h-2 rounded-full ${
                          info.status === 'AVAILABLE'
                            ? 'bg-emerald-400'
                            : info.status === 'PARTIAL'
                            ? 'bg-[#E598A4]'
                            : info.status === 'PAST' || info.status === 'LOADING'
                            ? 'bg-slate-400'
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
            <div className="flex flex-wrap items-center gap-4 pt-4 border-t border-[#E8BFC6] text-xs text-[#625565]">
              <div className="flex items-center gap-1.5">
                <span className="w-2.5 h-2.5 rounded-full bg-emerald-400" />
                <span>Available</span>
              </div>
              <div className="flex items-center gap-1.5">
                <span className="w-2.5 h-2.5 rounded-full bg-[#E598A4]" />
                <span>Partial (1 Slot Free)</span>
              </div>
              <div className="flex items-center gap-1.5">
                <span className="w-2.5 h-2.5 rounded-full bg-rose-500" />
                <span>Booked / Reserved</span>
              </div>
            </div>
          </div>

          {/* Day Detail & Booking Sidebar (4 Columns) */}
          <div className="lg:col-span-4 bg-white/95 rounded-2xl p-6 border border-[#E8BFC6] flex flex-col justify-between">
            <div className="space-y-5">
              <div>
                <h4 className="text-base font-serif font-bold text-[#142347] flex items-center gap-2">
                  <CalendarIcon className="w-4 h-4 text-[#9E4554]" />
                  <span>Selected Date Slot Details</span>
                </h4>
                <p className="text-xs text-[#625565] mt-1">
                  {selectedDay ? `Inspecting ${selectedDay}` : 'Please tap a date from the calendar'}
                </p>
              </div>

              {selectedDay ? (
                <div className="space-y-3">
                  {/* Morning Slot */}
                  <div
                    className={`p-3.5 rounded-xl border flex items-center justify-between text-xs ${
                      isSlotBooked('MORNING')
                        ? 'bg-rose-50/40 border-rose-900/60 text-rose-800'
                        : 'bg-[#FDF2F4] border-emerald-500/30 text-emerald-800'
                    }`}
                  >
                    <div>
                      <div className="font-bold flex items-center gap-1.5">
                        <Clock className="w-3.5 h-3.5 text-[#9E4554]" />
                        <span>Morning Slot</span>
                      </div>
                      <div className="text-[11px] text-[#625565] mt-0.5">6:00 AM – 2:00 PM (8 Hours)</div>
                    </div>
                    <div>
                      {isSlotBooked('MORNING') ? (
                        <span className="px-2 py-1 rounded bg-rose-500/20 text-rose-800 font-semibold text-[10px]">
                          Booked
                        </span>
                      ) : (
                        <span className="px-2 py-1 rounded bg-emerald-500/20 text-emerald-800 font-semibold text-[10px]">
                          Available
                        </span>
                      )}
                    </div>
                  </div>

                  {/* Evening Slot */}
                  <div
                    className={`p-3.5 rounded-xl border flex items-center justify-between text-xs ${
                      isSlotBooked('EVENING')
                        ? 'bg-rose-50/40 border-rose-900/60 text-rose-800'
                        : 'bg-[#FDF2F4] border-emerald-500/30 text-emerald-800'
                    }`}
                  >
                    <div>
                      <div className="font-bold flex items-center gap-1.5">
                        <Clock className="w-3.5 h-3.5 text-[#9E4554]" />
                        <span>Evening Slot</span>
                      </div>
                      <div className="text-[11px] text-[#625565] mt-0.5">4:00 PM – 11:30 PM (7.5 Hours)</div>
                    </div>
                    <div>
                      {isSlotBooked('EVENING') ? (
                        <span className="px-2 py-1 rounded bg-rose-500/20 text-rose-800 font-semibold text-[10px]">
                          Booked
                        </span>
                      ) : (
                        <span className="px-2 py-1 rounded bg-emerald-500/20 text-emerald-800 font-semibold text-[10px]">
                          Available
                        </span>
                      )}
                    </div>
                  </div>

                  {/* Full Day Slot */}
                  <div
                    className={`p-3.5 rounded-xl border flex items-center justify-between text-xs ${
                      isSlotBooked('FULL_DAY')
                        ? 'bg-rose-50/40 border-rose-900/60 text-rose-800'
                        : 'bg-[#FDF2F4] border-emerald-500/30 text-emerald-800'
                    }`}
                  >
                    <div>
                      <div className="font-bold flex items-center gap-1.5">
                        <Clock className="w-3.5 h-3.5 text-[#9E4554]" />
                        <span>Full Day Campus Pass</span>
                      </div>
                      <div className="text-[11px] text-[#625565] mt-0.5">6:00 AM – Next Morning (24 Hours)</div>
                    </div>
                    <div>
                      {isSlotBooked('FULL_DAY') ? (
                        <span className="px-2 py-1 rounded bg-rose-500/20 text-rose-800 font-semibold text-[10px]">
                          Booked
                        </span>
                      ) : (
                        <span className="px-2 py-1 rounded bg-emerald-500/20 text-emerald-800 font-semibold text-[10px]">
                          Available
                        </span>
                      )}
                    </div>
                  </div>
                </div>
              ) : (
                <div className="p-8 text-center border border-dashed border-[#E8BFC6] rounded-xl text-[#625565] text-xs">
                  <CalendarIcon className="w-8 h-8 mx-auto text-[#8C7A88] mb-2" />
                  Select any date on the calendar to view its slot availability and book directly.
                </div>
              )}
            </div>

            {/* Direct Booking CTA */}
            <div className="pt-6 border-t border-[#E8BFC6] mt-6">
              {selectedDay ? (
                <button
                  disabled={!selectedDayBookable}
                  onClick={() =>
                    router.push(
                      `/book?hallId=${selectedHallId}&eventDate=${selectedDay}&timeSlot=${firstFreeSlot}`
                    )
                  }
                  className="w-full py-3 px-4 rounded-xl bg-gradient-to-r from-[#F4C4CB] to-[#DF97A2] hover:from-[#FCE0E4] hover:to-[#EAA8B2] text-[#142347] font-bold text-xs uppercase tracking-wider shadow-lg flex items-center justify-center gap-2 transition-all disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  <span>
                    {loading
                      ? 'Loading availability…'
                      : selectedDayBookable
                        ? `Book for ${selectedDay}`
                        : `Fully booked on ${selectedDay}`}
                  </span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              ) : (
                <Link
                  href="/book"
                  className="w-full py-3 px-4 rounded-xl bg-[#F8DCE1] hover:bg-[#F2C6CE] text-[#233359] font-bold text-xs uppercase tracking-wider flex items-center justify-center gap-2 transition-all text-center"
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
