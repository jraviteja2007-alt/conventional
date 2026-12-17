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
      <div className="bg-gradient-to-r from-[#3e040d] via-[#5c0819] to-[#30020a] text-amber-100 text-xs py-1.5 px-4 sm:px-6 border-b border-amber-500/20 backdrop-blur-md">
        <div className="max-w-7xl mx-auto flex flex-wrap justify-between items-center gap-2">
          <div className="flex items-center space-x-3 text-[11px] sm:text-xs">
            <span className="flex items-center gap-1.5 font-medium text-amber-200">
              <MapPin className="w-3.5 h-3.5 text-amber-400 shrink-0" />
              <span>{settings?.location || 'Tangutur, Prakasam District, Andhra Pradesh'}</span>
            </span>
            <span className="hidden md:inline-block text-amber-400/40">•</span>
            <span className="hidden md:flex items-center gap-1.5 text-amber-300/90 font-medium">
              <Clock className="w-3.5 h-3.5 text-amber-400 shrink-0" />
              <span>{brandPositioning}</span>
            </span>
          </div>

          <div className="flex items-center space-x-3 ml-auto text-[11px] sm:text-xs">
            <a
              href={`tel:${phone}`}
              className="flex items-center gap-1 text-slate-200 hover:text-amber-300 font-semibold transition-colors"
            >
              <Phone className="w-3 h-3 text-amber-400" />
              <span>{phone}</span>
            </a>
            <span className="text-amber-500/30">•</span>
            <a
              href={`https://wa.me/${whatsapp.replace(/\D/g, '')}?text=Hello%20${encodeURIComponent(
                brandName
              )},%20I%20would%20like%20to%20enquire%20about%20your%20services`}
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center gap-1 text-emerald-300 hover:text-emerald-200 font-semibold transition-colors"
            >
              <MessageCircle className="w-3.5 h-3.5 text-emerald-400" />
              <span>WhatsApp</span>
            </a>
          </div>
        </div>
      </div>

      {/* Main Curved Elevated Navigation Bar */}
      <div className="w-full px-3 sm:px-6 lg:px-8 pt-2 pb-1 pointer-events-none">
        <nav
          className={`max-w-7xl mx-auto pointer-events-auto transition-all duration-300 rounded-2xl md:rounded-full border shadow-2xl ${
            scrolled
              ? 'bg-slate-950/95 backdrop-blur-xl border-amber-500/40 shadow-amber-500/10 shadow-2xl py-2 px-4 sm:px-6 ring-1 ring-amber-400/20'
              : 'bg-slate-950/85 backdrop-blur-lg border-amber-500/25 shadow-black/80 py-2.5 px-4 sm:px-6 ring-1 ring-white/10'
          }`}
        >
          <div className="flex items-center justify-between gap-2">
            {/* Brand Logo & Monogram */}
            <Link href="/" className="flex items-center gap-2.5 group shrink-0">
              {logoUrl ? (
                <div className="relative w-10 h-10 sm:w-12 sm:h-12 rounded-full overflow-hidden border-2 border-amber-300/70 bg-slate-900 shadow-lg shadow-amber-500/20 group-hover:scale-105 transition-transform shrink-0">
                  <img
                    src={logoUrl}
                    alt={brandName}
                    className="w-full h-full object-cover scale-[1.06]"
                  />
                </div>
              ) : (
                <div className="relative w-10 h-10 sm:w-11 sm:h-11 rounded-full bg-gradient-to-br from-amber-300 via-amber-500 to-amber-700 flex items-center justify-center shadow-lg shadow-amber-500/25 border-2 border-amber-200/60 group-hover:scale-105 group-hover:rotate-3 transition-all shrink-0">
                  <span className="font-serif font-black text-base sm:text-lg text-slate-950 tracking-wider">
                    {monogram}
                  </span>
                  <div className="absolute -bottom-0.5 w-5 h-1 rounded-full bg-amber-200/80 blur-[1px]" />
                </div>
              )}

              <div className="flex flex-col">
                <span className="text-sm sm:text-base font-serif font-bold text-white tracking-wide group-hover:text-amber-300 transition-colors whitespace-nowrap">
                  {brandName}
                </span>
                <span className="text-[9px] font-sans tracking-[0.14em] uppercase text-amber-400 font-semibold -mt-0.5 whitespace-nowrap">
                  {brandPositioning}
                </span>
              </div>
            </Link>

            {/* Desktop Navigation Links */}
            <div className="hidden xl:flex items-center space-x-0.5 text-xs font-semibold text-slate-300 bg-slate-900/60 px-2 py-1 rounded-full border border-white/5">
              {navLinks.map((link) => (
                <Link
                  key={link.href}
                  href={link.href}
                  className="px-2.5 py-1.5 rounded-full hover:text-amber-300 hover:bg-white/10 transition-all whitespace-nowrap"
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
                className="flex items-center gap-1.5 px-3 py-2 rounded-full border border-amber-500/30 hover:border-amber-400 text-amber-300 hover:text-white bg-amber-500/10 hover:bg-amber-500/20 text-xs font-semibold transition-all shadow-sm group"
                title="Chat with 24/7 AI Concierge"
              >
                <Bot className="w-3.5 h-3.5 text-amber-400 group-hover:rotate-12 transition-transform" />
                <span className="hidden 2xl:inline">AI Concierge</span>
              </button>

              <Link
                href="/login"
                className="flex items-center gap-1.5 px-3 py-2 rounded-full border border-slate-700/80 hover:border-amber-400/60 text-slate-300 hover:text-white bg-slate-900/80 hover:bg-slate-900 text-xs font-semibold transition-all shadow-sm"
              >
                <User className="w-3.5 h-3.5 text-amber-400" />
                <span>Login</span>
              </Link>

              {/* Book Now Choice Dropdown */}
              <div className="relative" ref={bookMenuRef}>
                <button
                  type="button"
                  onClick={() => setBookMenuOpen(!bookMenuOpen)}
                  className="relative group overflow-hidden flex items-center gap-1.5 px-4 py-2 rounded-full bg-gradient-to-r from-amber-500 via-amber-400 to-amber-600 hover:from-amber-400 hover:to-amber-500 text-slate-950 font-bold text-xs tracking-wider uppercase shadow-lg shadow-amber-500/25 hover:shadow-amber-500/40 transition-all"
                >
                  <Calendar className="w-3.5 h-3.5 text-slate-950" />
                  <span>Book Now</span>
                  <ChevronDown className="w-3.5 h-3.5 text-slate-950" />
                </button>

                {bookMenuOpen && (
                  <div className="absolute right-0 mt-3 w-72 rounded-2xl bg-slate-950/98 backdrop-blur-2xl border border-amber-500/30 shadow-2xl p-2 space-y-1 z-50">
                    <Link
                      href="/book?mode=hall"
                      onClick={() => setBookMenuOpen(false)}
                      className="flex items-start gap-3 p-3 rounded-xl hover:bg-slate-900 border border-transparent hover:border-amber-500/30 transition-all"
                    >
                      <div className="p-2 rounded-lg bg-amber-500/15 text-amber-400 shrink-0">
                        <Building2 className="w-4 h-4" />
                      </div>
                      <div>
                        <div className="text-xs font-bold text-white">Book Convention Hall</div>
                        <div className="text-[11px] text-slate-400">
                          Check dates, select hall & reserve slot
                        </div>
                      </div>
                    </Link>

                    <Link
                      href="/book?mode=event"
                      onClick={() => setBookMenuOpen(false)}
                      className="flex items-start gap-3 p-3 rounded-xl hover:bg-slate-900 border border-transparent hover:border-amber-500/30 transition-all"
                    >
                      <div className="p-2 rounded-lg bg-rose-500/15 text-rose-400 shrink-0">
                        <ClipboardList className="w-4 h-4" />
                      </div>
                      <div>
                        <div className="text-xs font-bold text-white">Event Management Enquiry</div>
                        <div className="text-[11px] text-slate-400">
                          Request event planning & custom quote
                        </div>
                      </div>
                    </Link>

                    <Link
                      href="/book?mode=complete"
                      onClick={() => setBookMenuOpen(false)}
                      className="flex items-start gap-3 p-3 rounded-xl hover:bg-slate-900 border border-transparent hover:border-amber-500/30 transition-all"
                    >
                      <div className="p-2 rounded-lg bg-emerald-500/15 text-emerald-400 shrink-0">
                        <Layers className="w-4 h-4" />
                      </div>
                      <div>
                        <div className="text-xs font-bold text-white">Complete Event Solution</div>
                        <div className="text-[11px] text-slate-400">
                          Combine Convention Hall + Event Services
                        </div>
                      </div>
                    </Link>
                  </div>
                )}
              </div>
            </div>

            {/* Mobile & Tablet Menu Action */}
            <div className="xl:hidden flex items-center space-x-2">
              <Link
                href="/book"
                className="md:hidden px-3 py-1.5 rounded-full bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold text-xs shadow"
              >
                Book Now
              </Link>
              <button
                onClick={() => setIsOpen(!isOpen)}
                className="p-2 rounded-full bg-slate-900 border border-slate-800 text-slate-300 hover:text-white hover:bg-slate-800 focus:outline-none"
                aria-label="Toggle navigation menu"
              >
                {isOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
              </button>
            </div>
          </div>

          {/* Mobile / Tablet Dropdown Drawer */}
          {isOpen && (
            <div className="xl:hidden bg-slate-950/98 backdrop-blur-2xl border border-amber-500/25 rounded-2xl p-4 space-y-4 mt-3 shadow-2xl">
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-2 text-xs font-semibold text-slate-200">
                {navLinks.map((link) => (
                  <Link
                    key={link.href}
                    href={link.href}
                    onClick={() => setIsOpen(false)}
                    className="p-2.5 rounded-xl bg-slate-900/60 border border-slate-800 hover:border-amber-400/40 hover:text-amber-300 text-center"
                  >
                    {link.label}
                  </Link>
                ))}
                <Link
                  href="/my-bookings"
                  onClick={() => setIsOpen(false)}
                  className="p-2.5 rounded-xl bg-slate-900/60 border border-slate-800 hover:border-amber-400/40 hover:text-amber-300 text-center"
                >
                  My Bookings & Quotes
                </Link>
                <Link
                  href="/login"
                  onClick={() => setIsOpen(false)}
                  className="p-2.5 rounded-xl bg-slate-900/60 border border-slate-800 hover:border-amber-400/40 hover:text-amber-300 text-center"
                >
                  Login
                </Link>
              </div>

              <div className="pt-3 border-t border-slate-800/80 grid grid-cols-1 sm:grid-cols-3 gap-2">
                <Link
                  href="/book?mode=hall"
                  onClick={() => setIsOpen(false)}
                  className="flex items-center justify-center gap-2 py-2.5 px-3 rounded-xl bg-amber-500 text-slate-950 font-bold text-xs"
                >
                  <Building2 className="w-4 h-4" />
                  <span>Book Convention Hall</span>
                </Link>
                <Link
                  href="/book?mode=event"
                  onClick={() => setIsOpen(false)}
                  className="flex items-center justify-center gap-2 py-2.5 px-3 rounded-xl bg-rose-600 text-white font-bold text-xs"
                >
                  <Sparkles className="w-4 h-4" />
                  <span>Event Enquiry</span>
                </Link>
                <Link
                  href="/book?mode=complete"
                  onClick={() => setIsOpen(false)}
                  className="flex items-center justify-center gap-2 py-2.5 px-3 rounded-xl bg-emerald-600 text-white font-bold text-xs"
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
