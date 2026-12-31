'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import {
  Users,
  ArrowRight,
  Check,
  Crown,
  Car,
  BedDouble,
  Snowflake,
  Scale,
  X,
  Sparkles,
} from 'lucide-react';
import { Hall } from '@/types';

interface HallExplorerProps {
  halls?: Hall[];
}

export default function HallExplorer({ halls = [] }: HallExplorerProps) {
  const [activeTab, setActiveTab] = useState(halls[0]?.id || 'hall-grand-kalyana');
  const [showComparison, setShowComparison] = useState(false);

  const selectedHall = halls.find((h) => h.id === activeTab) || halls[0];

  return (
    <section id="halls" className="py-14 sm:py-24 bg-[#FDF2F4] text-[#142347] relative">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Section Header */}
        <div className="flex flex-col md:flex-row md:items-end justify-between mb-8 sm:mb-12 gap-5 sm:gap-6">
          <div className="space-y-3 max-w-2xl">
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#FCE8EC] border border-[#E2A8B2] text-[#A64857] text-xs font-semibold uppercase tracking-wider">
              <Crown className="w-3.5 h-3.5" />
              <span>Architectural Elegance</span>
            </div>
            <h2 className="text-3xl sm:text-4xl font-serif font-bold text-[#142347] tracking-tight">
              Explore Our Grand Event Spaces
            </h2>
            <p className="text-sm sm:text-base text-[#625565]">
              From grand 1,500-guest wedding ceremonies to corporate symposiums, explore our versatile air-conditioned halls and dining arenas in Tangutur.
            </p>
          </div>

          <div className="grid grid-cols-2 sm:flex items-center gap-2.5 sm:gap-3">
            <button
              onClick={() => setShowComparison(true)}
              className="flex items-center justify-center gap-2 px-3 sm:px-4 py-2.5 rounded-xl bg-white hover:bg-[#F9DDE2] border border-[#E2A8B2] text-[#A64857] font-semibold text-xs tracking-wide transition-all shadow-md"
            >
              <Scale className="w-4 h-4 text-[#9E4554] shrink-0" />
              <span>Compare Halls</span>
            </button>
            <Link
              href="/book"
              className="flex items-center justify-center gap-2 px-4 sm:px-5 py-2.5 rounded-xl bg-gradient-to-r from-[#F4C4CB] to-[#DF97A2] text-[#142347] font-bold text-xs uppercase tracking-wider shadow-md hover:scale-[1.02] transition-all"
            >
              <span>Book Space</span>
              <ArrowRight className="w-4 h-4 shrink-0" />
            </Link>
          </div>
        </div>

        {/* Hall Selection Tabs */}
        <div className="flex overflow-x-auto sm:flex-wrap gap-2.5 sm:gap-3 pb-6 sm:pb-8 border-b border-[#E8BFC6] scrollbar-none">
          {halls.map((hall) => {
            const isActive = hall.id === activeTab;
            return (
              <button
                key={hall.id}
                onClick={() => setActiveTab(hall.id)}
                className={`shrink-0 flex items-center gap-2.5 sm:gap-3 px-4 sm:px-5 py-2.5 sm:py-3 rounded-2xl border text-xs sm:text-sm font-semibold transition-all ${
                  isActive
                    ? 'bg-[#FCE8EC] border-[#C46B79] text-[#A64857] shadow-lg shadow-[#D995A0]/15'
                    : 'bg-[#FFF8F9] border-[#E8BFC6] text-[#625565] hover:text-[#142347] hover:border-[#C97C88]'
                }`}
              >
                <div
                  className={`w-2.5 h-2.5 rounded-full shrink-0 ${
                    isActive ? 'bg-[#E598A4] ring-4 ring-[#E2A8B2]/40' : 'bg-[#D6A4AE]'
                  }`}
                />
                <span className="font-serif whitespace-nowrap">{hall.name}</span>
                {hall.isPopular && (
                  <span className="text-[10px] px-2 py-0.5 rounded-full bg-[#F0B4BE] text-[#142347] font-bold uppercase shrink-0">
                    Popular
                  </span>
                )}
              </button>
            );
          })}
        </div>

        {/* Active Hall Showcase Card */}
        {selectedHall && (
          <div className="mt-6 sm:mt-8 bg-white/90 border border-[#E8BFC6] rounded-3xl overflow-hidden shadow-2xl">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-0">
              {/* Left: Gallery Image Preview */}
              <div className="lg:col-span-7 relative min-h-[260px] sm:min-h-[380px] lg:min-h-[520px]">
                <Image
                  src={selectedHall.images[0] || '/images/hero_mandapam.jpg'}
                  alt={selectedHall.name}
                  fill
                  className="object-cover object-center brightness-[1.06] contrast-[1.03]"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-[#142347]/70 via-transparent to-transparent" />

                {/* Floating Badge */}
                <div className="absolute top-3.5 left-3.5 sm:top-6 sm:left-6 px-3 py-1 sm:px-3.5 sm:py-1.5 rounded-full bg-[#FFF6F8]/95 backdrop-blur-md border border-[#D995A0] text-[#A64857] text-[10px] sm:text-xs font-semibold flex items-center gap-1.5 max-w-[calc(100%-28px)]">
                  <Sparkles className="w-3.5 h-3.5 text-[#9E4554] shrink-0" />
                  <span className="truncate">{selectedHall.tagline}</span>
                </div>

                {/* Bottom stats inside image */}
                <div className="absolute bottom-3.5 left-3.5 right-3.5 sm:bottom-6 sm:left-6 sm:right-6 grid grid-cols-3 sm:flex sm:flex-wrap gap-2 sm:gap-3">
                  <div className="bg-[#142347]/85 backdrop-blur-md border border-[#F4C7CC]/30 rounded-xl px-2.5 sm:px-4 py-1.5 sm:py-2 text-xs">
                    <span className="text-[#E6CED4] block text-[9px] sm:text-[10px]">Total Area</span>
                    <strong className="text-white text-xs sm:text-sm font-serif">
                      {selectedHall.areaSqFt.toLocaleString('en-IN')} Sq.Ft
                    </strong>
                  </div>
                  <div className="bg-[#142347]/85 backdrop-blur-md border border-[#F4C7CC]/30 rounded-xl px-2.5 sm:px-4 py-1.5 sm:py-2 text-xs">
                    <span className="text-[#E6CED4] block text-[9px] sm:text-[10px]">Dimensions</span>
                    <strong className="text-white text-xs sm:text-sm font-serif">{selectedHall.dimensions}</strong>
                  </div>
                  <div className="bg-[#142347]/85 backdrop-blur-md border border-[#F4C7CC]/30 rounded-xl px-2.5 sm:px-4 py-1.5 sm:py-2 text-xs">
                    <span className="text-[#E6CED4] block text-[9px] sm:text-[10px]">Ceiling</span>
                    <strong className="text-white text-xs sm:text-sm font-serif">{selectedHall.heightFt} Feet High</strong>
                  </div>
                </div>
              </div>

              {/* Right: Detailed Specs & Pricing */}
              <div className="lg:col-span-5 p-5 sm:p-9 flex flex-col justify-between space-y-5 sm:space-y-6">
                <div>
                  <div className="space-y-2">
                    <h3 className="text-2xl sm:text-3xl font-serif font-bold text-[#142347]">
                      {selectedHall.name}
                    </h3>
                    <p className="text-xs sm:text-sm text-[#364468] leading-relaxed">
                      {selectedHall.description}
                    </p>
                  </div>

                  {/* Capacity & Infrastructure Badges */}
                  <div className="grid grid-cols-2 gap-3 my-6">
                    <div className="p-3 rounded-xl bg-[#FDF2F4] border border-[#E8BFC6]">
                      <div className="flex items-center gap-2 text-[#9E4554] text-xs mb-1">
                        <Users className="w-4 h-4" />
                        <span>Seating Capacity</span>
                      </div>
                      <div className="text-lg font-bold text-[#142347] font-serif">
                        {selectedHall.capacitySeated} Guests
                      </div>
                      <div className="text-[11px] text-[#625565]">
                        Up to {selectedHall.capacityFloating} Floating
                      </div>
                    </div>

                    <div className="p-3 rounded-xl bg-[#FDF2F4] border border-[#E8BFC6]">
                      <div className="flex items-center gap-2 text-[#142347] text-xs mb-1">
                        <Snowflake className="w-4 h-4" />
                        <span>Dining Capacity</span>
                      </div>
                      <div className="text-lg font-bold text-[#142347] font-serif">
                        {selectedHall.diningCapacity} Seated
                      </div>
                      <div className="text-[11px] text-[#625565]">Per batch dining</div>
                    </div>

                    <div className="p-3 rounded-xl bg-[#FDF2F4] border border-[#E8BFC6]">
                      <div className="flex items-center gap-2 text-emerald-700 text-xs mb-1">
                        <Car className="w-4 h-4" />
                        <span>Parking Allowance</span>
                      </div>
                      <div className="text-base font-bold text-[#142347] font-serif">
                        {selectedHall.parkingCapacityCars} Cars
                      </div>
                      <div className="text-[11px] text-[#625565]">
                        + {selectedHall.parkingCapacityBikes} Two-wheelers
                      </div>
                    </div>

                    <div className="p-3 rounded-xl bg-[#FDF2F4] border border-[#E8BFC6]">
                      <div className="flex items-center gap-2 text-purple-700 text-xs mb-1">
                        <BedDouble className="w-4 h-4" />
                        <span>AC Suites Included</span>
                      </div>
                      <div className="text-base font-bold text-[#142347] font-serif">
                        {selectedHall.roomsIncluded} Deluxe Rooms
                      </div>
                      <div className="text-[11px] text-[#625565]">Attached restrooms</div>
                    </div>
                  </div>

                  {/* Key Features List */}
                  <div>
                    <h4 className="text-xs font-semibold text-[#625565] uppercase tracking-wider mb-2.5">
                      Space Highlights & Amenities
                    </h4>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                      {selectedHall.features.slice(0, 6).map((feat, idx) => (
                        <div key={idx} className="flex items-start gap-2 text-xs text-[#364468]">
                          <Check className="w-3.5 h-3.5 text-[#9E4554] shrink-0 mt-0.5" />
                          <span>{feat}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>

                {/* Base Pricing & Direct Booking */}
                <div className="pt-6 border-t border-[#E8BFC6] space-y-4">
                  <div className="flex items-baseline justify-between">
                    <div>
                      <span className="text-xs text-[#625565]">Base Rental Starts From</span>
                      <div className="text-2xl font-serif font-bold text-[#9E4554]">
                        ₹{selectedHall.basePriceMorning.toLocaleString('en-IN')}{' '}
                        <span className="text-xs font-sans text-[#625565]">/ Morning Slot</span>
                      </div>
                    </div>

                    <div className="text-right text-xs text-[#625565]">
                      <span>Full Day Access</span>
                      <div className="text-sm font-semibold text-[#142347]">
                        ₹{selectedHall.basePriceFullDay.toLocaleString('en-IN')}
                      </div>
                    </div>
                  </div>

                  <Link
                    href={`/book?hallId=${selectedHall.id}`}
                    className="w-full py-3.5 px-4 rounded-xl bg-gradient-to-r from-[#F4C4CB] via-[#EBAEB6] to-[#DF97A2] hover:from-[#FCE0E4] hover:to-[#EAA8B2] text-[#142347] font-bold text-xs uppercase tracking-wider shadow-lg shadow-[#D995A0]/30 flex items-center justify-center gap-2 transition-all"
                  >
                    <span>Proceed to Book {selectedHall.name}</span>
                    <ArrowRight className="w-4 h-4" />
                  </Link>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Side-by-Side Comparison Modal */}
        {showComparison && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/85 backdrop-blur-md animate-in fade-in duration-200">
            <div className="bg-white border border-[#DFB0B8] rounded-3xl max-w-5xl w-full max-h-[90vh] overflow-y-auto p-6 sm:p-8 shadow-2xl space-y-6">
              <div className="flex justify-between items-center border-b border-[#E8BFC6] pb-4">
                <div>
                  <h3 className="text-2xl font-serif font-bold text-[#142347] flex items-center gap-2">
                    <Scale className="w-6 h-6 text-[#9E4554]" />
                    <span>Hall Comparison Matrix</span>
                  </h3>
                  <p className="text-xs text-[#625565]">Compare capacities, dimensions, and rental options</p>
                </div>
                <button
                  onClick={() => setShowComparison(false)}
                  className="p-2 rounded-xl bg-[#F8DCE1] hover:bg-[#F2C6CE] text-[#364468]"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              {/* Responsive Comparison Table */}
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs sm:text-sm">
                  <thead>
                    <tr className="border-b border-[#E8BFC6] text-[#625565]">
                      <th className="py-3 px-4 font-semibold uppercase tracking-wider">Metric</th>
                      {halls.map((h) => (
                        <th key={h.id} className="py-3 px-4 font-bold text-[#9E4554] font-serif text-base">
                          {h.name}
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#EBC7CE]/60 text-[#364468]">
                    <tr>
                      <td className="py-3 px-4 font-semibold text-[#625565]">Total Area</td>
                      {halls.map((h) => (
                        <td key={h.id} className="py-3 px-4 font-medium text-[#142347]">
                          {h.areaSqFt.toLocaleString('en-IN')} sq.ft
                        </td>
                      ))}
                    </tr>
                    <tr>
                      <td className="py-3 px-4 font-semibold text-[#625565]">Dimensions</td>
                      {halls.map((h) => (
                        <td key={h.id} className="py-3 px-4">
                          {h.dimensions}
                        </td>
                      ))}
                    </tr>
                    <tr>
                      <td className="py-3 px-4 font-semibold text-[#625565]">Seating Capacity</td>
                      {halls.map((h) => (
                        <td key={h.id} className="py-3 px-4 font-bold text-emerald-700">
                          {h.capacitySeated} Guests
                        </td>
                      ))}
                    </tr>
                    <tr>
                      <td className="py-3 px-4 font-semibold text-[#625565]">Floating Capacity</td>
                      {halls.map((h) => (
                        <td key={h.id} className="py-3 px-4">
                          {h.capacityFloating} Guests
                        </td>
                      ))}
                    </tr>
                    <tr>
                      <td className="py-3 px-4 font-semibold text-[#625565]">Dining Capacity</td>
                      {halls.map((h) => (
                        <td key={h.id} className="py-3 px-4 font-semibold text-teal-700">
                          {h.diningCapacity} Seated
                        </td>
                      ))}
                    </tr>
                    <tr>
                      <td className="py-3 px-4 font-semibold text-[#625565]">Morning Slot Rate</td>
                      {halls.map((h) => (
                        <td key={h.id} className="py-3 px-4 font-bold text-[#9E4554]">
                          ₹{h.basePriceMorning.toLocaleString('en-IN')}
                        </td>
                      ))}
                    </tr>
                    <tr>
                      <td className="py-3 px-4 font-semibold text-[#625565]">Full Day Rate</td>
                      {halls.map((h) => (
                        <td key={h.id} className="py-3 px-4 font-bold text-[#9E4554]">
                          ₹{h.basePriceFullDay.toLocaleString('en-IN')}
                        </td>
                      ))}
                    </tr>
                    <tr>
                      <td className="py-3 px-4 font-semibold text-[#625565]">AC Guest Rooms</td>
                      {halls.map((h) => (
                        <td key={h.id} className="py-3 px-4">
                          {h.roomsIncluded} Rooms
                        </td>
                      ))}
                    </tr>
                    <tr>
                      <td className="py-3 px-4 font-semibold text-[#625565]">Car Parking</td>
                      {halls.map((h) => (
                        <td key={h.id} className="py-3 px-4">
                          {h.parkingCapacityCars} Cars
                        </td>
                      ))}
                    </tr>
                  </tbody>
                </table>
              </div>

              <div className="flex justify-end pt-4 border-t border-[#E8BFC6]">
                <button
                  onClick={() => setShowComparison(false)}
                  className="px-6 py-2.5 rounded-xl bg-[#F0B4BE] text-[#142347] font-bold text-xs uppercase tracking-wider"
                >
                  Close Comparison
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
