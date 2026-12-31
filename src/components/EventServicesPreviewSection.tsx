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
      className="py-14 sm:py-24 bg-[#FDF2F4] text-[#142347] relative border-t border-white/5"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-10 sm:space-y-16">
        {/* Header */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-5 sm:gap-6">
          <div className="space-y-3 max-w-2xl">
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-rose-500/10 border border-rose-500/30 text-rose-800 text-xs font-semibold uppercase tracking-wider">
              <ClipboardList className="w-3.5 h-3.5" />
              <span>Division 02 • Event Planning &amp; Management</span>
            </div>
            <h2 className="text-3xl sm:text-4xl font-serif font-bold text-[#142347] tracking-tight">
              Event Planning Services &amp; Categories
            </h2>
            <p className="text-sm sm:text-base text-[#625565]">
              Select an event category to explore configurable planning services and request a custom quotation—available independently or alongside our convention hall.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:flex sm:flex-wrap items-center gap-2.5 sm:gap-3 shrink-0">
            <Link
              href="/event-services"
              className="px-5 py-3 rounded-xl bg-white hover:bg-[#F9DDE2] border border-[#E2A8B2] text-[#A64857] font-semibold text-xs flex items-center justify-center gap-2 transition-all"
            >
              <span>Explore All Event Services</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
            <Link
              href="/book?mode=event"
              className="px-5 py-3 rounded-xl bg-gradient-to-r from-[#142347] to-[#233B73] text-white font-bold text-xs uppercase tracking-wider shadow-lg flex items-center justify-center gap-2 transition-all"
            >
              <FileText className="w-4 h-4 text-[#F4C7CC]" />
              <span>Request a Quote</span>
            </Link>
          </div>
        </div>

        {/* Featured Event Categories Grid */}
        <div>
          <h3 className="text-xs font-bold uppercase tracking-wider text-[#9E4554] mb-4 sm:mb-5">
            Featured Event Categories ({activeCategories.length})
          </h3>
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-3.5 sm:gap-5">
            {activeCategories.slice(0, 8).map((cat) => (
              <Link
                key={cat.id}
                href={`/event-services?category=${encodeURIComponent(cat.slug)}`}
                className="group rounded-2xl bg-white/95 border border-[#E8BFC6] hover:border-[#B85D6B]/50 overflow-hidden shadow-lg sm:shadow-xl transition-all flex flex-col justify-between"
              >
                <div>
                  <div className="relative aspect-[16/10] bg-[#FDF2F4] overflow-hidden">
                    <Image
                      src={cat.coverImage || '/images/reception_stage.jpg'}
                      alt={cat.title}
                      fill
                      className="object-cover brightness-[1.06] contrast-[1.03] group-hover:scale-105 transition-transform duration-500"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-[#142347]/55 via-transparent to-transparent" />
                    {cat.startingPrice ? (
                      <span className="absolute bottom-2 left-2 sm:bottom-3 sm:left-3 px-2 sm:px-2.5 py-0.5 sm:py-1 rounded-lg bg-[#142347]/85 border border-[#F4C7CC]/40 text-[9px] sm:text-[10px] font-bold text-[#F9D5DA]">
                        From ₹{cat.startingPrice.toLocaleString('en-IN')}
                      </span>
                    ) : null}
                  </div>
                  <div className="p-3 sm:p-4 space-y-1 sm:space-y-1.5">
                    <h4 className="font-serif font-bold text-sm sm:text-base text-[#142347] group-hover:text-[#8E3545] transition-colors line-clamp-1">
                      {cat.title}
                    </h4>
                    <p className="text-[11px] sm:text-xs text-[#625565] line-clamp-2">{cat.description}</p>
                  </div>
                </div>
                <div className="px-3 pb-3 sm:px-4 sm:pb-4 pt-1 sm:pt-2 flex items-center justify-between text-[11px] sm:text-xs font-semibold text-[#9E4554]">
                  <span>Explore</span>
                  <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-1 transition-transform" />
                </div>
              </Link>
            ))}
          </div>
        </div>

        {/* Active Service Catalogue Preview */}
        {activeServices.length > 0 && (
          <div className="rounded-3xl bg-[#FFF8F9] border border-[#E8BFC6] p-6 sm:p-8 space-y-5">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
              <div>
                <h3 className="text-lg font-serif font-bold text-[#142347] flex items-center gap-2">
                  <Sparkles className="w-4 h-4 text-[#9E4554]" />
                  <span>Configurable Event Management Services</span>
                </h3>
                <p className="text-xs text-[#625565]">
                  Select the services you need in your event enquiry; final availability and scope are confirmed during quotation review.
                </p>
              </div>
              <Link
                href="/event-services#catalogue"
                className="text-xs font-semibold text-[#9E4554] hover:text-[#8E3545] shrink-0"
              >
                View Full Service Catalogue →
              </Link>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
              {activeServices.slice(0, 6).map((srv) => (
                <div
                  key={srv.id}
                  className="p-3.5 rounded-xl bg-[#FFF6F8]/95 border border-[#ECC6CD] flex items-start gap-2.5"
                >
                  <CheckCircle2 className="w-4 h-4 text-emerald-700 shrink-0 mt-0.5" />
                  <div>
                    <div className="text-xs font-bold text-[#142347]">{srv.name}</div>
                    <div className="text-[11px] text-[#625565] line-clamp-1">{srv.description}</div>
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
