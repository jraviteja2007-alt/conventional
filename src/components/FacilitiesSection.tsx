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
        return <Snowflake className="w-6 h-6 text-cyan-400" />;
      case 'Zap':
        return <Zap className="w-6 h-6 text-amber-400" />;
      case 'Car':
        return <Car className="w-6 h-6 text-emerald-400" />;
      case 'BedDouble':
        return <BedDouble className="w-6 h-6 text-purple-400" />;
      case 'Utensils':
        return <Utensils className="w-6 h-6 text-rose-400" />;
      case 'Flame':
        return <Flame className="w-6 h-6 text-orange-400" />;
      case 'Crown':
        return <Crown className="w-6 h-6 text-amber-300" />;
      case 'ShieldCheck':
        return <ShieldCheck className="w-6 h-6 text-blue-400" />;
      case 'Accessibility':
        return <Accessibility className="w-6 h-6 text-teal-400" />;
      case 'Wifi':
        return <Wifi className="w-6 h-6 text-indigo-400" />;
      default:
        return <Sparkles className="w-6 h-6 text-amber-400" />;
    }
  };

  return (
    <section id="facilities" className="py-24 bg-slate-950 text-white relative">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Section Header */}
        <div className="text-center max-w-3xl mx-auto mb-16 space-y-3">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-amber-500/10 border border-amber-500/30 text-amber-300 text-xs font-semibold uppercase tracking-wider">
            <Sparkles className="w-3.5 h-3.5" />
            <span>World-Class Hospitality</span>
          </div>
          <h2 className="text-3xl sm:text-4xl font-serif font-bold text-white tracking-tight">
            Facilities Engineered for Perfection
          </h2>
          <p className="text-sm sm:text-base text-slate-400">
            From zero-blackout silent power backup to central chilled air conditioning and barrier-free accessibility, CVR Convention Hall is designed for hassle-free grand celebrations.
          </p>
        </div>

        {/* Facilities Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {facilities.map((fac) => (
            <div
              key={fac.id}
              className="group p-6 rounded-3xl bg-slate-900/60 border border-slate-800 hover:border-amber-500/40 hover:bg-slate-900/90 transition-all duration-300 shadow-xl flex flex-col justify-between"
            >
              <div>
                <div className="flex items-start justify-between mb-4">
                  <div className="p-3 rounded-2xl bg-slate-950 border border-slate-800 group-hover:scale-110 transition-transform">
                    {getIcon(fac.icon)}
                  </div>
                  {fac.badge && (
                    <span className="text-[10px] font-bold px-2.5 py-1 rounded-full bg-amber-500/15 border border-amber-500/30 text-amber-300 uppercase tracking-wider">
                      {fac.badge}
                    </span>
                  )}
                </div>

                <div className="space-y-2">
                  <span className="text-[11px] font-semibold text-slate-400 uppercase tracking-wider">
                    {fac.category}
                  </span>
                  <h3 className="text-lg font-serif font-bold text-white group-hover:text-amber-300 transition-colors">
                    {fac.title}
                  </h3>
                  <p className="text-xs text-slate-400 leading-relaxed">
                    {fac.description}
                  </p>
                </div>
              </div>

              <div className="pt-4 mt-6 border-t border-slate-800/80 flex items-center justify-between text-xs text-slate-300 font-medium">
                <span className="text-slate-400">Specification:</span>
                <span className="text-amber-400 font-semibold">{fac.spec}</span>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
