import React, { Suspense } from 'react';
import { connection } from 'next/server';
import { db } from '@/lib/db';
import Navbar from '@/components/Navbar';
import HeroSection from '@/components/HeroSection';
import BusinessDivisionsSection from '@/components/BusinessDivisionsSection';
import AboutBrandSection from '@/components/AboutBrandSection';
import HallExplorer from '@/components/HallExplorer';
import AvailabilityCalendar from '@/components/AvailabilityCalendar';
import EventServicesPreviewSection from '@/components/EventServicesPreviewSection';
import PackagesSection from '@/components/PackagesSection';
import FacilitiesSection from '@/components/FacilitiesSection';
import InteractiveGallery from '@/components/InteractiveGallery';
import ReviewsSection from '@/components/ReviewsSection';
import LocationSection from '@/components/LocationSection';
import EnquirySection from '@/components/EnquirySection';
import AiAssistantWidget from '@/components/AiAssistantWidget';
import Footer from '@/components/Footer';

export const metadata = {
  title: 'AKHEEL EVENTS — Convention Hall & Event Management',
  description:
    'Akheel Events is a complete convention hall booking and event planning business. Explore our convention halls, live availability, event management services, packages, and custom quotations.',
};

async function HomeContent() {
  await connection();
  const [
    settings,
    halls,
    packages,
    eventPackages,
    eventCategories,
    eventServices,
    facilities,
    reviews,
  ] = await Promise.all([
    db.getSettings(),
    db.getHalls(),
    db.getPackages(),
    db.getEventPackages(true),
    db.getEventCategories(true),
    db.getEventServices(true),
    db.getFacilities(),
    db.getReviews(true),
  ]);

  return (
    <div className="min-h-screen bg-[#FDF2F4] text-[#142347] flex flex-col overflow-x-clip selection:bg-[#F0B4BE] selection:text-[#142347]">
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
              streetAddress: settings.address,
              addressLocality: 'Tangutur',
              addressRegion: 'Andhra Pradesh',
              postalCode: '523274',
              addressCountry: 'IN',
            },
            telephone: settings.phone,
            maximumAttendeeCapacity: 1500,
            image: '/images/hero_mandapam.jpg',
          }),
        }}
      />

      <Navbar settings={settings} />

      <main className="flex-1">
        {/* Hero Section */}
        <HeroSection settings={settings} halls={halls} />

        {/* Our Business Divisions (Convention Hall + Event Management) */}
        <BusinessDivisionsSection settings={settings} />

        {/* About Akheel Events & Why Choose Us */}
        <AboutBrandSection settings={settings} />

        {/* Division 1 Highlights: Convention Halls & Live Availability */}
        <HallExplorer halls={halls} />
        <AvailabilityCalendar halls={halls} />
        <FacilitiesSection facilities={facilities} />

        {/* Division 2 Highlights: Event Planning Services & Featured Events */}
        <EventServicesPreviewSection
          categories={eventCategories}
          services={eventServices}
        />

        {/* Packages (Convention Hall + Event Management) */}
        <PackagesSection
          packages={packages}
          eventPackages={eventPackages}
          phone={settings.phone}
        />

        {/* Gallery */}
        <InteractiveGallery />

        {/* Customer Testimonials */}
        <ReviewsSection reviews={reviews} />

        {/* Contact & Location */}
        <LocationSection settings={settings} />

        {/* Enquiry & Quotation Request */}
        <EnquirySection settings={settings} />
      </main>

      <AiAssistantWidget />
      <Footer settings={settings} />
    </div>
  );
}

export default function HomePage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen bg-[#FDF2F4] text-[#142347] flex items-center justify-center font-serif">
          Loading AKHEEL EVENTS...
        </div>
      }
    >
      <HomeContent />
    </Suspense>
  );
}
