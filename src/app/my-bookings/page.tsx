'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import {
  User,
  Calendar,
  Clock,
  MapPin,
  Receipt,
  Search,
  CheckCircle2,
  AlertCircle,
  XCircle,
  Sparkles,
  Printer,
  ChevronRight,
  ArrowLeft,
  X,
  CreditCard,
} from 'lucide-react';
import { Booking, SiteSettings } from '@/types';
import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';

export default function MyBookingsPage() {
  const [phoneOrEmail, setPhoneOrEmail] = useState('+91 98480 11223');
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [loading, setLoading] = useState(false);
  const [searched, setSearched] = useState(false);
  const [settings, setSettings] = useState<SiteSettings | null>(null);
  const [selectedBookingForVoucher, setSelectedBookingForVoucher] = useState<Booking | null>(null);

  // Cancellation modal
  const [cancellingBooking, setCancellingBooking] = useState<Booking | null>(null);
  const [cancelReason, setCancelReason] = useState('');
  const [cancelSuccess, setCancelSuccess] = useState(false);

  const handleSearch = async (searchTerm?: string) => {
    const term = searchTerm || phoneOrEmail;
    if (!term.trim()) return;
    setLoading(true);
    setSearched(true);
    try {
      const isEmail = term.includes('@');
      const url = isEmail
        ? `/api/bookings?email=${encodeURIComponent(term)}`
        : `/api/bookings?phone=${encodeURIComponent(term)}`;

      const res = await fetch(url);
      if (res.ok) {
        const data = await res.json();
        setBookings(data);
      }
    } catch (err) {
      console.error('Failed to search bookings', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetch('/api/settings')
      .then((res) => res.json())
      .then((data) => setSettings(data))
      .catch((err) => console.error(err));

    // Auto-search default customer
    handleSearch('+91 98480 11223');
  }, []);

  const handleCancelBooking = async () => {
    if (!cancellingBooking) return;
    try {
      const res = await fetch(`/api/bookings/${cancellingBooking.id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          bookingStatus: 'CANCELLED',
          internalNotes: `Cancelled by customer. Reason: ${cancelReason}`,
        }),
      });

      if (res.ok) {
        setCancelSuccess(true);
        setTimeout(() => {
          setCancellingBooking(null);
          setCancelSuccess(false);
          setCancelReason('');
          handleSearch();
        }, 1500);
      }
    } catch (err) {
      console.error('Failed to cancel', err);
    }
  };

  return (
    <div className="min-h-screen bg-slate-950 text-white flex flex-col justify-between">
      <Navbar settings={settings || undefined} />

      <main className="flex-1 max-w-6xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-10">
        {/* Header */}
        <div className="mb-10 text-center sm:text-left flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-800 pb-6">
          <div className="space-y-1">
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-amber-500/10 border border-amber-500/30 text-amber-300 text-xs font-semibold uppercase tracking-wider">
              <User className="w-3.5 h-3.5" />
              <span>Customer Portal</span>
            </div>
            <h1 className="text-3xl font-serif font-bold text-white tracking-tight">
              My Reservations & Invoices
            </h1>
            <p className="text-xs text-slate-400">
              Track event confirmation status, download GST invoices, or request rescheduling
            </p>
          </div>

          <Link
            href="/book"
            className="self-center sm:self-auto px-5 py-2.5 rounded-xl bg-gradient-to-r from-amber-500 to-amber-600 text-slate-950 font-bold text-xs uppercase tracking-wider shadow-md hover:scale-[1.02] transition-all"
          >
            + New Booking
          </Link>
        </div>

        {/* Search Bar */}
        <div className="bg-slate-900/90 border border-slate-800 rounded-2xl p-6 shadow-xl mb-8">
          <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-2">
            Search Reservations by Mobile Number or Registered Email
          </label>
          <div className="flex flex-col sm:flex-row gap-3">
            <div className="relative flex-1">
              <input
                type="text"
                value={phoneOrEmail}
                onChange={(e) => setPhoneOrEmail(e.target.value)}
                placeholder="Enter 10-digit mobile number or email..."
                className="w-full bg-slate-950 border border-slate-700 focus:border-amber-400 rounded-xl px-4 py-3 text-sm text-white focus:outline-none pl-10"
              />
              <Search className="w-4 h-4 text-slate-500 absolute left-3.5 top-3.5" />
            </div>

            <button
              onClick={() => handleSearch()}
              disabled={loading}
              className="py-3 px-6 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold text-xs uppercase tracking-wider transition-all flex items-center justify-center gap-2 shrink-0"
            >
              {loading ? (
                <span>Searching...</span>
              ) : (
                <>
                  <Search className="w-4 h-4" />
                  <span>Lookup Bookings</span>
                </>
              )}
            </button>
          </div>

          {/* Quick Demo Search Chips */}
          <div className="flex flex-wrap items-center gap-2 pt-3 text-xs text-slate-400">
            <span>Quick Demo Records:</span>
            <button
              onClick={() => {
                setPhoneOrEmail('+91 98480 11223');
                handleSearch('+91 98480 11223');
              }}
              className="px-2.5 py-1 rounded-md bg-slate-800 text-amber-300 hover:bg-slate-700 font-mono text-[11px]"
            >
              +91 98480 11223 (Koteswara Rao)
            </button>
            <button
              onClick={() => {
                setPhoneOrEmail('srinivas.reddy@example.com');
                handleSearch('srinivas.reddy@example.com');
              }}
              className="px-2.5 py-1 rounded-md bg-slate-800 text-amber-300 hover:bg-slate-700 font-mono text-[11px]"
            >
              srinivas.reddy@example.com
            </button>
          </div>
        </div>

        {/* Bookings List */}
        {loading ? (
          <div className="py-20 text-center">
            <div className="w-10 h-10 border-4 border-amber-400 border-t-transparent rounded-full animate-spin mx-auto mb-3" />
            <p className="text-xs text-slate-400">Retrieving booking records...</p>
          </div>
        ) : bookings.length > 0 ? (
          <div className="space-y-4">
            {bookings.map((b) => (
              <div
                key={b.id}
                className="bg-slate-900/80 border border-slate-800 hover:border-slate-700 rounded-3xl p-6 shadow-xl transition-all flex flex-col lg:flex-row lg:items-center justify-between gap-6"
              >
                {/* Left: Summary */}
                <div className="space-y-3 flex-1">
                  <div className="flex flex-wrap items-center gap-3">
                    <span className="font-mono font-bold text-amber-400 text-sm">
                      {b.bookingNumber}
                    </span>
                    <span
                      className={`text-[10px] font-bold px-2.5 py-1 rounded-full uppercase tracking-wider ${
                        b.bookingStatus === 'CONFIRMED'
                          ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/30'
                          : b.bookingStatus === 'PENDING'
                          ? 'bg-amber-500/20 text-amber-300 border border-amber-500/30'
                          : 'bg-rose-500/20 text-rose-300 border border-rose-500/30'
                      }`}
                    >
                      {b.bookingStatus}
                    </span>
                    <span
                      className={`text-[10px] font-bold px-2 py-0.5 rounded ${
                        b.paymentStatus === 'PAID'
                          ? 'bg-emerald-950 text-emerald-400'
                          : b.paymentStatus === 'PARTIAL'
                          ? 'bg-amber-950 text-amber-400'
                          : 'bg-rose-950 text-rose-400'
                      }`}
                    >
                      Payment: {b.paymentStatus}
                    </span>
                  </div>

                  <div>
                    <h3 className="font-serif font-bold text-xl text-white">{b.eventType}</h3>
                    <p className="text-xs text-slate-400 mt-0.5">
                      Customer: <strong className="text-slate-200">{b.customerName}</strong> ({b.customerPhone})
                    </p>
                  </div>

                  <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 text-xs pt-1">
                    <div>
                      <span className="text-slate-500 block text-[10px]">Venue Space</span>
                      <strong className="text-slate-200">{b.hallName}</strong>
                    </div>
                    <div>
                      <span className="text-slate-500 block text-[10px]">Event Date & Slot</span>
                      <strong className="text-amber-300">
                        {b.eventDate} ({b.timeSlot.replace('_', ' ')})
                      </strong>
                    </div>
                    <div>
                      <span className="text-slate-500 block text-[10px]">Total Booking Value</span>
                      <strong className="text-white font-serif font-bold text-sm">
                        ₹{b.pricing.grandTotal.toLocaleString('en-IN')}
                      </strong>
                    </div>
                  </div>
                </div>

                {/* Right: Actions */}
                <div className="flex flex-wrap lg:flex-col gap-2 shrink-0">
                  <button
                    onClick={() => setSelectedBookingForVoucher(b)}
                    className="py-2.5 px-4 rounded-xl bg-slate-800 hover:bg-slate-700 text-white font-bold text-xs flex items-center justify-center gap-1.5 transition-all"
                  >
                    <Receipt className="w-4 h-4 text-amber-400" />
                    <span>View / Print Invoice</span>
                  </button>

                  {b.bookingStatus === 'CONFIRMED' && (
                    <button
                      onClick={() => setCancellingBooking(b)}
                      className="py-2 px-3 rounded-xl border border-rose-900/60 hover:bg-rose-950/40 text-rose-400 text-xs font-semibold"
                    >
                      Request Cancellation
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>
        ) : (
          searched && (
            <div className="py-16 text-center border border-dashed border-slate-800 rounded-3xl bg-slate-900/40">
              <AlertCircle className="w-10 h-10 text-slate-600 mx-auto mb-2" />
              <h3 className="text-lg font-serif font-bold text-white">No Bookings Found</h3>
              <p className="text-xs text-slate-400 max-w-sm mx-auto mt-1">
                We could not find any reservations associated with &ldquo;{phoneOrEmail}&rdquo;.
              </p>
              <Link
                href="/book"
                className="mt-4 inline-block px-5 py-2.5 rounded-xl bg-amber-500 text-slate-950 font-bold text-xs uppercase"
              >
                Make a Reservation Now
              </Link>
            </div>
          )
        )}

        {/* Invoice Modal */}
        {selectedBookingForVoucher && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/85 backdrop-blur-md animate-in fade-in duration-200">
            <div className="bg-slate-900 border border-slate-700 rounded-3xl max-w-2xl w-full max-h-[90vh] overflow-y-auto p-6 sm:p-8 shadow-2xl space-y-6">
              <div className="flex justify-between items-center border-b border-slate-800 pb-3">
                <h3 className="font-serif font-bold text-xl text-white">Booking Invoice & Details</h3>
                <button
                  onClick={() => setSelectedBookingForVoucher(null)}
                  className="p-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              {/* White voucher box */}
              <div className="bg-white text-slate-950 p-6 rounded-2xl space-y-4 text-xs">
                <div className="flex justify-between border-b pb-4">
                  <div>
                    <h4 className="font-serif font-bold text-xl text-rose-950">CVR CONVENTION HALL</h4>
                    <p className="text-slate-600">Near Indian Petrol Station, Tangutur, Prakasam Dt.</p>
                  </div>
                  <div className="text-right">
                    <div className="font-mono font-bold text-sm">{selectedBookingForVoucher.bookingNumber}</div>
                    <div className="text-slate-500">{selectedBookingForVoucher.eventDate}</div>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4 border-b pb-4">
                  <div>
                    <span className="font-bold text-slate-500 uppercase block">Customer:</span>
                    <strong className="text-sm">{selectedBookingForVoucher.customerName}</strong>
                    <div>{selectedBookingForVoucher.customerPhone}</div>
                  </div>
                  <div>
                    <span className="font-bold text-slate-500 uppercase block">Event:</span>
                    <strong>{selectedBookingForVoucher.eventType}</strong>
                    <div>{selectedBookingForVoucher.hallName} ({selectedBookingForVoucher.timeSlot})</div>
                  </div>
                </div>

                <div className="space-y-1.5 border-b pb-4">
                  <div className="flex justify-between">
                    <span>Base Venue Rental:</span>
                    <span>₹{selectedBookingForVoucher.pricing.hallBasePrice.toLocaleString('en-IN')}</span>
                  </div>
                  {selectedBookingForVoucher.packageName && (
                    <div className="flex justify-between">
                      <span>Package ({selectedBookingForVoucher.packageName}):</span>
                      <span>₹{selectedBookingForVoucher.pricing.packagePrice.toLocaleString('en-IN')}</span>
                    </div>
                  )}
                  {selectedBookingForVoucher.pricing.discountAmount > 0 && (
                    <div className="flex justify-between text-emerald-700 font-bold">
                      <span>Discount ({selectedBookingForVoucher.pricing.discountCode}):</span>
                      <span>- ₹{selectedBookingForVoucher.pricing.discountAmount.toLocaleString('en-IN')}</span>
                    </div>
                  )}
                  <div className="flex justify-between text-slate-600">
                    <span>GST ({selectedBookingForVoucher.pricing.gstPercent}%):</span>
                    <span>₹{selectedBookingForVoucher.pricing.gstAmount.toLocaleString('en-IN')}</span>
                  </div>
                  <div className="flex justify-between font-bold text-sm border-t pt-2">
                    <span>Grand Total:</span>
                    <span>₹{selectedBookingForVoucher.pricing.grandTotal.toLocaleString('en-IN')}</span>
                  </div>
                  <div className="flex justify-between text-emerald-800 font-bold">
                    <span>Advance Paid:</span>
                    <span>₹{selectedBookingForVoucher.pricing.advancePaid.toLocaleString('en-IN')}</span>
                  </div>
                  <div className="flex justify-between text-slate-600">
                    <span>Balance Remaining:</span>
                    <span>₹{selectedBookingForVoucher.pricing.balanceRemaining.toLocaleString('en-IN')}</span>
                  </div>
                </div>

                <div className="flex justify-between items-center text-[11px] text-slate-500 pt-2">
                  <span>Status: <strong>{selectedBookingForVoucher.bookingStatus}</strong></span>
                  <span>Payment: <strong>{selectedBookingForVoucher.paymentStatus}</strong></span>
                </div>
              </div>

              <div className="flex justify-end gap-3 pt-2">
                <button
                  onClick={() => window.print()}
                  className="px-5 py-2.5 rounded-xl bg-amber-500 text-slate-950 font-bold text-xs uppercase flex items-center gap-1.5"
                >
                  <Printer className="w-4 h-4" />
                  <span>Print Receipt</span>
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Cancellation Modal */}
        {cancellingBooking && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/85 backdrop-blur-md animate-in fade-in duration-200">
            <div className="bg-slate-900 border border-slate-700 rounded-3xl max-w-md w-full p-6 shadow-2xl space-y-4">
              <h3 className="font-serif font-bold text-lg text-white flex items-center gap-2">
                <AlertCircle className="w-5 h-5 text-rose-400" />
                <span>Confirm Cancellation Request</span>
              </h3>
              <p className="text-xs text-slate-400">
                Are you sure you wish to cancel booking <strong className="text-white">{cancellingBooking.bookingNumber}</strong> ({cancellingBooking.eventDate})?
              </p>

              <div>
                <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-1">
                  Reason for Cancellation
                </label>
                <textarea
                  rows={2}
                  required
                  value={cancelReason}
                  onChange={(e) => setCancelReason(e.target.value)}
                  placeholder="e.g. Change in wedding date, personal reasons..."
                  className="w-full bg-slate-950 border border-slate-700 focus:border-rose-400 rounded-xl px-3 py-2 text-xs text-white focus:outline-none"
                />
              </div>

              {cancelSuccess && (
                <div className="p-3 bg-emerald-950 border border-emerald-500/40 text-emerald-300 text-xs rounded-xl flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                  <span>Cancellation recorded successfully.</span>
                </div>
              )}

              <div className="flex justify-end gap-2 pt-2">
                <button
                  onClick={() => setCancellingBooking(null)}
                  className="px-4 py-2 rounded-xl bg-slate-800 text-slate-300 text-xs"
                >
                  Keep Booking
                </button>
                <button
                  onClick={handleCancelBooking}
                  className="px-4 py-2 rounded-xl bg-rose-600 hover:bg-rose-500 text-white font-bold text-xs uppercase"
                >
                  Confirm Cancel
                </button>
              </div>
            </div>
          </div>
        )}
      </main>

      <Footer settings={settings || undefined} />
    </div>
  );
}
