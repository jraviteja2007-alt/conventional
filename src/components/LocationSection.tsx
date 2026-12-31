'use client';

import React from 'react';
import {
  MapPin,
  Navigation,
  Phone,
  MessageCircle,
  ExternalLink,
  Car,
  Train,
  Building,
} from 'lucide-react';
import { SiteSettings } from '@/types';

interface LocationSectionProps {
  settings?: SiteSettings;
}

export default function LocationSection({ settings }: LocationSectionProps) {
  const brandName = settings?.name || 'AKHEEL EVENTS';
  const address = settings?.address || 'Near Indian Petrol Station, Kondepi Road, Tangutur - 523274, Prakasam Dt., AP';
  const landmark = settings?.landmark || 'Adjacent to Indian Oil Petrol Station on Tangutur-Kondepi Main Road';
  const googleMapsLink = settings?.googleMapsLink || 'https://www.google.com/maps/place/CVR+Convention+hall/@15.3434375,80.0276126,17z/data=!3m1!4b1!4m6!3m5!1s0x3a4b08c1cf12abbf:0x8e03280c4e7a31c4!8m2!3d15.3434375!4d80.0301875!16s%2Fg%2F11gh34gqhj';
  const googleMapsEmbed = settings?.googleMapsEmbed || 'https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d3844.7554900508937!2d80.0276126!3d15.3434375!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x3a4b08c1cf12abbf%3A0x8e03280c4e7a31c4!2sCVR%20Convention%20hall!5e0!3m2!1sen!2sin!4v1713000000000!5m2!1sen!2sin';
  const phone = settings?.phone || '+91 94402 58592';
  const whatsapp = settings?.whatsapp || '+919440258592';

  return (
    <section id="contact" className="py-14 sm:py-24 bg-[#FFF8F9] text-[#142347] relative border-t border-white/5">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Section Header */}
        <div className="text-center max-w-3xl mx-auto mb-10 sm:mb-14 space-y-3">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#FCE8EC] border border-[#E2A8B2] text-[#A64857] text-xs font-semibold uppercase tracking-wider">
            <Navigation className="w-3.5 h-3.5" />
            <span>Prime Highway Connectivity</span>
          </div>
          <h2 className="text-3xl sm:text-4xl font-serif font-bold text-[#142347] tracking-tight">
            Location, Directions &amp; Map
          </h2>
          <p className="text-sm sm:text-base text-[#625565]">
            Conveniently situated right near the Indian Petrol Station on Kondepi Road, Tangutur. Effortlessly accessible for guests arriving via NH16, Ongole, and Prakasam district.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 sm:gap-8 items-stretch">
          {/* Left: Interactive Map Embed (7 Columns) */}
          <div className="lg:col-span-7 bg-[#FDF2F4] rounded-3xl border border-[#E8BFC6] overflow-hidden shadow-2xl relative min-h-[300px] sm:min-h-[400px]">
            <iframe
              src={googleMapsEmbed}
              width="100%"
              height="100%"
              style={{ border: 0, minHeight: '300px' }}
              allowFullScreen
              loading="lazy"
              referrerPolicy="no-referrer-when-downgrade"
              title="Akheel Events Tangutur Google Maps Location"
              className="w-full h-full"
            />
            {/* Overlay Banner */}
            <div className="absolute bottom-3 left-3 right-3 sm:bottom-4 sm:left-4 sm:right-4 bg-white/95 backdrop-blur-md border border-[#DFB0B8]/80 p-3 sm:p-3.5 rounded-2xl flex items-center justify-between gap-2 text-xs">
              <div className="flex items-center gap-2 min-w-0">
                <MapPin className="w-4 h-4 text-rose-700 shrink-0" />
                <span className="text-[#142347] font-medium truncate">{brandName}, Tangutur (Lat: 15.3434, Long: 80.0301)</span>
              </div>
              <a
                href={googleMapsLink}
                target="_blank"
                rel="noopener noreferrer"
                className="px-3 py-1.5 rounded-lg bg-[#F0B4BE] text-[#142347] font-bold shrink-0 flex items-center gap-1 hover:bg-[#E7A3AD] transition-colors"
              >
                <span>Navigate</span>
                <ExternalLink className="w-3 h-3" />
              </a>
            </div>
          </div>

          {/* Right: Distance Guide & Fast Contact (5 Columns) */}
          <div className="lg:col-span-5 bg-[#FDF2F4] rounded-3xl border border-[#E8BFC6] p-5 sm:p-7 flex flex-col justify-between shadow-2xl space-y-5 sm:space-y-6">
            <div className="space-y-6">
              <div>
                <h3 className="text-xl font-serif font-bold text-[#142347]">
                  Visit &amp; Tour {brandName}
                </h3>
                <p className="text-xs text-[#625565] mt-1 leading-relaxed">
                  {address}
                </p>
                <div className="text-xs text-[#9E4554] font-semibold mt-2">
                  Landmark: {landmark}
                </div>
              </div>

              {/* Transit Distance Highlights */}
              <div className="space-y-3">
                <h4 className="text-xs font-semibold text-[#625565] uppercase tracking-wider">
                  Transit & Landmark Proximity
                </h4>

                <div className="p-3.5 rounded-2xl bg-white border border-[#ECC6CD] flex items-center justify-between text-xs">
                  <div className="flex items-center gap-2.5">
                    <Car className="w-4 h-4 text-emerald-700" />
                    <span className="text-[#233359]">From Ongole City Center (NH16)</span>
                  </div>
                  <strong className="text-[#9E4554] font-serif">15 km (18 mins)</strong>
                </div>

                <div className="p-3.5 rounded-2xl bg-white border border-[#ECC6CD] flex items-center justify-between text-xs">
                  <div className="flex items-center gap-2.5">
                    <Train className="w-4 h-4 text-[#142347]" />
                    <span className="text-[#233359]">From Tangutur Railway Station</span>
                  </div>
                  <strong className="text-[#9E4554] font-serif">2.0 km (4 mins)</strong>
                </div>

                <div className="p-3.5 rounded-2xl bg-white border border-[#ECC6CD] flex items-center justify-between text-xs">
                  <div className="flex items-center gap-2.5">
                    <Building className="w-4 h-4 text-purple-700 shrink-0" />
                    <span className="text-[#233359]">From Singarayakonda Bus Stand</span>
                  </div>
                  <strong className="text-[#9E4554] font-serif">11 km (15 mins)</strong>
                </div>
              </div>
            </div>

            {/* Quick Contact Action CTAs */}
            <div className="space-y-3 pt-6 border-t border-[#E8BFC6]">
              <div className="grid grid-cols-2 gap-3">
                <a
                  href={`tel:${phone}`}
                  className="py-3 px-4 rounded-xl bg-[#F8DCE1] hover:bg-[#F2C6CE] text-[#142347] font-bold text-xs uppercase tracking-wider flex items-center justify-center gap-2 border border-[#DFB0B8] transition-all"
                >
                  <Phone className="w-4 h-4 text-[#9E4554]" />
                  <span>Call Venue</span>
                </a>

                <a
                  href={`https://wa.me/${whatsapp.replace(/\D/g, '')}?text=Hello%20${encodeURIComponent(brandName)},%20I%20would%20like%20to%20visit%20the%20venue%20for%20an%20inspection`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="py-3 px-4 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs uppercase tracking-wider flex items-center justify-center gap-2 transition-all shadow-md"
                >
                  <MessageCircle className="w-4 h-4" />
                  <span>WhatsApp</span>
                </a>
              </div>

              <a
                href={googleMapsLink}
                target="_blank"
                rel="noopener noreferrer"
                className="w-full py-3 px-4 rounded-xl bg-gradient-to-r from-[#F4C4CB] to-[#DF97A2] hover:from-[#FCE0E4] hover:to-[#EAA8B2] text-[#142347] font-bold text-xs uppercase tracking-wider flex items-center justify-center gap-2 transition-all shadow-lg shadow-[#D995A0]/25"
              >
                <Navigation className="w-4 h-4" />
                <span>Open Google Maps Directions</span>
              </a>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
