'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import {
  Calendar,
  Sparkles,
  Users,
  ArrowRight,
  ShieldCheck,
  MapPin,
  Car,
  Snowflake,
  Zap,
  ChevronLeft,
  ChevronRight,
} from 'lucide-react';
import { Hall, SiteSettings } from '@/types';
import AvailabilityModal from './AvailabilityModal';

interface HeroSectionProps {
  settings?: SiteSettings;
  halls?: Hall[];
}

const HERO_SLIDES = [
  {
    image: '/images/hero_mandapam.jpg',
    title: 'Grand Kalyana Mandapam',
    tag: 'Flagship Royal Mandapam Stage',
    desc: '45-ft elevated stage decorated with fresh florals, golden pillars & chandeliers.',
  },
  {
    image: '/images/grand_auditorium.jpg',
    title: 'Pillarless Royal Auditorium',
    tag: '12,000 Sq.Ft Pillar-Free Space',
    desc: '1,500 guest capacity with 24-ft high ceiling and unobstructed viewing.',
  },
  {
    image: '/images/exterior_facade.jpg',
    title: 'Architectural Campus Facade',
    tag: 'Illuminated Highway Landmark',
    desc: 'Grand entrance portico, architectural LED lighting, and 120-car parking.',
  },
  {
    image: '/images/entrance_lobby.jpg',
    title: 'Imperial Reception Foyer',
    tag: 'Double-Height Chandelier Lobby',
    desc: 'Polished cream marble, traditional floral Urli, and hospitality desk.',
  },
  {
    image: '/images/dining_hall.jpg',
    title: 'Annapoorna Royal Dining',
    tag: '500-Seater Banquet Dining Hall',
    desc: 'Hygienic granite dining tables with commercial stainless steel kitchen.',
  },
  {
    image: '/images/reception_stage.jpg',
    title: 'Designer Reception Stage',
    tag: 'Blush Floral & Fairy Light Canopy',
    desc: 'Circular geometric arch with spotlights and royal couple sofa.',
  },
  {
    image: '/images/bridal_suite.jpg',
    title: 'Luxury AC Bridal Suite',
    tag: '8 Ensuite Dressing Salons',
    desc: 'Hollywood illuminated vanity mirror, velvet seating, and teak wardrobes.',
  },
  {
    image: '/images/mini_hall.jpg',
    title: 'Sannidhi Mini AC Banquet',
    tag: '350 Capacity Sangeet & Engagement',
    desc: 'Ideal for intimate family ceremonies, birthdays, and corporate conclaves.',
  },
];

