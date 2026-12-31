import React from 'react';
import Link from 'next/link';
import Image from 'next/image';
import {
  Crown,
  CheckCircle2,
  ArrowRight,
  Phone,
  Target,
  Eye,
  Compass,
  Building2,
  ClipboardList,
} from 'lucide-react';
import { SiteSettings } from '@/types';

interface AboutBrandSectionProps {
  settings: SiteSettings;
  fullPage?: boolean;
}

export default function AboutBrandSection({
  settings,
  fullPage = false,
}: AboutBrandSectionProps) {
  const brandName = settings.name || 'AKHEEL EVENTS';
  const about = settings.aboutContent;

  const intro =
    about?.intro ||
    'Akheel Events is a convention hall and event management business offering both venue booking and structured event planning services under one unified brand.';
  const story =
    about?.story ||
    'Built around two connected divisions—Convention Hall Booking & Management and Event Planning & Management—Akheel Events simplifies celebration planning.';
  const servicesOverview =
    about?.servicesOverview ||
    'Choose our convention hall for your venue needs, engage our event planning team independently, or combine both into one coordinated plan.';
  const approach =
    about?.approach ||
    'Every enquiry begins with understanding your event date, guest count, preferred venue, and service requirements, followed by transparent availability checks and tailored quotations.';
  const whyChooseUs = about?.whyChooseUs || [
    'Unified destination for Convention Hall Booking and Event Planning & Management',
    'Flexible journeys: book the venue alone, request event planning independently, or combine both',
    'Transparent slot availability checking with conflict-free booking confirmation',
    'Configurable event services and custom quotations tailored to your celebration scope',
  ];
  const mission =
    about?.mission ||
    'To provide dependable venue hospitality and thoughtful event coordination with clear communication and transparent pricing.';
  const vision =
    about?.vision ||
    'To be a trusted partner for families and organizations seeking well-organized convention venues and memorable event planning.';

  return (
    <section id="about" className="py-14 sm:py-24 bg-[#FDF2F4] text-[#142347] relative">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-10 sm:space-y-16">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center">
          {/* Left Column: Image Collage */}
          <div className="lg:col-span-6 relative">
            <div className="relative rounded-3xl overflow-hidden border border-[#E8BFC6] shadow-2xl aspect-[4/3]">
              <Image
                src="/images/exterior_facade.jpg"
                alt={`${brandName} Convention Campus`}
                fill
                className="object-cover object-center brightness-[1.05] contrast-[1.03]"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-[#142347]/45 via-transparent to-transparent" />
            </div>

            <div className="absolute -bottom-8 -right-4 w-52 sm:w-64 rounded-2xl overflow-hidden border-2 border-[#C46B79] shadow-2xl hidden sm:block aspect-video">
              <Image
                src="/images/reception_stage.jpg"
                alt={`${brandName} Event Styling`}
                fill
                className="object-cover object-center brightness-[1.05]"
              />
            </div>

            <div className="absolute top-3 left-3 sm:-top-4 sm:-left-4 bg-gradient-to-br from-[#142347] to-[#1C305E] text-white px-3.5 py-2 sm:px-4 sm:py-3 rounded-2xl shadow-xl border border-[#F4C7CC]/50 max-w-[calc(100%-24px)]">
              <span className="font-serif font-bold text-xs sm:text-sm block">{brandName}</span>
              <span className="text-[9px] sm:text-[10px] uppercase font-semibold tracking-wider text-[#F7CBD1] block truncate">
                {settings.brandPositioning || 'Convention Hall & Event Management'}
              </span>
            </div>
          </div>

          {/* Right Column: Narrative */}
          <div className="lg:col-span-6 space-y-6">
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#FCE8EC] border border-[#E2A8B2] text-[#A64857] text-xs font-semibold uppercase tracking-wider">
              <Crown className="w-3.5 h-3.5" />
              <span>About {brandName}</span>
            </div>

            <h2 className="text-3xl sm:text-4xl font-serif font-bold text-[#142347] tracking-tight leading-snug">
              Two Connected Services Under One Unified Brand
            </h2>

            <p className="text-sm sm:text-base text-[#233359] leading-relaxed">{intro}</p>
            <p className="text-xs sm:text-sm text-[#625565] leading-relaxed">{story}</p>

            {/* Two Connected Services Boxes */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
              <div className="p-4 rounded-2xl bg-white/90 border border-[#E6B3BC] space-y-1.5">
                <div className="flex items-center gap-2 text-[#9E4554] text-xs font-bold uppercase tracking-wider">
                  <Building2 className="w-4 h-4" />
                  <span>1. Convention Hall</span>
                </div>
                <p className="text-xs text-[#364468] leading-relaxed">
                  Convention hall discovery, live availability checking, packages, and online booking management.
                </p>
              </div>
              <div className="p-4 rounded-2xl bg-white/90 border border-rose-500/25 space-y-1.5">
                <div className="flex items-center gap-2 text-rose-700 text-xs font-bold uppercase tracking-wider">
                  <ClipboardList className="w-4 h-4" />
                  <span>2. Event Management</span>
                </div>
                <p className="text-xs text-[#364468] leading-relaxed">
                  Configurable event planning services, custom packages, enquiries, and tailored quotations.
                </p>
              </div>
            </div>

            {/* Why Choose Us Checklist */}
            <div className="space-y-2.5 pt-2">
              <h3 className="text-xs font-bold uppercase tracking-wider text-[#A64857]">
                Why Choose {brandName}
              </h3>
              <div className="grid grid-cols-1 gap-2">
                {whyChooseUs.map((point, idx) => (
                  <div key={idx} className="flex items-start gap-2.5 text-xs text-[#233359]">
                    <CheckCircle2 className="w-4 h-4 text-[#9E4554] shrink-0 mt-0.5" />
                    <span>{point}</span>
                  </div>
                ))}
              </div>
            </div>

            <div className="pt-3 grid grid-cols-1 sm:flex sm:flex-wrap items-center gap-3 sm:gap-4">
              {!fullPage ? (
                <Link
                  href="/about"
                  className="px-6 py-3 rounded-xl bg-gradient-to-r from-[#F4C4CB] to-[#DF97A2] hover:from-[#FCE0E4] hover:to-[#EAA8B2] text-[#142347] font-bold text-xs uppercase tracking-wider shadow-lg flex items-center justify-center gap-2 transition-all"
                >
                  <span>Learn More About Us</span>
                  <ArrowRight className="w-4 h-4" />
                </Link>
              ) : (
                <Link
                  href="/book"
                  className="px-6 py-3 rounded-xl bg-gradient-to-r from-[#F4C4CB] to-[#DF97A2] hover:from-[#FCE0E4] hover:to-[#EAA8B2] text-[#142347] font-bold text-xs uppercase tracking-wider shadow-lg flex items-center justify-center gap-2 transition-all"
                >
                  <span>Start Planning With Us</span>
                  <ArrowRight className="w-4 h-4" />
                </Link>
              )}

              <a
                href={`tel:${settings.phone}`}
                className="px-5 py-3 rounded-xl bg-white hover:bg-[#F9DDE2] text-[#233359] font-semibold text-xs border border-[#E8BFC6] flex items-center justify-center gap-2 transition-all"
              >
                <Phone className="w-4 h-4 text-[#9E4554]" />
                <span>Call {settings.phone}</span>
              </a>
            </div>
          </div>
        </div>

        {/* Approach, Mission & Vision Cards */}
        <div id="why-choose-us" className="grid grid-cols-1 md:grid-cols-3 gap-6 pt-4">
          <div className="p-6 rounded-3xl bg-[#FFF8F9] border border-[#E8BFC6] space-y-3">
            <div className="w-10 h-10 rounded-xl bg-[#F8DCE1] text-[#9E4554] flex items-center justify-center">
              <Compass className="w-5 h-5" />
            </div>
            <h3 className="font-serif font-bold text-lg text-[#142347]">Our Services & Approach</h3>
            <p className="text-xs text-[#364468] leading-relaxed">{servicesOverview}</p>
            <p className="text-xs text-[#625565] leading-relaxed">{approach}</p>
          </div>

          <div className="p-6 rounded-3xl bg-[#FFF8F9] border border-[#E8BFC6] space-y-3">
            <div className="w-10 h-10 rounded-xl bg-rose-500/15 text-rose-700 flex items-center justify-center">
              <Target className="w-5 h-5" />
            </div>
            <h3 className="font-serif font-bold text-lg text-[#142347]">Our Mission</h3>
            <p className="text-xs sm:text-sm text-[#364468] leading-relaxed">{mission}</p>
          </div>

          <div className="p-6 rounded-3xl bg-[#FFF8F9] border border-[#E8BFC6] space-y-3">
            <div className="w-10 h-10 rounded-xl bg-emerald-500/15 text-emerald-700 flex items-center justify-center">
              <Eye className="w-5 h-5" />
            </div>
            <h3 className="font-serif font-bold text-lg text-[#142347]">Our Vision</h3>
            <p className="text-xs sm:text-sm text-[#364468] leading-relaxed">{vision}</p>
          </div>
        </div>
      </div>
    </section>
  );
}
