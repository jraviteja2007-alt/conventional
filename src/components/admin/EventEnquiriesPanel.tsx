'use client';

import React, { useState } from 'react';
import {
  Phone,
  MessageCircle,
  FileText,
  Trash2,
  CheckCircle2,
  Save,
  X,
  ClipboardList,
} from 'lucide-react';
import { EventEnquiry, EventEnquiryStatus } from '@/types';

interface EventEnquiriesPanelProps {
  enquiries: EventEnquiry[];
  onRefresh: () => void;
  onCreateQuotationFromEnquiry: (enquiry: EventEnquiry) => void;
}

const STATUS_OPTIONS: EventEnquiryStatus[] = [
  'NEW',
  'CONTACTED',
  'DISCUSSION',
  'QUOTATION_SENT',
  'APPROVED',
  'REJECTED',
  'COMPLETED',
];

export default function EventEnquiriesPanel({
  enquiries,
  onRefresh,
  onCreateQuotationFromEnquiry,
}: EventEnquiriesPanelProps) {
  const [statusFilter, setStatusFilter] = useState<string>('ALL');
  const [search, setSearch] = useState('');
  const [selected, setSelected] = useState<EventEnquiry | null>(null);
  const [notesInput, setNotesInput] = useState('');
  const [statusInput, setStatusInput] = useState<EventEnquiryStatus>('NEW');
  const [saving, setSaving] = useState(false);

  const filtered = enquiries.filter((e) => {
    if (statusFilter !== 'ALL' && e.status !== statusFilter) return false;
    if (search.trim()) {
      const q = search.toLowerCase();
      return (
        e.customerName.toLowerCase().includes(q) ||
        e.customerPhone.includes(q) ||
        e.enquiryNumber.toLowerCase().includes(q) ||
        e.eventCategory.toLowerCase().includes(q)
      );
    }
    return true;
  });

  const openDetail = (enq: EventEnquiry) => {
    setSelected(enq);
    setNotesInput(enq.internalNotes || '');
    setStatusInput(enq.status);
  };

  const handleSaveDetail = async () => {
    if (!selected) return;
    setSaving(true);
    try {
      const res = await fetch(`/api/event-enquiries/${selected.id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          status: statusInput,
          internalNotes: notesInput,
        }),
      });
      if (res.ok) {
        const updated = await res.json();
        setSelected(updated);
        onRefresh();
      }
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm('Delete this event enquiry?')) return;
    const res = await fetch(`/api/event-enquiries/${id}`, { method: 'DELETE' });
    if (res.ok) {
      if (selected?.id === id) setSelected(null);
      onRefresh();
    }
  };

  return (
    <div className="space-y-6 animate-in fade-in">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-serif font-bold text-[#142347] flex items-center gap-2">
            <ClipboardList className="w-6 h-6 text-[#9E4554]" />
            <span>Event Enquiries &amp; Lead Management</span>
          </h1>
          <p className="text-xs text-[#625565]">
            Track event management enquiries, internal notes, status pipeline, and generate quotations
          </p>
        </div>
      </div>

      {/* Filters */}
      <div className="bg-white border border-[#E8BFC6] rounded-2xl p-4 space-y-3">
        <div className="flex flex-col sm:flex-row gap-3">
          <input
            id="admin-enquiry-search"
            name="enquirySearch"
            aria-label="Search event enquiries"
            type="text"
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by customer, phone, ref #, or category..."
            className="flex-1 bg-[#FDF2F4] border border-[#DFB0B8] rounded-xl px-3.5 py-2 text-xs text-[#142347] focus:outline-none focus:border-[#142347]"
          />
          <select
            id="admin-enquiry-status-filter"
            name="enquiryStatusFilter"
            aria-label="Filter enquiries by status"
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="bg-[#FDF2F4] border border-[#DFB0B8] rounded-xl px-3.5 py-2 text-xs text-[#142347] focus:outline-none"
          >
            <option value="ALL">All Statuses ({enquiries.length})</option>
            {STATUS_OPTIONS.map((st) => (
              <option key={st} value={st}>
                {st.replace('_', ' ')} ({enquiries.filter((e) => e.status === st).length})
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Enquiry Cards */}
      {filtered.length === 0 ? (
        <div className="p-10 rounded-3xl bg-[#FFF8F9] border border-[#E8BFC6] text-center text-xs text-[#625565]">
          No event enquiries matching your filters.
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {filtered.map((enq) => (
            <div
              key={enq.id}
              className="p-5 rounded-2xl bg-white border border-[#E8BFC6] flex flex-col justify-between space-y-4"
            >
              <div className="space-y-2">
                <div className="flex items-center justify-between gap-2">
                  <span className="font-mono text-[11px] font-bold text-[#9E4554]">
                    {enq.enquiryNumber}
                  </span>
                  <span
                    className={`text-[10px] font-bold px-2 py-0.5 rounded uppercase ${
                      enq.status === 'NEW'
                        ? 'bg-rose-50 text-rose-800'
                        : enq.status === 'APPROVED' || enq.status === 'COMPLETED'
                        ? 'bg-emerald-50 text-emerald-800'
                        : 'bg-[#FCE8EC] text-[#A64857]'
                    }`}
                  >
                    {enq.status.replace('_', ' ')}
                  </span>
                </div>

                <div>
                  <h3 className="font-serif font-bold text-base text-[#142347]">{enq.customerName}</h3>
                  <div className="text-xs text-[#9E4554]">{enq.customerPhone}</div>
                  {enq.customerEmail && (
                    <div className="text-[11px] text-[#625565]">{enq.customerEmail}</div>
                  )}
                </div>

                <div className="text-[11px] text-[#364468] space-y-0.5 pt-1">
                  <div>
                    Category: <strong className="text-[#142347]">{enq.eventCategory}</strong> (
                    {enq.enquiryType.replace('_', ' ')})
                  </div>
                  {enq.preferredDate && <div>Preferred Date: {enq.preferredDate}</div>}
                  {enq.guestCount && <div>Guests: {enq.guestCount}</div>}
                  {enq.preferredLocation && <div>Location: {enq.preferredLocation}</div>}
                  {enq.estimatedBudget && <div>Budget: {enq.estimatedBudget}</div>}
                </div>

                {enq.requiredServiceNames.length > 0 && (
                  <div className="flex flex-wrap gap-1 pt-1">
                    {enq.requiredServiceNames.slice(0, 3).map((s, idx) => (
                      <span
                        key={idx}
                        className="px-2 py-0.5 rounded bg-[#FDF2F4] border border-[#E8BFC6] text-[10px] text-[#364468]"
                      >
                        {s}
                      </span>
                    ))}
                    {enq.requiredServiceNames.length > 3 && (
                      <span className="text-[10px] text-[#9E4554]">
                        +{enq.requiredServiceNames.length - 3} more
                      </span>
                    )}
                  </div>
                )}
              </div>

              <div className="pt-3 border-t border-[#E8BFC6] space-y-2">
                <div className="flex gap-1.5">
                  <button
                    type="button"
                    onClick={() => openDetail(enq)}
                    className="flex-1 py-1.5 rounded-lg bg-[#F8DCE1] hover:bg-[#F2C6CE] text-xs font-semibold text-[#142347]"
                  >
                    Details &amp; Notes
                  </button>
                  <button
                    type="button"
                    onClick={() => onCreateQuotationFromEnquiry(enq)}
                    className="flex-1 py-1.5 rounded-lg bg-[#F0B4BE] hover:bg-[#E7A3AD] text-[#142347] text-xs font-bold flex items-center justify-center gap-1"
                  >
                    <FileText className="w-3.5 h-3.5" />
                    <span>Prepare Quote</span>
                  </button>
                </div>

                <div className="flex items-center justify-between gap-1.5">
                  <a
                    href={`tel:${enq.customerPhone}`}
                    className="flex-1 py-1.5 rounded-lg bg-[#FDF2F4] border border-[#E8BFC6] text-center text-[11px] text-[#364468] hover:text-[#142347] flex items-center justify-center gap-1"
                  >
                    <Phone className="w-3 h-3 text-[#9E4554]" />
                    <span>Call</span>
                  </a>
                  <a
                    href={`https://wa.me/${enq.customerPhone.replace(/\D/g, '')}?text=${encodeURIComponent(
                      `Hello ${enq.customerName}, regarding your Akheel Events enquiry (${enq.enquiryNumber}) for ${enq.eventCategory}.`
                    )}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex-1 py-1.5 rounded-lg bg-emerald-700 hover:bg-emerald-600 text-center text-[11px] font-bold text-white flex items-center justify-center gap-1"
                  >
                    <MessageCircle className="w-3 h-3" />
                    <span>WhatsApp</span>
                  </a>
                  <button
                    type="button"
                    onClick={() => handleDelete(enq.id)}
                    className="p-1.5 rounded-lg bg-[#FDF2F4] border border-[#E8BFC6] text-[#625565] hover:text-rose-700"
                    title="Delete enquiry"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Detail & Status Modal */}
      {selected && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/85 backdrop-blur-md">
          <div className="bg-white border border-[#DFB0B8] rounded-3xl max-w-xl w-full max-h-[90vh] overflow-y-auto p-6 space-y-4">
            <div className="flex justify-between items-center border-b border-[#E8BFC6] pb-3">
              <div>
                <span className="font-mono text-xs text-[#9E4554] font-bold">
                  {selected.enquiryNumber}
                </span>
                <h3 className="font-serif font-bold text-lg text-[#142347]">{selected.customerName}</h3>
              </div>
              <button
                type="button"
                onClick={() => setSelected(null)}
                className="p-2 rounded-xl bg-[#F8DCE1] text-[#364468]"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="text-xs text-[#364468] space-y-2 bg-[#FDF2F4] p-4 rounded-2xl border border-[#E8BFC6]">
              <div>
                <strong>Event:</strong> {selected.eventCategory} ({selected.enquiryType})
              </div>
              <div>
                <strong>Preferred Date:</strong> {selected.preferredDate || 'Flexible'} •{' '}
                <strong>Guests:</strong> {selected.guestCount || 'TBD'}
              </div>
              <div>
                <strong>Location:</strong> {selected.preferredLocation || 'TBD'}
              </div>
              {selected.hallName && (
                <div>
                  <strong>Selected Hall:</strong> {selected.hallName} ({selected.timeSlot})
                </div>
              )}
              {selected.requiredServiceNames.length > 0 && (
                <div>
                  <strong>Requested Services:</strong> {selected.requiredServiceNames.join(', ')}
                </div>
              )}
              <div>
                <strong>Customer Notes:</strong>{' '}
                {selected.additionalRequirements || 'None provided'}
              </div>
              {selected.customerResponse && (
                <div className="text-emerald-800">
                  <strong>Customer Response:</strong> {selected.customerResponse}
                </div>
              )}
            </div>

            <div className="space-y-3">
              <div>
                <label
                  htmlFor="admin-enquiry-detail-status"
                  className="block text-xs font-semibold text-[#364468] uppercase mb-1"
                >
                  Enquiry Status
                </label>
                <select
                  id="admin-enquiry-detail-status"
                  name="enquiryStatus"
                  value={statusInput}
                  onChange={(e) => setStatusInput(e.target.value as EventEnquiryStatus)}
                  className="w-full bg-[#FDF2F4] border border-[#DFB0B8] rounded-xl px-3.5 py-2 text-xs text-[#142347]"
                >
                  {STATUS_OPTIONS.map((st) => (
                    <option key={st} value={st}>
                      {st.replace('_', ' ')}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label
                  htmlFor="admin-enquiry-detail-notes"
                  className="block text-xs font-semibold text-[#364468] uppercase mb-1"
                >
                  Internal Manager Notes
                </label>
                <textarea
                  id="admin-enquiry-detail-notes"
                  name="managerNotes"
                  rows={3}
                  value={notesInput}
                  onChange={(e) => setNotesInput(e.target.value)}
                  placeholder="Record call summary, discussion points, or follow-up actions..."
                  className="w-full bg-[#FDF2F4] border border-[#DFB0B8] rounded-xl px-3.5 py-2 text-xs text-[#142347]"
                />
              </div>
            </div>

            <div className="flex flex-wrap justify-between gap-2 pt-3 border-t border-[#E8BFC6]">
              <button
                type="button"
                onClick={() => {
                  const target = selected;
                  setSelected(null);
                  onCreateQuotationFromEnquiry(target);
                }}
                className="px-4 py-2 rounded-xl bg-[#F8DCE1] hover:bg-[#F2C6CE] text-[#A64857] text-xs font-bold flex items-center gap-1.5"
              >
                <FileText className="w-4 h-4" />
                <span>Create Quotation</span>
              </button>

              <button
                type="button"
                onClick={handleSaveDetail}
                disabled={saving}
                className="px-5 py-2 rounded-xl bg-[#F0B4BE] hover:bg-[#E7A3AD] text-[#142347] font-bold text-xs uppercase flex items-center gap-1.5"
              >
                {saving ? <CheckCircle2 className="w-4 h-4" /> : <Save className="w-4 h-4" />}
                <span>{saving ? 'Saving...' : 'Save Updates'}</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
