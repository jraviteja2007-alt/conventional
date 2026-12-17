import React from 'react';
import Link from 'next/link';
import {
  MapPin,
  Phone,
  Mail,
  ExternalLink,
  Calendar,
  Sparkles,
  Globe,
  Camera,
  Share2,
  Video,
} from 'lucide-react';
import { SiteSettings } from '@/types';

interface FooterProps {
  settings?: SiteSettings;
}

export default function Footer({ settings }: FooterProps) {
  const brandName = settings?.name || 'AKHEEL EVENTS';
  const brandPositioning = settings?.brandPositioning || 'Convention Hall & Event Management';
  const monogram = settings?.monogram || 'AE';
  const logoUrl = settings?.logoUrl || '/images/akheel-logo.jpg';
  const phone = settings?.phone || '+91 94402 58592';
  const secondaryPhone = settings?.secondaryPhone || '+91 98481 23456';
  const email = settings?.email || 'bookings@akheelevents.com';
  const address =
    settings?.address ||
    'Near Indian Petrol Station, Kondepi Road, Tangutur - 523274, Prakasam Dt., AP';
  const googleMapsLink =
    settings?.googleMapsLink ||
    'https://www.google.com/maps/place/CVR+Convention+hall/@15.3434375,80.0276126,17z/data=!3m1!4b1!4m6!3m5!1s0x3a4b08c1cf12abbf:0x8e03280c4e7a31c4!8m2!3d15.3434375!4d80.0301875!16s%2Fg%2F11gh34gqhj';
  const social = settings?.socialLinks;

  return (
    <footer className="bg-slate-950 text-slate-400 border-t border-amber-500/20 pt-16 pb-8 relative overflow-hidden">
      <div className="absolute top-0 left-1/4 w-96 h-96 bg-amber-500/5 rounded-full blur-3xl pointer-events-none" />
      <div className="absolute bottom-0 right-1/4 w-96 h-96 bg-rose-950/20 rounded-full blur-3xl pointer-events-none" />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-10 pb-12 border-b border-slate-800">
          {/* Brand & Summary */}
          <div className="space-y-4">
            <div className="flex items-center gap-3">
              {logoUrl ? (
                <div className="w-12 h-12 rounded-full overflow-hidden border-2 border-amber-300/60 shadow-lg shadow-amber-500/15 bg-slate-900 shrink-0">
                  <img
                    src={logoUrl}
                    alt={brandName}
                    className="w-full h-full object-cover scale-[1.06]"
                  />
                </div>
              ) : (
                <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-amber-400 to-amber-700 flex items-center justify-center shadow-lg shadow-amber-500/20 border border-amber-300/40">
                  <span className="font-serif font-black text-base text-slate-950">{monogram}</span>
                </div>
              )}
              <div>
                <h3 className="font-serif font-bold text-white text-lg tracking-wide">{brandName}</h3>
                <p className="text-[10px] uppercase tracking-widest text-amber-400">{brandPositioning}</p>
              </div>
            </div>

            <p className="text-sm text-slate-400 leading-relaxed">
              {settings?.description ||
                'Akheel Events provides Convention Hall Booking & Management and Event Planning & Management under one unified brand.'}
            </p>

            <div className="flex flex-wrap items-center gap-2 pt-2">
              <a
                href={googleMapsLink}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-900 border border-slate-800 hover:border-amber-400/40 text-xs font-medium text-slate-300 hover:text-white transition-all"
              >
                <MapPin className="w-3.5 h-3.5 text-rose-400" />
                <span>Google Maps</span>
                <ExternalLink className="w-3 h-3 text-slate-500" />
              </a>

              {social?.instagram && (
                <a
                  href={social.instagram}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="p-2 rounded-lg bg-slate-900 border border-slate-800 hover:border-amber-400/40 text-slate-300 hover:text-amber-300"
                  aria-label="Instagram"
                >
                  <Camera className="w-4 h-4" />
                </a>
              )}
              {social?.facebook && (
                <a
                  href={social.facebook}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="p-2 rounded-lg bg-slate-900 border border-slate-800 hover:border-amber-400/40 text-slate-300 hover:text-amber-300"
                  aria-label="Facebook"
                >
                  <Share2 className="w-4 h-4" />
                </a>
              )}
              {social?.youtube && (
                <a
                  href={social.youtube}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="p-2 rounded-lg bg-slate-900 border border-slate-800 hover:border-amber-400/40 text-slate-300 hover:text-amber-300"
                  aria-label="YouTube"
                >
                  <Video className="w-4 h-4" />
                </a>
              )}
              {social?.twitter && (
                <a
                  href={social.twitter}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="p-2 rounded-lg bg-slate-900 border border-slate-800 hover:border-amber-400/40 text-slate-300 hover:text-amber-300"
                  aria-label="Website / Social"
                >
                  <Globe className="w-4 h-4" />
                </a>
              )}
            </div>
          </div>

          {/* Division 1: Convention Hall */}
          <div className="space-y-4">
            <h4 className="font-serif font-semibold text-white text-base tracking-wide border-l-2 border-amber-500 pl-2.5">
              Convention Hall
            </h4>
            <ul className="space-y-2.5 text-sm">
              <li>
                <Link href="/convention-hall" className="hover:text-amber-400 transition-colors">
                  Explore Convention Spaces
                </Link>
              </li>
              <li>
                <Link href="/convention-hall#availability" className="hover:text-amber-400 transition-colors">
                  Live Hall Availability
                </Link>
              </li>
              <li>
                <Link href="/convention-hall#facilities" className="hover:text-amber-400 transition-colors">
                  Venue Facilities & Amenities
                </Link>
              </li>
              <li>
                <Link href="/packages" className="hover:text-amber-400 transition-colors">
                  Convention Hall Packages
                </Link>
              </li>
              <li>
                <Link href="/book?mode=hall" className="hover:text-amber-400 transition-colors">
                  Book Convention Hall
                </Link>
              </li>
              <li>
                <Link href="/my-bookings" className="hover:text-amber-400 transition-colors">
                  Customer Portal & Invoices
                </Link>
              </li>
            </ul>
          </div>

          {/* Division 2: Event Planning & Management */}
          <div className="space-y-4">
            <h4 className="font-serif font-semibold text-white text-base tracking-wide border-l-2 border-amber-500 pl-2.5">
              Event Services
            </h4>
            <ul className="space-y-2.5 text-sm">
              <li>
                <Link href="/event-services" className="hover:text-amber-400 transition-colors">
                  Event Planning & Management
                </Link>
              </li>
              <li>
                <Link href="/event-services#categories" className="hover:text-amber-400 transition-colors">
                  Weddings, Receptions & Engagements
                </Link>
              </li>
              <li>
                <Link href="/event-services#catalogue" className="hover:text-amber-400 transition-colors">
                  Configurable Service Catalogue
                </Link>
              </li>
              <li>
                <Link href="/packages#event-packages" className="hover:text-amber-400 transition-colors">
                  Event Management Packages
                </Link>
              </li>
              <li>
                <Link href="/book?mode=event" className="hover:text-amber-400 transition-colors">
                  Request an Event Quote
                </Link>
              </li>
              <li>
                <Link href="/book?mode=complete" className="hover:text-amber-400 transition-colors">
                  Complete Event Solution
                </Link>
              </li>
            </ul>
          </div>

          {/* Contact Details & Direct Actions */}
          <div className="space-y-4">
            <h4 className="font-serif font-semibold text-white text-base tracking-wide border-l-2 border-amber-500 pl-2.5">
              Direct Contact
            </h4>
            <div className="space-y-3 text-sm">
              <div className="flex items-start gap-2.5">
                <MapPin className="w-4 h-4 text-amber-400 mt-1 shrink-0" />
                <span>{address}</span>
              </div>
              <div className="flex items-center gap-2.5">
                <Phone className="w-4 h-4 text-amber-400 shrink-0" />
                <div className="flex flex-col">
                  <a href={`tel:${phone}`} className="hover:text-white transition-colors">
                    {phone}
                  </a>
                  <a href={`tel:${secondaryPhone}`} className="hover:text-white text-xs text-slate-500 transition-colors">
                    {secondaryPhone}
                  </a>
                </div>
              </div>
              <div className="flex items-center gap-2.5">
                <Mail className="w-4 h-4 text-amber-400 shrink-0" />
                <a href={`mailto:${email}`} className="hover:text-white transition-colors">
                  {email}
                </a>
              </div>
            </div>

            <div className="pt-2 grid grid-cols-1 gap-2">
              <Link
                href="/book"
                className="flex items-center justify-center gap-2 w-full py-2.5 px-4 rounded-lg bg-gradient-to-r from-amber-500 to-amber-600 text-slate-950 font-bold text-xs uppercase tracking-wider shadow-md hover:from-amber-400 hover:to-amber-500 transition-all"
              >
                <Calendar className="w-4 h-4" />
                <span>Book / Enquire Now</span>
              </Link>
              <Link
                href="/about"
                className="flex items-center justify-center gap-1.5 w-full py-2 px-4 rounded-lg bg-slate-900 border border-slate-800 text-slate-300 hover:text-white text-xs font-medium transition-all"
              >
                <Sparkles className="w-3.5 h-3.5 text-amber-400" />
                <span>About {brandName}</span>
              </Link>
            </div>
          </div>
        </div>

        {/* Bottom Bar: Copyright & Policies */}
        <div className="pt-8 flex flex-col sm:flex-row justify-between items-center gap-4 text-xs text-slate-500">
          <p>
            © 2026 {brandName} — {brandPositioning}. All Rights Reserved.
          </p>

          <div className="flex flex-wrap items-center gap-4">
            <Link href="/terms" className="hover:text-slate-300 transition-colors">
              Terms & Conditions
            </Link>
            <span>•</span>
            <Link href="/privacy" className="hover:text-slate-300 transition-colors">
              Privacy Policy
            </Link>
            <span>•</span>
            <Link href="/cancellation-policy" className="hover:text-slate-300 transition-colors">
              Cancellation & Refund Policy
            </Link>
            <span>•</span>
            <Link href="/login" className="hover:text-slate-300 transition-colors">
              Portal Login
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
