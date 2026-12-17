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
        <h1 className="text-2xl font-serif font-bold text-[#142347] flex items-center gap-2">
          <FileText className="w-6 h-6 text-[#9E4554]" />
          <span>Business Content, Branding &amp; Testimonials</span>
        </h1>
        <p className="text-xs text-[#625565]">
          Update AKHEEL EVENTS branding, configurable tagline, hero copy, About Us narrative, social links, and testimonials
        </p>
      </div>

      <form
        onSubmit={handleSave}
        className="bg-white border border-[#E8BFC6] rounded-3xl p-6 sm:p-8 space-y-6"
      >
        <h2 className="font-serif font-bold text-base text-[#9E4554] border-b border-[#E8BFC6] pb-2">
          Brand Identity &amp; Homepage Hero
        </h2>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div>
            <label
              htmlFor="bc-business-name"
              className="block text-[11px] font-semibold text-[#364468] uppercase mb-1"
            >
              Business Name
            </label>
            <input
              id="bc-business-name"
              name="businessName"
              type="text"
              required
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
              className="w-full bg-[#FDF2F4] border border-[#DFB0B8] rounded-xl px-3 py-2 text-xs text-[#142347]"
            />
          </div>
          <div>
            <label
              htmlFor="bc-positioning"
              className="block text-[11px] font-semibold text-[#364468] uppercase mb-1"
            >
              Brand Positioning
            </label>
            <input
              id="bc-positioning"
              name="brandPositioning"
              type="text"
              value={form.brandPositioning || ''}
              onChange={(e) => setForm({ ...form, brandPositioning: e.target.value })}
              className="w-full bg-[#FDF2F4] border border-[#DFB0B8] rounded-xl px-3 py-2 text-xs text-[#142347]"
            />
          </div>
          <div>
            <label
              htmlFor="bc-monogram"
              className="block text-[11px] font-semibold text-[#364468] uppercase mb-1"
            >
              Monogram / Logo URL
            </label>
            <div className="flex gap-2">
              <input
                id="bc-monogram"
                name="monogram"
                type="text"
                maxLength={4}
                placeholder="AE"
                value={form.monogram || ''}
                onChange={(e) => setForm({ ...form, monogram: e.target.value })}
                className="w-16 bg-[#FDF2F4] border border-[#DFB0B8] rounded-xl px-2.5 py-2 text-xs text-[#142347] text-center"
              />
              <input
                id="bc-logo-url"
                name="logoUrl"
                aria-label="Logo Image URL"
                type="text"
                placeholder="Logo Image URL (optional)"
                value={form.logoUrl || ''}
                onChange={(e) => setForm({ ...form, logoUrl: e.target.value })}
                className="flex-1 bg-[#FDF2F4] border border-[#DFB0B8] rounded-xl px-3 py-2 text-xs text-[#142347]"
              />
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label
              htmlFor="bc-tagline"
              className="block text-[11px] font-semibold text-[#364468] uppercase mb-1"
            >
              Configurable Official Tagline
            </label>
            <input
              id="bc-tagline"
              name="tagline"
              type="text"
              value={form.tagline}
              onChange={(e) => setForm({ ...form, tagline: e.target.value })}
              className="w-full bg-[#FDF2F4] border border-[#DFB0B8] rounded-xl px-3 py-2 text-xs text-[#142347]"
            />
          </div>
          <div>
            <label
              htmlFor="bc-hero-headline"
              className="block text-[11px] font-semibold text-[#364468] uppercase mb-1"
            >
              Hero Headline
            </label>
            <input
              id="bc-hero-headline"
              name="heroHeadline"
              type="text"
              value={form.heroHeadline || ''}
              onChange={(e) => setForm({ ...form, heroHeadline: e.target.value })}
              className="w-full bg-[#FDF2F4] border border-[#DFB0B8] rounded-xl px-3 py-2 text-xs text-[#142347]"
            />
          </div>
        </div>

        <div>
          <label
            htmlFor="bc-hero-description"
            className="block text-[11px] font-semibold text-[#364468] uppercase mb-1"
          >
            Hero Supporting Description
          </label>
          <textarea
            id="bc-hero-description"
            name="heroDescription"
            rows={2}
            value={form.heroDescription || ''}
            onChange={(e) => setForm({ ...form, heroDescription: e.target.value })}
            className="w-full bg-[#FDF2F4] border border-[#DFB0B8] rounded-xl px-3 py-2 text-xs text-[#142347]"
          />
        </div>

        <h2 className="font-serif font-bold text-base text-[#9E4554] border-b border-[#E8BFC6] pb-2 pt-2">
          About Akheel Events Content
        </h2>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label
              htmlFor="bc-about-intro"
              className="block text-[11px] font-semibold text-[#364468] uppercase mb-1"
            >
              Business Introduction
            </label>
            <textarea
              id="bc-about-intro"
              name="aboutIntro"
              rows={3}
              value={form.aboutContent?.intro || ''}
              onChange={(e) =>
                setForm({
                  ...form,
                  aboutContent: { ...(form.aboutContent || ({} as any)), intro: e.target.value },
                })
              }
              className="w-full bg-[#FDF2F4] border border-[#DFB0B8] rounded-xl px-3 py-2 text-xs text-[#142347]"
            />
          </div>
          <div>
            <label
              htmlFor="bc-about-story"
              className="block text-[11px] font-semibold text-[#364468] uppercase mb-1"
            >
              Our Story
            </label>
            <textarea
              id="bc-about-story"
              name="aboutStory"
              rows={3}
              value={form.aboutContent?.story || ''}
              onChange={(e) =>
                setForm({
                  ...form,
                  aboutContent: { ...(form.aboutContent || ({} as any)), story: e.target.value },
                })
              }
              className="w-full bg-[#FDF2F4] border border-[#DFB0B8] rounded-xl px-3 py-2 text-xs text-[#142347]"
            />
          </div>
          <div>
            <label
              htmlFor="bc-about-mission"
              className="block text-[11px] font-semibold text-[#364468] uppercase mb-1"
            >
              Mission
            </label>
            <textarea
              id="bc-about-mission"
              name="aboutMission"
              rows={2}
              value={form.aboutContent?.mission || ''}
              onChange={(e) =>
                setForm({
                  ...form,
                  aboutContent: { ...(form.aboutContent || ({} as any)), mission: e.target.value },
                })
              }
              className="w-full bg-[#FDF2F4] border border-[#DFB0B8] rounded-xl px-3 py-2 text-xs text-[#142347]"
            />
          </div>
          <div>
            <label
              htmlFor="bc-about-vision"
              className="block text-[11px] font-semibold text-[#364468] uppercase mb-1"
            >
              Vision
            </label>
            <textarea
              id="bc-about-vision"
              name="aboutVision"
              rows={2}
              value={form.aboutContent?.vision || ''}
              onChange={(e) =>
                setForm({
                  ...form,
                  aboutContent: { ...(form.aboutContent || ({} as any)), vision: e.target.value },
                })
              }
              className="w-full bg-[#FDF2F4] border border-[#DFB0B8] rounded-xl px-3 py-2 text-xs text-[#142347]"
            />
          </div>
        </div>

        <div>
          <label
            htmlFor="bc-why-choose-us"
            className="block text-[11px] font-semibold text-[#364468] uppercase mb-1"
          >
            Why Choose Us Points (one per line)
          </label>
          <textarea
            id="bc-why-choose-us"
            name="whyChooseUs"
            rows={4}
            value={whyChooseText}
            onChange={(e) => setWhyChooseText(e.target.value)}
            className="w-full bg-[#FDF2F4] border border-[#DFB0B8] rounded-xl px-3 py-2 text-xs text-[#142347]"
          />
        </div>

        <h2 className="font-serif font-bold text-base text-[#9E4554] border-b border-[#E8BFC6] pb-2 pt-2 flex items-center gap-2">
          <Globe className="w-4 h-4" />
          <span>Social Media Links</span>
        </h2>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <input
            id="bc-social-instagram"
            name="socialInstagram"
            aria-label="Instagram URL"
            type="text"
            placeholder="Instagram URL"
            value={form.socialLinks?.instagram || ''}
            onChange={(e) =>
              setForm({
                ...form,
                socialLinks: { ...(form.socialLinks || {}), instagram: e.target.value },
              })
            }
            className="bg-[#FDF2F4] border border-[#DFB0B8] rounded-xl px-3 py-2 text-xs text-[#142347]"
          />
          <input
            id="bc-social-facebook"
            name="socialFacebook"
            aria-label="Facebook URL"
            type="text"
            placeholder="Facebook URL"
            value={form.socialLinks?.facebook || ''}
            onChange={(e) =>
              setForm({
                ...form,
                socialLinks: { ...(form.socialLinks || {}), facebook: e.target.value },
              })
            }
            className="bg-[#FDF2F4] border border-[#DFB0B8] rounded-xl px-3 py-2 text-xs text-[#142347]"
          />
          <input
            id="bc-social-youtube"
            name="socialYoutube"
            aria-label="YouTube URL"
            type="text"
            placeholder="YouTube URL"
            value={form.socialLinks?.youtube || ''}
            onChange={(e) =>
              setForm({
                ...form,
                socialLinks: { ...(form.socialLinks || {}), youtube: e.target.value },
              })
            }
            className="bg-[#FDF2F4] border border-[#DFB0B8] rounded-xl px-3 py-2 text-xs text-[#142347]"
          />
          <input
            id="bc-social-twitter"
            name="socialTwitter"
            aria-label="Website or X URL"
            type="text"
            placeholder="Website / X URL"
            value={form.socialLinks?.twitter || ''}
            onChange={(e) =>
              setForm({
                ...form,
                socialLinks: { ...(form.socialLinks || {}), twitter: e.target.value },
              })
            }
            className="bg-[#FDF2F4] border border-[#DFB0B8] rounded-xl px-3 py-2 text-xs text-[#142347]"
          />
        </div>

        {savedMsg && (
          <div className="p-3 rounded-xl bg-emerald-50 border border-emerald-500/40 text-emerald-800 text-xs flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4" />
            <span>Business content &amp; branding saved successfully!</span>
          </div>
        )}

        <button
          type="submit"
          disabled={saving}
          className="px-6 py-3 rounded-xl bg-gradient-to-r from-[#F4C4CB] to-[#DF97A2] text-[#142347] font-bold text-xs uppercase tracking-wider flex items-center gap-2"
        >
          <Save className="w-4 h-4" />
          <span>{saving ? 'Saving Content...' : 'Save Business Content'}</span>
        </button>
      </form>

      {/* Testimonials Moderation */}
      <div className="bg-white border border-[#E8BFC6] rounded-3xl p-6 space-y-4">
        <h2 className="font-serif font-bold text-lg text-[#142347] flex items-center gap-2">
          <Star className="w-5 h-5 text-[#9E4554]" />
          <span>Customer Testimonials ({reviews.length})</span>
        </h2>
        <div className="space-y-3">
          {reviews.map((rev) => (
            <div
              key={rev.id}
              className="p-4 rounded-2xl bg-[#FDF2F4] border border-[#E8BFC6] flex flex-col sm:flex-row sm:items-center justify-between gap-3"
            >
              <div className="space-y-1">
                <div className="flex items-center gap-2">
                  <strong className="text-sm text-[#142347]">{rev.customerName}</strong>
                  <span className="text-xs text-[#9E4554]">({rev.rating}/5)</span>
                  <span
                    className={`text-[10px] px-2 py-0.5 rounded font-bold ${
                      rev.isApproved ? 'bg-emerald-50 text-emerald-800' : 'bg-[#F8DCE1] text-[#625565]'
                    }`}
                  >
                    {rev.isApproved ? 'Visible' : 'Hidden'}
                  </span>
                </div>
                <p className="text-xs text-[#625565] italic">&ldquo;{rev.comment}&rdquo;</p>
              </div>
              <div className="flex items-center gap-2 shrink-0">
                <button
                  type="button"
                  onClick={() => toggleReview(rev)}
                  className="p-2 rounded-lg bg-[#F8DCE1] hover:bg-[#F2C6CE] text-[#A64857]"
                  title={rev.isApproved ? 'Hide testimonial' : 'Approve & show'}
                >
                  {rev.isApproved ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
                <button
                  type="button"
                  onClick={() => deleteReview(rev.id)}
                  className="p-2 rounded-lg bg-rose-50 hover:bg-rose-900 text-rose-800"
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
