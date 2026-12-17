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
    <section className="py-20 bg-slate-950 text-white relative border-t border-white/5">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="bg-gradient-to-br from-slate-900 via-slate-900 to-amber-950/30 border border-slate-800 rounded-3xl p-6 sm:p-10 lg:p-12 shadow-2xl">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
            {/* Left Column: Heading & Direct Contact */}
            <div className="lg:col-span-4 space-y-5">
              <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-amber-500/10 border border-amber-500/30 text-amber-300 text-xs font-semibold uppercase tracking-wider">
                <Sparkles className="w-3.5 h-3.5" />
                <span>Event & Venue Enquiries</span>
              </div>
              <h2 className="text-3xl sm:text-4xl font-serif font-bold text-white tracking-tight">
                Plan Your Celebration with {brandName}
              </h2>
              <p className="text-sm text-slate-300 leading-relaxed">
                Whether you need event planning & management, convention hall booking details, or a combined quotation for both, share your requirements and our team will prepare a customized proposal.
              </p>

              <div className="pt-4 space-y-3 text-xs text-slate-300 border-t border-slate-800">
                <div className="flex items-center gap-3">
                  <div className="w-9 h-9 rounded-lg bg-amber-500/20 text-amber-400 flex items-center justify-center shrink-0">
                    <Phone className="w-4 h-4" />
                  </div>
                  <div>
                    <span className="text-slate-400 block text-[10px]">Direct Phone Assistance</span>
                    <a href={`tel:${phoneContact}`} className="text-white font-bold text-sm hover:text-amber-300">
                      {phoneContact}
                    </a>
                  </div>
                </div>
                <div className="flex items-center gap-3">
                  <div className="w-9 h-9 rounded-lg bg-emerald-500/20 text-emerald-400 flex items-center justify-center shrink-0">
                    <Mail className="w-4 h-4" />
                  </div>
                  <div>
                    <span className="text-slate-400 block text-[10px]">Email Enquiries</span>
                    <a href={`mailto:${emailContact}`} className="text-white font-bold text-sm hover:text-amber-300">
                      {emailContact}
                    </a>
                  </div>
                </div>
              </div>
            </div>

            {/* Right Column: Rich Event & Venue Enquiry Form */}
            <div className="lg:col-span-8 bg-slate-950/80 border border-slate-800 rounded-2xl p-6 sm:p-8 shadow-xl">
              <EventEnquiryForm defaultMode="EVENT_MANAGEMENT" allowModeSwitch={true} />
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
