import React from 'react';
import Link from 'next/link';
import {
  MapPin,
  Phone,
  Mail,
  MessageCircle,
  ExternalLink,
  Shield,
  Heart,
  Calendar,
  Sparkles,
} from 'lucide-react';
import { SiteSettings } from '@/types';

interface FooterProps {
  settings?: SiteSettings;
}

export default function Footer({ settings }: FooterProps) {
  const hallName = settings?.name || 'CVR Convention Hall';
  const phone = settings?.phone || '+91 94402 58592';
  const secondaryPhone = settings?.secondaryPhone || '+91 98481 23456';
  const email = settings?.email || 'bookings@cvrconventionhall.com';
  const address = settings?.address || 'Near Indian Petrol Station, Kondepi Road, Tangutur - 523274, Prakasam Dt., AP';
  const googleMapsLink = settings?.googleMapsLink || 'https://www.google.com/maps/place/CVR+Convention+hall/@15.3434375,80.0276126,17z/data=!3m1!4b1!4m6!3m5!1s0x3a4b08c1cf12abbf:0x8e03280c4e7a31c4!8m2!3d15.3434375!4d80.0301875!16s%2Fg%2F11gh34gqhj';
  const justdialUrl = settings?.justdialUrl || 'https://www.justdial.com/Prakasam/CVR-Convention-Hall-Indian-Petrol-Station-Tangutur/9999P8592-8592-250211143210-D5A4_BZDET';

  return (
    <footer className="bg-slate-950 text-slate-400 border-t border-amber-500/20 pt-16 pb-8 relative overflow-hidden">
      {/* Decorative background glow */}
      <div className="absolute top-0 left-1/4 w-96 h-96 bg-amber-500/5 rounded-full blur-3xl pointer-events-none" />
      <div className="absolute bottom-0 right-1/4 w-96 h-96 bg-rose-950/20 rounded-full blur-3xl pointer-events-none" />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-10 pb-12 border-b border-slate-800">
          {/* Brand & Summary */}
          <div className="space-y-4">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-amber-400 to-amber-700 flex items-center justify-center shadow-lg shadow-amber-500/20 border border-amber-300/40">
                <span className="font-serif font-black text-lg text-slate-950">CVR</span>
              </div>
              <div>
                <h3 className="font-serif font-bold text-white text-lg tracking-wide">{hallName}</h3>
                <p className="text-[11px] uppercase tracking-widest text-amber-400">Tangutur • Prakasam Dt.</p>
              </div>
            </div>

            <p className="text-sm text-slate-400 leading-relaxed">
              Prakasam district’s premier air-conditioned wedding and event destination. Featuring an expansive 1,500-capacity auditorium, 500-seater dining plaza, 8 AC suites, and 120-car parking.
            </p>

            <div className="flex items-center gap-3 pt-2">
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
              <a
                href={justdialUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-900 border border-slate-800 hover:border-amber-400/40 text-xs font-medium text-slate-300 hover:text-white transition-all"
              >
                <Sparkles className="w-3.5 h-3.5 text-amber-400" />
                <span>Justdial Verified</span>
                <ExternalLink className="w-3 h-3 text-slate-500" />
              </a>
            </div>
          </div>

          {/* Quick Links */}
          <div className="space-y-4">
            <h4 className="font-serif font-semibold text-white text-base tracking-wide border-l-2 border-amber-500 pl-2.5">
              Explore Venue
            </h4>
            <ul className="space-y-2.5 text-sm">
              <li>
                <Link href="/#about" className="hover:text-amber-400 transition-colors">
                  About CVR Convention
                </Link>
              </li>
              <li>
                <Link href="/#halls" className="hover:text-amber-400 transition-colors">
                  Grand Kalyana Mandapam (950 Seating)
                </Link>
              </li>
              <li>
                <Link href="/#halls" className="hover:text-amber-400 transition-colors">
                  Sannidhi Mini AC Banquet Hall
                </Link>
              </li>
              <li>
                <Link href="/#availability" className="hover:text-amber-400 transition-colors">
                  Live Availability Calendar
                </Link>
              </li>
              <li>
                <Link href="/#packages" className="hover:text-amber-400 transition-colors">
                  Curated Packages & Pricing
                </Link>
              </li>
              <li>
                <Link href="/#facilities" className="hover:text-amber-400 transition-colors">
                  Facilities & Amenities
                </Link>
              </li>
              <li>
                <Link href="/#gallery" className="hover:text-amber-400 transition-colors">
                  Photo & Stage Gallery
                </Link>
              </li>
            </ul>
          </div>

          {/* Events Supported */}
          <div className="space-y-4">
            <h4 className="font-serif font-semibold text-white text-base tracking-wide border-l-2 border-amber-500 pl-2.5">
              Events We Host
            </h4>
            <ul className="space-y-2.5 text-sm">
              <li className="flex items-center gap-2">
                <span className="w-1.5 h-1.5 rounded-full bg-amber-400" />
                <span>Royal Weddings & Muhurthams</span>
              </li>
              <li className="flex items-center gap-2">
                <span className="w-1.5 h-1.5 rounded-full bg-amber-400" />
                <span>Grand Receptions & Sangeet</span>
              </li>
              <li className="flex items-center gap-2">
                <span className="w-1.5 h-1.5 rounded-full bg-amber-400" />
                <span>Engagements & Half-Saree Functions</span>
              </li>
              <li className="flex items-center gap-2">
                <span className="w-1.5 h-1.5 rounded-full bg-amber-400" />
                <span>Birthday Milestones & Shashtipoorthi</span>
              </li>
              <li className="flex items-center gap-2">
                <span className="w-1.5 h-1.5 rounded-full bg-amber-400" />
                <span>Corporate Seminars & Conferences</span>
              </li>
              <li className="flex items-center gap-2">
                <span className="w-1.5 h-1.5 rounded-full bg-amber-400" />
                <span>Cultural Meets & School Anniversaries</span>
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

            <div className="pt-2">
              <Link
                href="/book"
                className="flex items-center justify-center gap-2 w-full py-2.5 px-4 rounded-lg bg-gradient-to-r from-amber-500 to-amber-600 text-slate-950 font-bold text-xs uppercase tracking-wider shadow-md hover:from-amber-400 hover:to-amber-500 transition-all"
              >
                <Calendar className="w-4 h-4" />
                <span>Book CVR Hall Today</span>
              </Link>
            </div>
          </div>
        </div>

        {/* Bottom Bar: Copyright & Policies */}
        <div className="pt-8 flex flex-col sm:flex-row justify-between items-center gap-4 text-xs text-slate-500">
          <p>© 2026 {hallName}. All Rights Reserved. Near Indian Petrol Station, Tangutur, AP.</p>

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
            <Link href="/admin" className="text-amber-400/80 hover:text-amber-300 flex items-center gap-1 font-medium">
              <Shield className="w-3 h-3" />
              <span>Admin</span>
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
