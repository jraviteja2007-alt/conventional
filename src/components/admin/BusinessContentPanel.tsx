'use client';

import React, { useState, useEffect } from 'react';
import { CheckCircle2, Save, Globe, FileText, Star, Trash2, Eye, EyeOff } from 'lucide-react';
import { Review, SiteSettings } from '@/types';

interface BusinessContentPanelProps {
  settings: SiteSettings | null;
  reviews: Review[];
  onRefresh: () => void;
}

export default function BusinessContentPanel({
  settings,
  reviews,
  onRefresh,
}: BusinessContentPanelProps) {
  const [form, setForm] = useState<SiteSettings | null>(settings);
  const [whyChooseText, setWhyChooseText] = useState('');
  const [saving, setSaving] = useState(false);
  const [savedMsg, setSavedMsg] = useState(false);

  useEffect(() => {
    if (settings) {
      setForm(settings);
      setWhyChooseText((settings.aboutContent?.whyChooseUs || []).join('\n'));
    }
  }, [settings]);

  if (!form) return null;

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setSavedMsg(false);
    try {
      const payload: SiteSettings = {
        ...form,
        aboutContent: {
          intro: form.aboutContent?.intro || '',
          story: form.aboutContent?.story || '',
          servicesOverview: form.aboutContent?.servicesOverview || '',
          approach: form.aboutContent?.approach || '',
          mission: form.aboutContent?.mission || '',
          vision: form.aboutContent?.vision || '',
          whyChooseUs: whyChooseText
            .split('\n')
            .map((s) => s.trim())
            .filter(Boolean),
        },
      };

      const res = await fetch('/api/settings', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
      if (res.ok) {
        setSavedMsg(true);
        onRefresh();
        setTimeout(() => setSavedMsg(false), 2500);
      }
    } finally {
      setSaving(false);
    }
  };

  const toggleReview = async (rev: Review) => {
    const res = await fetch(`/api/reviews/${rev.id}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ isApproved: !rev.isApproved }),
    });
    if (res.ok) onRefresh();
  };

  const deleteReview = async (id: string) => {
    if (!confirm('Delete this testimonial?')) return;
    const res = await fetch(`/api/reviews/${id}`, { method: 'DELETE' });
    if (res.ok) onRefresh();
  };

  return (
    <div className="space-y-8 animate-in fade-in max-w-4xl">
      <div>
        <h1 className="text-2xl font-serif font-bold text-white flex items-center gap-2">
          <FileText className="w-6 h-6 text-amber-400" />
          <span>Business Content, Branding &amp; Testimonials</span>
        </h1>
        <p className="text-xs text-slate-400">
          Update AKHEEL EVENTS branding, configurable tagline, hero copy, About Us narrative, social links, and testimonials
        </p>
      </div>

      <form
        onSubmit={handleSave}
        className="bg-slate-900 border border-slate-800 rounded-3xl p-6 sm:p-8 space-y-6"
      >
        <h2 className="font-serif font-bold text-base text-amber-400 border-b border-slate-800 pb-2">
          Brand Identity &amp; Homepage Hero
        </h2>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div>
            <label className="block text-[11px] font-semibold text-slate-300 uppercase mb-1">
              Business Name
            </label>
            <input
              type="text"
              required
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
              className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3 py-2 text-xs text-white"
            />
          </div>
          <div>
            <label className="block text-[11px] font-semibold text-slate-300 uppercase mb-1">
              Brand Positioning
            </label>
            <input
              type="text"
              value={form.brandPositioning || ''}
              onChange={(e) => setForm({ ...form, brandPositioning: e.target.value })}
              className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3 py-2 text-xs text-white"
            />
          </div>
          <div>
            <label className="block text-[11px] font-semibold text-slate-300 uppercase mb-1">
              Monogram / Logo URL
            </label>
            <div className="flex gap-2">
              <input
                type="text"
                maxLength={4}
                placeholder="AE"
                value={form.monogram || ''}
                onChange={(e) => setForm({ ...form, monogram: e.target.value })}
                className="w-16 bg-slate-950 border border-slate-700 rounded-xl px-2.5 py-2 text-xs text-white text-center"
              />
              <input
                type="text"
                placeholder="Logo Image URL (optional)"
                value={form.logoUrl || ''}
                onChange={(e) => setForm({ ...form, logoUrl: e.target.value })}
                className="flex-1 bg-slate-950 border border-slate-700 rounded-xl px-3 py-2 text-xs text-white"
              />
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-[11px] font-semibold text-slate-300 uppercase mb-1">
              Configurable Official Tagline
            </label>
            <input
              type="text"
              value={form.tagline}
              onChange={(e) => setForm({ ...form, tagline: e.target.value })}
              className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3 py-2 text-xs text-white"
            />
          </div>
          <div>
            <label className="block text-[11px] font-semibold text-slate-300 uppercase mb-1">
              Hero Headline
            </label>
            <input
              type="text"
              value={form.heroHeadline || ''}
              onChange={(e) => setForm({ ...form, heroHeadline: e.target.value })}
              className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3 py-2 text-xs text-white"
            />
          </div>
        </div>

        <div>
          <label className="block text-[11px] font-semibold text-slate-300 uppercase mb-1">
            Hero Supporting Description
          </label>
          <textarea
            rows={2}
            value={form.heroDescription || ''}
            onChange={(e) => setForm({ ...form, heroDescription: e.target.value })}
            className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3 py-2 text-xs text-white"
          />
        </div>

        <h2 className="font-serif font-bold text-base text-amber-400 border-b border-slate-800 pb-2 pt-2">
          About Akheel Events Content
        </h2>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-[11px] font-semibold text-slate-300 uppercase mb-1">
              Business Introduction
            </label>
            <textarea
              rows={3}
              value={form.aboutContent?.intro || ''}
              onChange={(e) =>
                setForm({
                  ...form,
                  aboutContent: { ...(form.aboutContent || ({} as any)), intro: e.target.value },
                })
              }
              className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3 py-2 text-xs text-white"
            />
          </div>
          <div>
            <label className="block text-[11px] font-semibold text-slate-300 uppercase mb-1">
              Our Story
            </label>
            <textarea
              rows={3}
              value={form.aboutContent?.story || ''}
              onChange={(e) =>
                setForm({
                  ...form,
                  aboutContent: { ...(form.aboutContent || ({} as any)), story: e.target.value },
                })
              }
              className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3 py-2 text-xs text-white"
            />
          </div>
          <div>
            <label className="block text-[11px] font-semibold text-slate-300 uppercase mb-1">
              Mission
            </label>
            <textarea
              rows={2}
              value={form.aboutContent?.mission || ''}
              onChange={(e) =>
                setForm({
                  ...form,
                  aboutContent: { ...(form.aboutContent || ({} as any)), mission: e.target.value },
                })
              }
              className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3 py-2 text-xs text-white"
            />
          </div>
          <div>
            <label className="block text-[11px] font-semibold text-slate-300 uppercase mb-1">
              Vision
            </label>
            <textarea
              rows={2}
              value={form.aboutContent?.vision || ''}
              onChange={(e) =>
                setForm({
                  ...form,
                  aboutContent: { ...(form.aboutContent || ({} as any)), vision: e.target.value },
                })
              }
              className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3 py-2 text-xs text-white"
            />
          </div>
        </div>

        <div>
          <label className="block text-[11px] font-semibold text-slate-300 uppercase mb-1">
            Why Choose Us Points (one per line)
          </label>
          <textarea
            rows={4}
            value={whyChooseText}
            onChange={(e) => setWhyChooseText(e.target.value)}
            className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3 py-2 text-xs text-white"
          />
        </div>

        <h2 className="font-serif font-bold text-base text-amber-400 border-b border-slate-800 pb-2 pt-2 flex items-center gap-2">
          <Globe className="w-4 h-4" />
          <span>Social Media Links</span>
        </h2>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <input
            type="text"
            placeholder="Instagram URL"
            value={form.socialLinks?.instagram || ''}
            onChange={(e) =>
              setForm({
                ...form,
                socialLinks: { ...(form.socialLinks || {}), instagram: e.target.value },
              })
            }
            className="bg-slate-950 border border-slate-700 rounded-xl px-3 py-2 text-xs text-white"
          />
          <input
            type="text"
            placeholder="Facebook URL"
            value={form.socialLinks?.facebook || ''}
            onChange={(e) =>
              setForm({
                ...form,
                socialLinks: { ...(form.socialLinks || {}), facebook: e.target.value },
              })
            }
            className="bg-slate-950 border border-slate-700 rounded-xl px-3 py-2 text-xs text-white"
          />
          <input
            type="text"
            placeholder="YouTube URL"
            value={form.socialLinks?.youtube || ''}
            onChange={(e) =>
              setForm({
                ...form,
                socialLinks: { ...(form.socialLinks || {}), youtube: e.target.value },
              })
            }
            className="bg-slate-950 border border-slate-700 rounded-xl px-3 py-2 text-xs text-white"
          />
          <input
            type="text"
            placeholder="Website / X URL"
            value={form.socialLinks?.twitter || ''}
            onChange={(e) =>
              setForm({
                ...form,
                socialLinks: { ...(form.socialLinks || {}), twitter: e.target.value },
              })
            }
            className="bg-slate-950 border border-slate-700 rounded-xl px-3 py-2 text-xs text-white"
          />
        </div>

        {savedMsg && (
          <div className="p-3 rounded-xl bg-emerald-950 border border-emerald-500/40 text-emerald-300 text-xs flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4" />
            <span>Business content &amp; branding saved successfully!</span>
          </div>
        )}

        <button
          type="submit"
          disabled={saving}
          className="px-6 py-3 rounded-xl bg-gradient-to-r from-amber-500 to-amber-600 text-slate-950 font-bold text-xs uppercase tracking-wider flex items-center gap-2"
        >
          <Save className="w-4 h-4" />
          <span>{saving ? 'Saving Content...' : 'Save Business Content'}</span>
        </button>
      </form>

      {/* Testimonials Moderation */}
      <div className="bg-slate-900 border border-slate-800 rounded-3xl p-6 space-y-4">
        <h2 className="font-serif font-bold text-lg text-white flex items-center gap-2">
          <Star className="w-5 h-5 text-amber-400" />
          <span>Customer Testimonials ({reviews.length})</span>
        </h2>
        <div className="space-y-3">
          {reviews.map((rev) => (
            <div
              key={rev.id}
              className="p-4 rounded-2xl bg-slate-950 border border-slate-800 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
            >
              <div className="space-y-1">
                <div className="flex items-center gap-2">
                  <strong className="text-sm text-white">{rev.customerName}</strong>
                  <span className="text-xs text-amber-400">({rev.rating}/5)</span>
                  <span
                    className={`text-[10px] px-2 py-0.5 rounded font-bold ${
                      rev.isApproved ? 'bg-emerald-950 text-emerald-300' : 'bg-slate-800 text-slate-400'
                    }`}
                  >
                    {rev.isApproved ? 'Visible' : 'Hidden'}
                  </span>
                </div>
                <p className="text-xs text-slate-400 italic">&ldquo;{rev.comment}&rdquo;</p>
              </div>
              <div className="flex items-center gap-2 shrink-0">
                <button
                  type="button"
                  onClick={() => toggleReview(rev)}
                  className="p-2 rounded-lg bg-slate-800 hover:bg-slate-700 text-amber-300"
                  title={rev.isApproved ? 'Hide testimonial' : 'Approve & show'}
                >
                  {rev.isApproved ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
                <button
                  type="button"
                  onClick={() => deleteReview(rev.id)}
                  className="p-2 rounded-lg bg-rose-950/60 hover:bg-rose-900 text-rose-300"
                  title="Delete testimonial"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
