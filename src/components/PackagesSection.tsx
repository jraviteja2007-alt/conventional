'use client';

import React from 'react';
import Link from 'next/link';
import {
  Sparkles,
  Check,
  Crown,
  Clock,
  Users,
  ArrowRight,
  ShieldCheck,
} from 'lucide-react';
import { Package } from '@/types';

interface PackagesSectionProps {
  packages?: Package[];
}

export default function PackagesSection({ packages = [] }: PackagesSectionProps) {
  return (
    <section id="packages" className="py-24 bg-slate-900/40 relative border-t border-white/5">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Section Header */}
        <div className="text-center max-w-3xl mx-auto mb-16 space-y-3">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-amber-500/10 border border-amber-500/30 text-amber-300 text-xs font-semibold uppercase tracking-wider">
            <Sparkles className="w-3.5 h-3.5" />
            <span>All-Inclusive Value Bundles</span>
          </div>
          <h2 className="text-3xl sm:text-4xl font-serif font-bold text-white tracking-tight">
            Curated Event & Wedding Packages
          </h2>
          <p className="text-sm sm:text-base text-slate-400">
            Transparent, all-inclusive pricing with zero hidden surcharges. Designed for seamless celebrations from intimate engagements to grand 1,500-guest royal weddings.
          </p>
        </div>

        {/* Packages Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 items-stretch">
          {packages.map((pkg) => {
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
                {/* Popular Ribbon */}
                {isPopular && (
                  <div className="absolute -top-3.5 left-1/2 -translate-x-1/2 px-4 py-1 rounded-full bg-gradient-to-r from-amber-400 to-amber-600 text-slate-950 text-[11px] font-black uppercase tracking-wider shadow-md flex items-center gap-1">
                    <Crown className="w-3.5 h-3.5 text-slate-950" />
                    <span>Most Popular Choice</span>
                  </div>
                )}

                <div>
                  {/* Package Title & Badge */}
                  <div className="mb-4">
                    <span className="text-[11px] font-bold uppercase tracking-widest text-amber-400">
                      {pkg.badge || 'Curated Bundle'}
                    </span>
                    <h3 className="text-xl font-serif font-bold text-white mt-1">{pkg.name}</h3>
                    <p className="text-xs text-slate-400 mt-1 leading-relaxed">{pkg.description}</p>
                  </div>

                  {/* Pricing Box */}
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

                  {/* Included Services List */}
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

                {/* Bottom CTA */}
                <div className="pt-4 border-t border-slate-800/60">
                  <Link
                    href={`/book?packageId=${pkg.id}&hallId=${pkg.hallId}`}
                    className={`w-full py-3 px-4 rounded-xl font-bold text-xs uppercase tracking-wider flex items-center justify-center gap-2 transition-all ${
                      isPopular
                        ? 'bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-400 hover:to-amber-500 text-slate-950 shadow-lg shadow-amber-500/25'
                        : 'bg-slate-800 hover:bg-slate-700 text-white'
                    }`}
                  >
                    <span>Choose {pkg.name.split(' ')[0]}</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </Link>
                </div>
              </div>
            );
          })}
        </div>

        {/* Custom Package Banner */}
        <div className="mt-12 bg-gradient-to-r from-slate-900 via-amber-950/30 to-slate-900 border border-amber-500/30 rounded-2xl p-6 sm:p-8 flex flex-col sm:flex-row items-center justify-between gap-6 shadow-xl">
          <div className="space-y-2 text-center sm:text-left">
            <h4 className="text-xl font-serif font-bold text-white flex items-center justify-center sm:justify-start gap-2">
              <ShieldCheck className="w-5 h-5 text-amber-400" />
              <span>Need a Custom Muhurtham or Multi-Day Package?</span>
            </h4>
            <p className="text-xs sm:text-sm text-slate-400 max-w-xl">
              We customize 2 to 3-day wedding packages combining Pellikuthuru, Sangeet, Muhurtham, and Reception with customized decor and room arrangements.
            </p>
          </div>

          <div className="flex items-center gap-3 shrink-0">
            <a
              href="tel:+919440258592"
              className="px-5 py-3 rounded-xl bg-slate-800 hover:bg-slate-700 text-white font-semibold text-xs transition-all border border-slate-700"
            >
              Call Manager: +91 94402 58592
            </a>
            <Link
              href="/book?custom=true"
              className="px-5 py-3 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold text-xs uppercase tracking-wider transition-all shadow-md"
            >
              Request Custom Quote
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}
