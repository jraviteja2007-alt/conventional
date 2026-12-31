'use client';

import React from 'react';
import {
  Snowflake,
  Zap,
  Car,
  BedDouble,
  Utensils,
  Flame,
  Crown,
  ShieldCheck,
  Accessibility,
  Wifi,
  Sparkles,
} from 'lucide-react';
import { Facility } from '@/types';

interface FacilitiesSectionProps {
  facilities?: Facility[];
}

export default function FacilitiesSection({ facilities = [] }: FacilitiesSectionProps) {
  const getIcon = (iconName: string) => {
    switch (iconName) {
      case 'Snowflake':
        return <Snowflake className="w-6 h-6 text-[#142347]" />;
      case 'Zap':
        return <Zap className="w-6 h-6 text-[#9E4554]" />;
      case 'Car':
        return <Car className="w-6 h-6 text-emerald-700" />;
      case 'BedDouble':
        return <BedDouble className="w-6 h-6 text-purple-700" />;
      case 'Utensils':
        return <Utensils className="w-6 h-6 text-rose-700" />;
      case 'Flame':
        return <Flame className="w-6 h-6 text-orange-600" />;
      case 'Crown':
        return <Crown className="w-6 h-6 text-[#A64857]" />;
      case 'ShieldCheck':
        return <ShieldCheck className="w-6 h-6 text-blue-700" />;
      case 'Accessibility':
        return <Accessibility className="w-6 h-6 text-teal-700" />;
      case 'Wifi':
        return <Wifi className="w-6 h-6 text-indigo-700" />;
      default:
        return <Sparkles className="w-6 h-6 text-[#9E4554]" />;
    }
  };

  return (
    <section id="facilities" className="py-14 sm:py-24 bg-[#FDF2F4] text-[#142347] relative">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Section Header */}
        <div className="text-center max-w-3xl mx-auto mb-10 sm:mb-16 space-y-3">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#FCE8EC] border border-[#E2A8B2] text-[#A64857] text-xs font-semibold uppercase tracking-wider">
            <Sparkles className="w-3.5 h-3.5" />
            <span>World-Class Hospitality</span>
          </div>
          <h2 className="text-3xl sm:text-4xl font-serif font-bold text-[#142347] tracking-tight">
            Facilities Engineered for Perfection
          </h2>
          <p className="text-sm sm:text-base text-[#625565]">
            From silent power backup to central chilled air conditioning and barrier-free accessibility, our convention venue is designed for comfortable celebrations.
          </p>
        </div>

        {/* Facilities Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-6">
          {facilities.map((fac) => (
            <div
              key={fac.id}
              className="group p-5 sm:p-6 rounded-3xl bg-[#FFF8F9] border border-[#E8BFC6] hover:border-[#D995A0] hover:bg-white/95 transition-all duration-300 shadow-xl flex flex-col justify-between"
            >
              <div>
                <div className="flex items-start justify-between mb-4">
                  <div className="p-3 rounded-2xl bg-[#FDF2F4] border border-[#E8BFC6] group-hover:scale-110 transition-transform">
                    {getIcon(fac.icon)}
                  </div>
                  {fac.badge && (
                    <span className="text-[10px] font-bold px-2.5 py-1 rounded-full bg-[#F8DCE1] border border-[#E2A8B2] text-[#A64857] uppercase tracking-wider">
                      {fac.badge}
                    </span>
                  )}
                </div>

                <div className="space-y-2">
                  <span className="text-[11px] font-semibold text-[#625565] uppercase tracking-wider">
                    {fac.category}
                  </span>
                  <h3 className="text-lg font-serif font-bold text-[#142347] group-hover:text-[#8E3545] transition-colors">
                    {fac.title}
                  </h3>
                  <p className="text-xs text-[#625565] leading-relaxed">
                    {fac.description}
                  </p>
                </div>
              </div>

              <div className="pt-4 mt-6 border-t border-[#ECC6CD] flex items-center justify-between text-xs text-[#364468] font-medium">
                <span className="text-[#625565]">Specification:</span>
                <span className="text-[#9E4554] font-semibold">{fac.spec}</span>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
