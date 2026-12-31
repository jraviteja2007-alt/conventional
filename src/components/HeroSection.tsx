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
      <section className="relative min-h-[80vh] sm:min-h-[88vh] flex flex-col justify-between overflow-hidden bg-[#142347] pt-5 sm:pt-8 pb-6 sm:pb-10">
        {/* Background Slideshow */}
        <div className="absolute inset-0 z-0">
          <Image
            src={HERO_SLIDES[currentSlide].image}
            alt={HERO_SLIDES[currentSlide].title}
            fill
            priority
            className="object-cover object-center transition-all duration-1000 brightness-[1.06] contrast-[1.04]"
            quality={95}
          />
          <div className="absolute inset-0 bg-gradient-to-t from-[#142347]/85 via-[#142347]/30 to-[#142347]/15 lg:bg-gradient-to-r lg:from-[#142347]/82 lg:via-[#142347]/38 lg:to-transparent" />
        </div>

        {/* Desktop Side Slide Controls (hidden on mobile/tablet so arrows never overlap text) */}
        <div className="hidden lg:flex absolute inset-x-4 top-1/2 -translate-y-1/2 z-20 justify-between pointer-events-none">
          <button
            type="button"
            onClick={handlePrevSlide}
            className="pointer-events-auto p-3 rounded-full bg-[#142347]/65 hover:bg-[#F4C7CC] text-white hover:text-[#142347] border border-[#F4C7CC]/45 transition-all backdrop-blur-md shadow-xl hover:scale-110 active:scale-95"
            aria-label="Previous Slide"
          >
            <ChevronLeft className="w-6 h-6" />
          </button>
          <button
            type="button"
            onClick={handleNextSlide}
            className="pointer-events-auto p-3 rounded-full bg-[#142347]/65 hover:bg-[#F4C7CC] text-white hover:text-[#142347] border border-[#F4C7CC]/45 transition-all backdrop-blur-md shadow-xl hover:scale-110 active:scale-95"
            aria-label="Next Slide"
          >
            <ChevronRight className="w-6 h-6" />
          </button>
        </div>

        {/* Main Content */}
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10 w-full my-auto py-4 sm:py-8">
          <div className="max-w-3xl space-y-4 sm:space-y-6">
            {/* Brand Positioning Pill */}
            <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-2xl sm:rounded-full bg-[#142347]/80 border border-[#F4C7CC]/60 backdrop-blur-md shadow-xl max-w-full">
              <img
                src={settings?.logoUrl || '/images/akheel-logo.jpg'}
                alt={brandName}
                className="w-5 h-5 sm:w-6 sm:h-6 rounded-full object-cover scale-[1.06] border border-[#F4C7CC]/80 shrink-0"
              />
              <span className="text-[10px] sm:text-xs font-bold uppercase tracking-wider text-[#F9D5DA] truncate">
                {brandName} — {brandPositioning}
              </span>
            </div>

            {/* Main Headline */}
            <div className="space-y-2.5 sm:space-y-3">
              <h1 className="text-3xl sm:text-5xl lg:text-6xl font-serif font-bold text-white tracking-tight leading-[1.14] drop-shadow-[0_4px_20px_rgba(20,35,71,0.75)]">
                {headline}
              </h1>
              {tagline && tagline !== headline && (
                <p className="text-xs sm:text-base font-semibold text-[#F7CBD1] tracking-wide">
                  {tagline}
                </p>
              )}
              <p className="text-sm sm:text-lg text-[#FCEEEF] font-medium max-w-2xl leading-relaxed drop-shadow-[0_2px_10px_rgba(20,35,71,0.65)]">
                {description}
              </p>
            </div>

            {/* Current Slide Indicator */}
            <div className="inline-flex flex-wrap items-center gap-1.5 sm:gap-2 px-3 py-1.5 rounded-xl bg-[#142347]/75 backdrop-blur-md border border-[#F4C7CC]/35 text-[11px] sm:text-xs text-[#FCE8EC] max-w-full">
              <span className="w-2 h-2 rounded-full bg-[#F4C7CC] animate-ping shrink-0" />
              <span className="text-[#D9C7CD]">Preview:</span>
              <strong className="text-[#F7CBD1] font-serif">{HERO_SLIDES[currentSlide].title}</strong>
              <span className="hidden sm:inline text-[#D9C7CD] text-[11px]">({HERO_SLIDES[currentSlide].tag})</span>
            </div>

            {/* Dual Division Highlight Chips */}
            <div className="flex flex-wrap items-center gap-2 sm:gap-3 text-[11px] sm:text-xs font-semibold text-white">
              <div className="flex items-center gap-1.5 bg-[#142347]/75 backdrop-blur-md border border-[#F4C7CC]/35 px-3 py-1.5 sm:px-3.5 sm:py-2 rounded-xl shadow-lg">
                <MapPin className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-[#F4B9C2] shrink-0" />
                <span>{settings?.location || 'Tangutur, Prakasam District'}</span>
              </div>
              <div className="flex items-center gap-1.5 bg-[#142347]/75 backdrop-blur-md border border-[#F4C7CC]/35 px-3 py-1.5 sm:px-3.5 sm:py-2 rounded-xl shadow-lg">
                <ShieldCheck className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-[#F4C7CC] shrink-0" />
                <span>Convention Hall &amp; Complete Event Planning</span>
              </div>
            </div>

            {/* Primary & Secondary CTAs */}
            <div className="grid grid-cols-1 sm:flex sm:flex-wrap items-stretch sm:items-center gap-2.5 sm:gap-3.5 pt-1 sm:pt-2">
              <Link
                href="/convention-hall"
                className="flex items-center justify-center gap-2 px-5 sm:px-7 py-3.5 sm:py-4 rounded-xl bg-gradient-to-r from-[#F9D5DA] via-[#F2BEC6] to-[#E3A2AB] hover:from-[#FCE3E7] hover:to-[#EAAEB7] text-[#142347] font-bold text-xs sm:text-sm tracking-wide uppercase shadow-2xl shadow-[#142347]/40 hover:scale-[1.02] active:scale-[0.98] transition-all"
              >
                <Building2 className="w-4 h-4 text-[#142347] shrink-0" />
                <span>Explore Convention Hall</span>
                <ArrowRight className="w-4 h-4 shrink-0" />
              </Link>

              <div className="grid grid-cols-2 sm:contents gap-2.5">
                <Link
                  href="/event-services"
                  className="flex items-center justify-center gap-1.5 sm:gap-2 px-3 sm:px-6 py-3 sm:py-4 rounded-xl bg-[#142347]/90 hover:bg-[#1E3366] text-[#FCE8EC] hover:text-white font-bold text-[11px] sm:text-sm tracking-wide uppercase border border-[#F4C7CC]/60 shadow-2xl transition-all text-center"
                >
                  <ClipboardList className="w-4 h-4 text-[#F4C7CC] shrink-0" />
                  <span>Event Services</span>
                </Link>

                <button
                  type="button"
                  onClick={() => setIsModalOpen(true)}
                  className="flex items-center justify-center gap-1.5 sm:gap-2 px-3 sm:px-5 py-3 sm:py-4 rounded-xl bg-white/95 hover:bg-[#FCE8EC] text-[#142347] font-bold text-[11px] sm:text-sm border border-[#F4C7CC] backdrop-blur-md shadow-xl transition-all text-center"
                >
                  <Calendar className="w-4 h-4 text-[#A34957] shrink-0" />
                  <span>Availability</span>
                </button>
              </div>
            </div>

            {/* Convention Hall Quick Metrics */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 sm:gap-3 pt-4 sm:pt-6 border-t border-white/25">
              <div className="bg-[#142347]/75 backdrop-blur-md border border-[#F4C7CC]/35 rounded-2xl p-3 sm:p-3.5 shadow-xl">
                <div className="flex items-center gap-2 text-[#F4C7CC] mb-0.5 sm:mb-1">
                  <Users className="w-4 h-4 shrink-0" />
                  <span className="text-lg sm:text-xl font-bold font-serif text-white">1,500+</span>
                </div>
                <p className="text-[11px] text-[#FCE8EC] font-semibold">Hall Floating Capacity</p>
              </div>

              <div className="bg-[#142347]/75 backdrop-blur-md border border-[#F4C7CC]/35 rounded-2xl p-3 sm:p-3.5 shadow-xl">
                <div className="flex items-center gap-2 text-[#F4C7CC] mb-0.5 sm:mb-1">
                  <Snowflake className="w-4 h-4 shrink-0" />
                  <span className="text-lg sm:text-xl font-bold font-serif text-white">100%</span>
                </div>
                <p className="text-[11px] text-[#FCE8EC] font-semibold">Central AC Spaces</p>
              </div>

              <div className="bg-[#142347]/75 backdrop-blur-md border border-[#F4C7CC]/35 rounded-2xl p-3 sm:p-3.5 shadow-xl">
                <div className="flex items-center gap-2 text-[#F4C7CC] mb-0.5 sm:mb-1">
                  <Car className="w-4 h-4 shrink-0" />
                  <span className="text-lg sm:text-xl font-bold font-serif text-white">120+</span>
                </div>
                <p className="text-[11px] text-[#FCE8EC] font-semibold">Car Parking Bays</p>
              </div>

              <div className="bg-[#142347]/75 backdrop-blur-md border border-[#F4C7CC]/35 rounded-2xl p-3 sm:p-3.5 shadow-xl">
                <div className="flex items-center gap-2 text-[#F4C7CC] mb-0.5 sm:mb-1">
                  <Zap className="w-4 h-4 shrink-0" />
                  <span className="text-lg sm:text-xl font-bold font-serif text-white">125 kVA</span>
                </div>
                <p className="text-[11px] text-[#FCE8EC] font-semibold">Silent Genset Backup</p>
              </div>
            </div>
          </div>
        </div>

        {/* Bottom Slide Indicators Bar */}
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10 w-full flex flex-col sm:flex-row items-center justify-between gap-2.5 pt-4 border-t border-white/15">
          <div className="flex items-center gap-2 w-full sm:w-auto justify-between sm:justify-start">
            <span className="text-xs text-[#FCE8EC] font-medium hidden sm:inline">Venue &amp; Event Highlights:</span>
            <div className="flex items-center gap-1.5">
              {HERO_SLIDES.map((slide, idx) => (
                <button
                  key={idx}
                  type="button"
                  onClick={() => setCurrentSlide(idx)}
                  className={`h-2 rounded-full transition-all ${
                    currentSlide === idx
                      ? 'w-7 sm:w-8 bg-[#F4C7CC]'
                      : 'w-2 sm:w-2.5 bg-white/45 hover:bg-white/75'
                  }`}
                  title={slide.title}
                  aria-label={`Go to slide ${idx + 1}`}
                />
              ))}
            </div>
            <div className="flex lg:hidden items-center gap-1.5">
              <button
                type="button"
                onClick={handlePrevSlide}
                className="p-1.5 rounded-full bg-[#142347]/75 border border-[#F4C7CC]/40 text-white"
                aria-label="Previous Slide"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={handleNextSlide}
                className="p-1.5 rounded-full bg-[#142347]/75 border border-[#F4C7CC]/40 text-white"
                aria-label="Next Slide"
              >
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          </div>

          <div className="text-[11px] sm:text-xs text-[#F7CBD1] font-mono text-center sm:text-right">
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
