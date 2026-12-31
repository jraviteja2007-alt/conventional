'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import {
  Sparkles,
  Check,
  Crown,
  Clock,
  Users,
  ArrowRight,
  ShieldCheck,
  Building2,
  ClipboardList,
  FileText,
} from 'lucide-react';
import { EventPackage, Package } from '@/types';
import { packageEventType, packageSlot } from '@/lib/booking-rules';

interface PackagesSectionProps {
  packages?: Package[];
  eventPackages?: EventPackage[];
  phone?: string;
}

export default function PackagesSection({
  packages = [],
  eventPackages = [],
  phone = '+91 94402 58592',
}: PackagesSectionProps) {
  const [activeTab, setActiveTab] = useState<'HALL' | 'EVENT'>('HALL');
  const activeHallPackages = packages.filter((p) => p.isActive !== false);
  const activeEventPackages = eventPackages.filter((p) => p.isActive !== false);

  return (
    <section id="packages" className="py-14 sm:py-24 bg-[#FCEEEF] relative border-t border-white/5">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Section Header */}
        <div className="text-center max-w-3xl mx-auto mb-10 sm:mb-12 space-y-3">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#FCE8EC] border border-[#E2A8B2] text-[#A64857] text-xs font-semibold uppercase tracking-wider">
            <Sparkles className="w-3.5 h-3.5" />
            <span>Convention Hall & Event Management Bundles</span>
          </div>
          <h2 className="text-3xl sm:text-4xl font-serif font-bold text-[#142347] tracking-tight">
            Packages & Custom Quotations
          </h2>
          <p className="text-sm sm:text-base text-[#625565]">
            Choose from our Convention Hall rental packages or explore configurable Event Management packages tailored to your celebration.
          </p>

          {/* Package Division Switcher */}
          <div className="grid grid-cols-2 sm:inline-flex w-full sm:w-auto p-1.5 rounded-2xl bg-[#FDF2F4] border border-[#E8BFC6] mt-4 gap-1">
            <button
              type="button"
              onClick={() => setActiveTab('HALL')}
              className={`flex items-center justify-center gap-1.5 sm:gap-2 px-2.5 sm:px-5 py-2.5 rounded-xl text-[11px] sm:text-xs font-bold transition-all ${
                activeTab === 'HALL'
                  ? 'bg-[#F0B4BE] text-[#142347] shadow-md'
                  : 'text-[#364468] hover:text-[#142347]'
              }`}
            >
              <Building2 className="w-3.5 h-3.5 sm:w-4 sm:h-4 shrink-0" />
              <span className="truncate">Hall ({activeHallPackages.length})</span>
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('EVENT')}
              className={`flex items-center justify-center gap-1.5 sm:gap-2 px-2.5 sm:px-5 py-2.5 rounded-xl text-[11px] sm:text-xs font-bold transition-all ${
                activeTab === 'EVENT'
                  ? 'bg-gradient-to-r from-[#142347] to-[#233B73] text-white shadow-md'
                  : 'text-[#364468] hover:text-[#142347]'
              }`}
            >
              <ClipboardList className="w-3.5 h-3.5 sm:w-4 sm:h-4 shrink-0" />
              <span className="truncate">Event ({activeEventPackages.length})</span>
            </button>
          </div>
        </div>

        {/* TAB 1: Convention Hall Packages */}
        {activeTab === 'HALL' && (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 items-stretch">
            {activeHallPackages.map((pkg) => {
              const isPopular = pkg.isPopular;
              return (
                <div
                  key={pkg.id}
                  className={`relative rounded-3xl p-6 sm:p-7 flex flex-col justify-between transition-all duration-300 ${
                    isPopular
                      ? 'bg-gradient-to-b from-white via-[#FFF7F9] to-[#FCE8EC] border-2 border-[#C46B79] shadow-2xl shadow-[#D995A0]/25 lg:-translate-y-2'
                      : 'bg-[#FFF6F8]/95 border border-[#E8BFC6] hover:border-[#C97C88] shadow-xl'
                  }`}
                >
                  {isPopular && (
                    <div className="absolute -top-3.5 left-1/2 -translate-x-1/2 px-4 py-1 rounded-full bg-gradient-to-r from-[#F4C4CB] to-[#DF97A2] text-[#142347] text-[11px] font-black uppercase tracking-wider shadow-md flex items-center gap-1">
                      <Crown className="w-3.5 h-3.5 text-[#142347]" />
                      <span>Most Popular Choice</span>
                    </div>
                  )}

                  <div>
                    <div className="mb-4">
                      <span className="text-[11px] font-bold uppercase tracking-widest text-[#9E4554]">
                        {pkg.badge || 'Convention Hall Package'}
                      </span>
                      <h3 className="text-xl font-serif font-bold text-[#142347] mt-1">{pkg.name}</h3>
                      <p className="text-xs text-[#625565] mt-1 leading-relaxed">{pkg.description}</p>
                    </div>

                    <div className="my-6 pb-6 border-b border-[#E8BFC6]">
                      <div className="flex items-baseline gap-1">
                        <span className="text-3xl sm:text-4xl font-serif font-bold text-[#142347]">
                          ₹{pkg.price.toLocaleString('en-IN')}
                        </span>
                        <span className="text-xs text-[#625565]">/ package</span>
                      </div>

                      <div className="flex items-center gap-4 text-xs text-[#625565] mt-2">
                        <span className="flex items-center gap-1 text-[#9E4554]">
                          <Clock className="w-3.5 h-3.5" />
                          <span>{pkg.duration} Slot</span>
                        </span>
                        <span>•</span>
                        <span className="flex items-center gap-1 text-[#364468]">
                          <Users className="w-3.5 h-3.5" />
                          <span>Up to {pkg.guestCapacity} Guests</span>
                        </span>
                      </div>
                    </div>

                    <div className="space-y-3 mb-8">
                      <span className="text-[11px] font-semibold text-[#625565] uppercase tracking-wider block">
                        Package Inclusions:
                      </span>
                      <ul className="space-y-2.5">
                        {pkg.includedServices.map((service, idx) => (
                          <li key={idx} className="flex items-start gap-2.5 text-xs text-[#364468]">
                            <Check className="w-4 h-4 text-[#9E4554] shrink-0 mt-0.5" />
                            <span>{service}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  </div>

                  <div className="pt-4 border-t border-[#E8BFC6]/60">
                    <Link
                      href={`/book?mode=hall&packageId=${pkg.id}&hallId=${pkg.hallId}&timeSlot=${packageSlot(pkg)}&guestCount=${pkg.guestCapacity}${
                        packageEventType(pkg)
                          ? `&eventType=${encodeURIComponent(packageEventType(pkg) as string)}`
                          : ''
                      }`}
                      className={`w-full py-3 px-4 rounded-xl font-bold text-xs uppercase tracking-wider flex items-center justify-center gap-2 transition-all ${
                        isPopular
                          ? 'bg-gradient-to-r from-[#F4C4CB] to-[#DF97A2] hover:from-[#FCE0E4] hover:to-[#EAA8B2] text-[#142347] shadow-lg shadow-[#D995A0]/30'
                          : 'bg-[#F8DCE1] hover:bg-[#F2C6CE] text-[#142347]'
                      }`}
                    >
                      <span>Select Package</span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </Link>
                  </div>
                </div>
              );
            })}
          </div>
        )}

        {/* TAB 2: Event Management Packages */}
        {activeTab === 'EVENT' && (
          <div id="event-packages" className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 items-stretch">
            {activeEventPackages.map((epkg) => (
              <div
                key={epkg.id}
                className="relative rounded-3xl p-6 sm:p-7 flex flex-col justify-between bg-white/95 border border-rose-500/30 hover:border-[#B85D6B]/50 shadow-xl transition-all"
              >
                <div>
                  <div className="mb-4">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-[11px] font-bold uppercase tracking-widest text-rose-700">
                        {epkg.eventCategoryName}
                      </span>
                      {epkg.badge && (
                        <span className="px-2.5 py-0.5 rounded-full bg-[#F8DCE1] border border-[#E2A8B2] text-[#A64857] text-[10px] font-bold uppercase">
                          {epkg.badge}
                        </span>
                      )}
                    </div>
                    <h3 className="text-xl font-serif font-bold text-[#142347] mt-1">{epkg.name}</h3>
                    <p className="text-xs text-[#625565] mt-1.5 leading-relaxed">{epkg.description}</p>
                  </div>

                  <div className="my-5 pb-5 border-b border-[#E8BFC6]">
                    {epkg.pricingType === 'FIXED' && epkg.price ? (
                      <div className="flex items-baseline gap-1">
                        <span className="text-3xl font-serif font-bold text-[#9E4554]">
                          ₹{epkg.price.toLocaleString('en-IN')}
                        </span>
                        <span className="text-xs text-[#625565]">starting estimate</span>
                      </div>
                    ) : (
                      <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-xl bg-[#FCE8EC] border border-[#E2A8B2] text-[#A64857] text-xs font-bold">
                        <FileText className="w-3.5 h-3.5" />
                        <span>Custom Quotation Based on Requirements</span>
                      </div>
                    )}
                  </div>

                  <div className="space-y-3 mb-6">
                    <span className="text-[11px] font-semibold text-[#625565] uppercase tracking-wider block">
                      Included Coordination:
                    </span>
                    <ul className="space-y-2">
                      {epkg.includedServices.map((service, idx) => (
                        <li key={idx} className="flex items-start gap-2 text-xs text-[#364468]">
                          <Check className="w-4 h-4 text-emerald-700 shrink-0 mt-0.5" />
                          <span>{service}</span>
                        </li>
                      ))}
                    </ul>

                    {epkg.optionalAddons.length > 0 && (
                      <div className="pt-2">
                        <span className="text-[10px] font-semibold text-[#7B6B7A] uppercase tracking-wider block mb-1.5">
                          Optional Add-ons:
                        </span>
                        <div className="flex flex-wrap gap-1.5">
                          {epkg.optionalAddons.map((addon, idx) => (
                            <span
                              key={idx}
                              className="px-2 py-0.5 rounded-md bg-white border border-[#E8BFC6] text-[11px] text-[#364468]"
                            >
                              + {addon}
                            </span>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>
                </div>

                <div className="pt-4 border-t border-[#E8BFC6]/60">
                  <Link
                    href={`/book?mode=event&eventPackageId=${epkg.id}&category=${encodeURIComponent(
                      epkg.eventCategoryName
                    )}`}
                    className="w-full py-3 px-4 rounded-xl bg-gradient-to-r from-[#142347] to-[#233B73] hover:from-[#1E3568] hover:to-[#2C4785] text-white font-bold text-xs uppercase tracking-wider flex items-center justify-center gap-2 transition-all border border-[#F4C7CC]/40"
                  >
                    <span>Enquire for This Package</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </Link>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Custom Package / Combined Quote Banner */}
        <div className="mt-10 sm:mt-12 bg-gradient-to-r from-[#FCE8EC] via-white to-[#FCE8EC] border border-[#E2A8B2] rounded-2xl p-5 sm:p-8 flex flex-col sm:flex-row items-center justify-between gap-5 sm:gap-6 shadow-xl">
          <div className="space-y-2 text-center sm:text-left">
            <h4 className="text-lg sm:text-xl font-serif font-bold text-[#142347] flex items-center justify-center sm:justify-start gap-2">
              <ShieldCheck className="w-5 h-5 text-[#9E4554] shrink-0" />
              <span>Need a Custom Event Package or Combined Hall + Planning Quote?</span>
            </h4>
            <p className="text-xs sm:text-sm text-[#625565] max-w-xl">
              Share your event date, expected guest count, and preferred services. Our team prepares a clear, itemized quotation with no hidden commitments.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:flex sm:flex-wrap items-center gap-2.5 sm:gap-3 w-full sm:w-auto shrink-0">
            <a
              href={`tel:${phone}`}
              className="px-5 py-3 rounded-xl bg-[#F8DCE1] hover:bg-[#F2C6CE] text-[#142347] font-semibold text-xs transition-all border border-[#DFB0B8] text-center"
            >
              Call: {phone}
            </a>
            <Link
              href="/book?mode=complete"
              className="px-5 py-3 rounded-xl bg-[#F0B4BE] hover:bg-[#E7A3AD] text-[#142347] font-bold text-xs uppercase tracking-wider transition-all shadow-md text-center"
            >
              Request Custom Package Quote
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}
