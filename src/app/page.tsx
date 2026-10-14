import React from 'react';
import { db } from '@/lib/db';
import Navbar from '@/components/Navbar';
import HeroSection from '@/components/HeroSection';
import HallExplorer from '@/components/HallExplorer';
import AvailabilityCalendar from '@/components/AvailabilityCalendar';
import PackagesSection from '@/components/PackagesSection';
import FacilitiesSection from '@/components/FacilitiesSection';
import InteractiveGallery from '@/components/InteractiveGallery';
import ReviewsSection from '@/components/ReviewsSection';
import LocationSection from '@/components/LocationSection';
import EnquirySection from '@/components/EnquirySection';
import AiAssistantWidget from '@/components/AiAssistantWidget';
import Footer from '@/components/Footer';
import Link from 'next/link';
import Image from 'next/image';
import {
  Sparkles,
  Crown,
  Heart,
  CheckCircle2,
  Calendar,
  Phone,
  ShieldCheck,
  ArrowRight,
  MapPin,
  Clock,
  Car,
  Users,
} from 'lucide-react';

export const metadata = {
  title: 'CVR Convention Hall Tangutur | Luxury Wedding & Banquet Venue in Prakasam',
  description:
    'Experience royal weddings and grand celebrations at CVR Convention Hall, Tangutur, Prakasam Dt. Featuring 1,500-guest capacity, central AC, 500-seater dining plaza, 8 AC guest suites, and parking for 120+ cars near Indian Petrol Station.',
  keywords: [
    'CVR Convention Hall',
    'Convention Hall in Tangutur',
    'Function hall in Tangutur',
    'Wedding hall in Prakasam',
    'Marriage hall in Ongole',
    'Kalyana mandapam Tangutur',
    'CVR Convention Hall photos',
  ],
};

