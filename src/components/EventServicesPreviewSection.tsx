import React from 'react';
import Link from 'next/link';
import Image from 'next/image';
import {
  Sparkles,
  ArrowRight,
  ClipboardList,
  CheckCircle2,
  FileText,
} from 'lucide-react';
import { EventCategory, EventServiceItem } from '@/types';

interface EventServicesPreviewSectionProps {
  categories: EventCategory[];
  services: EventServiceItem[];
}

export default function EventServicesPreviewSection({
  categories,
  services,
}: EventServicesPreviewSectionProps) {
  const activeCategories = categories.filter((c) => c.isActive);
  const activeServices = services.filter((s) => s.isActive);

  return (
    <section
      id="event-services"
      className="py-24 bg-slate-950 text-white relative border-t border-white/5"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-16">
        {/* Header */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
          <div className="space-y-3 max-w-2xl">
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-rose-500/10 border border-rose-500/30 text-rose-300 text-xs font-semibold uppercase tracking-wider">
              <ClipboardList className="w-3.5 h-3.5" />
              <span>Division 02 • Event Planning &amp; Management</span>
            </div>
            <h2 className="text-3xl sm:text-4xl font-serif font-bold text-white tracking-tight">
              Event Planning Services &amp; Categories
            </h2>
            <p className="text-sm sm:text-base text-slate-400">
              Select an event category to explore configurable planning services and request a custom quotation—available independently or alongside our convention hall.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3 shrink-0">
            <Link
              href="/event-services"
              className="px-5 py-3 rounded-xl bg-slate-900 hover:bg-slate-800 border border-amber-500/30 text-amber-300 font-semibold text-xs flex items-center gap-2 transition-all"
            >
              <span>Explore All Event Services</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
            <Link
              href="/book?mode=event"
              className="px-5 py-3 rounded-xl bg-gradient-to-r from-[#7A0C22] to-[#9b1330] text-white font-bold text-xs uppercase tracking-wider shadow-lg flex items-center gap-2 transition-all"
            >
              <FileText className="w-4 h-4 text-amber-300" />
              <span>Request a Quote</span>
            </Link>
          </div>
        </div>

        {/* Featured Event Categories Grid */}
        <div>
          <h3 className="text-xs font-bold uppercase tracking-wider text-amber-400 mb-5">
            Featured Event Categories ({activeCategories.length})
          </h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {activeCategories.slice(0, 8).map((cat) => (
              <Link
                key={cat.id}
                href={`/event-services?category=${encodeURIComponent(cat.slug)}`}
                className="group rounded-2xl bg-slate-900/70 border border-slate-800 hover:border-amber-400/50 overflow-hidden shadow-xl transition-all flex flex-col justify-between"
              >
                <div>
                  <div className="relative aspect-[16/10] bg-slate-950 overflow-hidden">
                    <Image
                      src={cat.coverImage || '/images/reception_stage.jpg'}
                      alt={cat.title}
                      fill
                      className="object-cover group-hover:scale-105 transition-transform duration-500"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-slate-950 via-slate-950/20 to-transparent" />
                    {cat.startingPrice ? (
                      <span className="absolute bottom-3 left-3 px-2.5 py-1 rounded-lg bg-slate-950/85 border border-amber-500/30 text-[10px] font-bold text-amber-300">
                        From ₹{cat.startingPrice.toLocaleString('en-IN')}
                      </span>
                    ) : null}
                  </div>
                  <div className="p-4 space-y-1.5">
                    <h4 className="font-serif font-bold text-base text-white group-hover:text-amber-300 transition-colors">
                      {cat.title}
                    </h4>
                    <p className="text-xs text-slate-400 line-clamp-2">{cat.description}</p>
                  </div>
                </div>
                <div className="px-4 pb-4 pt-2 flex items-center justify-between text-xs font-semibold text-amber-400">
                  <span>Explore &amp; Enquire</span>
                  <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-1 transition-transform" />
                </div>
              </Link>
            ))}
          </div>
        </div>

        {/* Active Service Catalogue Preview */}
        {activeServices.length > 0 && (
          <div className="rounded-3xl bg-slate-900/60 border border-slate-800 p-6 sm:p-8 space-y-5">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
              <div>
                <h3 className="text-lg font-serif font-bold text-white flex items-center gap-2">
                  <Sparkles className="w-4 h-4 text-amber-400" />
                  <span>Configurable Event Management Services</span>
                </h3>
                <p className="text-xs text-slate-400">
                  Select the services you need in your event enquiry; final availability and scope are confirmed during quotation review.
                </p>
              </div>
              <Link
                href="/event-services#catalogue"
                className="text-xs font-semibold text-amber-400 hover:text-amber-300 shrink-0"
              >
                View Full Service Catalogue →
              </Link>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
              {activeServices.slice(0, 6).map((srv) => (
                <div
                  key={srv.id}
                  className="p-3.5 rounded-xl bg-slate-950/80 border border-slate-800/80 flex items-start gap-2.5"
                >
                  <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
                  <div>
                    <div className="text-xs font-bold text-white">{srv.name}</div>
                    <div className="text-[11px] text-slate-400 line-clamp-1">{srv.description}</div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
