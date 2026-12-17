'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import {
  Calendar,
  Users,
  ArrowRight,
  ShieldCheck,
  MapPin,
  Car,
  Snowflake,
  Zap,
  ChevronLeft,
  ChevronRight,
  Building2,
  ClipboardList,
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
    tag: 'Convention Hall • Royal Stage',
  },
  {
    image: '/images/grand_auditorium.jpg',
    title: 'Pillarless Royal Auditorium',
    tag: '12,000 Sq.Ft Pillar-Free Space',
  },
  {
    image: '/images/reception_stage.jpg',
    title: 'Designer Reception Setup',
    tag: 'Event Planning • Floral Backdrop',
  },
  {
    image: '/images/sangeet_stage.jpg',
    title: 'Celebration & Sangeet Lighting',
    tag: 'Event Management • Stage Lighting',
  },
  {
    image: '/images/exterior_facade.jpg',
    title: 'Architectural Campus Facade',
    tag: 'Highway Landmark • 120-Car Parking',
  },
  {
    image: '/images/entrance_lobby.jpg',
    title: 'Imperial Reception Foyer',
    tag: 'Double-Height Chandelier Lobby',
  },
  {
    image: '/images/dining_hall.jpg',
    title: 'Annapoorna Royal Dining',
    tag: '500-Seater Banquet Dining Hall',
  },
  {
    image: '/images/mini_hall.jpg',
    title: 'Sannidhi Mini AC Banquet',
    tag: 'Engagements, Birthdays & Corporate',
  },
];

