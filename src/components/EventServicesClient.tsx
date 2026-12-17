'use client';

import React, { useState, useEffect } from 'react';
import { useSearchParams } from 'next/navigation';
import Link from 'next/link';
import {
  Sparkles,
  CheckCircle2,
  ArrowRight,
  FileText,
  Layers,
  ClipboardList,
  Check,
  Building2,
} from 'lucide-react';
import { EventCategory, EventPackage, EventServiceItem, SiteSettings } from '@/types';
import EventEnquiryForm from './EventEnquiryForm';

interface EventServicesClientProps {
  categories: EventCategory[];
  services: EventServiceItem[];
  eventPackages: EventPackage[];
  settings: SiteSettings;
}

export default function EventServicesClient({
  categories,
  services,
  eventPackages,
  settings,
}: EventServicesClientProps) {
  const searchParams = useSearchParams();
  const initialSlug = searchParams.get('category');

  const activeCategories = categories.filter((c) => c.isActive);
  const activeServices = services.filter((s) => s.isActive);
  const activePackages = eventPackages.filter((p) => p.isActive);

  const [selectedCategoryId, setSelectedCategoryId] = useState<string>(() => {
    if (initialSlug) {
      const matched = activeCategories.find(
        (c) => c.slug === initialSlug || c.id === initialSlug || c.title === initialSlug
      );
      if (matched) return matched.id;
    }
    return activeCategories[0]?.id || '';
  });

  useEffect(() => {
    if (initialSlug) {
      const matched = categories.find(
        (c) => c.isActive && (c.slug === initialSlug || c.id === initialSlug || c.title === initialSlug)
      );
      if (matched) setSelectedCategoryId(matched.id);
    }
  }, [initialSlug, categories]);

  const selectedCategory =
    activeCategories.find((c) => c.id === selectedCategoryId) || activeCategories[0];

  const categoryServices = selectedCategory
    ? activeServices.filter(
        (s) =>
          selectedCategory.availableServiceIds.length === 0 ||
          selectedCategory.availableServiceIds.includes(s.id)
      )
    : activeServices;

  const categoryPackages = selectedCategory
    ? activePackages.filter(
        (p) =>
          p.eventCategoryId === selectedCategory.id ||
          p.eventCategoryName.toLowerCase() === selectedCategory.title.toLowerCase()
      )
    : activePackages;

  const scrollToEnquiry = () => {
    const el = document.getElementById('event-enquiry-form');
    if (el) el.scrollIntoView({ behavior: 'smooth' });
  };

  return (
    <div className="space-y-20">
      {/* HERO BANNER */}
      <section className="relative py-16 sm:py-20 bg-gradient-to-b from-[#FCE6EA] via-[#FDF2F4] to-[#FDF2F4] border-b border-[#ECCBD1]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="max-w-3xl space-y-5">
            <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-rose-500/15 border border-rose-400/30 text-rose-800 text-xs font-bold uppercase tracking-wider">
              <ClipboardList className="w-4 h-4 text-[#9E4554]" />
              <span>{settings.name} • Division 02</span>
            </div>
            <h1 className="text-3xl sm:text-5xl font-serif font-bold text-[#142347] tracking-tight">
              Event Planning &amp; Management
            </h1>
            <p className="text-sm sm:text-lg text-[#364468] leading-relaxed">
              Independent, customizable event planning across weddings, receptions, corporate gatherings, and private celebrations—hosted at our convention hall or at your preferred venue.
            </p>
            <div className="flex flex-wrap gap-3 pt-2">
              <button
                type="button"
                onClick={scrollToEnquiry}
                className="px-6 py-3.5 rounded-xl bg-gradient-to-r from-[#F4C4CB] to-[#DF97A2] hover:from-[#FCE0E4] hover:to-[#EAA8B2] text-[#142347] font-bold text-xs uppercase tracking-wider shadow-lg flex items-center gap-2"
              >
                <FileText className="w-4 h-4" />
                <span>Request an Event Quote</span>
              </button>
              <Link
                href="/book?mode=complete"
                className="px-6 py-3.5 rounded-xl bg-white hover:bg-[#F9DDE2] border border-[#E2A8B2] text-[#A64857] font-semibold text-xs flex items-center gap-2"
              >
                <Layers className="w-4 h-4" />
                <span>Combine With Convention Hall</span>
              </Link>
              <Link
                href="/convention-hall"
                className="px-5 py-3.5 rounded-xl bg-[#FDF2F4] border border-[#E8BFC6] hover:border-[#C97C88] text-[#364468] hover:text-[#142347] font-semibold text-xs flex items-center gap-2"
              >
                <Building2 className="w-4 h-4 text-[#9E4554]" />
                <span>View Convention Hall</span>
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* EVENT CATEGORIES EXPLORER */}
      <section id="categories" className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
        <div className="space-y-2">
          <h2 className="text-2xl sm:text-3xl font-serif font-bold text-[#142347]">
            Explore Event Categories
          </h2>
          <p className="text-xs sm:text-sm text-[#625565]">
            Select an event category below to view relevant planning services, packages, and request a tailored quotation.
          </p>
        </div>

        {/* Category Pills */}
        <div className="flex flex-wrap gap-2.5">
          {activeCategories.map((cat) => {
            const active = selectedCategory?.id === cat.id;
            return (
              <button
                key={cat.id}
                type="button"
                onClick={() => setSelectedCategoryId(cat.id)}
                className={`px-4 py-2.5 rounded-xl text-xs font-bold transition-all border ${
                  active
                    ? 'bg-[#F0B4BE] text-[#142347] border-[#C46B79] shadow-lg shadow-[#D995A0]/25'
                    : 'bg-white text-[#364468] border-[#E8BFC6] hover:border-[#C97C88] hover:text-[#142347]'
                }`}
              >
                {cat.title}
              </button>
            );
          })}
        </div>

        {/* Selected Category Detail Card */}
        {selectedCategory && (
          <div className="bg-white/90 border border-[#E8BFC6] rounded-3xl overflow-hidden shadow-2xl grid grid-cols-1 lg:grid-cols-12">
            {/* Cover Image */}
            <div className="lg:col-span-5 relative min-h-[300px] bg-[#FDF2F4]">
              <img
                src={selectedCategory.coverImage || '/images/reception_stage.jpg'}
                alt={selectedCategory.title}
                className="w-full h-full object-cover"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-[#142347]/90 via-[#142347]/35 to-transparent" />
              <div className="absolute bottom-5 left-5 right-5 space-y-2">
                <span className="inline-block px-3 py-1 rounded-full bg-[#142347]/90 border border-[#F4C7CC]/50 text-[#F9D5DA] text-[11px] font-bold uppercase tracking-wider">
                  Event Category
                </span>
                <h3 className="text-2xl sm:text-3xl font-serif font-bold text-white">
                  {selectedCategory.title}
                </h3>
                {selectedCategory.startingPrice ? (
                  <p className="text-xs text-[#F9D5DA] font-semibold">
                    Configured Starting Estimate: ₹{selectedCategory.startingPrice.toLocaleString('en-IN')}
                  </p>
                ) : (
                  <p className="text-xs text-[#FCE8EC]">
                    Custom Quotation Based on Scope &amp; Services
                  </p>
                )}
              </div>
            </div>

            {/* Details, Available Services & CTAs */}
            <div className="lg:col-span-7 p-7 sm:p-9 flex flex-col justify-between space-y-6">
              <div className="space-y-5">
                <p className="text-sm sm:text-base text-[#233359] leading-relaxed">
                  {selectedCategory.description}
                </p>

                <div>
                  <h4 className="text-xs font-bold uppercase tracking-wider text-[#9E4554] mb-3">
                    Configurable Services for {selectedCategory.title}
                  </h4>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                    {categoryServices.map((srv) => (
                      <div
                        key={srv.id}
                        className="p-3 rounded-xl bg-[#FFF6F8]/95 border border-[#E8BFC6] flex items-start gap-2"
                      >
                        <Check className="w-4 h-4 text-emerald-700 shrink-0 mt-0.5" />
                        <div>
                          <div className="text-xs font-bold text-[#142347]">{srv.name}</div>
                          <div className="text-[11px] text-[#625565] line-clamp-1">
                            {srv.categoryLabel}
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                {categoryPackages.length > 0 && (
                  <div>
                    <h4 className="text-xs font-bold uppercase tracking-wider text-rose-800 mb-2.5">
                      Related Event Packages
                    </h4>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      {categoryPackages.map((pkg) => (
                        <div
                          key={pkg.id}
                          className="p-3.5 rounded-xl bg-[#FDF2F4] border border-rose-500/25 flex flex-col justify-between gap-2"
                        >
                          <div>
                            <div className="text-xs font-bold text-[#142347]">{pkg.name}</div>
                            <div className="text-[11px] text-[#625565] mt-0.5 line-clamp-2">
                              {pkg.description}
                            </div>
                          </div>
                          <div className="text-xs font-bold text-[#9E4554]">
                            {pkg.pricingType === 'FIXED' && pkg.price
                              ? `₹${pkg.price.toLocaleString('en-IN')}`
                              : 'Custom Quotation'}
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>

              <div className="pt-4 border-t border-[#E8BFC6] flex flex-wrap gap-3">
                <button
                  type="button"
                  onClick={scrollToEnquiry}
                  className="px-6 py-3 rounded-xl bg-gradient-to-r from-[#F4C4CB] to-[#DF97A2] hover:from-[#FCE0E4] hover:to-[#EAA8B2] text-[#142347] font-bold text-xs uppercase tracking-wider shadow-lg flex items-center gap-2"
                >
                  <span>Enquire for {selectedCategory.title}</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={scrollToEnquiry}
                  className="px-5 py-3 rounded-xl bg-[#F8DCE1] hover:bg-[#F2C6CE] text-[#142347] font-semibold text-xs border border-[#DFB0B8] flex items-center gap-2"
                >
                  <FileText className="w-4 h-4 text-[#9E4554]" />
                  <span>Request a Quote</span>
                </button>
              </div>
            </div>
          </div>
        )}
      </section>

      {/* CONFIGURABLE SERVICE CATALOGUE */}
      <section id="catalogue" className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
        <div className="space-y-2 max-w-3xl">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#FCE8EC] border border-[#E2A8B2] text-[#A64857] text-xs font-semibold uppercase tracking-wider">
            <Sparkles className="w-3.5 h-3.5" />
            <span>Active Service Catalogue</span>
          </div>
          <h2 className="text-2xl sm:text-3xl font-serif font-bold text-[#142347]">
            Event Management Services
          </h2>
          <p className="text-xs sm:text-sm text-[#625565]">
            Below are the active event management services currently configured by our team. Every service can be tailored to your event requirements and confirmed via formal quotation.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {activeServices.map((srv) => (
            <div
              key={srv.id}
              className="p-6 rounded-2xl bg-white/90 border border-[#E8BFC6] hover:border-[#C97380] transition-all flex flex-col justify-between space-y-4"
            >
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-[10px] font-bold uppercase tracking-wider px-2.5 py-0.5 rounded-full bg-[#F8DCE1] text-[#A64857] border border-[#E6B3BC]">
                    {srv.categoryLabel}
                  </span>
                  <CheckCircle2 className="w-4 h-4 text-emerald-700" />
                </div>
                <h3 className="font-serif font-bold text-lg text-[#142347]">{srv.name}</h3>
                <p className="text-xs text-[#625565] leading-relaxed">{srv.description}</p>
              </div>

              <div className="pt-3 border-t border-[#ECC6CD] flex items-center justify-between text-xs">
                <span className="text-[#625565]">
                  {srv.estimatedRateNote || 'Quoted per requirement'}
                </span>
                <button
                  type="button"
                  onClick={scrollToEnquiry}
                  className="text-[#9E4554] hover:text-[#8E3545] font-semibold"
                >
                  Include in Quote →
                </button>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* DEDICATED EVENT ENQUIRY FORM */}
      <section id="event-enquiry-form" className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 pb-20">
        <div className="rounded-3xl bg-white/95 border border-[#E2A8B2] p-6 sm:p-10 shadow-2xl space-y-6">
          <div className="border-b border-[#E8BFC6] pb-4 space-y-1">
            <span className="text-xs font-bold uppercase tracking-wider text-[#9E4554]">
              Event Enquiry &amp; Quotation Workflow
            </span>
            <h2 className="text-2xl sm:text-3xl font-serif font-bold text-[#142347]">
              Submit Your Event Requirements
            </h2>
            <p className="text-xs sm:text-sm text-[#625565]">
              Submit an independent event planning enquiry or choose Hall + Event Management to receive a combined quotation.
            </p>
          </div>

          <EventEnquiryForm
            defaultMode="EVENT_MANAGEMENT"
            defaultCategory={selectedCategory?.title || 'Weddings'}
            allowModeSwitch={true}
          />
        </div>
      </section>
    </div>
  );
}