export default function HomePage() {
  const settings = db.getSettings();
  const halls = db.getHalls();
  const packages = db.getPackages();
  const facilities = db.getFacilities();
  const reviews = db.getReviews(true);

  return (
    <div className="min-h-screen bg-slate-950 text-white flex flex-col selection:bg-amber-500 selection:text-slate-950">
      {/* Schema.org Structured Data for SEO */}
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify({
            '@context': 'https://schema.org',
            '@type': 'EventVenue',
            name: settings.name,
            description: settings.description,
            address: {
              '@type': 'PostalAddress',
              streetAddress: 'Near Indian Petrol Station, Kondepi Road',
              addressLocality: 'Tangutur',
              addressRegion: 'Andhra Pradesh',
              postalCode: '523274',
              addressCountry: 'IN',
            },
            geo: {
              '@type': 'GeoCoordinates',
              latitude: 15.3434375,
              longitude: 80.0301875,
            },
            telephone: settings.phone,
            maximumAttendeeCapacity: 1500,
            image: '/images/hero_mandapam.jpg',
            priceRange: '₹₹₹',
          }),
        }}
      />

      {/* Navigation Header */}
      <Navbar settings={settings} />

      <main className="flex-1">
        {/* Hero Section with Quick Availability Search */}
        <HeroSection settings={settings} halls={halls} />

        {/* About CVR Convention Hall Section */}
        <section id="about" className="py-24 bg-slate-950 text-white relative">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
              {/* Left Column: Image Collage */}
              <div className="lg:col-span-6 relative">
                <div className="relative rounded-3xl overflow-hidden border border-slate-800 shadow-2xl aspect-[4/3]">
                  <Image
                    src="/images/exterior_facade.jpg"
                    alt="CVR Convention Hall Tangutur Exterior Facade"
                    fill
                    className="object-cover object-center"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-slate-950/80 via-transparent to-transparent" />
                </div>

                {/* Overlaid Mini Image */}
                <div className="absolute -bottom-8 -right-6 w-52 sm:w-64 rounded-2xl overflow-hidden border-2 border-amber-400 shadow-2xl hidden sm:block aspect-video">
                  <Image
                    src="/images/reception_stage.jpg"
                    alt="CVR Convention Hall Stage Decor"
                    fill
                    className="object-cover object-center"
                  />
                </div>

                {/* Years Experience Floating Tag */}
                <div className="absolute -top-4 -left-4 bg-gradient-to-br from-amber-400 to-amber-600 text-slate-950 p-4 rounded-2xl shadow-xl border border-amber-200">
                  <span className="font-serif font-black text-2xl block">#1</span>
                  <span className="text-[10px] uppercase font-bold tracking-wider">Top Rated in Tangutur</span>
                </div>
              </div>

              {/* Right Column: Story & Narrative */}
              <div className="lg:col-span-6 space-y-6">
                <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-amber-500/10 border border-amber-500/30 text-amber-300 text-xs font-semibold uppercase tracking-wider">
                  <Crown className="w-3.5 h-3.5" />
                  <span>The Benchmark of Hospitality</span>
                </div>

                <h2 className="text-3xl sm:text-4xl font-serif font-bold text-white tracking-tight leading-snug">
                  Welcome to Tangutur&apos;s Most Prestigious Celebration Landmark
                </h2>

                <p className="text-sm sm:text-base text-slate-300 leading-relaxed">
                  Strategically situated on Kondepi Road adjacent to the Indian Petrol Station in Tangutur, <strong className="text-white font-medium">{settings.name}</strong> was envisioned to eliminate the hassles of traditional marriage halls.
                </p>

                <p className="text-xs sm:text-sm text-slate-400 leading-relaxed">
                  We blend royal South Indian temple architecture with cutting-edge 21st-century amenities: completely pillar-free viewing angles, heavy-tonnage central chilled air-conditioning, 500-seater hygienic dining plaza, 8 hotel-grade AC suites for bridal families, and an uninterrupted 125 kVA silent generator backup.
                </p>

                {/* Key Bullet Checklist */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2">
                  <div className="flex items-start gap-2.5 text-xs text-slate-200">
                    <CheckCircle2 className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
                    <span>Prime location near NH16 & Tangutur Station</span>
                  </div>
                  <div className="flex items-start gap-2.5 text-xs text-slate-200">
                    <CheckCircle2 className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
                    <span>Paved parking for 120 cars & 300 two-wheelers</span>
                  </div>
                  <div className="flex items-start gap-2.5 text-xs text-slate-200">
                    <CheckCircle2 className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
                    <span>Stainless steel gas pipelines & steam cooking</span>
                  </div>
                  <div className="flex items-start gap-2.5 text-xs text-slate-200">
                    <CheckCircle2 className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
                    <span>Wheelchair accessible ramps & senior-friendly</span>
                  </div>
                </div>

                <div className="pt-4 flex flex-wrap items-center gap-4">
                  <Link
                    href="/book"
                    className="px-6 py-3 rounded-xl bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-400 hover:to-amber-500 text-slate-950 font-bold text-xs uppercase tracking-wider shadow-lg flex items-center gap-2 transition-all"
                  >
                    <span>Check Open Dates</span>
                    <ArrowRight className="w-4 h-4" />
                  </Link>

                  <a
                    href={`tel:${settings.phone}`}
                    className="px-5 py-3 rounded-xl bg-slate-900 hover:bg-slate-800 text-slate-200 font-semibold text-xs border border-slate-800 flex items-center gap-2 transition-all"
                  >
                    <Phone className="w-4 h-4 text-amber-400" />
                    <span>Call Venue Manager</span>
                  </a>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Hall Showcase & Comparison */}
        <HallExplorer halls={halls} />

        {/* Live Availability Calendar */}
        <AvailabilityCalendar halls={halls} />

        {/* Curated Packages & Pricing */}
        <PackagesSection packages={packages} />

        {/* World-Class Facilities */}
        <FacilitiesSection facilities={facilities} />

        {/* Interactive Categorized Gallery with Lightbox */}
        <InteractiveGallery />

        {/* Verified Customer Reviews */}
        <ReviewsSection reviews={reviews} />

        {/* Prime Location, Map & Directions */}
        <LocationSection settings={settings} />

        {/* Instant Callback & Enquiry Lead Form */}
        <EnquirySection settings={settings} />
      </main>

      {/* Floating 24/7 AI Event Concierge */}
      <AiAssistantWidget />

      {/* Official Footer */}
      <Footer settings={settings} />
    </div>
  );
}