export default function HeroSection({ settings, halls = [] }: HeroSectionProps) {
  const [currentSlide, setCurrentSlide] = useState(0);
  const [isModalOpen, setIsModalOpen] = useState(false);

  const brandName = settings?.name || 'AKHEEL EVENTS';
  const brandPositioning = settings?.brandPositioning || 'Convention Hall & Event Management';
  const headline =
    settings?.heroHeadline || 'Every Celebration Begins With the Perfect Plan.';
  const description =
    settings?.heroDescription ||
    'From elegant convention hall bookings to complete event planning and management, Akheel Events helps make your special occasions memorable.';
  const tagline = settings?.tagline;

  useEffect(() => {
    const timer = setInterval(() => {
      setCurrentSlide((prev) => (prev + 1) % HERO_SLIDES.length);
    }, 5500);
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
      <section className="relative min-h-[88vh] flex flex-col justify-between overflow-hidden bg-slate-950 pt-8 pb-10">
        {/* Background Slideshow */}
        <div className="absolute inset-0 z-0">
          <Image
            src={HERO_SLIDES[currentSlide].image}
            alt={HERO_SLIDES[currentSlide].title}
            fill
            priority
            className="object-cover object-center transition-all duration-1000 scale-100"
            quality={95}
          />
          <div className="absolute inset-0 bg-gradient-to-t from-slate-950 via-slate-950/45 to-slate-950/25" />
          <div className="absolute inset-0 bg-gradient-to-r from-slate-950/85 via-slate-950/50 to-transparent" />
        </div>

        {/* Slide Controls */}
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

        {/* Main Content */}
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10 w-full my-auto py-8">
          <div className="max-w-3xl space-y-6">
            {/* Brand Positioning Pill */}
            <div className="inline-flex items-center gap-2.5 px-3.5 py-1.5 rounded-full bg-slate-950/80 border border-amber-400/60 backdrop-blur-md shadow-xl">
              <img
                src={settings?.logoUrl || '/images/akheel-logo.jpg'}
                alt={brandName}
                className="w-6 h-6 rounded-full object-cover scale-[1.06] border border-amber-300/60 shrink-0"
              />
              <span className="text-xs font-bold uppercase tracking-wider text-amber-300">
                {brandName} — {brandPositioning}
              </span>
            </div>

            {/* Main Headline */}
            <div className="space-y-3">
              <h1 className="text-4xl sm:text-5xl lg:text-6xl font-serif font-bold text-white tracking-tight leading-[1.12] drop-shadow-2xl">
                {headline}
              </h1>
              {tagline && tagline !== headline && (
                <p className="text-sm sm:text-base font-semibold text-amber-300 tracking-wide">
                  {tagline}
                </p>
              )}
              <p className="text-base sm:text-lg text-slate-100 font-medium max-w-2xl leading-relaxed drop-shadow-lg">
                {description}
              </p>
            </div>

            {/* Current Slide Indicator */}
            <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-xl bg-slate-950/80 backdrop-blur-md border border-white/20 text-xs text-slate-200">
              <span className="w-2 h-2 rounded-full bg-emerald-400 animate-ping" />
              <span className="text-slate-400">Preview:</span>
              <strong className="text-amber-300 font-serif">{HERO_SLIDES[currentSlide].title}</strong>
              <span className="text-slate-400 text-[11px]">({HERO_SLIDES[currentSlide].tag})</span>
            </div>

            {/* Dual Division Highlight Chips */}
            <div className="flex flex-wrap items-center gap-3 text-xs font-semibold text-slate-100">
              <div className="flex items-center gap-1.5 bg-slate-950/80 backdrop-blur-md border border-white/20 px-3.5 py-2 rounded-xl shadow-lg">
                <MapPin className="w-4 h-4 text-rose-400" />
                <span>{settings?.location || 'Tangutur, Prakasam District'}</span>
              </div>
              <div className="flex items-center gap-1.5 bg-slate-950/80 backdrop-blur-md border border-white/20 px-3.5 py-2 rounded-xl shadow-lg">
                <ShieldCheck className="w-4 h-4 text-emerald-400" />
                <span>Convention Hall & Complete Event Planning</span>
              </div>
            </div>

            {/* Primary & Secondary CTAs */}
            <div className="flex flex-wrap items-center gap-3.5 pt-2">
              <Link
                href="/convention-hall"
                className="flex items-center gap-2.5 px-7 py-4 rounded-xl bg-gradient-to-r from-amber-500 via-amber-400 to-amber-600 text-slate-950 font-bold text-xs sm:text-sm tracking-wide uppercase shadow-2xl shadow-amber-500/35 hover:shadow-amber-500/55 hover:scale-[1.02] active:scale-[0.98] transition-all"
              >
                <Building2 className="w-4 h-4 text-slate-950" />
                <span>Explore Convention Hall</span>
                <ArrowRight className="w-4 h-4" />
              </Link>

              <Link
                href="/event-services"
                className="flex items-center gap-2 px-6 py-4 rounded-xl bg-gradient-to-r from-[#7A0C22] to-[#5c0819] hover:from-[#8f1029] hover:to-[#7A0C22] text-amber-200 hover:text-white font-bold text-xs sm:text-sm tracking-wide uppercase border border-amber-400/40 shadow-2xl transition-all"
              >
                <ClipboardList className="w-4 h-4 text-amber-300" />
                <span>Explore Event Services</span>
              </Link>

              <button
                type="button"
                onClick={() => setIsModalOpen(true)}
                className="flex items-center gap-2 px-5 py-4 rounded-xl bg-slate-950/90 hover:bg-slate-900 text-amber-300 hover:text-white font-bold text-xs sm:text-sm border border-amber-500/40 backdrop-blur-md shadow-xl transition-all"
              >
                <Calendar className="w-4 h-4 text-amber-400" />
                <span>Check Availability</span>
              </button>
            </div>

            {/* Convention Hall Quick Metrics */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-6 border-t border-white/20">
              <div className="bg-slate-950/80 backdrop-blur-md border border-white/15 rounded-2xl p-3.5 shadow-xl">
                <div className="flex items-center gap-2 text-amber-400 mb-1">
                  <Users className="w-4 h-4" />
                  <span className="text-xl font-bold font-serif text-white">1,500+</span>
                </div>
                <p className="text-[11px] text-slate-200 font-semibold">Hall Floating Capacity</p>
              </div>

              <div className="bg-slate-950/80 backdrop-blur-md border border-white/15 rounded-2xl p-3.5 shadow-xl">
                <div className="flex items-center gap-2 text-cyan-400 mb-1">
                  <Snowflake className="w-4 h-4" />
                  <span className="text-xl font-bold font-serif text-white">100%</span>
                </div>
                <p className="text-[11px] text-slate-200 font-semibold">Central AC Spaces</p>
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
            <span className="text-xs text-slate-300 font-medium">Venue & Event Highlights:</span>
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

      <AvailabilityModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        halls={halls}
      />
    </>
  );
}
