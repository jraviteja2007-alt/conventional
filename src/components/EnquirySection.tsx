'use client';

import React from 'react';
import { Phone, Mail, Sparkles } from 'lucide-react';
import { SiteSettings } from '@/types';
import EventEnquiryForm from './EventEnquiryForm';

interface EnquirySectionProps {
  settings?: SiteSettings;
}

export default function EnquirySection({ settings }: EnquirySectionProps) {
  const brandName = settings?.name || 'AKHEEL EVENTS';
  const phoneContact = settings?.phone || '+91 94402 58592';
  const emailContact = settings?.email || 'bookings@akheelevents.com';

  return (
    <section className="py-14 sm:py-20 bg-[#FDF2F4] text-[#142347] relative border-t border-white/5">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="bg-gradient-to-br from-white via-[#FFF7F9] to-[#FCE8EC] border border-[#E8BFC6] rounded-3xl p-5 sm:p-10 lg:p-12 shadow-2xl">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-7 sm:gap-10 items-start">
            {/* Left Column: Heading & Direct Contact */}
            <div className="lg:col-span-4 space-y-5">
              <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#FCE8EC] border border-[#E2A8B2] text-[#A64857] text-xs font-semibold uppercase tracking-wider">
                <Sparkles className="w-3.5 h-3.5" />
                <span>Event & Venue Enquiries</span>
              </div>
              <h2 className="text-3xl sm:text-4xl font-serif font-bold text-[#142347] tracking-tight">
                Plan Your Celebration with {brandName}
              </h2>
              <p className="text-sm text-[#364468] leading-relaxed">
                Whether you need event planning & management, convention hall booking details, or a combined quotation for both, share your requirements and our team will prepare a customized proposal.
              </p>

              <div className="pt-4 space-y-3 text-xs text-[#364468] border-t border-[#E8BFC6]">
                <div className="flex items-center gap-3">
                  <div className="w-9 h-9 rounded-lg bg-[#F6CFD6] text-[#9E4554] flex items-center justify-center shrink-0">
                    <Phone className="w-4 h-4" />
                  </div>
                  <div>
                    <span className="text-[#625565] block text-[10px]">Direct Phone Assistance</span>
                    <a href={`tel:${phoneContact}`} className="text-[#142347] font-bold text-sm hover:text-[#8E3545]">
                      {phoneContact}
                    </a>
                  </div>
                </div>
                <div className="flex items-center gap-3">
                  <div className="w-9 h-9 rounded-lg bg-emerald-500/20 text-emerald-700 flex items-center justify-center shrink-0">
                    <Mail className="w-4 h-4" />
                  </div>
                  <div>
                    <span className="text-[#625565] block text-[10px]">Email Enquiries</span>
                    <a href={`mailto:${emailContact}`} className="text-[#142347] font-bold text-sm hover:text-[#8E3545]">
                      {emailContact}
                    </a>
                  </div>
                </div>
              </div>
            </div>

            {/* Right Column: Rich Event & Venue Enquiry Form */}
            <div className="lg:col-span-8 bg-[#FFF6F8]/95 border border-[#E8BFC6] rounded-2xl p-4 sm:p-8 shadow-xl">
              <EventEnquiryForm defaultMode="EVENT_MANAGEMENT" allowModeSwitch={true} />
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
