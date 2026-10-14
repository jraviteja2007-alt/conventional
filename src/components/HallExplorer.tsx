'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import {
  Users,
  Maximize,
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
    <section id="halls" className="py-24 bg-slate-950 text-white relative">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Section Header */}
        <div className="flex flex-col md:flex-row md:items-end justify-between mb-12 gap-6">
          <div className="space-y-3 max-w-2xl">
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-amber-500/10 border border-amber-500/30 text-amber-300 text-xs font-semibold uppercase tracking-wider">
              <Crown className="w-3.5 h-3.5" />
              <span>Architectural Elegance</span>
            </div>
            <h2 className="text-3xl sm:text-4xl font-serif font-bold text-white tracking-tight">
              Explore Our Grand Event Spaces
            </h2>
            <p className="text-sm sm:text-base text-slate-400">
              From grand 1,500-guest wedding ceremonies to corporate symposiums, explore our versatile air-conditioned halls and dining arenas in Tangutur.
            </p>
          </div>

          <div className="flex items-center gap-3">
            <button
              onClick={() => setShowComparison(true)}
              className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-slate-900 hover:bg-slate-800 border border-amber-500/30 text-amber-300 font-semibold text-xs tracking-wide transition-all shadow-md"
            >
              <Scale className="w-4 h-4 text-amber-400" />
              <span>Compare All Halls</span>
            </button>
            <Link
              href="/book"
              className="flex items-center gap-2 px-5 py-2.5 rounded-xl bg-gradient-to-r from-amber-500 to-amber-600 text-slate-950 font-bold text-xs uppercase tracking-wider shadow-md hover:scale-[1.02] transition-all"
            >
              <span>Book Space</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
        </div>

        {/* Hall Selection Tabs */}
        <div className="flex flex-wrap gap-3 pb-8 border-b border-slate-800">
          {halls.map((hall) => {
            const isActive = hall.id === activeTab;
            return (
              <button
                key={hall.id}
                onClick={() => setActiveTab(hall.id)}
                className={`flex items-center gap-3 px-5 py-3 rounded-2xl border text-sm font-semibold transition-all ${
                  isActive
                    ? 'bg-amber-500/10 border-amber-400 text-amber-300 shadow-lg shadow-amber-500/10'
                    : 'bg-slate-900/60 border-slate-800 text-slate-400 hover:text-white hover:border-slate-700'
                }`}
              >
                <div
                  className={`w-2.5 h-2.5 rounded-full ${
                    isActive ? 'bg-amber-400 ring-4 ring-amber-400/20' : 'bg-slate-600'
                  }`}
                />
                <span className="font-serif">{hall.name}</span>
                {hall.isPopular && (
                  <span className="text-[10px] px-2 py-0.5 rounded-full bg-amber-500 text-slate-950 font-bold uppercase">
                    Popular
                  </span>
                )}
              </button>
            );
          })}
        </div>

        {/* Active Hall Showcase Card */}
        {selectedHall && (
          <div className="mt-8 bg-slate-900/70 border border-slate-800 rounded-3xl overflow-hidden shadow-2xl">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-0">
              {/* Left: Gallery Image Preview */}
              <div className="lg:col-span-7 relative min-h-[380px] lg:min-h-[520px]">
                <Image
                  src={selectedHall.images[0] || '/images/hero_mandapam.jpg'}
                  alt={selectedHall.name}
                  fill
                  className="object-cover object-center"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-slate-950 via-slate-950/20 to-transparent" />

                {/* Floating Badge */}
                <div className="absolute top-6 left-6 px-3.5 py-1.5 rounded-full bg-slate-950/80 backdrop-blur-md border border-amber-400/40 text-amber-300 text-xs font-semibold flex items-center gap-1.5">
                  <Sparkles className="w-3.5 h-3.5 text-amber-400" />
                  <span>{selectedHall.tagline}</span>
                </div>

                {/* Bottom stats inside image */}
                <div className="absolute bottom-6 left-6 right-6 flex flex-wrap gap-3">
                  <div className="bg-slate-950/85 backdrop-blur-md border border-white/10 rounded-xl px-4 py-2 text-xs">
                    <span className="text-slate-400 block text-[10px]">Total Area</span>
                    <strong className="text-white text-sm font-serif">
                      {selectedHall.areaSqFt.toLocaleString('en-IN')} Sq.Ft
                    </strong>
                  </div>
                  <div className="bg-slate-950/85 backdrop-blur-md border border-white/10 rounded-xl px-4 py-2 text-xs">
                    <span className="text-slate-400 block text-[10px]">Dimensions</span>
                    <strong className="text-white text-sm font-serif">{selectedHall.dimensions}</strong>
                  </div>
                  <div className="bg-slate-950/85 backdrop-blur-md border border-white/10 rounded-xl px-4 py-2 text-xs">
                    <span className="text-slate-400 block text-[10px]">Ceiling Clearance</span>
                    <strong className="text-white text-sm font-serif">{selectedHall.heightFt} Feet High</strong>
                  </div>
                </div>
              </div>

              {/* Right: Detailed Specs & Pricing */}
              <div className="lg:col-span-5 p-7 sm:p-9 flex flex-col justify-between space-y-6">
                <div>
                  <div className="space-y-2">
                    <h3 className="text-2xl sm:text-3xl font-serif font-bold text-white">
                      {selectedHall.name}
                    </h3>
                    <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">
                      {selectedHall.description}
                    </p>
                  </div>

                  {/* Capacity & Infrastructure Badges */}
                  <div className="grid grid-cols-2 gap-3 my-6">
                    <div className="p-3 rounded-xl bg-slate-950 border border-slate-800">
                      <div className="flex items-center gap-2 text-amber-400 text-xs mb-1">
                        <Users className="w-4 h-4" />
                        <span>Seating Capacity</span>
                      </div>
                      <div className="text-lg font-bold text-white font-serif">
                        {selectedHall.capacitySeated} Guests
                      </div>
                      <div className="text-[11px] text-slate-400">
                        Up to {selectedHall.capacityFloating} Floating
                      </div>
                    </div>

                    <div className="p-3 rounded-xl bg-slate-950 border border-slate-800">
                      <div className="flex items-center gap-2 text-cyan-400 text-xs mb-1">
                        <Snowflake className="w-4 h-4" />
                        <span>Dining Capacity</span>
                      </div>
                      <div className="text-lg font-bold text-white font-serif">
                        {selectedHall.diningCapacity} Seated
                      </div>
                      <div className="text-[11px] text-slate-400">Per batch dining</div>
                    </div>

                    <div className="p-3 rounded-xl bg-slate-950 border border-slate-800">
                      <div className="flex items-center gap-2 text-emerald-400 text-xs mb-1">
                        <Car className="w-4 h-4" />
                        <span>Parking Allowance</span>
                      </div>
                      <div className="text-base font-bold text-white font-serif">
                        {selectedHall.parkingCapacityCars} Cars
                      </div>
                      <div className="text-[11px] text-slate-400">
                        + {selectedHall.parkingCapacityBikes} Two-wheelers
                      </div>
                    </div>

                    <div className="p-3 rounded-xl bg-slate-950 border border-slate-800">
                      <div className="flex items-center gap-2 text-purple-400 text-xs mb-1">
                        <BedDouble className="w-4 h-4" />
                        <span>AC Suites Included</span>
                      </div>
                      <div className="text-base font-bold text-white font-serif">
                        {selectedHall.roomsIncluded} Deluxe Rooms
                      </div>
                      <div className="text-[11px] text-slate-400">Attached restrooms</div>
                    </div>
                  </div>

                  {/* Key Features List */}
                  <div>
                    <h4 className="text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2.5">
                      Space Highlights & Amenities
                    </h4>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                      {selectedHall.features.slice(0, 6).map((feat, idx) => (
                        <div key={idx} className="flex items-start gap-2 text-xs text-slate-300">
                          <Check className="w-3.5 h-3.5 text-amber-400 shrink-0 mt-0.5" />
                          <span>{feat}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>

                {/* Base Pricing & Direct Booking */}
                <div className="pt-6 border-t border-slate-800 space-y-4">
                  <div className="flex items-baseline justify-between">
                    <div>
                      <span className="text-xs text-slate-400">Base Rental Starts From</span>
                      <div className="text-2xl font-serif font-bold text-amber-400">
                        ₹{selectedHall.basePriceMorning.toLocaleString('en-IN')}{' '}
                        <span className="text-xs font-sans text-slate-400">/ Morning Slot</span>
                      </div>
                    </div>

                    <div className="text-right text-xs text-slate-400">
                      <span>Full Day Access</span>
                      <div className="text-sm font-semibold text-white">
                        ₹{selectedHall.basePriceFullDay.toLocaleString('en-IN')}
                      </div>
                    </div>
                  </div>

                  <Link
                    href={`/book?hallId=${selectedHall.id}`}
                    className="w-full py-3.5 px-4 rounded-xl bg-gradient-to-r from-amber-500 via-amber-400 to-amber-600 hover:from-amber-400 hover:to-amber-500 text-slate-950 font-bold text-xs uppercase tracking-wider shadow-lg shadow-amber-500/25 flex items-center justify-center gap-2 transition-all"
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
            <div className="bg-slate-900 border border-slate-700 rounded-3xl max-w-5xl w-full max-h-[90vh] overflow-y-auto p-6 sm:p-8 shadow-2xl space-y-6">
              <div className="flex justify-between items-center border-b border-slate-800 pb-4">
                <div>
                  <h3 className="text-2xl font-serif font-bold text-white flex items-center gap-2">
                    <Scale className="w-6 h-6 text-amber-400" />
                    <span>Hall Comparison Matrix</span>
                  </h3>
                  <p className="text-xs text-slate-400">Compare capacities, dimensions, and rental options</p>
                </div>
                <button
                  onClick={() => setShowComparison(false)}
                  className="p-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              {/* Responsive Comparison Table */}
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs sm:text-sm">
                  <thead>
                    <tr className="border-b border-slate-800 text-slate-400">
                      <th className="py-3 px-4 font-semibold uppercase tracking-wider">Metric</th>
                      {halls.map((h) => (
                        <th key={h.id} className="py-3 px-4 font-bold text-amber-400 font-serif text-base">
                          {h.name}
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-800/60 text-slate-300">
                    <tr>
                      <td className="py-3 px-4 font-semibold text-slate-400">Total Area</td>
                      {halls.map((h) => (
                        <td key={h.id} className="py-3 px-4 font-medium text-white">
                          {h.areaSqFt.toLocaleString('en-IN')} sq.ft
                        </td>
                      ))}
                    </tr>
                    <tr>
                      <td className="py-3 px-4 font-semibold text-slate-400">Dimensions</td>
                      {halls.map((h) => (
                        <td key={h.id} className="py-3 px-4">
                          {h.dimensions}
                        </td>
                      ))}
                    </tr>
                    <tr>
                      <td className="py-3 px-4 font-semibold text-slate-400">Seating Capacity</td>
                      {halls.map((h) => (
                        <td key={h.id} className="py-3 px-4 font-bold text-emerald-400">
                          {h.capacitySeated} Guests
                        </td>
                      ))}
                    </tr>
                    <tr>
                      <td className="py-3 px-4 font-semibold text-slate-400">Floating Capacity</td>
                      {halls.map((h) => (
                        <td key={h.id} className="py-3 px-4">
                          {h.capacityFloating} Guests
                        </td>
                      ))}
                    </tr>
                    <tr>
                      <td className="py-3 px-4 font-semibold text-slate-400">Dining Capacity</td>
                      {halls.map((h) => (
                        <td key={h.id} className="py-3 px-4 font-semibold text-cyan-300">
                          {h.diningCapacity} Seated
                        </td>
                      ))}
                    </tr>
                    <tr>
                      <td className="py-3 px-4 font-semibold text-slate-400">Morning Slot Rate</td>
                      {halls.map((h) => (
                        <td key={h.id} className="py-3 px-4 font-bold text-amber-400">
                          ₹{h.basePriceMorning.toLocaleString('en-IN')}
                        </td>
                      ))}
                    </tr>
                    <tr>
                      <td className="py-3 px-4 font-semibold text-slate-400">Full Day Rate</td>
                      {halls.map((h) => (
                        <td key={h.id} className="py-3 px-4 font-bold text-amber-400">
                          ₹{h.basePriceFullDay.toLocaleString('en-IN')}
                        </td>
                      ))}
                    </tr>
                    <tr>
                      <td className="py-3 px-4 font-semibold text-slate-400">AC Guest Rooms</td>
                      {halls.map((h) => (
                        <td key={h.id} className="py-3 px-4">
                          {h.roomsIncluded} Rooms
                        </td>
                      ))}
                    </tr>
                    <tr>
                      <td className="py-3 px-4 font-semibold text-slate-400">Car Parking</td>
                      {halls.map((h) => (
                        <td key={h.id} className="py-3 px-4">
                          {h.parkingCapacityCars} Cars
                        </td>
                      ))}
                    </tr>
                  </tbody>
                </table>
              </div>

              <div className="flex justify-end pt-4 border-t border-slate-800">
                <button
                  onClick={() => setShowComparison(false)}
                  className="px-6 py-2.5 rounded-xl bg-amber-500 text-slate-950 font-bold text-xs uppercase tracking-wider"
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
