'use client';

import React, { useState, useEffect } from 'react';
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
} from 'lucide-react';
import { SiteSettings } from '@/types';

interface NavbarProps {
  settings?: SiteSettings;
}

export default function Navbar({ settings }: NavbarProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  const phone = settings?.phone || '+91 94402 58592';
  const whatsapp = settings?.whatsapp || '+919440258592';
  const hallName = settings?.name || 'CVR Convention Hall';

  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 20);
    };
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  return (
    <header className="sticky top-0 z-50 w-full transition-all duration-300">
      {/* Top Announcement Bar */}
      <div className="bg-gradient-to-r from-[#3e040d] via-[#5c0819] to-[#30020a] text-amber-100 text-xs py-1.5 px-4 sm:px-6 border-b border-amber-500/20 backdrop-blur-md">
        <div className="max-w-7xl mx-auto flex flex-wrap justify-between items-center gap-2">
          {/* Location & Season Notice */}
          <div className="flex items-center space-x-3 text-[11px] sm:text-xs">
            <span className="flex items-center gap-1.5 font-medium text-amber-200">
              <MapPin className="w-3.5 h-3.5 text-amber-400 shrink-0" />
              <span>Tangutur, Prakasam Dt. (Near Indian Petrol Station, NH16)</span>
            </span>
            <span className="hidden md:inline-block text-amber-400/40">•</span>
            <span className="hidden md:flex items-center gap-1.5 text-amber-300/90 font-medium">
              <Clock className="w-3.5 h-3.5 text-amber-400 shrink-0" />
              <span>Bookings Open for 2026-2027 Muhurthams</span>
            </span>
          </div>

          {/* Quick Contact (Admin shortcut hidden from public website) */}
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
              href={`https://wa.me/${whatsapp.replace(/\D/g, '')}?text=Hello%20CVR%20Convention%20Hall,%20I%20am%20inquiring%20about%20event%20booking`}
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
              : 'bg-slate-950/85 backdrop-blur-lg border-amber-500/25 shadow-black/80 py-2.5 px-4 sm:px-7 ring-1 ring-white/10'
          }`}
        >
          <div className="flex items-center justify-between">
            {/* Brand Logo & Royal Monogram */}
            <Link href="/" className="flex items-center gap-2.5 sm:gap-3 group">
              <div className="relative w-10 h-10 sm:w-11 sm:h-11 rounded-full bg-gradient-to-br from-amber-300 via-amber-500 to-amber-700 flex items-center justify-center shadow-lg shadow-amber-500/25 border-2 border-amber-200/60 group-hover:scale-105 group-hover:rotate-3 transition-all shrink-0">
                <span className="font-serif font-black text-lg sm:text-xl text-slate-950 tracking-wider">
                  CVR
                </span>
                <div className="absolute -bottom-0.5 w-5 h-1 rounded-full bg-amber-200/80 blur-[1px]" />
              </div>

              <div className="flex flex-col">
                <div className="flex items-center gap-1.5">
                  <span className="text-base sm:text-lg font-serif font-bold text-white tracking-wide group-hover:text-amber-300 transition-colors">
                    {hallName}
                  </span>
                </div>
                <span className="text-[9px] sm:text-[10px] font-sans tracking-[0.2em] uppercase text-amber-400 font-semibold -mt-0.5">
                  Royal Convention & Banquet
                </span>
              </div>
            </Link>

            {/* Desktop Navigation Links (Pill Style) */}
            <div className="hidden lg:flex items-center space-x-1 text-xs font-semibold text-slate-300 bg-slate-900/60 px-2 py-1 rounded-full border border-white/5">
              <Link
                href="/"
                className="px-3 py-1.5 rounded-full hover:text-amber-300 hover:bg-white/10 transition-all"
              >
                Home
              </Link>
              <Link
                href="/#about"
                className="px-3 py-1.5 rounded-full hover:text-amber-300 hover:bg-white/10 transition-all"
              >
                About
              </Link>
              <Link
                href="/#halls"
                className="px-3 py-1.5 rounded-full hover:text-amber-300 hover:bg-white/10 transition-all"
              >
                Halls & Spaces
              </Link>
              <Link
                href="/#availability"
                className="px-3 py-1.5 rounded-full hover:text-amber-300 hover:bg-white/10 transition-all flex items-center gap-1"
              >
                <span>Availability</span>
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
              </Link>
              <Link
                href="/#packages"
                className="px-3 py-1.5 rounded-full hover:text-amber-300 hover:bg-white/10 transition-all"
              >
                Packages
              </Link>
              <Link
                href="/#facilities"
                className="px-3 py-1.5 rounded-full hover:text-amber-300 hover:bg-white/10 transition-all"
              >
                Facilities
              </Link>
              <Link
                href="/#gallery"
                className="px-3 py-1.5 rounded-full hover:text-amber-300 hover:bg-white/10 transition-all"
              >
                Gallery
              </Link>
              <Link
                href="/#contact"
                className="px-3 py-1.5 rounded-full hover:text-amber-300 hover:bg-white/10 transition-all"
              >
                Contact & Map
              </Link>
            </div>

            {/* Right Action Bar */}
            <div className="hidden md:flex items-center space-x-2.5">
              <button
                type="button"
                onClick={() => {
                  if (typeof window !== 'undefined') {
                    window.dispatchEvent(new CustomEvent('open-cvr-ai-chat'));
                  }
                }}
                className="flex items-center gap-1.5 px-3.5 py-2 rounded-full border border-amber-500/30 hover:border-amber-400 text-amber-300 hover:text-white bg-amber-500/10 hover:bg-amber-500/20 text-xs font-semibold tracking-wide transition-all shadow-sm group"
                title="Chat with 24/7 AI Event Concierge"
              >
                <Bot className="w-3.5 h-3.5 text-amber-400 group-hover:rotate-12 transition-transform" />
                <span className="hidden xl:inline">AI Concierge</span>
                <span className="xl:hidden">AI Chat</span>
              </button>

              <Link
                href="/my-bookings"
                className="flex items-center gap-1.5 px-3.5 py-2 rounded-full border border-slate-700/80 hover:border-amber-400/60 text-slate-300 hover:text-white bg-slate-900/80 hover:bg-slate-900 text-xs font-semibold tracking-wide transition-all shadow-sm"
              >
                <User className="w-3.5 h-3.5 text-amber-400" />
                <span>My Bookings</span>
              </Link>

              <Link
                href="/book"
                className="relative group overflow-hidden flex items-center gap-2 px-5 py-2 rounded-full bg-gradient-to-r from-amber-500 via-amber-400 to-amber-600 hover:from-amber-400 hover:to-amber-500 text-slate-950 font-bold text-xs tracking-wider uppercase shadow-lg shadow-amber-500/25 hover:shadow-amber-500/40 hover:scale-[1.03] active:scale-[0.98] transition-all"
              >
                <Calendar className="w-4 h-4 text-slate-950" />
                <span>Book Hall</span>
                <Sparkles className="w-3.5 h-3.5 text-slate-950 animate-pulse" />
              </Link>
            </div>

            {/* Mobile Menu Action */}
            <div className="lg:hidden flex items-center space-x-2">
              <Link
                href="/book"
                className="px-3 py-1.5 rounded-full bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold text-xs shadow"
              >
                Book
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

          {/* Mobile Dropdown Drawer (Curved) */}
          {isOpen && (
            <div className="lg:hidden bg-slate-950/98 backdrop-blur-2xl border border-amber-500/25 rounded-2xl p-4 space-y-4 mt-3 animate-in slide-in-from-top duration-200 shadow-2xl">
              <div className="grid grid-cols-2 gap-2 text-xs font-semibold text-slate-200">
                <Link
                  href="/"
                  onClick={() => setIsOpen(false)}
                  className="p-2.5 rounded-xl bg-slate-900/60 border border-slate-800 hover:border-amber-400/40 hover:text-amber-300 text-center"
                >
                  Home
                </Link>
                <Link
                  href="/#about"
                  onClick={() => setIsOpen(false)}
                  className="p-2.5 rounded-xl bg-slate-900/60 border border-slate-800 hover:border-amber-400/40 hover:text-amber-300 text-center"
                >
                  About Venue
                </Link>
                <Link
                  href="/#halls"
                  onClick={() => setIsOpen(false)}
                  className="p-2.5 rounded-xl bg-slate-900/60 border border-slate-800 hover:border-amber-400/40 hover:text-amber-300 text-center"
                >
                  Halls & Spaces
                </Link>
                <Link
                  href="/#availability"
                  onClick={() => setIsOpen(false)}
                  className="p-2.5 rounded-xl bg-slate-900/60 border border-slate-800 hover:border-amber-400/40 hover:text-amber-300 text-center"
                >
                  Live Calendar
                </Link>
                <Link
                  href="/#packages"
                  onClick={() => setIsOpen(false)}
                  className="p-2.5 rounded-xl bg-slate-900/60 border border-slate-800 hover:border-amber-400/40 hover:text-amber-300 text-center"
                >
                  Packages
                </Link>
                <Link
                  href="/#facilities"
                  onClick={() => setIsOpen(false)}
                  className="p-2.5 rounded-xl bg-slate-900/60 border border-slate-800 hover:border-amber-400/40 hover:text-amber-300 text-center"
                >
                  Facilities
                </Link>
                <Link
                  href="/#gallery"
                  onClick={() => setIsOpen(false)}
                  className="p-2.5 rounded-xl bg-slate-900/60 border border-slate-800 hover:border-amber-400/40 hover:text-amber-300 text-center"
                >
                  Photo Gallery
                </Link>
                <Link
                  href="/#contact"
                  onClick={() => setIsOpen(false)}
                  className="p-2.5 rounded-xl bg-slate-900/60 border border-slate-800 hover:border-amber-400/40 hover:text-amber-300 text-center"
                >
                  Contact & Map
                </Link>
              </div>

              <div className="pt-3 border-t border-slate-800/80 flex flex-col gap-2.5">
                <div className="grid grid-cols-2 gap-2">
                  <a
                    href={`tel:${phone}`}
                    className="flex items-center justify-center gap-1.5 py-2 px-3 rounded-full bg-slate-900 border border-slate-800 text-slate-200 font-semibold text-xs"
                  >
                    <Phone className="w-3.5 h-3.5 text-amber-400" />
                    <span>Call Venue</span>
                  </a>
                  <a
                    href={`https://wa.me/${whatsapp.replace(/\D/g, '')}?text=Hello%20CVR%20Convention%20Hall`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center justify-center gap-1.5 py-2 px-3 rounded-full bg-emerald-600/90 text-white font-semibold text-xs"
                  >
                    <MessageCircle className="w-3.5 h-3.5" />
                    <span>WhatsApp</span>
                  </a>
                </div>

                <button
                  type="button"
                  onClick={() => {
                    setIsOpen(false);
                    if (typeof window !== 'undefined') {
                      window.dispatchEvent(new CustomEvent('open-cvr-ai-chat'));
                    }
                  }}
                  className="flex items-center justify-center gap-2 w-full py-2.5 rounded-full bg-gradient-to-r from-amber-500/20 via-amber-400/20 to-amber-600/20 border border-amber-500/40 text-amber-300 font-bold text-xs shadow-sm hover:border-amber-400"
                >
                  <Bot className="w-4 h-4 text-amber-400" />
                  <span>Chat with 24/7 AI Event Concierge</span>
                </button>

                <Link
                  href="/my-bookings"
                  onClick={() => setIsOpen(false)}
                  className="flex items-center justify-center gap-2 w-full py-2.5 rounded-full bg-slate-900 border border-slate-800 text-slate-200 font-semibold text-xs"
                >
                  <User className="w-3.5 h-3.5 text-amber-400" />
                  <span>My Bookings & Invoices</span>
                </Link>

                <Link
                  href="/book"
                  onClick={() => setIsOpen(false)}
                  className="flex items-center justify-center gap-2 w-full py-2.5 rounded-full bg-gradient-to-r from-amber-500 to-amber-600 text-slate-950 font-bold text-xs uppercase tracking-wider shadow-lg"
                >
                  <Calendar className="w-4 h-4" />
                  <span>Book CVR Convention Hall</span>
                </Link>
              </div>
            </div>
          )}
        </nav>
      </div>
    </header>
  );
}
