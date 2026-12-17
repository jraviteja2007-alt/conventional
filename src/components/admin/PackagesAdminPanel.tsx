'use client';

import React, { useState } from 'react';
import { Plus, Edit, Trash2, Building2, ClipboardList } from 'lucide-react';
import { EventCategory, EventPackage, Hall, Package } from '@/types';

interface PackagesAdminPanelProps {
  hallPackages: Package[];
  eventPackages: EventPackage[];
  halls: Hall[];
  eventCategories: EventCategory[];
  onRefresh: () => void;
}

export default function PackagesAdminPanel({
  hallPackages,
  eventPackages,
  halls,
  eventCategories,
  onRefresh,
}: PackagesAdminPanelProps) {
  const [subTab, setSubTab] = useState<'HALL' | 'EVENT'>('EVENT');

  // Event Package Form
  const [editingEp, setEditingEp] = useState<EventPackage | null>(null);
  const [epName, setEpName] = useState('');
  const [epCategoryId, setEpCategoryId] = useState(eventCategories[0]?.id || 'ecat-weddings');
  const [epBadge, setEpBadge] = useState('');
  const [epDesc, setEpDesc] = useState('');
  const [epPricingType, setEpPricingType] = useState<'FIXED' | 'CUSTOM_QUOTE'>('CUSTOM_QUOTE');
  const [epPrice, setEpPrice] = useState('');
  const [epServicesText, setEpServicesText] = useState('');
  const [epAddonsText, setEpAddonsText] = useState('');

  // Hall Package Form
  const [editingHp, setEditingHp] = useState<Package | null>(null);
  const [hpName, setHpName] = useState('');
  const [hpBadge, setHpBadge] = useState('');
  const [hpPrice, setHpPrice] = useState('65000');
  const [hpHallId, setHpHallId] = useState(halls[0]?.id || 'hall-grand-kalyana');
  const [hpDuration, setHpDuration] = useState<'Morning' | 'Evening' | 'Full Day'>('Full Day');
  const [hpGuests, setHpGuests] = useState('500');
  const [hpDesc, setHpDesc] = useState('');
  const [hpServicesText, setHpServicesText] = useState('');

  const resetEpForm = () => {
    setEditingEp(null);
    setEpName('');
    setEpBadge('');
    setEpDesc('');
    setEpPricingType('CUSTOM_QUOTE');
    setEpPrice('');
    setEpServicesText('');
    setEpAddonsText('');
  };

  const resetHpForm = () => {
    setEditingHp(null);
    setHpName('');
    setHpBadge('');
    setHpPrice('65000');
    setHpDesc('');
    setHpServicesText('');
  };

  const handleSaveEventPackage = async (e: React.FormEvent) => {
    e.preventDefault();
    const cat = eventCategories.find((c) => c.id === epCategoryId);
    const payload = {
      name: epName,
      eventCategoryId: epCategoryId,
      eventCategoryName: cat?.title || 'Custom Events',
      badge: epBadge,
      description: epDesc,
      pricingType: epPricingType,
      price: epPricingType === 'FIXED' && epPrice ? Number(epPrice) : undefined,
      includedServices: epServicesText
        .split('\n')
        .map((s) => s.trim())
        .filter(Boolean),
      optionalAddons: epAddonsText
        .split('\n')
        .map((s) => s.trim())
        .filter(Boolean),
      isActive: editingEp ? editingEp.isActive : true,
    };

    const url = editingEp ? `/api/event-packages/${editingEp.id}` : '/api/event-packages';
    const method = editingEp ? 'PUT' : 'POST';
    const res = await fetch(url, {
      method,
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });
    if (res.ok) {
      resetEpForm();
      onRefresh();
    }
  };

  const toggleEventPkgActive = async (ep: EventPackage) => {
    const res = await fetch(`/api/event-packages/${ep.id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ isActive: !ep.isActive }),
    });
    if (res.ok) onRefresh();
  };

  const deleteEventPkg = async (id: string) => {
    if (!confirm('Delete this event package?')) return;
    const res = await fetch(`/api/event-packages/${id}`, { method: 'DELETE' });
    if (res.ok) onRefresh();
  };

  const handleSaveHallPackage = async (e: React.FormEvent) => {
    e.preventDefault();
    const hall = halls.find((h) => h.id === hpHallId);
    const payload = {
      name: hpName,
      badge: hpBadge,
      description: hpDesc,
      price: Number(hpPrice) || 0,
      hallId: hpHallId,
      hallName: hall?.name || 'Convention Hall',
      duration: hpDuration,
      guestCapacity: Number(hpGuests) || 500,
      includedServices: hpServicesText
        .split('\n')
        .map((s) => s.trim())
        .filter(Boolean),
      isActive: editingHp ? editingHp.isActive !== false : true,
    };

    const url = editingHp ? `/api/packages/${editingHp.id}` : '/api/packages';
    const method = editingHp ? 'PUT' : 'POST';
    const res = await fetch(url, {
      method,
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });
    if (res.ok) {
      resetHpForm();
      onRefresh();
    }
  };

  const deleteHallPkg = async (id: string) => {
    if (!confirm('Delete this hall package?')) return;
    const res = await fetch(`/api/packages/${id}`, { method: 'DELETE' });
    if (res.ok) onRefresh();
  };

  return (
    <div className="space-y-6 animate-in fade-in">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-serif font-bold text-[#142347]">
            Convention Hall &amp; Event Packages
          </h1>
          <p className="text-xs text-[#625565]">
            Manage both Convention Hall rental packages and configurable Event Management packages
          </p>
        </div>

        <div className="inline-flex p-1 rounded-xl bg-white border border-[#E8BFC6]">
          <button
            type="button"
            onClick={() => setSubTab('EVENT')}
            className={`px-4 py-2 rounded-lg text-xs font-bold flex items-center gap-1.5 ${
              subTab === 'EVENT' ? 'bg-[#F0B4BE] text-[#142347]' : 'text-[#364468]'
            }`}
          >
            <ClipboardList className="w-3.5 h-3.5" />
            <span>Event Packages ({eventPackages.length})</span>
          </button>
          <button
            type="button"
            onClick={() => setSubTab('HALL')}
            className={`px-4 py-2 rounded-lg text-xs font-bold flex items-center gap-1.5 ${
              subTab === 'HALL' ? 'bg-[#F0B4BE] text-[#142347]' : 'text-[#364468]'
            }`}
          >
            <Building2 className="w-3.5 h-3.5" />
            <span>Hall Packages ({hallPackages.length})</span>
          </button>
        </div>
      </div>

      {/* EVENT MANAGEMENT PACKAGES */}
      {subTab === 'EVENT' && (
        <div className="space-y-6">
          <form
            onSubmit={handleSaveEventPackage}
            className="p-6 rounded-3xl bg-white border border-[#E8BFC6] space-y-4"
          >
            <div className="flex justify-between items-center">
              <h3 className="font-serif font-bold text-base text-[#142347]">
                {editingEp ? `Edit Event Package: ${editingEp.name}` : 'Create Event Management Package'}
              </h3>
              {editingEp && (
                <button
                  type="button"
                  onClick={resetEpForm}
                  className="text-xs text-[#9E4554] underline"
                >
                  Cancel Edit
                </button>
              )}
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <input
                id="admin-ep-name"
                name="epName"
                aria-label="Event Package Name"
                type="text"
                required
                placeholder="Package Name"
                value={epName}
                onChange={(e) => setEpName(e.target.value)}
                className="bg-[#FDF2F4] border border-[#DFB0B8] rounded-xl px-3 py-2 text-xs text-[#142347]"
              />
              <select
                id="admin-ep-category"
                name="epCategoryId"
                aria-label="Event Package Category"
                value={epCategoryId}
                onChange={(e) => setEpCategoryId(e.target.value)}
                className="bg-[#FDF2F4] border border-[#DFB0B8] rounded-xl px-3 py-2 text-xs text-[#142347]"
              >
                {eventCategories.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.title}
                  </option>
                ))}
              </select>
              <input
                id="admin-ep-badge"
                name="epBadge"
                aria-label="Event Package Badge"
                type="text"
                placeholder="Badge (e.g. Customizable)"
                value={epBadge}
                onChange={(e) => setEpBadge(e.target.value)}
                className="bg-[#FDF2F4] border border-[#DFB0B8] rounded-xl px-3 py-2 text-xs text-[#142347]"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <select
                id="admin-ep-pricing-type"
                name="epPricingType"
                aria-label="Event Package Pricing Type"
                value={epPricingType}
                onChange={(e) => setEpPricingType(e.target.value as 'FIXED' | 'CUSTOM_QUOTE')}
                className="bg-[#FDF2F4] border border-[#DFB0B8] rounded-xl px-3 py-2 text-xs text-[#142347]"
              >
                <option value="CUSTOM_QUOTE">Custom Quotation (Recommended)</option>
                <option value="FIXED">Fixed Starting Price</option>
              </select>

              {epPricingType === 'FIXED' && (
                <input
                  id="admin-ep-price"
                  name="epPrice"
                  aria-label="Starting Price in INR"
                  type="number"
                  placeholder="Starting Price (INR)"
                  value={epPrice}
                  onChange={(e) => setEpPrice(e.target.value)}
                  className="bg-[#FDF2F4] border border-[#DFB0B8] rounded-xl px-3 py-2 text-xs text-[#142347]"
                />
              )}
            </div>

            <textarea
              id="admin-ep-desc"
              name="epDesc"
              aria-label="Event Package Description"
              rows={2}
              placeholder="Description"
              value={epDesc}
              onChange={(e) => setEpDesc(e.target.value)}
              className="w-full bg-[#FDF2F4] border border-[#DFB0B8] rounded-xl px-3 py-2 text-xs text-[#142347]"
            />

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <textarea
                id="admin-ep-services"
                name="epServicesText"
                aria-label="Included Services"
                rows={3}
                placeholder="Included Services (one per line)"
                value={epServicesText}
                onChange={(e) => setEpServicesText(e.target.value)}
                className="bg-[#FDF2F4] border border-[#DFB0B8] rounded-xl px-3 py-2 text-xs text-[#142347]"
              />
              <textarea
                id="admin-ep-addons"
                name="epAddonsText"
                aria-label="Optional Add-ons"
                rows={3}
                placeholder="Optional Add-ons (one per line)"
                value={epAddonsText}
                onChange={(e) => setEpAddonsText(e.target.value)}
                className="bg-[#FDF2F4] border border-[#DFB0B8] rounded-xl px-3 py-2 text-xs text-[#142347]"
              />
            </div>

            <button
              type="submit"
              className="px-5 py-2.5 rounded-xl bg-[#F0B4BE] hover:bg-[#E7A3AD] text-[#142347] font-bold text-xs uppercase flex items-center gap-1.5"
            >
              <Plus className="w-4 h-4" />
              <span>{editingEp ? 'Update Event Package' : 'Create Event Package'}</span>
            </button>
          </form>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {eventPackages.map((ep) => (
              <div
                key={ep.id}
                className={`p-5 rounded-2xl bg-white border space-y-3 ${
                  ep.isActive ? 'border-[#E8BFC6]' : 'border-[#F0D2D8] opacity-60'
                }`}
              >
                <div className="flex justify-between items-start">
                  <div>
                    <span className="text-[10px] font-bold text-rose-700 uppercase">
                      {ep.eventCategoryName}
                    </span>
                    <h4 className="font-serif font-bold text-base text-[#142347]">{ep.name}</h4>
                  </div>
                  <button
                    type="button"
                    onClick={() => toggleEventPkgActive(ep)}
                    className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold ${
                      ep.isActive ? 'bg-emerald-50 text-emerald-800' : 'bg-[#F8DCE1] text-[#625565]'
                    }`}
                  >
                    {ep.isActive ? 'Active' : 'Inactive'}
                  </button>
                </div>

                <div className="text-sm font-bold text-[#9E4554]">
                  {ep.pricingType === 'FIXED' && ep.price
                    ? `₹${ep.price.toLocaleString('en-IN')}`
                    : 'Custom Quotation'}
                </div>
                <p className="text-xs text-[#625565]">{ep.description}</p>

                <div className="flex gap-2 pt-2 border-t border-[#E8BFC6]">
                  <button
                    type="button"
                    onClick={() => {
                      setEditingEp(ep);
                      setEpName(ep.name);
                      setEpCategoryId(ep.eventCategoryId);
                      setEpBadge(ep.badge || '');
                      setEpDesc(ep.description);
                      setEpPricingType(ep.pricingType);
                      setEpPrice(ep.price ? String(ep.price) : '');
                      setEpServicesText(ep.includedServices.join('\n'));
                      setEpAddonsText(ep.optionalAddons.join('\n'));
                    }}
                    className="flex-1 py-1.5 rounded-lg bg-[#F8DCE1] hover:bg-[#F2C6CE] text-xs text-[#A64857] font-semibold flex items-center justify-center gap-1"
                  >
                    <Edit className="w-3.5 h-3.5" />
                    <span>Edit</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => deleteEventPkg(ep.id)}
                    className="p-1.5 rounded-lg bg-[#FDF2F4] border border-[#E8BFC6] text-[#625565] hover:text-rose-700"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* HALL PACKAGES */}
      {subTab === 'HALL' && (
        <div className="space-y-6">
          <form
            onSubmit={handleSaveHallPackage}
            className="p-6 rounded-3xl bg-white border border-[#E8BFC6] space-y-4"
          >
            <div className="flex justify-between items-center">
              <h3 className="font-serif font-bold text-base text-[#142347]">
                {editingHp ? `Edit Hall Package: ${editingHp.name}` : 'Add Convention Hall Package'}
              </h3>
              {editingHp && (
                <button
                  type="button"
                  onClick={resetHpForm}
                  className="text-xs text-[#9E4554] underline"
                >
                  Cancel Edit
                </button>
              )}
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <input
                id="admin-hp-name"
                name="hpName"
                aria-label="Hall Package Name"
                type="text"
                required
                placeholder="Package Name"
                value={hpName}
                onChange={(e) => setHpName(e.target.value)}
                className="bg-[#FDF2F4] border border-[#DFB0B8] rounded-xl px-3 py-2 text-xs text-[#142347]"
              />
              <input
                id="admin-hp-price"
                name="hpPrice"
                aria-label="Hall Package Price"
                type="number"
                required
                placeholder="Price (INR)"
                value={hpPrice}
                onChange={(e) => setHpPrice(e.target.value)}
                className="bg-[#FDF2F4] border border-[#DFB0B8] rounded-xl px-3 py-2 text-xs text-[#142347]"
              />
              <select
                id="admin-hp-hall"
                name="hpHallId"
                aria-label="Hall Package Hall"
                value={hpHallId}
                onChange={(e) => setHpHallId(e.target.value)}
                className="bg-[#FDF2F4] border border-[#DFB0B8] rounded-xl px-3 py-2 text-xs text-[#142347]"
              >
                {halls.map((h) => (
                  <option key={h.id} value={h.id}>
                    {h.name}
                  </option>
                ))}
              </select>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <select
                id="admin-hp-duration"
                name="hpDuration"
                aria-label="Hall Package Duration"
                value={hpDuration}
                onChange={(e) => setHpDuration(e.target.value as any)}
                className="bg-[#FDF2F4] border border-[#DFB0B8] rounded-xl px-3 py-2 text-xs text-[#142347]"
              >
                <option value="Full Day">Full Day</option>
                <option value="Morning">Morning</option>
                <option value="Evening">Evening</option>
              </select>
              <input
                id="admin-hp-guests"
                name="hpGuests"
                aria-label="Hall Package Guest Capacity"
                type="number"
                placeholder="Guest Capacity"
                value={hpGuests}
                onChange={(e) => setHpGuests(e.target.value)}
                className="bg-[#FDF2F4] border border-[#DFB0B8] rounded-xl px-3 py-2 text-xs text-[#142347]"
              />
              <input
                id="admin-hp-badge"
                name="hpBadge"
                aria-label="Hall Package Badge"
                type="text"
                placeholder="Badge (e.g. Most Popular)"
                value={hpBadge}
                onChange={(e) => setHpBadge(e.target.value)}
                className="bg-[#FDF2F4] border border-[#DFB0B8] rounded-xl px-3 py-2 text-xs text-[#142347]"
              />
            </div>

            <textarea
              id="admin-hp-desc"
              name="hpDesc"
              aria-label="Hall Package Description"
              rows={2}
              placeholder="Package Description"
              value={hpDesc}
              onChange={(e) => setHpDesc(e.target.value)}
              className="w-full bg-[#FDF2F4] border border-[#DFB0B8] rounded-xl px-3 py-2 text-xs text-[#142347]"
            />
            <textarea
              id="admin-hp-services"
              name="hpServicesText"
              aria-label="Included Hall Services"
              rows={3}
              placeholder="Included Hall Services (one per line)"
              value={hpServicesText}
              onChange={(e) => setHpServicesText(e.target.value)}
              className="w-full bg-[#FDF2F4] border border-[#DFB0B8] rounded-xl px-3 py-2 text-xs text-[#142347]"
            />

            <button
              type="submit"
              className="px-5 py-2.5 rounded-xl bg-[#F0B4BE] hover:bg-[#E7A3AD] text-[#142347] font-bold text-xs uppercase flex items-center gap-1.5"
            >
              <Plus className="w-4 h-4" />
              <span>{editingHp ? 'Update Hall Package' : 'Add Hall Package'}</span>
            </button>
          </form>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {hallPackages.map((pkg) => (
              <div
                key={pkg.id}
                className="p-5 rounded-2xl bg-white border border-[#E8BFC6] space-y-3"
              >
                <div className="flex justify-between items-start">
                  <div>
                    <span className="text-[10px] font-bold text-[#9E4554] uppercase">
                      {pkg.badge || 'Hall Package'}
                    </span>
                    <h4 className="font-serif font-bold text-base text-[#142347]">{pkg.name}</h4>
                  </div>
                  <div className="text-lg font-serif font-bold text-[#9E4554]">
                    ₹{pkg.price.toLocaleString('en-IN')}
                  </div>
                </div>
                <p className="text-xs text-[#625565]">{pkg.description}</p>
                <div className="flex gap-2 pt-2 border-t border-[#E8BFC6]">
                  <button
                    type="button"
                    onClick={() => {
                      setEditingHp(pkg);
                      setHpName(pkg.name);
                      setHpBadge(pkg.badge || '');
                      setHpPrice(String(pkg.price));
                      setHpHallId(pkg.hallId);
                      setHpDuration(pkg.duration);
                      setHpGuests(String(pkg.guestCapacity));
                      setHpDesc(pkg.description);
                      setHpServicesText(pkg.includedServices.join('\n'));
                    }}
                    className="flex-1 py-1.5 rounded-lg bg-[#F8DCE1] hover:bg-[#F2C6CE] text-xs text-[#A64857] font-semibold flex items-center justify-center gap-1"
                  >
                    <Edit className="w-3.5 h-3.5" />
                    <span>Edit</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => deleteHallPkg(pkg.id)}
                    className="p-1.5 rounded-lg bg-[#FDF2F4] border border-[#E8BFC6] text-[#625565] hover:text-rose-700"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
