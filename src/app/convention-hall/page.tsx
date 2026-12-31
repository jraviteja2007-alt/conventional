import React, { Suspense } from 'react';
import { connection } from 'next/server';
import Link from 'next/link';
import { Building2, Calendar, ArrowRight, Layers } from 'lucide-react';
import { db } from '@/lib/db';
import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';
import HallExplorer from '@/components/HallExplorer';
import AvailabilityCalendar from '@/components/AvailabilityCalendar';
import FacilitiesSection from '@/components/FacilitiesSection';
import PackagesSection from '@/components/PackagesSection';
import AiAssistantWidget from '@/components/AiAssistantWidget';

export const metadata = {
  title: 'Convention Hall Booking & Management | AKHEEL EVENTS',
  description:
    'Explore Akheel Events Convention Halls, capacities, facilities, live slot availability calendar, and hall booking packages.',
};

async function ConventionHallContent() {
  await connection();
  const [settings, halls, facilities, packages, eventPackages] = await Promise.all([
    db.getSettings(),
    db.getHalls(),
    db.getFacilities(),
    db.getPackages(),
    db.getEventPackages(true),
  ]);

  return (
    <div className="min-h-screen bg-[#FDF2F4] text-[#142347] flex flex-col">
      <Navbar settings={settings} />
      <main className="flex-1">
        {/* Division 1 Banner */}
        <section className="py-16 bg-gradient-to-b from-[#FCE6EA] via-[#FDF2F4] to-[#FDF2F4] border-b border-[#ECCBD1]">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col lg:flex-row lg:items-center justify-between gap-6">
            <div className="max-w-2xl space-y-4">
              <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-[#F8DCE1] border border-[#E2A8B2] text-[#A64857] text-xs font-bold uppercase tracking-wider">
                <Building2 className="w-4 h-4" />
                <span>{settings.name} • Division 01</span>
              </div>
              <h1 className="text-3xl sm:text-5xl font-serif font-bold text-[#142347] tracking-tight">
                Convention Hall Booking &amp; Management
              </h1>
              <p className="text-sm sm:text-base text-[#364468] leading-relaxed">
                Browse our air-conditioned auditoriums, dining plaza, and guest suites. Check real-time slot availability and book your venue directly online—with optional event management services.
              </p>
            </div>

            <div className="flex flex-wrap gap-3 shrink-0">
              <Link
                href="/book?mode=hall"
                className="px-6 py-3.5 rounded-xl bg-gradient-to-r from-[#F4C4CB] to-[#DF97A2] text-[#142347] font-bold text-xs uppercase tracking-wider shadow-lg flex items-center gap-2"
              >
                <Calendar className="w-4 h-4" />
                <span>Book Convention Hall</span>
                <ArrowRight className="w-4 h-4" />
              </Link>
              <Link
                href="/book?mode=complete"
                className="px-5 py-3.5 rounded-xl bg-white hover:bg-[#F9DDE2] border border-emerald-500/30 text-emerald-800 font-semibold text-xs flex items-center gap-2"
              >
                <Layers className="w-4 h-4" />
                <span>Hall + Event Planning</span>
              </Link>
            </div>
          </div>
        </section>

        <HallExplorer halls={halls} />
        <AvailabilityCalendar halls={halls} />
        <FacilitiesSection facilities={facilities} />
        <PackagesSection
          packages={packages}
          eventPackages={eventPackages}
          phone={settings.phone}
        />
      </main>
      <AiAssistantWidget />
      <Footer settings={settings} />
    </div>
  );
}

export default function ConventionHallPage() {
  return (
    <Suspense fallback={<div className="min-h-screen bg-[#FDF2F4] text-[#142347] p-10">Loading...</div>}>
      <ConventionHallContent />
    </Suspense>
  );
}
