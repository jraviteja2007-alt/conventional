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
    <section id="packages" className="py-24 bg-slate-900/40 relative border-t border-white/5">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Section Header */}
        <div className="text-center max-w-3xl mx-auto mb-12 space-y-3">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-amber-500/10 border border-amber-500/30 text-amber-300 text-xs font-semibold uppercase tracking-wider">
            <Sparkles className="w-3.5 h-3.5" />
            <span>Convention Hall & Event Management Bundles</span>
          </div>
          <h2 className="text-3xl sm:text-4xl font-serif font-bold text-white tracking-tight">
            Packages & Custom Quotations
          </h2>
          <p className="text-sm sm:text-base text-slate-400">
            Choose from our Convention Hall rental packages or explore configurable Event Management packages tailored to your celebration.
          </p>

          {/* Package Division Switcher */}
          <div className="inline-flex p-1.5 rounded-2xl bg-slate-950 border border-slate-800 mt-4">
            <button
              type="button"
              onClick={() => setActiveTab('HALL')}
              className={`flex items-center gap-2 px-5 py-2.5 rounded-xl text-xs font-bold transition-all ${
                activeTab === 'HALL'
                  ? 'bg-amber-500 text-slate-950 shadow-md'
                  : 'text-slate-300 hover:text-white'
              }`}
            >
              <Building2 className="w-4 h-4" />
              <span>Convention Hall Packages ({activeHallPackages.length})</span>
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('EVENT')}
              className={`flex items-center gap-2 px-5 py-2.5 rounded-xl text-xs font-bold transition-all ${
                activeTab === 'EVENT'
                  ? 'bg-gradient-to-r from-[#7A0C22] to-[#9b1330] text-white shadow-md'
                  : 'text-slate-300 hover:text-white'
              }`}
            >
              <ClipboardList className="w-4 h-4" />
              <span>Event Management Packages ({activeEventPackages.length})</span>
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
                      ? 'bg-gradient-to-b from-slate-900 via-slate-900 to-amber-950/40 border-2 border-amber-400 shadow-2xl shadow-amber-500/20 lg:-translate-y-2'
                      : 'bg-slate-950/80 border border-slate-800 hover:border-slate-700 shadow-xl'
                  }`}
                >
                  {isPopular && (
                    <div className="absolute -top-3.5 left-1/2 -translate-x-1/2 px-4 py-1 rounded-full bg-gradient-to-r from-amber-400 to-amber-600 text-slate-950 text-[11px] font-black uppercase tracking-wider shadow-md flex items-center gap-1">
                      <Crown className="w-3.5 h-3.5 text-slate-950" />
                      <span>Most Popular Choice</span>
                    </div>
                  )}

                  <div>
                    <div className="mb-4">
                      <span className="text-[11px] font-bold uppercase tracking-widest text-amber-400">
                        {pkg.badge || 'Convention Hall Package'}
                      </span>
                      <h3 className="text-xl font-serif font-bold text-white mt-1">{pkg.name}</h3>
                      <p className="text-xs text-slate-400 mt-1 leading-relaxed">{pkg.description}</p>
                    </div>

                    <div className="my-6 pb-6 border-b border-slate-800">
                      <div className="flex items-baseline gap-1">
                        <span className="text-3xl sm:text-4xl font-serif font-bold text-white">
                          ₹{pkg.price.toLocaleString('en-IN')}
                        </span>
                        <span className="text-xs text-slate-400">/ package</span>
                      </div>

                      <div className="flex items-center gap-4 text-xs text-slate-400 mt-2">
                        <span className="flex items-center gap-1 text-amber-400">
                          <Clock className="w-3.5 h-3.5" />
                          <span>{pkg.duration} Slot</span>
                        </span>
                        <span>•</span>
                        <span className="flex items-center gap-1 text-slate-300">
                          <Users className="w-3.5 h-3.5" />
                          <span>Up to {pkg.guestCapacity} Guests</span>
                        </span>
                      </div>
                    </div>

                    <div className="space-y-3 mb-8">
                      <span className="text-[11px] font-semibold text-slate-400 uppercase tracking-wider block">
                        Package Inclusions:
                      </span>
                      <ul className="space-y-2.5">
                        {pkg.includedServices.map((service, idx) => (
                          <li key={idx} className="flex items-start gap-2.5 text-xs text-slate-300">
                            <Check className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
                            <span>{service}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  </div>

                  <div className="pt-4 border-t border-slate-800/60">
                    <Link
                      href={`/book?mode=hall&packageId=${pkg.id}&hallId=${pkg.hallId}`}
                      className={`w-full py-3 px-4 rounded-xl font-bold text-xs uppercase tracking-wider flex items-center justify-center gap-2 transition-all ${
                        isPopular
                          ? 'bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-400 hover:to-amber-500 text-slate-950 shadow-lg shadow-amber-500/25'
                          : 'bg-slate-800 hover:bg-slate-700 text-white'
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
                className="relative rounded-3xl p-6 sm:p-7 flex flex-col justify-between bg-slate-950/90 border border-rose-500/30 hover:border-amber-400/50 shadow-xl transition-all"
              >
                <div>
                  <div className="mb-4">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-[11px] font-bold uppercase tracking-widest text-rose-400">
                        {epkg.eventCategoryName}
                      </span>
                      {epkg.badge && (
                        <span className="px-2.5 py-0.5 rounded-full bg-amber-500/15 border border-amber-500/30 text-amber-300 text-[10px] font-bold uppercase">
                          {epkg.badge}
                        </span>
                      )}
                    </div>
                    <h3 className="text-xl font-serif font-bold text-white mt-1">{epkg.name}</h3>
                    <p className="text-xs text-slate-400 mt-1.5 leading-relaxed">{epkg.description}</p>
                  </div>

                  <div className="my-5 pb-5 border-b border-slate-800">
                    {epkg.pricingType === 'FIXED' && epkg.price ? (
                      <div className="flex items-baseline gap-1">
                        <span className="text-3xl font-serif font-bold text-amber-400">
                          ₹{epkg.price.toLocaleString('en-IN')}
                        </span>
                        <span className="text-xs text-slate-400">starting estimate</span>
                      </div>
                    ) : (
                      <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-xl bg-amber-500/10 border border-amber-500/30 text-amber-300 text-xs font-bold">
                        <FileText className="w-3.5 h-3.5" />
                        <span>Custom Quotation Based on Requirements</span>
                      </div>
                    )}
                  </div>

                  <div className="space-y-3 mb-6">
                    <span className="text-[11px] font-semibold text-slate-400 uppercase tracking-wider block">
                      Included Coordination:
                    </span>
                    <ul className="space-y-2">
                      {epkg.includedServices.map((service, idx) => (
                        <li key={idx} className="flex items-start gap-2 text-xs text-slate-300">
                          <Check className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
                          <span>{service}</span>
                        </li>
                      ))}
                    </ul>

                    {epkg.optionalAddons.length > 0 && (
                      <div className="pt-2">
                        <span className="text-[10px] font-semibold text-slate-500 uppercase tracking-wider block mb-1.5">
                          Optional Add-ons:
                        </span>
                        <div className="flex flex-wrap gap-1.5">
                          {epkg.optionalAddons.map((addon, idx) => (
                            <span
                              key={idx}
                              className="px-2 py-0.5 rounded-md bg-slate-900 border border-slate-800 text-[11px] text-slate-300"
                            >
                              + {addon}
                            </span>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>
                </div>

                <div className="pt-4 border-t border-slate-800/60">
                  <Link
                    href={`/book?mode=event&eventPackageId=${epkg.id}&category=${encodeURIComponent(
                      epkg.eventCategoryName
                    )}`}
                    className="w-full py-3 px-4 rounded-xl bg-gradient-to-r from-[#7A0C22] to-[#9b1330] hover:from-[#9b1330] hover:to-[#7A0C22] text-white font-bold text-xs uppercase tracking-wider flex items-center justify-center gap-2 transition-all border border-rose-400/30"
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
        <div className="mt-12 bg-gradient-to-r from-slate-900 via-amber-950/30 to-slate-900 border border-amber-500/30 rounded-2xl p-6 sm:p-8 flex flex-col sm:flex-row items-center justify-between gap-6 shadow-xl">
          <div className="space-y-2 text-center sm:text-left">
            <h4 className="text-xl font-serif font-bold text-white flex items-center justify-center sm:justify-start gap-2">
              <ShieldCheck className="w-5 h-5 text-amber-400" />
              <span>Need a Custom Event Package or Combined Hall + Planning Quote?</span>
            </h4>
            <p className="text-xs sm:text-sm text-slate-400 max-w-xl">
              Share your event date, expected guest count, and preferred services. Our team prepares a clear, itemized quotation with no hidden commitments.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3 shrink-0">
            <a
              href={`tel:${phone}`}
              className="px-5 py-3 rounded-xl bg-slate-800 hover:bg-slate-700 text-white font-semibold text-xs transition-all border border-slate-700"
            >
              Call: {phone}
            </a>
            <Link
              href="/book?mode=complete"
              className="px-5 py-3 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold text-xs uppercase tracking-wider transition-all shadow-md"
            >
              Request Custom Package Quote
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}
