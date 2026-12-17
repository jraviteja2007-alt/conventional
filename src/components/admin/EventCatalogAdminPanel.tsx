'use client';

import React, { useState } from 'react';
import {
  Plus,
  Edit,
  Trash2,
  CheckCircle2,
  XCircle,
  Sparkles,
  Layers,
} from 'lucide-react';
import { EventCategory, EventServiceItem } from '@/types';

interface EventCatalogAdminPanelProps {
  categories: EventCategory[];
  services: EventServiceItem[];
  onRefresh: () => void;
}

export default function EventCatalogAdminPanel({
  categories,
  services,
  onRefresh,
}: EventCatalogAdminPanelProps) {
  const [subTab, setSubTab] = useState<'CATEGORIES' | 'SERVICES'>('CATEGORIES');

  // Category Form
  const [editingCat, setEditingCat] = useState<EventCategory | null>(null);
  const [catTitle, setCatTitle] = useState('');
  const [catDesc, setCatDesc] = useState('');
  const [catCover, setCatCover] = useState('/images/hero_mandapam.jpg');
  const [catPrice, setCatPrice] = useState('');
  const [catServiceIds, setCatServiceIds] = useState<string[]>([]);

  // Service Form
  const [editingSrv, setEditingSrv] = useState<EventServiceItem | null>(null);
  const [srvName, setSrvName] = useState('');
  const [srvLabel, setSrvLabel] = useState('Decor');
  const [srvDesc, setSrvDesc] = useState('');
  const [srvRateNote, setSrvRateNote] = useState('');

  const resetCatForm = () => {
    setEditingCat(null);
    setCatTitle('');
    setCatDesc('');
    setCatCover('/images/hero_mandapam.jpg');
    setCatPrice('');
    setCatServiceIds([]);
  };

  const resetSrvForm = () => {
    setEditingSrv(null);
    setSrvName('');
    setSrvLabel('Decor');
    setSrvDesc('');
    setSrvRateNote('');
  };

  const handleSaveCategory = async (e: React.FormEvent) => {
    e.preventDefault();
    const payload = {
      title: catTitle,
      description: catDesc,
      coverImage: catCover,
      startingPrice: catPrice ? Number(catPrice) : undefined,
      availableServiceIds: catServiceIds,
      isActive: editingCat ? editingCat.isActive : true,
    };

    const url = editingCat ? `/api/event-categories/${editingCat.id}` : '/api/event-categories';
    const method = editingCat ? 'PUT' : 'POST';
    const res = await fetch(url, {
      method,
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });
    if (res.ok) {
      resetCatForm();
      onRefresh();
    }
  };

  const toggleCategoryActive = async (cat: EventCategory) => {
    const res = await fetch(`/api/event-categories/${cat.id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ isActive: !cat.isActive }),
    });
    if (res.ok) onRefresh();
  };

  const deleteCategory = async (id: string) => {
    if (!confirm('Delete this event category?')) return;
    const res = await fetch(`/api/event-categories/${id}`, { method: 'DELETE' });
    if (res.ok) onRefresh();
  };

  const handleSaveService = async (e: React.FormEvent) => {
    e.preventDefault();
    const payload = {
      name: srvName,
      categoryLabel: srvLabel,
      description: srvDesc,
      estimatedRateNote: srvRateNote,
      isActive: editingSrv ? editingSrv.isActive : true,
    };

    const url = editingSrv ? `/api/event-services/${editingSrv.id}` : '/api/event-services';
    const method = editingSrv ? 'PUT' : 'POST';
    const res = await fetch(url, {
      method,
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });
    if (res.ok) {
      resetSrvForm();
      onRefresh();
    }
  };

  const toggleServiceActive = async (srv: EventServiceItem) => {
    const res = await fetch(`/api/event-services/${srv.id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ isActive: !srv.isActive }),
    });
    if (res.ok) onRefresh();
  };

  const deleteService = async (id: string) => {
    if (!confirm('Remove this event service?')) return;
    const res = await fetch(`/api/event-services/${id}`, { method: 'DELETE' });
    if (res.ok) onRefresh();
  };

  return (
    <div className="space-y-6 animate-in fade-in">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-serif font-bold text-[#142347] flex items-center gap-2">
            <Layers className="w-6 h-6 text-[#9E4554]" />
            <span>Event Categories &amp; Service Catalogue</span>
          </h1>
          <p className="text-xs text-[#625565]">
            Activate, deactivate, add, edit, or remove event categories and event management services
          </p>
        </div>

        <div className="inline-flex p-1 rounded-xl bg-white border border-[#E8BFC6]">
          <button
            type="button"
            onClick={() => setSubTab('CATEGORIES')}
            className={`px-4 py-2 rounded-lg text-xs font-bold ${
              subTab === 'CATEGORIES' ? 'bg-[#F0B4BE] text-[#142347]' : 'text-[#364468]'
            }`}
          >
            Event Categories ({categories.length})
          </button>
          <button
            type="button"
            onClick={() => setSubTab('SERVICES')}
            className={`px-4 py-2 rounded-lg text-xs font-bold ${
              subTab === 'SERVICES' ? 'bg-[#F0B4BE] text-[#142347]' : 'text-[#364468]'
            }`}
          >
            Service Catalogue ({services.length})
          </button>
        </div>
      </div>

      {/* EVENT CATEGORIES */}
      {subTab === 'CATEGORIES' && (
        <div className="space-y-6">
          <form
            onSubmit={handleSaveCategory}
            className="p-6 rounded-3xl bg-white border border-[#E8BFC6] space-y-4"
          >
            <div className="flex justify-between items-center">
              <h3 className="font-serif font-bold text-base text-[#142347]">
                {editingCat ? `Edit Category: ${editingCat.title}` : 'Add New Event Category'}
              </h3>
              {editingCat && (
                <button
                  type="button"
                  onClick={resetCatForm}
                  className="text-xs text-[#9E4554] underline"
                >
                  Cancel Edit
                </button>
              )}
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <input
                id="admin-cat-title"
                name="catTitle"
                aria-label="Category Title"
                type="text"
                required
                placeholder="Category Title (e.g. Weddings)"
                value={catTitle}
                onChange={(e) => setCatTitle(e.target.value)}
                className="bg-[#FDF2F4] border border-[#DFB0B8] rounded-xl px-3 py-2 text-xs text-[#142347]"
              />
              <input
                id="admin-cat-cover"
                name="catCover"
                aria-label="Category Cover Image URL"
                type="text"
                placeholder="Cover Image URL"
                value={catCover}
                onChange={(e) => setCatCover(e.target.value)}
                className="bg-[#FDF2F4] border border-[#DFB0B8] rounded-xl px-3 py-2 text-xs text-[#142347]"
              />
              <input
                id="admin-cat-price"
                name="catPrice"
                aria-label="Category Starting Price"
                type="number"
                placeholder="Starting Price (optional)"
                value={catPrice}
                onChange={(e) => setCatPrice(e.target.value)}
                className="bg-[#FDF2F4] border border-[#DFB0B8] rounded-xl px-3 py-2 text-xs text-[#142347]"
              />
            </div>

            <textarea
              id="admin-cat-desc"
              name="catDesc"
              aria-label="Category Description"
              rows={2}
              required
              placeholder="Category Description"
              value={catDesc}
              onChange={(e) => setCatDesc(e.target.value)}
              className="w-full bg-[#FDF2F4] border border-[#DFB0B8] rounded-xl px-3 py-2 text-xs text-[#142347]"
            />

            <button
              type="submit"
              className="px-5 py-2.5 rounded-xl bg-[#F0B4BE] hover:bg-[#E7A3AD] text-[#142347] font-bold text-xs uppercase flex items-center gap-1.5"
            >
              <Plus className="w-4 h-4" />
              <span>{editingCat ? 'Update Category' : 'Add Event Category'}</span>
            </button>
          </form>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {categories.map((cat) => (
              <div
                key={cat.id}
                className={`p-5 rounded-2xl bg-white border space-y-3 ${
                  cat.isActive ? 'border-[#E8BFC6]' : 'border-[#F0D2D8] opacity-60'
                }`}
              >
                <div className="flex justify-between items-start gap-2">
                  <div>
                    <h4 className="font-serif font-bold text-base text-[#142347]">{cat.title}</h4>
                    <span className="text-[10px] text-[#9E4554]">
                      {cat.startingPrice
                        ? `From ₹${cat.startingPrice.toLocaleString('en-IN')}`
                        : 'Custom Quotation'}
                    </span>
                  </div>
                  <button
                    type="button"
                    onClick={() => toggleCategoryActive(cat)}
                    className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold flex items-center gap-1 ${
                      cat.isActive
                        ? 'bg-emerald-50 text-emerald-800 border border-emerald-500/30'
                        : 'bg-[#F8DCE1] text-[#625565]'
                    }`}
                  >
                    {cat.isActive ? (
                      <>
                        <CheckCircle2 className="w-3 h-3" />
                        <span>Active</span>
                      </>
                    ) : (
                      <>
                        <XCircle className="w-3 h-3" />
                        <span>Inactive</span>
                      </>
                    )}
                  </button>
                </div>

                <p className="text-xs text-[#625565] line-clamp-2">{cat.description}</p>

                <div className="flex gap-2 pt-2 border-t border-[#E8BFC6]">
                  <button
                    type="button"
                    onClick={() => {
                      setEditingCat(cat);
                      setCatTitle(cat.title);
                      setCatDesc(cat.description);
                      setCatCover(cat.coverImage);
                      setCatPrice(cat.startingPrice ? String(cat.startingPrice) : '');
                      setCatServiceIds(cat.availableServiceIds || []);
                    }}
                    className="flex-1 py-1.5 rounded-lg bg-[#F8DCE1] hover:bg-[#F2C6CE] text-xs text-[#A64857] font-semibold flex items-center justify-center gap-1"
                  >
                    <Edit className="w-3.5 h-3.5" />
                    <span>Edit</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => deleteCategory(cat.id)}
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

      {/* EVENT SERVICES */}
      {subTab === 'SERVICES' && (
        <div className="space-y-6">
          <form
            onSubmit={handleSaveService}
            className="p-6 rounded-3xl bg-white border border-[#E8BFC6] space-y-4"
          >
            <div className="flex justify-between items-center">
              <h3 className="font-serif font-bold text-base text-[#142347] flex items-center gap-2">
                <Sparkles className="w-4 h-4 text-[#9E4554]" />
                <span>
                  {editingSrv ? `Edit Service: ${editingSrv.name}` : 'Add Event Management Service'}
                </span>
              </h3>
              {editingSrv && (
                <button
                  type="button"
                  onClick={resetSrvForm}
                  className="text-xs text-[#9E4554] underline"
                >
                  Cancel Edit
                </button>
              )}
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <input
                id="admin-srv-name"
                name="srvName"
                aria-label="Service Name"
                type="text"
                required
                placeholder="Service Name (e.g. Floral Decoration)"
                value={srvName}
                onChange={(e) => setSrvName(e.target.value)}
                className="bg-[#FDF2F4] border border-[#DFB0B8] rounded-xl px-3 py-2 text-xs text-[#142347]"
              />
              <input
                id="admin-srv-label"
                name="srvLabel"
                aria-label="Service Group Label"
                type="text"
                required
                placeholder="Group Label (e.g. Decor, Catering)"
                value={srvLabel}
                onChange={(e) => setSrvLabel(e.target.value)}
                className="bg-[#FDF2F4] border border-[#DFB0B8] rounded-xl px-3 py-2 text-xs text-[#142347]"
              />
              <input
                id="admin-srv-rate-note"
                name="srvRateNote"
                aria-label="Service Rate Note"
                type="text"
                placeholder="Rate Note (optional, e.g. Custom Quote)"
                value={srvRateNote}
                onChange={(e) => setSrvRateNote(e.target.value)}
                className="bg-[#FDF2F4] border border-[#DFB0B8] rounded-xl px-3 py-2 text-xs text-[#142347]"
              />
            </div>

            <textarea
              id="admin-srv-desc"
              name="srvDesc"
              aria-label="Service Description"
              rows={2}
              required
              placeholder="Service Description"
              value={srvDesc}
              onChange={(e) => setSrvDesc(e.target.value)}
              className="w-full bg-[#FDF2F4] border border-[#DFB0B8] rounded-xl px-3 py-2 text-xs text-[#142347]"
            />

            <button
              type="submit"
              className="px-5 py-2.5 rounded-xl bg-[#F0B4BE] hover:bg-[#E7A3AD] text-[#142347] font-bold text-xs uppercase flex items-center gap-1.5"
            >
              <Plus className="w-4 h-4" />
              <span>{editingSrv ? 'Update Service' : 'Add Service'}</span>
            </button>
          </form>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {services.map((srv) => (
              <div
                key={srv.id}
                className={`p-5 rounded-2xl bg-white border space-y-3 ${
                  srv.isActive ? 'border-[#E8BFC6]' : 'border-[#F0D2D8] opacity-60'
                }`}
              >
                <div className="flex justify-between items-start gap-2">
                  <div>
                    <span className="text-[10px] font-bold uppercase text-[#9E4554]">
                      {srv.categoryLabel}
                    </span>
                    <h4 className="font-serif font-bold text-sm text-[#142347]">{srv.name}</h4>
                  </div>
                  <button
                    type="button"
                    onClick={() => toggleServiceActive(srv)}
                    className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold ${
                      srv.isActive
                        ? 'bg-emerald-50 text-emerald-800 border border-emerald-500/30'
                        : 'bg-[#F8DCE1] text-[#625565]'
                    }`}
                  >
                    {srv.isActive ? 'Active' : 'Inactive'}
                  </button>
                </div>

                <p className="text-xs text-[#625565]">{srv.description}</p>

                <div className="flex gap-2 pt-2 border-t border-[#E8BFC6]">
                  <button
                    type="button"
                    onClick={() => {
                      setEditingSrv(srv);
                      setSrvName(srv.name);
                      setSrvLabel(srv.categoryLabel);
                      setSrvDesc(srv.description);
                      setSrvRateNote(srv.estimatedRateNote || '');
                    }}
                    className="flex-1 py-1.5 rounded-lg bg-[#F8DCE1] hover:bg-[#F2C6CE] text-xs text-[#A64857] font-semibold flex items-center justify-center gap-1"
                  >
                    <Edit className="w-3.5 h-3.5" />
                    <span>Edit</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => deleteService(srv.id)}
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
