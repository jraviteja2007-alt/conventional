import React from 'react';
import Link from 'next/link';
import Image from 'next/image';
import {
  Building2,
  ClipboardList,
  CheckCircle2,
  ArrowRight,
  Calendar,
  FileText,
  Layers,
  Sparkles,
} from 'lucide-react';
import { SiteSettings } from '@/types';

interface BusinessDivisionsSectionProps {
  settings?: SiteSettings;
}

export default function BusinessDivisionsSection({ settings }: BusinessDivisionsSectionProps) {
  const divisions = settings?.divisionsContent;

  const hallTitle = divisions?.hallTitle || 'Convention Hall Booking & Management';
  const hallSubtitle = divisions?.hallSubtitle || 'Division 01 • Venue & Hospitality';
  const hallDescription =
    divisions?.hallDescription ||
    'Explore our air-conditioned convention halls, dining plaza, and guest suites with real-time slot availability checking, curated venue packages, and instant booking requests.';
  const hallHighlights = divisions?.hallHighlights || [
    'Grand Kalyana Mandapam, Mini AC Banquet Hall & Dining Plaza',
    'Live date & slot availability calendar (Morning, Evening & Full Day)',
    'Central AC, 125 kVA power backup, ample parking & AC guest suites',
    'Transparent hall packages & instant booking confirmation',
  ];

  const eventTitle = divisions?.eventTitle || 'Event Planning & Management';
  const eventSubtitle = divisions?.eventSubtitle || 'Division 02 • Planning & Coordination';
  const eventDescription =
    divisions?.eventDescription ||
    'From weddings and receptions to corporate conferences and private celebrations, configure the exact event planning services you need and request a tailored quotation.';
  const eventHighlights = divisions?.eventHighlights || [
    'Weddings, Receptions, Engagements, Birthdays & Corporate Events',
    'Configurable coordination for decor, lighting, sound, catering & media',
    'Works independently at your chosen venue or paired with our Convention Hall',
    'Structured enquiry workflow with itemized downloadable quotations',
  ];

  return (
    <section
      id="divisions"
      className="py-14 sm:py-20 bg-gradient-to-b from-[#FDF2F4] via-[#FCE6EA] to-[#FDF2F4] border-t border-b border-white/5"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8 sm:space-y-12">
        {/* Section Header */}
        <div className="text-center max-w-3xl mx-auto space-y-3">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#FCE8EC] border border-[#E2A8B2] text-[#A64857] text-xs font-semibold uppercase tracking-wider">
            <Sparkles className="w-3.5 h-3.5" />
            <span>Two Connected Divisions • One Trusted Brand</span>
          </div>
          <h2 className="text-3xl sm:text-4xl font-serif font-bold text-[#142347] tracking-tight">
            Our Business Divisions
          </h2>
          <p className="text-sm sm:text-base text-[#625565]">
            Book our convention hall for your venue needs, engage our event planning team independently, or combine both into one coordinated celebration plan.
          </p>
        </div>

        {/* Two Distinct Division Cards */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {/* DIVISION A: Convention Hall Booking */}
          <div className="rounded-3xl bg-white/90 border border-[#E2A8B2] overflow-hidden shadow-2xl flex flex-col justify-between group hover:border-[#B85D6B] transition-all">
            <div>
              <div className="relative h-56 sm:h-64 overflow-hidden">
                <Image
                  src="/images/grand_auditorium.jpg"
                  alt={hallTitle}
                  fill
                  className="object-cover brightness-[1.05] contrast-[1.03] group-hover:scale-105 transition-transform duration-500"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-[#142347]/72 via-transparent to-transparent" />
                <div className="absolute top-3.5 left-3.5 sm:top-4 sm:left-4 px-3 py-1 rounded-full bg-[#142347]/85 border border-[#F4C7CC]/50 text-[#F9D5DA] text-[10px] sm:text-[11px] font-bold uppercase tracking-wider flex items-center gap-1.5 max-w-[calc(100%-28px)]">
                  <Building2 className="w-3.5 h-3.5 shrink-0" />
                  <span className="truncate">{hallSubtitle}</span>
                </div>
                <div className="absolute bottom-3.5 left-3.5 right-3.5 sm:bottom-4 sm:left-5 sm:right-5 flex flex-wrap gap-1.5 sm:gap-2 text-[10px] sm:text-[11px]">
                  <span className="px-2.5 py-1 rounded-lg bg-[#142347]/80 backdrop-blur-sm border border-white/20 text-[#FCE8EC]">
                    Up to 1,500 Guests
                  </span>
                  <span className="px-2.5 py-1 rounded-lg bg-[#142347]/80 backdrop-blur-sm border border-white/20 text-[#FCE8EC]">
                    Central AC &amp; 8 Suites
                  </span>
                  <span className="px-2.5 py-1 rounded-lg bg-[#142347]/80 backdrop-blur-sm border border-white/20 text-[#FCE8EC]">
                    Live Slot Calendar
                  </span>
                </div>
              </div>

              <div className="p-5 sm:p-7 space-y-4 sm:space-y-5">
                <div>
                  <h3 className="text-2xl font-serif font-bold text-[#142347]">{hallTitle}</h3>
                  <p className="text-sm text-[#364468] mt-2 leading-relaxed">{hallDescription}</p>
                </div>

                <ul className="space-y-2.5">
                  {hallHighlights.map((item, idx) => (
                    <li key={idx} className="flex items-start gap-2.5 text-xs sm:text-sm text-[#364468]">
                      <CheckCircle2 className="w-4 h-4 text-[#9E4554] shrink-0 mt-0.5" />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>

            <div className="px-5 sm:px-7 pb-5 sm:pb-7 pt-4 border-t border-[#ECC6CD] grid grid-cols-1 sm:flex sm:flex-wrap gap-2.5 sm:gap-3">
              <Link
                href="/book?mode=hall"
                className="sm:flex-1 sm:min-w-[160px] py-3 px-4 rounded-xl bg-gradient-to-r from-[#F4C4CB] to-[#DF97A2] hover:from-[#FCE0E4] hover:to-[#EAA8B2] text-[#142347] font-bold text-xs uppercase tracking-wider flex items-center justify-center gap-2 shadow-lg transition-all"
              >
                <Calendar className="w-4 h-4" />
                <span>Book Hall Now</span>
              </Link>
              <Link
                href="/convention-hall"
                className="py-3 px-4 rounded-xl bg-[#F8DCE1] hover:bg-[#F2C6CE] text-[#142347] font-semibold text-xs flex items-center justify-center gap-1.5 border border-[#DFB0B8] transition-all"
              >
                <span>Hall Details</span>
                <ArrowRight className="w-3.5 h-3.5 text-[#9E4554]" />
              </Link>
            </div>
          </div>

          {/* DIVISION B: Event Planning & Management */}
          <div className="rounded-3xl bg-white/90 border border-rose-500/30 overflow-hidden shadow-2xl flex flex-col justify-between group hover:border-rose-400/60 transition-all">
            <div>
              <div className="relative h-56 sm:h-64 overflow-hidden">
                <Image
                  src="/images/reception_stage.jpg"
                  alt={eventTitle}
                  fill
                  className="object-cover brightness-[1.05] contrast-[1.03] group-hover:scale-105 transition-transform duration-500"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-[#142347]/72 via-transparent to-transparent" />
                <div className="absolute top-3.5 left-3.5 sm:top-4 sm:left-4 px-3 py-1 rounded-full bg-[#142347]/85 border border-[#F4C7CC]/50 text-[#F9D5DA] text-[10px] sm:text-[11px] font-bold uppercase tracking-wider flex items-center gap-1.5 max-w-[calc(100%-28px)]">
                  <ClipboardList className="w-3.5 h-3.5 shrink-0" />
                  <span className="truncate">{eventSubtitle}</span>
                </div>
                <div className="absolute bottom-3.5 left-3.5 right-3.5 sm:bottom-4 sm:left-5 sm:right-5 flex flex-wrap gap-1.5 sm:gap-2 text-[10px] sm:text-[11px]">
                  <span className="px-2.5 py-1 rounded-lg bg-[#142347]/80 backdrop-blur-sm border border-white/20 text-[#FCE8EC]">
                    Weddings &amp; Receptions
                  </span>
                  <span className="px-2.5 py-1 rounded-lg bg-[#142347]/80 backdrop-blur-sm border border-white/20 text-[#FCE8EC]">
                    Corporate &amp; Social
                  </span>
                  <span className="px-2.5 py-1 rounded-lg bg-[#142347]/80 backdrop-blur-sm border border-white/20 text-[#FCE8EC]">
                    Custom Quotations
                  </span>
                </div>
              </div>

              <div className="p-5 sm:p-7 space-y-4 sm:space-y-5">
                <div>
                  <h3 className="text-2xl font-serif font-bold text-[#142347]">{eventTitle}</h3>
                  <p className="text-sm text-[#364468] mt-2 leading-relaxed">{eventDescription}</p>
                </div>

                <ul className="space-y-2.5">
                  {eventHighlights.map((item, idx) => (
                    <li key={idx} className="flex items-start gap-2.5 text-xs sm:text-sm text-[#364468]">
                      <CheckCircle2 className="w-4 h-4 text-rose-700 shrink-0 mt-0.5" />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>

            <div className="px-5 sm:px-7 pb-5 sm:pb-7 pt-4 border-t border-[#ECC6CD] grid grid-cols-1 sm:flex sm:flex-wrap gap-2.5 sm:gap-3">
              <Link
                href="/book?mode=event"
                className="sm:flex-1 sm:min-w-[160px] py-3 px-4 rounded-xl bg-gradient-to-r from-[#142347] to-[#233B73] hover:from-[#1E3568] hover:to-[#2C4785] text-white font-bold text-xs uppercase tracking-wider flex items-center justify-center gap-2 shadow-lg border border-[#F4C7CC]/40 transition-all"
              >
                <FileText className="w-4 h-4 text-[#F4C7CC]" />
                <span>Request a Quote</span>
              </Link>
              <Link
                href="/event-services"
                className="py-3 px-4 rounded-xl bg-[#F8DCE1] hover:bg-[#F2C6CE] text-[#142347] font-semibold text-xs flex items-center justify-center gap-1.5 border border-[#DFB0B8] transition-all"
              >
                <span>Explore Services</span>
                <ArrowRight className="w-3.5 h-3.5 text-[#9E4554]" />
              </Link>
            </div>
          </div>
        </div>

        {/* Combined Solution Banner (Journey C) */}
        <div className="rounded-2xl bg-gradient-to-r from-[#FCE8EC] via-white to-[#FCE8EC] border border-[#E2A8B2] p-5 sm:p-7 flex flex-col md:flex-row items-start md:items-center justify-between gap-5 shadow-xl">
          <div className="flex items-start gap-3.5 sm:gap-4">
            <div className="p-3 rounded-2xl bg-emerald-500/15 border border-emerald-500/30 text-emerald-700 shrink-0">
              <Layers className="w-5 h-5 sm:w-6 sm:h-6" />
            </div>
            <div className="space-y-1">
              <h3 className="text-base sm:text-xl font-serif font-bold text-[#142347]">
                Looking for Both Convention Hall + Event Management?
              </h3>
              <p className="text-xs sm:text-sm text-[#364468] max-w-2xl">
                Choose our Complete Event Solution to select your preferred hall, date slot, and event planning services together for a unified quotation and seamless coordination.
              </p>
            </div>
          </div>
          <Link
            href="/book?mode=complete"
            className="w-full md:w-auto shrink-0 px-6 py-3 rounded-xl bg-gradient-to-r from-[#142347] to-[#233B73] hover:from-[#1E3568] hover:to-[#2C4785] text-[#FCE8EC] font-bold text-xs uppercase tracking-wider shadow-lg flex items-center justify-center gap-2 transition-all border border-[#F4C7CC]/40"
          >
            <span>Plan Complete Event</span>
            <ArrowRight className="w-4 h-4 text-[#F4C7CC]" />
          </Link>
        </div>
      </div>
    </section>
  );
}
