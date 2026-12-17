'use client';

import React, { useState, useEffect, Suspense } from 'react';
import { useSearchParams } from 'next/navigation';
import Link from 'next/link';
import {
  User,
  Receipt,
  Search,
  CheckCircle2,
  AlertCircle,
  Printer,
  X,
  FileText,
  Download,
  Building2,
  ClipboardList,
  ThumbsUp,
  ThumbsDown,
} from 'lucide-react';
import { Booking, EventEnquiry, Quotation, SiteSettings } from '@/types';
import { downloadQuotationPdf } from '@/lib/pdf';
import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';

function MyBookingsContent() {
  const searchParams = useSearchParams();
  const initialLookup = searchParams.get('lookup') || '+91 98480 11223';

  const [phoneOrEmail, setPhoneOrEmail] = useState(initialLookup);
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [eventEnquiries, setEventEnquiries] = useState<EventEnquiry[]>([]);
  const [quotations, setQuotations] = useState<Quotation[]>([]);
  const [activeTab, setActiveTab] = useState<'BOOKINGS' | 'QUOTATIONS'>('BOOKINGS');

  const [loading, setLoading] = useState(false);
  const [searched, setSearched] = useState(false);
  const [settings, setSettings] = useState<SiteSettings | null>(null);
  const [selectedBookingForVoucher, setSelectedBookingForVoucher] = useState<Booking | null>(null);
  const [selectedQuotation, setSelectedQuotation] = useState<Quotation | null>(null);
  const [customerFeedback, setCustomerFeedback] = useState('');

  // Cancellation modal
  const [cancellingBooking, setCancellingBooking] = useState<Booking | null>(null);
  const [cancelReason, setCancelReason] = useState('');
  const [cancelSuccess, setCancelSuccess] = useState(false);

  const handleSearch = React.useCallback(async (searchTerm?: string) => {
    const term = searchTerm ?? phoneOrEmail;
    if (!term.trim()) return;
    setLoading(true);
    setSearched(true);
    try {
      const isEmail = term.includes('@');
      const query = isEmail
        ? `email=${encodeURIComponent(term)}`
        : `phone=${encodeURIComponent(term)}`;

      const [bookRes, enqRes, qtnRes] = await Promise.all([
        fetch(`/api/bookings?${query}`),
        fetch(`/api/event-enquiries?${query}`),
        fetch(`/api/quotations?${query}`),
      ]);

      if (bookRes.ok) setBookings(await bookRes.json());
      if (enqRes.ok) setEventEnquiries(await enqRes.json());
      if (qtnRes.ok) setQuotations(await qtnRes.json());
    } catch (err) {
      console.error('Failed to search customer records', err);
    } finally {
      setLoading(false);
    }
  }, [phoneOrEmail]);

  useEffect(() => {
    fetch('/api/settings')
      .then((res) => res.json())
      .then((data) => setSettings(data))
      .catch((err) => console.error(err));

    handleSearch(initialLookup);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [initialLookup]);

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
        }, 1200);
      }
    } catch (err) {
      console.error('Failed to cancel', err);
    }
  };

  const handleRespondToQuotation = async (
    quotationId: string,
    status: 'APPROVED' | 'REJECTED'
  ) => {
    try {
      const res = await fetch(`/api/quotations/${quotationId}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          status,
          customerFeedback:
            customerFeedback ||
            (status === 'APPROVED' ? 'Approved by customer' : 'Customer declined / requested changes'),
        }),
      });
      if (res.ok) {
        const updated = await res.json();
        setSelectedQuotation(updated);
        setCustomerFeedback('');
        handleSearch();
      }
    } catch (err) {
      console.error('Failed to update quotation response', err);
    }
  };

  const brandName = settings?.name || 'AKHEEL EVENTS';

  return (
    <div className="min-h-screen bg-[#FDF2F4] text-[#142347] flex flex-col justify-between">
      <Navbar settings={settings || undefined} />

      <main className="flex-1 max-w-6xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-10">
        {/* Header */}
        <div className="mb-8 text-center sm:text-left flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-[#E8BFC6] pb-6">
          <div className="space-y-1">
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#FCE8EC] border border-[#E2A8B2] text-[#A64857] text-xs font-semibold uppercase tracking-wider">
              <User className="w-3.5 h-3.5" />
              <span>{brandName} Customer Portal</span>
            </div>
            <h1 className="text-3xl font-serif font-bold text-[#142347] tracking-tight">
              My Hall Bookings, Enquiries &amp; Quotations
            </h1>
            <p className="text-xs text-[#625565]">
              View convention hall reservations, print GST invoices, track event enquiries, and download or respond to quotations
            </p>
          </div>

          <Link
            href="/book"
            className="self-center sm:self-auto px-5 py-2.5 rounded-xl bg-gradient-to-r from-[#F4C4CB] to-[#DF97A2] text-[#142347] font-bold text-xs uppercase tracking-wider shadow-md hover:scale-[1.02] transition-all"
          >
            + New Booking / Quote
          </Link>
        </div>

        {/* Search Bar */}
        <div className="bg-white/95 border border-[#E8BFC6] rounded-2xl p-6 shadow-xl mb-8">
          <label
            htmlFor="lookup-phone-email"
            className="block text-xs font-semibold text-[#364468] uppercase tracking-wider mb-2"
          >
            Lookup Records by Mobile Number or Email Address
          </label>
          <div className="flex flex-col sm:flex-row gap-3">
            <div className="relative flex-1">
              <input
                id="lookup-phone-email"
                name="lookupQuery"
                type="text"
                value={phoneOrEmail}
                onChange={(e) => setPhoneOrEmail(e.target.value)}
                placeholder="Enter 10-digit mobile number or email..."
                className="w-full bg-[#FDF2F4] border border-[#DFB0B8] focus:border-[#142347] rounded-xl px-4 py-3 text-sm text-[#142347] focus:outline-none pl-10"
              />
              <Search className="w-4 h-4 text-[#7B6B7A] absolute left-3.5 top-3.5" />
            </div>

            <button
              onClick={() => handleSearch()}
              disabled={loading}
              className="py-3 px-6 rounded-xl bg-[#F0B4BE] hover:bg-[#E7A3AD] text-[#142347] font-bold text-xs uppercase tracking-wider transition-all flex items-center justify-center gap-2 shrink-0"
            >
              {loading ? (
                <span>Searching...</span>
              ) : (
                <>
                  <Search className="w-4 h-4" />
                  <span>Lookup Records</span>
                </>
              )}
            </button>
          </div>

          <div className="flex flex-wrap items-center gap-2 pt-3 text-xs text-[#625565]">
            <span>Demo Lookup:</span>
            <button
              onClick={() => {
                setPhoneOrEmail('+91 98480 11223');
                handleSearch('+91 98480 11223');
              }}
              className="px-2.5 py-1 rounded-md bg-[#F8DCE1] text-[#A64857] hover:bg-[#F2C6CE] font-mono text-[11px]"
            >
              +91 98480 11223 (Hall Booking)
            </button>
            <button
              onClick={() => {
                setPhoneOrEmail('+91 97011 44556');
                setActiveTab('QUOTATIONS');
                handleSearch('+91 97011 44556');
              }}
              className="px-2.5 py-1 rounded-md bg-[#F8DCE1] text-rose-800 hover:bg-[#F2C6CE] font-mono text-[11px]"
            >
              +91 97011 44556 (Event Enquiry &amp; Quote)
            </button>
          </div>
        </div>

        {/* Portal Tabs */}
        <div className="flex flex-wrap gap-2 mb-6">
          <button
            type="button"
            onClick={() => setActiveTab('BOOKINGS')}
            className={`px-5 py-2.5 rounded-xl text-xs font-bold flex items-center gap-2 border transition-all ${
              activeTab === 'BOOKINGS'
                ? 'bg-[#F0B4BE] text-[#142347] border-[#C46B79]'
                : 'bg-white text-[#364468] border-[#E8BFC6] hover:text-[#142347]'
            }`}
          >
            <Building2 className="w-4 h-4" />
            <span>Convention Hall Bookings ({bookings.length})</span>
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('QUOTATIONS')}
            className={`px-5 py-2.5 rounded-xl text-xs font-bold flex items-center gap-2 border transition-all ${
              activeTab === 'QUOTATIONS'
                ? 'bg-gradient-to-r from-[#142347] to-[#233B73] text-white border-rose-400/50'
                : 'bg-white text-[#364468] border-[#E8BFC6] hover:text-[#142347]'
            }`}
          >
            <ClipboardList className="w-4 h-4" />
            <span>
              Event Enquiries &amp; Quotations ({eventEnquiries.length + quotations.length})
            </span>
          </button>
        </div>

        {/* TAB 1: HALL BOOKINGS */}
        {activeTab === 'BOOKINGS' && (
          <>
            {loading ? (
              <div className="py-20 text-center">
                <div className="w-10 h-10 border-4 border-[#C46B79] border-t-transparent rounded-full animate-spin mx-auto mb-3" />
                <p className="text-xs text-[#625565]">Retrieving booking records...</p>
              </div>
            ) : bookings.length > 0 ? (
              <div className="space-y-4">
                {bookings.map((b) => (
                  <div
                    key={b.id}
                    className="bg-white/90 border border-[#E8BFC6] hover:border-[#C97C88] rounded-3xl p-6 shadow-xl transition-all flex flex-col lg:flex-row lg:items-center justify-between gap-6"
                  >
                    <div className="space-y-3 flex-1">
                      <div className="flex flex-wrap items-center gap-3">
                        <span className="font-mono font-bold text-[#9E4554] text-sm">
                          {b.bookingNumber}
                        </span>
                        <span
                          className={`text-[10px] font-bold px-2.5 py-1 rounded-full uppercase tracking-wider ${
                            b.bookingStatus === 'CONFIRMED'
                              ? 'bg-emerald-500/20 text-emerald-800 border border-emerald-500/30'
                              : b.bookingStatus === 'PENDING'
                              ? 'bg-[#F6CFD6] text-[#A64857] border border-[#E2A8B2]'
                              : 'bg-rose-500/20 text-rose-800 border border-rose-500/30'
                          }`}
                        >
                          {b.bookingStatus}
                        </span>
                        <span
                          className={`text-[10px] font-bold px-2 py-0.5 rounded ${
                            b.paymentStatus === 'PAID'
                              ? 'bg-emerald-50 text-emerald-700'
                              : b.paymentStatus === 'PARTIAL'
                              ? 'bg-[#FCE8EC] text-[#9E4554]'
                              : 'bg-rose-50 text-rose-700'
                          }`}
                        >
                          Payment: {b.paymentStatus}
                        </span>
                      </div>

                      <div>
                        <h3 className="font-serif font-bold text-xl text-[#142347]">{b.eventType}</h3>
                        <p className="text-xs text-[#625565] mt-0.5">
                          Customer: <strong className="text-[#233359]">{b.customerName}</strong> (
                          {b.customerPhone})
                        </p>
                      </div>

                      <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 text-xs pt-1">
                        <div>
                          <span className="text-[#7B6B7A] block text-[10px]">Venue Space</span>
                          <strong className="text-[#233359]">{b.hallName}</strong>
                        </div>
                        <div>
                          <span className="text-[#7B6B7A] block text-[10px]">
                            Event Date &amp; Slot
                          </span>
                          <strong className="text-[#A64857]">
                            {b.eventDate} ({b.timeSlot.replace('_', ' ')})
                          </strong>
                        </div>
                        <div>
                          <span className="text-[#7B6B7A] block text-[10px]">
                            Total Booking Value
                          </span>
                          <strong className="text-[#142347] font-serif font-bold text-sm">
                            ₹{b.pricing.grandTotal.toLocaleString('en-IN')}
                          </strong>
                        </div>
                      </div>
                    </div>

                    <div className="flex flex-wrap lg:flex-col gap-2 shrink-0">
                      <button
                        onClick={() => setSelectedBookingForVoucher(b)}
                        className="py-2.5 px-4 rounded-xl bg-[#F8DCE1] hover:bg-[#F2C6CE] text-[#142347] font-bold text-xs flex items-center justify-center gap-1.5 transition-all"
                      >
                        <Receipt className="w-4 h-4 text-[#9E4554]" />
                        <span>View / Print Invoice</span>
                      </button>

                      {b.bookingStatus === 'CONFIRMED' && (
                        <button
                          onClick={() => setCancellingBooking(b)}
                          className="py-2 px-3 rounded-xl border border-rose-900/60 hover:bg-rose-50/40 text-rose-700 text-xs font-semibold"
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
                <div className="py-16 text-center border border-dashed border-[#E8BFC6] rounded-3xl bg-[#FCEEEF]">
                  <AlertCircle className="w-10 h-10 text-[#8C7A88] mx-auto mb-2" />
                  <h3 className="text-lg font-serif font-bold text-[#142347]">No Hall Bookings Found</h3>
                  <p className="text-xs text-[#625565] max-w-sm mx-auto mt-1">
                    No convention hall reservations found for &ldquo;{phoneOrEmail}&rdquo;. Check the Event Enquiries &amp; Quotations tab if you submitted an event planning enquiry.
                  </p>
                </div>
              )
            )}
          </>
        )}

        {/* TAB 2: EVENT ENQUIRIES & QUOTATIONS */}
        {activeTab === 'QUOTATIONS' && (
          <div className="space-y-8">
            {/* Quotations List */}
            <div className="space-y-4">
              <h2 className="text-lg font-serif font-bold text-[#142347] flex items-center gap-2">
                <FileText className="w-5 h-5 text-[#9E4554]" />
                <span>Prepared Quotations ({quotations.length})</span>
              </h2>
              {quotations.length === 0 ? (
                <div className="p-8 rounded-2xl bg-[#FFF8F9] border border-[#E8BFC6] text-center text-xs text-[#625565]">
                  No quotations found for &ldquo;{phoneOrEmail}&rdquo;.
                </div>
              ) : (
                <div className="space-y-4">
                  {quotations.map((q) => (
                    <div
                      key={q.id}
                      className="p-6 rounded-3xl bg-white/90 border border-[#E8BFC6] flex flex-col lg:flex-row lg:items-center justify-between gap-6 shadow-xl"
                    >
                      <div className="space-y-2 flex-1">
                        <div className="flex flex-wrap items-center gap-2.5">
                          <span className="font-mono font-bold text-[#9E4554] text-sm">
                            {q.quotationNumber}
                          </span>
                          <span
                            className={`text-[10px] font-bold px-2.5 py-0.5 rounded-full uppercase ${
                              q.status === 'APPROVED'
                                ? 'bg-emerald-500/20 text-emerald-800 border border-emerald-500/30'
                                : q.status === 'SENT'
                                ? 'bg-[#F6CFD6] text-[#A64857] border border-[#E2A8B2]'
                                : q.status === 'REJECTED'
                                ? 'bg-rose-500/20 text-rose-800 border border-rose-500/30'
                                : 'bg-[#F8DCE1] text-[#364468]'
                            }`}
                          >
                            {q.status}
                          </span>
                          <span className="text-[11px] text-[#625565]">
                            Valid Till: {q.validTill}
                          </span>
                        </div>
                        <h3 className="font-serif font-bold text-xl text-[#142347]">
                          {q.eventCategory} — {q.customerName}
                        </h3>
                        <div className="text-xs text-[#625565]">
                          Event Date: <strong className="text-[#233359]">{q.eventDate || 'TBD'}</strong>{' '}
                          • Location: <strong className="text-[#233359]">{q.location || 'TBD'}</strong>
                        </div>
                        <div className="text-sm font-serif font-bold text-[#9E4554] pt-1">
                          Estimated Amount: ₹{q.finalAmount.toLocaleString('en-IN')}
                        </div>
                      </div>

                      <div className="flex flex-wrap gap-2 shrink-0">
                        <button
                          type="button"
                          onClick={() => setSelectedQuotation(q)}
                          className="px-4 py-2.5 rounded-xl bg-[#F8DCE1] hover:bg-[#F2C6CE] text-[#142347] text-xs font-bold flex items-center gap-1.5"
                        >
                          <FileText className="w-4 h-4 text-[#9E4554]" />
                          <span>View &amp; Respond</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => downloadQuotationPdf(q, settings)}
                          className="px-4 py-2.5 rounded-xl bg-[#F0B4BE] hover:bg-[#E7A3AD] text-[#142347] text-xs font-bold flex items-center gap-1.5"
                        >
                          <Download className="w-4 h-4" />
                          <span>Download PDF</span>
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Enquiries List */}
            <div className="space-y-4">
              <h2 className="text-lg font-serif font-bold text-[#142347] flex items-center gap-2">
                <ClipboardList className="w-5 h-5 text-rose-700" />
                <span>Submitted Event Enquiries ({eventEnquiries.length})</span>
              </h2>
              {eventEnquiries.length === 0 ? (
                <div className="p-8 rounded-2xl bg-[#FFF8F9] border border-[#E8BFC6] text-center text-xs text-[#625565]">
                  No event enquiries found for &ldquo;{phoneOrEmail}&rdquo;.
                </div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {eventEnquiries.map((enq) => (
                    <div
                      key={enq.id}
                      className="p-5 rounded-2xl bg-white/90 border border-[#E8BFC6] space-y-2.5"
                    >
                      <div className="flex items-center justify-between">
                        <span className="font-mono text-xs font-bold text-[#9E4554]">
                          {enq.enquiryNumber}
                        </span>
                        <span className="px-2.5 py-0.5 rounded-full bg-[#F8DCE1] text-[#A64857] text-[10px] font-bold uppercase">
                          {enq.status.replace('_', ' ')}
                        </span>
                      </div>
                      <h3 className="font-serif font-bold text-base text-[#142347]">
                        {enq.eventCategory} ({enq.enquiryType.replace('_', ' ')})
                      </h3>
                      <div className="text-xs text-[#625565]">
                        Date: {enq.preferredDate || 'Flexible'} • Guests:{' '}
                        {enq.guestCount || 'TBD'}
                      </div>
                      {enq.requiredServiceNames.length > 0 && (
                        <div className="flex flex-wrap gap-1 pt-1">
                          {enq.requiredServiceNames.map((s, idx) => (
                            <span
                              key={idx}
                              className="px-2 py-0.5 rounded bg-[#FDF2F4] border border-[#E8BFC6] text-[10px] text-[#364468]"
                            >
                              {s}
                            </span>
                          ))}
                        </div>
                      )}
                      {enq.additionalRequirements && (
                        <p className="text-xs text-[#364468] italic pt-1">
                          &ldquo;{enq.additionalRequirements}&rdquo;
                        </p>
                      )}
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        )}

        {/* Hall Booking Invoice Modal */}
        {selectedBookingForVoucher && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/85 backdrop-blur-md">
            <div className="bg-white border border-[#DFB0B8] rounded-3xl max-w-2xl w-full max-h-[90vh] overflow-y-auto p-6 sm:p-8 shadow-2xl space-y-6">
              <div className="flex justify-between items-center border-b border-[#E8BFC6] pb-3">
                <h3 className="font-serif font-bold text-xl text-[#142347]">
                  Booking Invoice &amp; Details
                </h3>
                <button
                  onClick={() => setSelectedBookingForVoucher(null)}
                  className="p-2 rounded-xl bg-[#F8DCE1] hover:bg-[#F2C6CE] text-[#364468]"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              <div className="bg-white text-[#142347] p-6 rounded-2xl space-y-4 text-xs">
                <div className="flex justify-between border-b pb-4">
                  <div>
                    <h4 className="font-serif font-bold text-xl text-rose-950">{brandName}</h4>
                    <p className="text-[#8C7A88]">{settings?.address}</p>
                  </div>
                  <div className="text-right">
                    <div className="font-mono font-bold text-sm">
                      {selectedBookingForVoucher.bookingNumber}
                    </div>
                    <div className="text-[#7B6B7A]">{selectedBookingForVoucher.eventDate}</div>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4 border-b pb-4">
                  <div>
                    <span className="font-bold text-[#7B6B7A] uppercase block">Customer:</span>
                    <strong className="text-sm">{selectedBookingForVoucher.customerName}</strong>
                    <div>{selectedBookingForVoucher.customerPhone}</div>
                  </div>
                  <div>
                    <span className="font-bold text-[#7B6B7A] uppercase block">Event:</span>
                    <strong>{selectedBookingForVoucher.eventType}</strong>
                    <div>
                      {selectedBookingForVoucher.hallName} ({selectedBookingForVoucher.timeSlot})
                    </div>
                  </div>
                </div>

                <div className="space-y-1.5 border-b pb-4">
                  <div className="flex justify-between">
                    <span>Base Venue Rental:</span>
                    <span>
                      ₹{selectedBookingForVoucher.pricing.hallBasePrice.toLocaleString('en-IN')}
                    </span>
                  </div>
                  {selectedBookingForVoucher.packageName && (
                    <div className="flex justify-between">
                      <span>Package ({selectedBookingForVoucher.packageName}):</span>
                      <span>
                        ₹{selectedBookingForVoucher.pricing.packagePrice.toLocaleString('en-IN')}
                      </span>
                    </div>
                  )}
                  {selectedBookingForVoucher.pricing.discountAmount > 0 && (
                    <div className="flex justify-between text-emerald-700 font-bold">
                      <span>Discount ({selectedBookingForVoucher.pricing.discountCode}):</span>
                      <span>
                        - ₹{selectedBookingForVoucher.pricing.discountAmount.toLocaleString('en-IN')}
                      </span>
                    </div>
                  )}
                  <div className="flex justify-between text-[#8C7A88]">
                    <span>GST ({selectedBookingForVoucher.pricing.gstPercent}%):</span>
                    <span>
                      ₹{selectedBookingForVoucher.pricing.gstAmount.toLocaleString('en-IN')}
                    </span>
                  </div>
                  <div className="flex justify-between font-bold text-sm border-t pt-2">
                    <span>Grand Total:</span>
                    <span>
                      ₹{selectedBookingForVoucher.pricing.grandTotal.toLocaleString('en-IN')}
                    </span>
                  </div>
                  <div className="flex justify-between text-emerald-800 font-bold">
                    <span>Advance Paid:</span>
                    <span>
                      ₹{selectedBookingForVoucher.pricing.advancePaid.toLocaleString('en-IN')}
                    </span>
                  </div>
                  <div className="flex justify-between text-[#8C7A88]">
                    <span>Balance Remaining:</span>
                    <span>
                      ₹{selectedBookingForVoucher.pricing.balanceRemaining.toLocaleString('en-IN')}
                    </span>
                  </div>
                </div>

                <div className="flex justify-between items-center text-[11px] text-[#7B6B7A] pt-2">
                  <span>
                    Status: <strong>{selectedBookingForVoucher.bookingStatus}</strong>
                  </span>
                  <span>
                    Payment: <strong>{selectedBookingForVoucher.paymentStatus}</strong>
                  </span>
                </div>
              </div>

              <div className="flex justify-end gap-3 pt-2">
                <button
                  onClick={() => window.print()}
                  className="px-5 py-2.5 rounded-xl bg-[#F0B4BE] text-[#142347] font-bold text-xs uppercase flex items-center gap-1.5"
                >
                  <Printer className="w-4 h-4" />
                  <span>Print Receipt</span>
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Quotation Preview & Response Modal */}
        {selectedQuotation && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/85 backdrop-blur-md">
            <div className="bg-white border border-[#DFB0B8] rounded-3xl max-w-2xl w-full max-h-[90vh] overflow-y-auto p-6 sm:p-8 shadow-2xl space-y-5">
              <div className="flex justify-between items-center border-b border-[#E8BFC6] pb-3">
                <h3 className="font-serif font-bold text-xl text-[#142347]">
                  Quotation {selectedQuotation.quotationNumber}
                </h3>
                <button
                  onClick={() => setSelectedQuotation(null)}
                  className="p-2 rounded-xl bg-[#F8DCE1] hover:bg-[#F2C6CE] text-[#364468]"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              <div className="bg-white text-[#142347] p-6 rounded-2xl space-y-4 text-xs">
                <div className="flex justify-between border-b pb-3">
                  <div>
                    <h4 className="font-serif font-bold text-xl text-rose-950">{brandName}</h4>
                    <p className="text-[#8C7A88]">{settings?.brandPositioning}</p>
                  </div>
                  <div className="text-right">
                    <div className="font-mono font-bold">{selectedQuotation.quotationNumber}</div>
                    <div className="text-[#7B6B7A]">Valid till {selectedQuotation.validTill}</div>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-3 border-b pb-3">
                  <div>
                    <strong className="block">{selectedQuotation.customerName}</strong>
                    <div>{selectedQuotation.customerPhone}</div>
                  </div>
                  <div>
                    <strong className="block">{selectedQuotation.eventCategory}</strong>
                    <div>
                      {selectedQuotation.eventDate || 'TBD'} • {selectedQuotation.guestCount || 'TBD'}{' '}
                      Guests
                    </div>
                  </div>
                </div>

                <table className="w-full text-left">
                  <thead>
                    <tr className="border-b text-[#7B6B7A] uppercase">
                      <th className="py-1.5">Service</th>
                      <th className="py-1.5 text-right">Amount</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {selectedQuotation.lineItems.map((li) => (
                      <tr key={li.id}>
                        <td className="py-1.5">
                          {li.title} ({li.quantity} × ₹{li.unitPrice.toLocaleString('en-IN')})
                        </td>
                        <td className="py-1.5 text-right font-medium">
                          ₹{li.total.toLocaleString('en-IN')}
                        </td>
                      </tr>
                    ))}
                    {selectedQuotation.additionalCharges.map((chg) => (
                      <tr key={chg.id}>
                        <td className="py-1.5">{chg.label}</td>
                        <td className="py-1.5 text-right font-medium">
                          ₹{chg.amount.toLocaleString('en-IN')}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>

                <div className="border-t pt-3 space-y-1">
                  <div className="flex justify-between">
                    <span>Subtotal:</span>
                    <span>₹{selectedQuotation.subtotal.toLocaleString('en-IN')}</span>
                  </div>
                  {selectedQuotation.discountAmount > 0 && (
                    <div className="flex justify-between text-emerald-700 font-semibold">
                      <span>Discount:</span>
                      <span>- ₹{selectedQuotation.discountAmount.toLocaleString('en-IN')}</span>
                    </div>
                  )}
                  <div className="flex justify-between">
                    <span>Taxes ({selectedQuotation.taxPercent}%):</span>
                    <span>₹{selectedQuotation.taxAmount.toLocaleString('en-IN')}</span>
                  </div>
                  <div className="flex justify-between font-bold text-sm border-t pt-2">
                    <span>Final Estimated Amount:</span>
                    <span>₹{selectedQuotation.finalAmount.toLocaleString('en-IN')}</span>
                  </div>
                </div>

                <div className="text-[11px] text-[#8C7A88] bg-slate-50 p-3 rounded-lg whitespace-pre-line">
                  <strong>Terms &amp; Conditions:</strong>
                  {'\n'}
                  {selectedQuotation.termsAndConditions}
                </div>
              </div>

              {selectedQuotation.status === 'SENT' && (
                <div className="space-y-3 border-t border-[#E8BFC6] pt-4">
                  <input
                    id="quotation-customer-feedback"
                    name="customerFeedback"
                    aria-label="Optional comments or revision notes"
                    type="text"
                    value={customerFeedback}
                    onChange={(e) => setCustomerFeedback(e.target.value)}
                    placeholder="Optional comments or revision notes for Akheel Events..."
                    className="w-full bg-[#FDF2F4] border border-[#DFB0B8] rounded-xl px-3.5 py-2 text-xs text-[#142347] focus:outline-none"
                  />
                  <div className="flex flex-wrap gap-2">
                    <button
                      type="button"
                      onClick={() => handleRespondToQuotation(selectedQuotation.id, 'APPROVED')}
                      className="flex-1 py-2.5 px-4 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-[#142347] font-bold text-xs uppercase flex items-center justify-center gap-1.5"
                    >
                      <ThumbsUp className="w-4 h-4" />
                      <span>Approve Quotation</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => handleRespondToQuotation(selectedQuotation.id, 'REJECTED')}
                      className="py-2.5 px-4 rounded-xl bg-rose-50 hover:bg-rose-900 border border-rose-700 text-rose-800 font-bold text-xs uppercase flex items-center justify-center gap-1.5"
                    >
                      <ThumbsDown className="w-4 h-4" />
                      <span>Decline / Request Changes</span>
                    </button>
                  </div>
                </div>
              )}

              <div className="flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => downloadQuotationPdf(selectedQuotation, settings)}
                  className="px-5 py-2.5 rounded-xl bg-[#F0B4BE] hover:bg-[#E7A3AD] text-[#142347] font-bold text-xs uppercase flex items-center gap-1.5"
                >
                  <Download className="w-4 h-4" />
                  <span>Download PDF</span>
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Cancellation Modal */}
        {cancellingBooking && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/85 backdrop-blur-md">
            <div className="bg-white border border-[#DFB0B8] rounded-3xl max-w-md w-full p-6 shadow-2xl space-y-4">
              <h3 className="font-serif font-bold text-lg text-[#142347] flex items-center gap-2">
                <AlertCircle className="w-5 h-5 text-rose-700" />
                <span>Confirm Cancellation Request</span>
              </h3>
              <p className="text-xs text-[#625565]">
                Are you sure you wish to cancel booking{' '}
                <strong className="text-[#142347]">{cancellingBooking.bookingNumber}</strong> (
                {cancellingBooking.eventDate})?
              </p>

              <div>
                <label
                  htmlFor="cancel-booking-reason"
                  className="block text-xs font-semibold text-[#364468] uppercase tracking-wider mb-1"
                >
                  Reason for Cancellation
                </label>
                <textarea
                  id="cancel-booking-reason"
                  name="cancelReason"
                  rows={2}
                  required
                  value={cancelReason}
                  onChange={(e) => setCancelReason(e.target.value)}
                  placeholder="e.g. Change in event date..."
                  className="w-full bg-[#FDF2F4] border border-[#DFB0B8] focus:border-rose-400 rounded-xl px-3 py-2 text-xs text-[#142347] focus:outline-none"
                />
              </div>

              {cancelSuccess && (
                <div className="p-3 bg-emerald-50 border border-emerald-500/40 text-emerald-800 text-xs rounded-xl flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-emerald-700" />
                  <span>Cancellation recorded successfully.</span>
                </div>
              )}

              <div className="flex justify-end gap-2 pt-2">
                <button
                  onClick={() => setCancellingBooking(null)}
                  className="px-4 py-2 rounded-xl bg-[#F8DCE1] text-[#364468] text-xs"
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

export default function MyBookingsPage() {
  return (
    <Suspense fallback={<div className="min-h-screen bg-[#FDF2F4] text-[#142347] p-10">Loading...</div>}>
      <MyBookingsContent />
    </Suspense>
  );
}
