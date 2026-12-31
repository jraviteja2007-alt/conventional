'use client';

import React, { useState, useEffect, useRef } from 'react';
import Link from 'next/link';
import {
  Phone,
  MessageCircle,
  Calendar,
  Sparkles,
  Menu,
  X,
  User,
  MapPin,
  Clock,
  Bot,
  ChevronDown,
  Building2,
  ClipboardList,
  Layers,
} from 'lucide-react';
import { SiteSettings } from '@/types';

interface NavbarProps {
  settings?: SiteSettings;
}

export default function Navbar({ settings }: NavbarProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [bookMenuOpen, setBookMenuOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const bookMenuRef = useRef<HTMLDivElement>(null);

  const phone = settings?.phone || '+91 94402 58592';
  const whatsapp = settings?.whatsapp || '+919440258592';
  const brandName = settings?.name || 'AKHEEL EVENTS';
  const brandPositioning = settings?.brandPositioning || 'Convention Hall & Event Management';
  const monogram = settings?.monogram || 'AE';
  const logoUrl = settings?.logoUrl || '/images/akheel-logo.jpg';

  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 20);
    };
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (bookMenuRef.current && !bookMenuRef.current.contains(e.target as Node)) {
        setBookMenuOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const navLinks = [
    { href: '/', label: 'Home' },
    { href: '/about', label: 'About Us' },
    { href: '/convention-hall', label: 'Convention Hall' },
    { href: '/event-services', label: 'Event Services' },
    { href: '/gallery', label: 'Gallery' },
    { href: '/packages', label: 'Packages' },
    { href: '/#contact', label: 'Contact Us' },
  ];

  return (
    <header className="sticky top-0 z-50 w-full transition-all duration-300">
      {/* Top Announcement Bar */}
      <div className="bg-gradient-to-r from-[#142347] via-[#1B305E] to-[#142347] text-[#FCE8EC] text-xs py-1.5 px-3 sm:px-6 border-b border-[#F2BFC6]/30 backdrop-blur-md">
        <div className="max-w-7xl mx-auto flex justify-between items-center gap-2 min-w-0">
          <div className="flex items-center space-x-3 text-[11px] sm:text-xs min-w-0 flex-1">
            <span className="flex items-center gap-1.5 font-medium text-[#FCE4E8] min-w-0">
              <MapPin className="w-3.5 h-3.5 text-[#F4B9C2] shrink-0" />
              <span className="truncate">{settings?.location || 'Tangutur, Prakasam District, Andhra Pradesh'}</span>
            </span>
            <span className="hidden md:inline-block text-[#F4B9C2]/40 shrink-0">•</span>
            <span className="hidden md:flex items-center gap-1.5 text-[#F4C7CE] font-medium shrink-0">
              <Clock className="w-3.5 h-3.5 text-[#F4B9C2] shrink-0" />
              <span>{brandPositioning}</span>
            </span>
          </div>

          <div className="flex items-center space-x-2.5 sm:space-x-3 shrink-0 text-[11px] sm:text-xs">
            <a
              href={`tel:${phone}`}
              className="flex items-center gap-1 text-white hover:text-[#F4C7CE] font-semibold transition-colors whitespace-nowrap"
            >
              <Phone className="w-3 h-3 text-[#F4B9C2] shrink-0" />
              <span className="hidden sm:inline">{phone}</span>
              <span className="sm:hidden">Call</span>
            </a>
            <span className="text-[#F4B9C2]/40">•</span>
            <a
              href={`https://wa.me/${whatsapp.replace(/\D/g, '')}?text=Hello%20${encodeURIComponent(
                brandName
              )},%20I%20would%20like%20to%20enquire%20about%20your%20services`}
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center gap-1 text-emerald-300 hover:text-emerald-200 font-semibold transition-colors whitespace-nowrap"
            >
              <MessageCircle className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
              <span>WhatsApp</span>
            </a>
          </div>
        </div>
      </div>

      {/* Main Curved Elevated Navigation Bar */}
      <div className="w-full px-2.5 sm:px-6 lg:px-8 pt-2 pb-1 pointer-events-none">
        <nav
          className={`max-w-7xl mx-auto pointer-events-auto transition-all duration-300 rounded-2xl md:rounded-full border shadow-xl ${
            scrolled
              ? 'bg-[#FFF5F7]/95 backdrop-blur-xl border-[#DCA1AA] shadow-[#E5AEB6]/30 py-2 px-3 sm:px-6 ring-1 ring-[#F4C7CC]/60'
              : 'bg-[#FCEBED]/92 backdrop-blur-lg border-[#E4B4BC] shadow-[#D9A79B]/25 py-2 sm:py-2.5 px-3 sm:px-6 ring-1 ring-white/80'
          }`}
        >
          <div className="flex items-center justify-between gap-2 min-w-0">
            {/* Brand Logo & Monogram */}
            <Link href="/" className="flex items-center gap-2 sm:gap-2.5 group min-w-0 flex-1 xl:flex-initial">
              {logoUrl ? (
                <div className="relative w-9 h-9 sm:w-12 sm:h-12 rounded-full overflow-hidden border-2 border-[#C87B86] bg-[#E3B2A8] shadow-md shadow-[#D9A79B]/30 group-hover:scale-105 transition-transform shrink-0">
                  <img
                    src={logoUrl}
                    alt={brandName}
                    className="w-full h-full object-cover scale-[1.06]"
                  />
                </div>
              ) : (
                <div className="relative w-9 h-9 sm:w-11 sm:h-11 rounded-full bg-gradient-to-br from-[#F4C7CC] via-[#E5A7B0] to-[#C87A84] flex items-center justify-center shadow-lg border-2 border-[#142347]/20 group-hover:scale-105 group-hover:rotate-3 transition-all shrink-0">
                  <span className="font-serif font-black text-sm sm:text-lg text-[#142347] tracking-wider">
                    {monogram}
                  </span>
                </div>
              )}

              <div className="flex flex-col min-w-0">
                <span className="text-xs sm:text-base font-serif font-bold text-[#142347] tracking-wide group-hover:text-[#9E4554] transition-colors truncate">
                  {brandName}
                </span>
                <span className="text-[8.5px] sm:text-[9px] font-sans tracking-[0.04em] sm:tracking-[0.14em] uppercase text-[#9E4554] font-semibold -mt-0.5 truncate">
                  {brandPositioning}
                </span>
              </div>
            </Link>

            {/* Desktop Navigation Links */}
            <div className="hidden xl:flex items-center space-x-0.5 text-xs font-semibold text-[#233359] bg-white/75 px-2 py-1 rounded-full border border-[#EBC5CB]">
              {navLinks.map((link) => (
                <Link
                  key={link.href}
                  href={link.href}
                  className="px-2.5 py-1.5 rounded-full hover:text-[#142347] hover:bg-[#F8D9DF] transition-all whitespace-nowrap"
                >
                  {link.label}
                </Link>
              ))}
            </div>

            {/* Right Action Bar */}
            <div className="hidden md:flex items-center space-x-2 shrink-0">
              <button
                type="button"
                onClick={() => {
                  if (typeof window !== 'undefined') {
                    window.dispatchEvent(new CustomEvent('open-akheel-ai-chat'));
                  }
                }}
                className="flex items-center gap-1.5 px-3 py-2 rounded-full border border-[#DCA3AC] hover:border-[#142347] text-[#142347] bg-white/85 hover:bg-[#F9DCE1] text-xs font-semibold transition-all shadow-sm group"
                title="Chat with 24/7 AI Concierge"
              >
                <Bot className="w-3.5 h-3.5 text-[#A34957] group-hover:rotate-12 transition-transform" />
                <span className="hidden 2xl:inline">AI Concierge</span>
              </button>

              <Link
                href="/login"
                className="flex items-center gap-1.5 px-3 py-2 rounded-full border border-[#DCA3AC] hover:border-[#142347] text-[#142347] bg-white/85 hover:bg-[#F9DCE1] text-xs font-semibold transition-all shadow-sm"
              >
                <User className="w-3.5 h-3.5 text-[#A34957]" />
                <span>Login</span>
              </Link>

              {/* Book Now Choice Dropdown */}
              <div className="relative" ref={bookMenuRef}>
                <button
                  type="button"
                  onClick={() => setBookMenuOpen(!bookMenuOpen)}
                  className="relative group overflow-hidden flex items-center gap-1.5 px-4 py-2 rounded-full bg-gradient-to-r from-[#142347] via-[#1C3163] to-[#142347] hover:from-[#1C3163] hover:to-[#243E7A] text-[#FCE8EC] font-bold text-xs tracking-wider uppercase shadow-lg shadow-[#142347]/20 transition-all"
                >
                  <Calendar className="w-3.5 h-3.5 text-[#F4C2C9]" />
                  <span>Book Now</span>
                  <ChevronDown className="w-3.5 h-3.5 text-[#F4C2C9]" />
                </button>

                {bookMenuOpen && (
                  <div className="absolute right-0 mt-3 w-72 rounded-2xl bg-[#FFF8F9]/98 backdrop-blur-2xl border border-[#E2AEB6] shadow-2xl p-2 space-y-1 z-50">
                    <Link
                      href="/book?mode=hall"
                      onClick={() => setBookMenuOpen(false)}
                      className="flex items-start gap-3 p-3 rounded-xl hover:bg-[#FCE8EC] border border-transparent hover:border-[#E2AEB6] transition-all"
                    >
                      <div className="p-2 rounded-lg bg-[#F9D6DC] text-[#142347] shrink-0">
                        <Building2 className="w-4 h-4" />
                      </div>
                      <div>
                        <div className="text-xs font-bold text-[#142347]">Book Convention Hall</div>
                        <div className="text-[11px] text-[#5E525F]">
                          Check dates, select hall & reserve slot
                        </div>
                      </div>
                    </Link>

                    <Link
                      href="/book?mode=event"
                      onClick={() => setBookMenuOpen(false)}
                      className="flex items-start gap-3 p-3 rounded-xl hover:bg-[#FCE8EC] border border-transparent hover:border-[#E2AEB6] transition-all"
                    >
                      <div className="p-2 rounded-lg bg-[#FCE0E5] text-[#9E4150] shrink-0">
                        <ClipboardList className="w-4 h-4" />
                      </div>
                      <div>
                        <div className="text-xs font-bold text-[#142347]">Event Management Enquiry</div>
                        <div className="text-[11px] text-[#5E525F]">
                          Request event planning & custom quote
                        </div>
                      </div>
                    </Link>

                    <Link
                      href="/book?mode=complete"
                      onClick={() => setBookMenuOpen(false)}
                      className="flex items-start gap-3 p-3 rounded-xl hover:bg-[#FCE8EC] border border-transparent hover:border-[#E2AEB6] transition-all"
                    >
                      <div className="p-2 rounded-lg bg-[#142347]/10 text-[#142347] shrink-0">
                        <Layers className="w-4 h-4" />
                      </div>
                      <div>
                        <div className="text-xs font-bold text-[#142347]">Complete Event Solution</div>
                        <div className="text-[11px] text-[#5E525F]">
                          Combine Convention Hall + Event Services
                        </div>
                      </div>
                    </Link>
                  </div>
                )}
              </div>
            </div>

            {/* Mobile & Tablet Menu Action */}
            <div className="xl:hidden flex items-center gap-1.5 sm:gap-2 shrink-0">
              <Link
                href="/book"
                className="md:hidden px-2.5 sm:px-3 py-1.5 rounded-full bg-[#142347] hover:bg-[#1E3568] text-[#FCE8EC] font-bold text-[11px] shadow whitespace-nowrap"
              >
                Book Now
              </Link>
              <button
                onClick={() => setIsOpen(!isOpen)}
                className="p-1.5 sm:p-2 rounded-full bg-white/90 border border-[#E2AEB6] text-[#142347] hover:bg-[#F9DCE1] focus:outline-none shrink-0"
                aria-label="Toggle navigation menu"
              >
                {isOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
              </button>
            </div>
          </div>

          {/* Mobile / Tablet Dropdown Drawer */}
          {isOpen && (
            <div className="xl:hidden bg-[#FFF7F8]/98 backdrop-blur-2xl border border-[#E2AEB6] rounded-2xl p-4 space-y-4 mt-3 shadow-2xl">
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-2 text-xs font-semibold text-[#142347]">
                {navLinks.map((link) => (
                  <Link
                    key={link.href}
                    href={link.href}
                    onClick={() => setIsOpen(false)}
                    className="p-2.5 rounded-xl bg-[#FDF0F2] border border-[#E8C0C7] hover:border-[#142347] hover:bg-[#F8DCE1] text-center"
                  >
                    {link.label}
                  </Link>
                ))}
                <Link
                  href="/my-bookings"
                  onClick={() => setIsOpen(false)}
                  className="p-2.5 rounded-xl bg-[#FDF0F2] border border-[#E8C0C7] hover:border-[#142347] hover:bg-[#F8DCE1] text-center"
                >
                  My Bookings & Quotes
                </Link>
                <Link
                  href="/login"
                  onClick={() => setIsOpen(false)}
                  className="p-2.5 rounded-xl bg-[#FDF0F2] border border-[#E8C0C7] hover:border-[#142347] hover:bg-[#F8DCE1] text-center"
                >
                  Login
                </Link>
              </div>

              <div className="pt-3 border-t border-[#EBC5CB] grid grid-cols-1 sm:grid-cols-3 gap-2">
                <Link
                  href="/book?mode=hall"
                  onClick={() => setIsOpen(false)}
                  className="flex items-center justify-center gap-2 py-2.5 px-3 rounded-xl bg-[#F4C4CB] text-[#142347] font-bold text-xs"
                >
                  <Building2 className="w-4 h-4" />
                  <span>Book Convention Hall</span>
                </Link>
                <Link
                  href="/book?mode=event"
                  onClick={() => setIsOpen(false)}
                  className="flex items-center justify-center gap-2 py-2.5 px-3 rounded-xl bg-[#C96C79] text-white font-bold text-xs"
                >
                  <Sparkles className="w-4 h-4" />
                  <span>Event Enquiry</span>
                </Link>
                <Link
                  href="/book?mode=complete"
                  onClick={() => setIsOpen(false)}
                  className="flex items-center justify-center gap-2 py-2.5 px-3 rounded-xl bg-[#142347] text-white font-bold text-xs"
                >
                  <Layers className="w-4 h-4" />
                  <span>Complete Solution</span>
                </Link>
              </div>
            </div>
          )}
        </nav>
      </div>
    </header>
  );
}