export default function HeroSection({ settings, halls = [] }: HeroSectionProps) {
  const [currentSlide, setCurrentSlide] = useState(0);
  const [isModalOpen, setIsModalOpen] = useState(false);

  const hallName = settings?.name || 'CVR Convention Hall';
  const tagline = settings?.tagline || 'Celebrate Your Grand Moments in Royal Splendor';

  // Auto-slide background every 5 seconds
  useEffect(() => {
    const timer = setInterval(() => {
      setCurrentSlide((prev) => (prev + 1) % HERO_SLIDES.length);
    }, 5000);
    return () => clearInterval(timer);
  }, []);

  const handlePrevSlide = () => {
    setCurrentSlide((prev) => (prev - 1 + HERO_SLIDES.length) % HERO_SLIDES.length);
  };

  const handleNextSlide = () => {
    setCurrentSlide((prev) => (prev + 1) % HERO_SLIDES.length);
  };

  return (
    <>
      <section className="relative min-h-[90vh] flex flex-col justify-between overflow-hidden bg-slate-950 pt-8 pb-10">
        {/* Dynamic Full Background Image with MAXIMUM CLARITY & HIGH OPACITY */}
        <div className="absolute inset-0 z-0">
          <Image
            src={HERO_SLIDES[currentSlide].image}
            alt={HERO_SLIDES[currentSlide].title}
            fill
            priority
            className="object-cover object-center transition-all duration-1000 scale-100"
            quality={95}
          />
          {/* Very light, crystal-clear overlays: Full vibrant opacity of the convention hall! */}
          <div className="absolute inset-0 bg-gradient-to-t from-slate-950 via-slate-950/30 to-slate-950/15" />
          <div className="absolute inset-0 bg-gradient-to-r from-slate-950/70 via-slate-950/35 to-transparent" />
        </div>

        {/* Slide Controls overlay */}
        <div className="absolute inset-x-4 top-1/2 -translate-y-1/2 z-20 flex justify-between pointer-events-none">
          <button
            type="button"
            onClick={handlePrevSlide}
            className="pointer-events-auto p-3 rounded-full bg-slate-950/70 hover:bg-amber-500 text-white hover:text-slate-950 border border-white/20 transition-all backdrop-blur-md shadow-xl hover:scale-110 active:scale-95"
            aria-label="Previous Slide"
          >
            <ChevronLeft className="w-6 h-6" />
          </button>
          <button
            type="button"
            onClick={handleNextSlide}
            className="pointer-events-auto p-3 rounded-full bg-slate-950/70 hover:bg-amber-500 text-white hover:text-slate-950 border border-white/20 transition-all backdrop-blur-md shadow-xl hover:scale-110 active:scale-95"
            aria-label="Next Slide"
          >
            <ChevronRight className="w-6 h-6" />
          </button>
        </div>

        {/* Main Content (Images Box Removed, Spacious & Clean) */}
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10 w-full my-auto py-8">
          <div className="max-w-3xl space-y-6">
            {/* Pill Tag */}
            <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-slate-950/75 border border-amber-400/60 backdrop-blur-md shadow-xl">
              <Sparkles className="w-4 h-4 text-amber-400 animate-pulse" />
              <span className="text-xs font-bold uppercase tracking-wider text-amber-300">
                Tangutur&apos;s Premier Convention Landmark (Near Indian Petrol Station)
              </span>
            </div>

            {/* Main Headline */}
            <div className="space-y-3">
              <h1 className="text-4xl sm:text-5xl lg:text-6xl font-serif font-bold text-white tracking-tight leading-[1.12] drop-shadow-2xl">
                {tagline.split('in')[0]} in{' '}
                <span className="text-transparent bg-clip-text bg-gradient-to-r from-amber-300 via-amber-400 to-amber-500 font-extrabold">
                  Royal Splendor
                </span>
              </h1>
              <p className="text-base sm:text-xl text-slate-100 font-medium max-w-2xl leading-relaxed drop-shadow-lg">
                Welcome to <strong className="text-white font-bold">{hallName}</strong> at Tangutur. Experience 12,000 sq.ft of pillarless luxury, central air conditioning, 500-seater dining plaza, 8 AC suites, and 120+ vehicle highway parking.
              </p>
            </div>

            {/* Current Background Venue Indicator Tag */}
            <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-xl bg-slate-950/80 backdrop-blur-md border border-white/20 text-xs text-slate-200">
              <span className="w-2 h-2 rounded-full bg-emerald-400 animate-ping" />
              <span className="text-slate-400">Viewing:</span>
              <strong className="text-amber-300 font-serif">{HERO_SLIDES[currentSlide].title}</strong>
              <span className="text-slate-400 text-[11px]">({HERO_SLIDES[currentSlide].tag})</span>
            </div>

            {/* Trust Highlights */}
            <div className="flex flex-wrap items-center gap-3 text-xs font-semibold text-slate-100">
              <div className="flex items-center gap-1.5 bg-slate-950/80 backdrop-blur-md border border-white/20 px-3.5 py-2 rounded-xl shadow-lg">
                <MapPin className="w-4 h-4 text-rose-400" />
                <span>Kondepi Road, Tangutur (NH16 Corridor)</span>
              </div>
              <div className="flex items-center gap-1.5 bg-slate-950/80 backdrop-blur-md border border-white/20 px-3.5 py-2 rounded-xl shadow-lg">
                <ShieldCheck className="w-4 h-4 text-emerald-400" />
                <span>Zero Double-Booking Guarantee</span>
              </div>
            </div>

            {/* Action Buttons: Reserve Now & Check Availability Popup */}
            <div className="flex flex-wrap items-center gap-4 pt-2">
              <Link
                href="/book"
                className="flex items-center gap-2.5 px-8 py-4 rounded-xl bg-gradient-to-r from-amber-500 via-amber-400 to-amber-600 text-slate-950 font-bold text-sm tracking-wide uppercase shadow-2xl shadow-amber-500/40 hover:shadow-amber-500/60 hover:scale-[1.02] active:scale-[0.98] transition-all"
              >
                <Calendar className="w-5 h-5 text-slate-950" />
                <span>Reserve Hall Now</span>
                <ArrowRight className="w-4 h-4 ml-0.5" />
              </Link>

              <button
                type="button"
                onClick={() => setIsModalOpen(true)}
                className="flex items-center gap-2 px-7 py-4 rounded-xl bg-slate-950/90 hover:bg-slate-900 text-amber-300 hover:text-white font-bold text-sm border-2 border-amber-500/50 hover:border-amber-400 backdrop-blur-md shadow-2xl transition-all"
              >
                <Calendar className="w-5 h-5 text-amber-400" />
                <span>Check Availability (Popup)</span>
              </button>
            </div>

            {/* Trust Metric Badges */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-6 border-t border-white/20">
              <div className="bg-slate-950/80 backdrop-blur-md border border-white/15 rounded-2xl p-3.5 shadow-xl">
                <div className="flex items-center gap-2 text-amber-400 mb-1">
                  <Users className="w-4 h-4" />
                  <span className="text-xl font-bold font-serif text-white">1,500+</span>
                </div>
                <p className="text-[11px] text-slate-200 font-semibold">Floating Capacity</p>
              </div>

              <div className="bg-slate-950/80 backdrop-blur-md border border-white/15 rounded-2xl p-3.5 shadow-xl">
                <div className="flex items-center gap-2 text-cyan-400 mb-1">
                  <Snowflake className="w-4 h-4" />
                  <span className="text-xl font-bold font-serif text-white">100%</span>
                </div>
                <p className="text-[11px] text-slate-200 font-semibold">Central AC Hall</p>
              </div>

              <div className="bg-slate-950/80 backdrop-blur-md border border-white/15 rounded-2xl p-3.5 shadow-xl">
                <div className="flex items-center gap-2 text-emerald-400 mb-1">
                  <Car className="w-4 h-4" />
                  <span className="text-xl font-bold font-serif text-white">120+</span>
                </div>
                <p className="text-[11px] text-slate-200 font-semibold">Car Parking Bays</p>
              </div>

              <div className="bg-slate-950/80 backdrop-blur-md border border-white/15 rounded-2xl p-3.5 shadow-xl">
                <div className="flex items-center gap-2 text-yellow-400 mb-1">
                  <Zap className="w-4 h-4" />
                  <span className="text-xl font-bold font-serif text-white">125 kVA</span>
                </div>
                <p className="text-[11px] text-slate-200 font-semibold">Silent Genset Backup</p>
              </div>
            </div>
          </div>
        </div>

        {/* Bottom Slide Indicators Bar */}
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10 w-full flex flex-col sm:flex-row items-center justify-between gap-3 pt-4 border-t border-white/10">
          <div className="flex items-center gap-2">
            <span className="text-xs text-slate-300 font-medium">Browse Convention Spaces:</span>
            <div className="flex items-center gap-1.5">
              {HERO_SLIDES.map((slide, idx) => (
                <button
                  key={idx}
                  type="button"
                  onClick={() => setCurrentSlide(idx)}
                  className={`h-2 rounded-full transition-all ${
                    currentSlide === idx
                      ? 'w-8 bg-amber-400'
                      : 'w-2.5 bg-slate-700/80 hover:bg-slate-500'
                  }`}
                  title={slide.title}
                  aria-label={`Go to slide ${idx + 1}`}
                />
              ))}
            </div>
          </div>

          <div className="text-xs text-amber-300/90 font-mono">
            {currentSlide + 1} / {HERO_SLIDES.length}: {HERO_SLIDES[currentSlide].title}
          </div>
        </div>
      </section>

      {/* Dedicated Check Availability Modal Popup */}
      <AvailabilityModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        halls={halls}
      />
    </>
  );
}
