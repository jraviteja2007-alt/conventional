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
      className="py-20 bg-gradient-to-b from-slate-950 via-slate-900/50 to-slate-950 border-t border-b border-white/5"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-12">
        {/* Section Header */}
        <div className="text-center max-w-3xl mx-auto space-y-3">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-amber-500/10 border border-amber-500/30 text-amber-300 text-xs font-semibold uppercase tracking-wider">
            <Sparkles className="w-3.5 h-3.5" />
            <span>Two Connected Divisions • One Trusted Brand</span>
          </div>
          <h2 className="text-3xl sm:text-4xl font-serif font-bold text-white tracking-tight">
            Our Business Divisions
          </h2>
          <p className="text-sm sm:text-base text-slate-400">
            Book our convention hall for your venue needs, engage our event planning team independently, or combine both into one coordinated celebration plan.
          </p>
        </div>

        {/* Two Distinct Division Cards */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {/* DIVISION A: Convention Hall Booking */}
          <div className="rounded-3xl bg-slate-900/80 border border-amber-500/30 overflow-hidden shadow-2xl flex flex-col justify-between group hover:border-amber-400/60 transition-all">
            <div>
              <div className="relative h-60 overflow-hidden">
                <Image
                  src="/images/grand_auditorium.jpg"
                  alt={hallTitle}
                  fill
                  className="object-cover group-hover:scale-105 transition-transform duration-500"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-slate-950 via-slate-950/35 to-transparent" />
                <div className="absolute top-4 left-4 px-3 py-1 rounded-full bg-slate-950/85 border border-amber-400/40 text-amber-300 text-[11px] font-bold uppercase tracking-wider flex items-center gap-1.5">
                  <Building2 className="w-3.5 h-3.5" />
                  <span>{hallSubtitle}</span>
                </div>
                <div className="absolute bottom-4 left-5 right-5 flex flex-wrap gap-2 text-[11px]">
                  <span className="px-2.5 py-1 rounded-lg bg-slate-950/85 border border-white/10 text-slate-200">
                    Up to 1,500 Guests
                  </span>
                  <span className="px-2.5 py-1 rounded-lg bg-slate-950/85 border border-white/10 text-slate-200">
                    Central AC & 8 Suites
                  </span>
                  <span className="px-2.5 py-1 rounded-lg bg-slate-950/85 border border-white/10 text-slate-200">
                    Live Slot Calendar
                  </span>
                </div>
              </div>

              <div className="p-7 space-y-5">
                <div>
                  <h3 className="text-2xl font-serif font-bold text-white">{hallTitle}</h3>
                  <p className="text-sm text-slate-300 mt-2 leading-relaxed">{hallDescription}</p>
                </div>

                <ul className="space-y-2.5">
                  {hallHighlights.map((item, idx) => (
                    <li key={idx} className="flex items-start gap-2.5 text-xs sm:text-sm text-slate-300">
                      <CheckCircle2 className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>

            <div className="px-7 pb-7 pt-4 border-t border-slate-800/80 flex flex-wrap gap-3">
              <Link
                href="/book?mode=hall"
                className="flex-1 min-w-[160px] py-3 px-4 rounded-xl bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-400 hover:to-amber-500 text-slate-950 font-bold text-xs uppercase tracking-wider flex items-center justify-center gap-2 shadow-lg transition-all"
              >
                <Calendar className="w-4 h-4" />
                <span>Book Hall Now</span>
              </Link>
              <Link
                href="/convention-hall"
                className="py-3 px-4 rounded-xl bg-slate-800 hover:bg-slate-700 text-white font-semibold text-xs flex items-center justify-center gap-1.5 border border-slate-700 transition-all"
              >
                <span>Hall Details</span>
                <ArrowRight className="w-3.5 h-3.5 text-amber-400" />
              </Link>
            </div>
          </div>

          {/* DIVISION B: Event Planning & Management */}
          <div className="rounded-3xl bg-slate-900/80 border border-rose-500/30 overflow-hidden shadow-2xl flex flex-col justify-between group hover:border-rose-400/60 transition-all">
            <div>
              <div className="relative h-60 overflow-hidden">
                <Image
                  src="/images/reception_stage.jpg"
                  alt={eventTitle}
                  fill
                  className="object-cover group-hover:scale-105 transition-transform duration-500"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-slate-950 via-slate-950/35 to-transparent" />
                <div className="absolute top-4 left-4 px-3 py-1 rounded-full bg-slate-950/85 border border-rose-400/40 text-rose-300 text-[11px] font-bold uppercase tracking-wider flex items-center gap-1.5">
                  <ClipboardList className="w-3.5 h-3.5" />
                  <span>{eventSubtitle}</span>
                </div>
                <div className="absolute bottom-4 left-5 right-5 flex flex-wrap gap-2 text-[11px]">
                  <span className="px-2.5 py-1 rounded-lg bg-slate-950/85 border border-white/10 text-slate-200">
                    Weddings & Receptions
                  </span>
                  <span className="px-2.5 py-1 rounded-lg bg-slate-950/85 border border-white/10 text-slate-200">
                    Corporate & Social
                  </span>
                  <span className="px-2.5 py-1 rounded-lg bg-slate-950/85 border border-white/10 text-slate-200">
                    Custom Quotations
                  </span>
                </div>
              </div>

              <div className="p-7 space-y-5">
                <div>
                  <h3 className="text-2xl font-serif font-bold text-white">{eventTitle}</h3>
                  <p className="text-sm text-slate-300 mt-2 leading-relaxed">{eventDescription}</p>
                </div>

                <ul className="space-y-2.5">
                  {eventHighlights.map((item, idx) => (
                    <li key={idx} className="flex items-start gap-2.5 text-xs sm:text-sm text-slate-300">
                      <CheckCircle2 className="w-4 h-4 text-rose-400 shrink-0 mt-0.5" />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>

            <div className="px-7 pb-7 pt-4 border-t border-slate-800/80 flex flex-wrap gap-3">
              <Link
                href="/book?mode=event"
                className="flex-1 min-w-[160px] py-3 px-4 rounded-xl bg-gradient-to-r from-[#7A0C22] to-[#9b1330] hover:from-[#9b1330] hover:to-[#7A0C22] text-white font-bold text-xs uppercase tracking-wider flex items-center justify-center gap-2 shadow-lg border border-rose-400/30 transition-all"
              >
                <FileText className="w-4 h-4 text-amber-300" />
                <span>Request a Quote</span>
              </Link>
              <Link
                href="/event-services"
                className="py-3 px-4 rounded-xl bg-slate-800 hover:bg-slate-700 text-white font-semibold text-xs flex items-center justify-center gap-1.5 border border-slate-700 transition-all"
              >
                <span>Explore Services</span>
                <ArrowRight className="w-3.5 h-3.5 text-amber-400" />
              </Link>
            </div>
          </div>
        </div>

        {/* Combined Solution Banner (Journey C) */}
        <div className="rounded-2xl bg-gradient-to-r from-slate-900 via-amber-950/25 to-slate-900 border border-amber-500/30 p-6 sm:p-7 flex flex-col md:flex-row items-center justify-between gap-6 shadow-xl">
          <div className="flex items-start gap-4">
            <div className="p-3 rounded-2xl bg-emerald-500/15 border border-emerald-500/30 text-emerald-400 shrink-0">
              <Layers className="w-6 h-6" />
            </div>
            <div className="space-y-1">
              <h3 className="text-lg sm:text-xl font-serif font-bold text-white">
                Looking for Both Convention Hall + Event Management?
              </h3>
              <p className="text-xs sm:text-sm text-slate-300 max-w-2xl">
                Choose our Complete Event Solution to select your preferred hall, date slot, and event planning services together for a unified quotation and seamless coordination.
              </p>
            </div>
          </div>
          <Link
            href="/book?mode=complete"
            className="shrink-0 px-6 py-3 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold text-xs uppercase tracking-wider shadow-lg flex items-center gap-2 transition-all"
          >
            <span>Plan Complete Event</span>
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>
      </div>
    </section>
  );
}
