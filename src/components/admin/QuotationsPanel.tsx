'use client';

import React, { useState, useEffect } from 'react';
import {
  FileText,
  Plus,
  Download,
  Trash2,
  Send,
  CheckCircle2,
  X,
  Edit,
} from 'lucide-react';
import {
  EventEnquiry,
  Quotation,
  QuotationCharge,
  QuotationLineItem,
  QuotationStatus,
  SiteSettings,
} from '@/types';
import { downloadQuotationPdf } from '@/lib/pdf';

interface QuotationsPanelProps {
  quotations: Quotation[];
  enquiries: EventEnquiry[];
  settings: SiteSettings | null;
  draftFromEnquiry: EventEnquiry | null;
  onClearDraftEnquiry: () => void;
  onRefresh: () => void;
}

export default function QuotationsPanel({
  quotations,
  enquiries,
  settings,
  draftFromEnquiry,
  onClearDraftEnquiry,
  onRefresh,
}: QuotationsPanelProps) {
  const [showBuilder, setShowBuilder] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  const [enquiryId, setEnquiryId] = useState('');
  const [customerName, setCustomerName] = useState('');
  const [customerPhone, setCustomerPhone] = useState('');
  const [customerEmail, setCustomerEmail] = useState('');
  const [eventCategory, setEventCategory] = useState('Weddings');
  const [eventDate, setEventDate] = useState('');
  const [guestCount, setGuestCount] = useState('500');
  const [location, setLocation] = useState('');
  const [hallName, setHallName] = useState('');
  const [lineItems, setLineItems] = useState<QuotationLineItem[]>([
    {
      id: 'li-' + Date.now(),
      title: 'Event Planning & Coordination',
      category: 'Planning',
      quantity: 1,
      unitPrice: 25000,
      total: 25000,
    },
  ]);
  const [additionalCharges, setAdditionalCharges] = useState<QuotationCharge[]>([]);
  const [discountAmount, setDiscountAmount] = useState('0');
  const [discountNote, setDiscountNote] = useState('');
  const [taxPercent, setTaxPercent] = useState(String(settings?.gstPercentage ?? 18));
  const [validTill, setValidTill] = useState('2026-12-31');

  useEffect(() => {
    setValidTill(new Date(Date.now() + 14 * 86400000).toISOString().split('T')[0]);
  }, []);
  const [status, setStatus] = useState<QuotationStatus>('DRAFT');
  const [termsAndConditions, setTermsAndConditions] = useState(
    '1. This quotation is an estimate and does not constitute a confirmed booking.\n2. Booking confirmation requires formal approval and advance payment.'
  );

  // Pre-fill when admin clicks "Prepare Quote" on an enquiry
  useEffect(() => {
    if (!draftFromEnquiry) return;
    setEditingId(null);
    setEnquiryId(draftFromEnquiry.id);
    setCustomerName(draftFromEnquiry.customerName);
    setCustomerPhone(draftFromEnquiry.customerPhone);
    setCustomerEmail(draftFromEnquiry.customerEmail || '');
    setEventCategory(draftFromEnquiry.eventCategory);
    setEventDate(draftFromEnquiry.preferredDate || '');
    setGuestCount(String(draftFromEnquiry.guestCount || 300));
    setLocation(draftFromEnquiry.preferredLocation || '');
    setHallName(draftFromEnquiry.hallName || '');

    if (draftFromEnquiry.requiredServiceNames.length > 0) {
      setLineItems(
        draftFromEnquiry.requiredServiceNames.map((name, idx) => ({
          id: `li-${Date.now()}-${idx}`,
          title: name,
          category: 'Event Service',
          quantity: 1,
          unitPrice: 0,
          total: 0,
        }))
      );
    }
    setAdditionalCharges([]);
    setDiscountAmount('0');
    setStatus('DRAFT');
    setShowBuilder(true);
  }, [draftFromEnquiry]);

  const openEditQuotation = (q: Quotation) => {
    setEditingId(q.id);
    setEnquiryId(q.enquiryId || '');
    setCustomerName(q.customerName);
    setCustomerPhone(q.customerPhone);
    setCustomerEmail(q.customerEmail || '');
    setEventCategory(q.eventCategory);
    setEventDate(q.eventDate || '');
    setGuestCount(String(q.guestCount || 300));
    setLocation(q.location || '');
    setHallName(q.hallName || '');
    setLineItems(q.lineItems);
    setAdditionalCharges(q.additionalCharges);
    setDiscountAmount(String(q.discountAmount || 0));
    setDiscountNote(q.discountNote || '');
    setTaxPercent(String(q.taxPercent ?? 18));
    setValidTill(q.validTill);
    setStatus(q.status);
    setTermsAndConditions(q.termsAndConditions);
    setShowBuilder(true);
  };

  const openNewBlank = () => {
    onClearDraftEnquiry();
    setEditingId(null);
    setEnquiryId('');
    setCustomerName('');
    setCustomerPhone('');
    setCustomerEmail('');
    setEventCategory('Weddings');
    setEventDate('');
    setGuestCount('300');
    setLocation('');
    setHallName('');
    setLineItems([
      {
        id: 'li-' + Date.now(),
        title: 'Event Planning & Coordination',
        category: 'Planning',
        quantity: 1,
        unitPrice: 0,
        total: 0,
      },
    ]);
    setAdditionalCharges([]);
    setDiscountAmount('0');
    setDiscountNote('');
    setTaxPercent(String(settings?.gstPercentage ?? 18));
    setStatus('DRAFT');
    setShowBuilder(true);
  };

  const subtotal =
    lineItems.reduce((s, li) => s + (Number(li.total) || 0), 0) +
    additionalCharges.reduce((s, c) => s + (Number(c.amount) || 0), 0);
  const disc = Math.max(0, Number(discountAmount) || 0);
  const taxable = Math.max(0, subtotal - disc);
  const taxPct = Number(taxPercent) || 0;
  const taxAmount = Math.round((taxable * taxPct) / 100);
  const finalAmount = taxable + taxAmount;

  const updateLineItem = (idx: number, patch: Partial<QuotationLineItem>) => {
    setLineItems((prev) =>
      prev.map((item, i) => {
        if (i !== idx) return item;
        const next = { ...item, ...patch };
        next.total = (Number(next.quantity) || 0) * (Number(next.unitPrice) || 0);
        return next;
      })
    );
  };

  const handleSaveQuotation = async (targetStatus?: QuotationStatus) => {
    if (!customerName.trim() || !customerPhone.trim()) {
      alert('Customer name and phone are required.');
      return;
    }
    setSaving(true);
    try {
      const payload = {
        enquiryId: enquiryId || undefined,
        customerName,
        customerPhone,
        customerEmail,
        eventCategory,
        eventDate,
        guestCount: parseInt(guestCount, 10) || undefined,
        location,
        hallName: hallName || undefined,
        lineItems,
        additionalCharges,
        discountAmount: disc,
        discountNote,
        taxPercent: taxPct,
        validTill,
        status: targetStatus || status,
        termsAndConditions,
      };

      const url = editingId ? `/api/quotations/${editingId}` : '/api/quotations';
      const method = editingId ? 'PATCH' : 'POST';

      const res = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });

      if (res.ok) {
        setShowBuilder(false);
        onClearDraftEnquiry();
        onRefresh();
      } else {
        const err = await res.json();
        alert(err.error || 'Failed to save quotation');
      }
    } finally {
      setSaving(false);
    }
  };

  const handleQuickStatus = async (q: Quotation, newStatus: QuotationStatus) => {
    const res = await fetch(`/api/quotations/${q.id}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ status: newStatus }),
    });
    if (res.ok) onRefresh();
  };

  const handleDelete = async (id: string) => {
    if (!confirm('Delete this quotation?')) return;
    const res = await fetch(`/api/quotations/${id}`, { method: 'DELETE' });
    if (res.ok) onRefresh();
  };

  return (
    <div className="space-y-6 animate-in fade-in">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-serif font-bold text-white flex items-center gap-2">
            <FileText className="w-6 h-6 text-amber-400" />
            <span>Quotation Management &amp; PDF Generator</span>
          </h1>
          <p className="text-xs text-slate-400">
            Prepare itemized quotations, apply taxes/discounts, track customer responses, and export downloadable PDFs
          </p>
        </div>

        <button
          type="button"
          onClick={openNewBlank}
          className="px-4 py-2.5 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold text-xs uppercase tracking-wider flex items-center gap-1.5"
        >
          <Plus className="w-4 h-4" />
          <span>New Quotation</span>
        </button>
      </div>

      {/* Quotation Builder Drawer/Card */}
      {showBuilder && (
        <div className="bg-slate-900 border-2 border-amber-500/40 rounded-3xl p-6 sm:p-8 space-y-6 shadow-2xl">
          <div className="flex justify-between items-center border-b border-slate-800 pb-4">
            <h2 className="text-lg font-serif font-bold text-white">
              {editingId ? 'Edit Quotation' : 'Create Customized Quotation'}
            </h2>
            <button
              type="button"
              onClick={() => {
                setShowBuilder(false);
                onClearDraftEnquiry();
              }}
              className="p-2 rounded-xl bg-slate-800 text-slate-300"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <label className="block text-[11px] font-semibold text-slate-400 uppercase mb-1">
                Link Enquiry (Optional)
              </label>
              <select
                value={enquiryId}
                onChange={(e) => {
                  const id = e.target.value;
                  setEnquiryId(id);
                  const found = enquiries.find((x) => x.id === id);
                  if (found) {
                    setCustomerName(found.customerName);
                    setCustomerPhone(found.customerPhone);
                    setCustomerEmail(found.customerEmail || '');
                    setEventCategory(found.eventCategory);
                    setEventDate(found.preferredDate || '');
                    setGuestCount(String(found.guestCount || 300));
                    setLocation(found.preferredLocation || '');
                    setHallName(found.hallName || '');
                  }
                }}
                className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3 py-2 text-xs text-white"
              >
                <option value="">Standalone Quotation</option>
                {enquiries.map((e) => (
                  <option key={e.id} value={e.id}>
                    {e.enquiryNumber} — {e.customerName} ({e.eventCategory})
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-[11px] font-semibold text-slate-400 uppercase mb-1">
                Customer Name *
              </label>
              <input
                type="text"
                value={customerName}
                onChange={(e) => setCustomerName(e.target.value)}
                className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3 py-2 text-xs text-white"
              />
            </div>
            <div>
              <label className="block text-[11px] font-semibold text-slate-400 uppercase mb-1">
                Mobile Phone *
              </label>
              <input
                type="text"
                value={customerPhone}
                onChange={(e) => setCustomerPhone(e.target.value)}
                className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3 py-2 text-xs text-white"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
            <div>
              <label className="block text-[11px] font-semibold text-slate-400 uppercase mb-1">
                Event Category
              </label>
              <input
                type="text"
                value={eventCategory}
                onChange={(e) => setEventCategory(e.target.value)}
                className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3 py-2 text-xs text-white"
              />
            </div>
            <div>
              <label className="block text-[11px] font-semibold text-slate-400 uppercase mb-1">
                Event Date
              </label>
              <input
                type="date"
                value={eventDate}
                onChange={(e) => setEventDate(e.target.value)}
                className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3 py-2 text-xs text-white [color-scheme:dark]"
              />
            </div>
            <div>
              <label className="block text-[11px] font-semibold text-slate-400 uppercase mb-1">
                Guest Count
              </label>
              <input
                type="number"
                value={guestCount}
                onChange={(e) => setGuestCount(e.target.value)}
                className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3 py-2 text-xs text-white"
              />
            </div>
            <div>
              <label className="block text-[11px] font-semibold text-slate-400 uppercase mb-1">
                Valid Till
              </label>
              <input
                type="date"
                value={validTill}
                onChange={(e) => setValidTill(e.target.value)}
                className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3 py-2 text-xs text-white [color-scheme:dark]"
              />
            </div>
          </div>

          {/* Line Items */}
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <h3 className="text-xs font-bold uppercase tracking-wider text-amber-400">
                Service-Wise Line Items
              </h3>
              <button
                type="button"
                onClick={() =>
                  setLineItems([
                    ...lineItems,
                    {
                      id: 'li-' + Date.now(),
                      title: '',
                      category: 'Service',
                      quantity: 1,
                      unitPrice: 0,
                      total: 0,
                    },
                  ])
                }
                className="px-3 py-1 rounded-lg bg-slate-800 hover:bg-slate-700 text-xs text-amber-300 font-semibold"
              >
                + Add Line Item
              </button>
            </div>

            {lineItems.map((item, idx) => (
              <div
                key={item.id}
                className="grid grid-cols-12 gap-2 items-center bg-slate-950 p-3 rounded-xl border border-slate-800"
              >
                <input
                  type="text"
                  placeholder="Service Title"
                  value={item.title}
                  onChange={(e) => updateLineItem(idx, { title: e.target.value })}
                  className="col-span-12 sm:col-span-5 bg-slate-900 border border-slate-700 rounded-lg px-2.5 py-1.5 text-xs text-white"
                />
                <input
                  type="text"
                  placeholder="Category"
                  value={item.category}
                  onChange={(e) => updateLineItem(idx, { category: e.target.value })}
                  className="col-span-4 sm:col-span-2 bg-slate-900 border border-slate-700 rounded-lg px-2.5 py-1.5 text-xs text-white"
                />
                <input
                  type="number"
                  min="1"
                  value={item.quantity}
                  onChange={(e) => updateLineItem(idx, { quantity: Number(e.target.value) })}
                  className="col-span-3 sm:col-span-1 bg-slate-900 border border-slate-700 rounded-lg px-2 py-1.5 text-xs text-white"
                />
                <input
                  type="number"
                  min="0"
                  placeholder="Unit ₹"
                  value={item.unitPrice}
                  onChange={(e) => updateLineItem(idx, { unitPrice: Number(e.target.value) })}
                  className="col-span-4 sm:col-span-2 bg-slate-900 border border-slate-700 rounded-lg px-2.5 py-1.5 text-xs text-white"
                />
                <div className="col-span-8 sm:col-span-1 text-right font-mono text-xs text-amber-300 font-bold">
                  ₹{item.total.toLocaleString('en-IN')}
                </div>
                <button
                  type="button"
                  onClick={() => setLineItems(lineItems.filter((_, i) => i !== idx))}
                  className="col-span-4 sm:col-span-1 flex justify-end text-slate-500 hover:text-rose-400"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            ))}
          </div>

          {/* Additional Charges */}
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <h3 className="text-xs font-bold uppercase tracking-wider text-slate-300">
                Additional Charges (Optional)
              </h3>
              <button
                type="button"
                onClick={() =>
                  setAdditionalCharges([
                    ...additionalCharges,
                    { id: 'chg-' + Date.now(), label: '', amount: 0 },
                  ])
                }
                className="px-3 py-1 rounded-lg bg-slate-800 hover:bg-slate-700 text-xs text-slate-200"
              >
                + Add Charge
              </button>
            </div>
            {additionalCharges.map((chg, idx) => (
              <div key={chg.id} className="grid grid-cols-12 gap-2 items-center">
                <input
                  type="text"
                  placeholder="Charge Description"
                  value={chg.label}
                  onChange={(e) =>
                    setAdditionalCharges((prev) =>
                      prev.map((c, i) => (i === idx ? { ...c, label: e.target.value } : c))
                    )
                  }
                  className="col-span-7 bg-slate-950 border border-slate-700 rounded-lg px-3 py-1.5 text-xs text-white"
                />
                <input
                  type="number"
                  min="0"
                  value={chg.amount}
                  onChange={(e) =>
                    setAdditionalCharges((prev) =>
                      prev.map((c, i) => (i === idx ? { ...c, amount: Number(e.target.value) } : c))
                    )
                  }
                  className="col-span-4 bg-slate-950 border border-slate-700 rounded-lg px-3 py-1.5 text-xs text-white"
                />
                <button
                  type="button"
                  onClick={() =>
                    setAdditionalCharges(additionalCharges.filter((_, i) => i !== idx))
                  }
                  className="col-span-1 text-slate-500 hover:text-rose-400 flex justify-end"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            ))}
          </div>

          {/* Discounts, Taxes & Summary */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-2 border-t border-slate-800">
            <div>
              <label className="block text-[11px] font-semibold text-slate-400 uppercase mb-1">
                Discount (INR)
              </label>
              <input
                type="number"
                min="0"
                value={discountAmount}
                onChange={(e) => setDiscountAmount(e.target.value)}
                className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3 py-2 text-xs text-white"
              />
            </div>
            <div>
              <label className="block text-[11px] font-semibold text-slate-400 uppercase mb-1">
                Discount Note
              </label>
              <input
                type="text"
                value={discountNote}
                onChange={(e) => setDiscountNote(e.target.value)}
                placeholder="e.g. Seasonal Discount"
                className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3 py-2 text-xs text-white"
              />
            </div>
            <div>
              <label className="block text-[11px] font-semibold text-slate-400 uppercase mb-1">
                Tax / GST (%)
              </label>
              <input
                type="number"
                min="0"
                max="28"
                value={taxPercent}
                onChange={(e) => setTaxPercent(e.target.value)}
                className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3 py-2 text-xs text-white"
              />
            </div>
          </div>

          <div>
            <label className="block text-[11px] font-semibold text-slate-400 uppercase mb-1">
              Terms &amp; Conditions
            </label>
            <textarea
              rows={3}
              value={termsAndConditions}
              onChange={(e) => setTermsAndConditions(e.target.value)}
              className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3 py-2 text-xs text-white"
            />
          </div>

          {/* Totals Box */}
          <div className="p-4 rounded-2xl bg-slate-950 border border-amber-500/30 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="text-xs text-slate-300 space-y-1">
              <div>
                Subtotal: <strong>₹{subtotal.toLocaleString('en-IN')}</strong> • Discount:{' '}
                <strong>₹{disc.toLocaleString('en-IN')}</strong> • Tax ({taxPct}%):{' '}
                <strong>₹{taxAmount.toLocaleString('en-IN')}</strong>
              </div>
              <div className="text-lg font-serif font-bold text-amber-400">
                Final Estimated Total: ₹{finalAmount.toLocaleString('en-IN')}
              </div>
            </div>

            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() => handleSaveQuotation('DRAFT')}
                disabled={saving}
                className="px-4 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-white text-xs font-bold"
              >
                Save as Draft
              </button>
              <button
                type="button"
                onClick={() => handleSaveQuotation('SENT')}
                disabled={saving}
                className="px-5 py-2.5 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 text-xs font-bold uppercase flex items-center gap-1.5"
              >
                <Send className="w-3.5 h-3.5" />
                <span>{saving ? 'Saving...' : 'Save & Mark Sent'}</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Quotations List */}
      <div className="space-y-3">
        {quotations.map((q) => (
          <div
            key={q.id}
            className="p-5 rounded-2xl bg-slate-900 border border-slate-800 flex flex-col lg:flex-row lg:items-center justify-between gap-4"
          >
            <div className="space-y-1.5">
              <div className="flex flex-wrap items-center gap-2">
                <span className="font-mono font-bold text-amber-400 text-sm">
                  {q.quotationNumber}
                </span>
                <span
                  className={`text-[10px] font-bold px-2.5 py-0.5 rounded-full uppercase ${
                    q.status === 'APPROVED'
                      ? 'bg-emerald-950 text-emerald-300 border border-emerald-500/30'
                      : q.status === 'SENT'
                      ? 'bg-amber-950 text-amber-300 border border-amber-500/30'
                      : q.status === 'REJECTED'
                      ? 'bg-rose-950 text-rose-300 border border-rose-500/30'
                      : 'bg-slate-800 text-slate-300'
                  }`}
                >
                  {q.status}
                </span>
                <span className="text-[11px] text-slate-400">Valid Till: {q.validTill}</span>
              </div>
              <div className="font-serif font-bold text-base text-white">
                {q.customerName} — {q.eventCategory}
              </div>
              <div className="text-xs text-slate-400">
                {q.customerPhone} • {q.lineItems.length} line items • Final Estimate:{' '}
                <strong className="text-amber-300">
                  ₹{q.finalAmount.toLocaleString('en-IN')}
                </strong>
              </div>
              {q.customerFeedback && (
                <div className="text-[11px] text-emerald-300 italic">
                  Customer Response: &ldquo;{q.customerFeedback}&rdquo;
                </div>
              )}
            </div>

            <div className="flex flex-wrap items-center gap-2 shrink-0">
              {q.status === 'DRAFT' && (
                <button
                  type="button"
                  onClick={() => handleQuickStatus(q, 'SENT')}
                  className="px-3 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold flex items-center gap-1"
                >
                  <CheckCircle2 className="w-3.5 h-3.5" />
                  <span>Mark Sent</span>
                </button>
              )}
              <button
                type="button"
                onClick={() => openEditQuotation(q)}
                className="px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-xs text-white flex items-center gap-1"
              >
                <Edit className="w-3.5 h-3.5 text-amber-400" />
                <span>Edit</span>
              </button>
              <button
                type="button"
                onClick={() => downloadQuotationPdf(q, settings)}
                className="px-3 py-1.5 rounded-lg bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold text-xs flex items-center gap-1"
              >
                <Download className="w-3.5 h-3.5" />
                <span>PDF</span>
              </button>
              <button
                type="button"
                onClick={() => handleDelete(q.id)}
                className="p-1.5 rounded-lg bg-slate-950 border border-slate-800 text-slate-400 hover:text-rose-400"
              >
                <Trash2 className="w-4 h-4" />
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
