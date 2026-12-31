'use client';

import React, { useState, useEffect } from 'react';
import {
  Camera,
  Maximize2,
  X,
  ChevronLeft,
  ChevronRight,
  Video,
} from 'lucide-react';
import { GalleryItem } from '@/types';

const GALLERY_CATEGORIES = [
  'ALL',
  'Convention Hall',
  'Weddings',
  'Receptions',
  'Engagements',
  'Birthday Events',
  'Corporate Events',
  'Decorations',
  'Other Events',
];

function mapLegacyCategory(cat: string): string {
  const upper = (cat || '').toUpperCase();
  if (upper === 'STAGE') return 'Decorations';
  if (['MANDAPAM', 'DINING', 'SUITES', 'EXTERIOR', 'CONVENTION HALL'].includes(upper)) {
    return 'Convention Hall';
  }
  return cat;
}

export default function InteractiveGallery() {
  const [items, setItems] = useState<GalleryItem[]>([]);
  const [activeCategory, setActiveCategory] = useState<string>('ALL');
  const [lightboxIndex, setLightboxIndex] = useState<number | null>(null);

  useEffect(() => {
    fetch('/api/gallery?approvedOnly=true')
      .then((res) => res.json())
      .then((data) => {
        if (data.success && Array.isArray(data.gallery)) {
          setItems(data.gallery);
        }
      })
      .catch((err) => {
        console.error('Error fetching live gallery:', err);
      });
  }, []);

  const filteredItems =
    activeCategory === 'ALL'
      ? items
      : items.filter((item) => {
          const normalized = mapLegacyCategory(item.category);
          return (
            normalized.toLowerCase() === activeCategory.toLowerCase() ||
            item.category.toLowerCase() === activeCategory.toLowerCase()
          );
        });

  const openLightbox = (index: number) => setLightboxIndex(index);
  const closeLightbox = () => setLightboxIndex(null);

  const handlePrev = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (lightboxIndex !== null && filteredItems.length > 0) {
      setLightboxIndex((lightboxIndex - 1 + filteredItems.length) % filteredItems.length);
    }
  };

  const handleNext = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (lightboxIndex !== null && filteredItems.length > 0) {
      setLightboxIndex((lightboxIndex + 1) % filteredItems.length);
    }
  };

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (lightboxIndex === null) return;
      if (e.key === 'Escape') closeLightbox();
      if (e.key === 'ArrowLeft') {
        setLightboxIndex((prev) =>
          prev !== null ? (prev - 1 + filteredItems.length) % filteredItems.length : null
        );
      }
      if (e.key === 'ArrowRight') {
        setLightboxIndex((prev) =>
          prev !== null ? (prev + 1) % filteredItems.length : null
        );
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [lightboxIndex, filteredItems.length]);

  const getCountForCategory = (cat: string) => {
    if (cat === 'ALL') return items.length;
    return items.filter(
      (i) =>
        mapLegacyCategory(i.category).toLowerCase() === cat.toLowerCase() ||
        i.category.toLowerCase() === cat.toLowerCase()
    ).length;
  };

  return (
    <section
      id="gallery"
      className="py-14 sm:py-24 bg-[#FFF8F9] border-t border-b border-white/5 relative scroll-mt-32"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Section Header */}
        <div className="text-center max-w-3xl mx-auto mb-8 sm:mb-12 space-y-3">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#FCE8EC] border border-[#E2A8B2] text-[#A64857] text-xs font-semibold uppercase tracking-wider">
            <Camera className="w-3.5 h-3.5" />
            <span>Venue &amp; Event Media Gallery</span>
          </div>
          <h2 className="text-3xl sm:text-4xl font-serif font-bold text-[#142347] tracking-tight">
            AKHEEL EVENTS Gallery
          </h2>
          <p className="text-sm sm:text-base text-[#625565]">
            Browse verified photographs and media from our convention hall spaces, stage decorations, and events managed by Akheel Events.
          </p>

          {/* Filter Categories */}
          <div className="flex overflow-x-auto sm:flex-wrap sm:justify-center gap-2 pt-4 pb-2 scrollbar-none">
            {GALLERY_CATEGORIES.map((cat) => {
              const count = getCountForCategory(cat);
              return (
                <button
                  key={cat}
                  onClick={() => setActiveCategory(cat)}
                  className={`shrink-0 px-3.5 py-2 rounded-xl text-xs font-semibold transition-all flex items-center gap-1.5 ${
                    activeCategory === cat
                      ? 'bg-[#F0B4BE] text-[#142347] font-bold shadow-md shadow-[#D995A0]/25'
                      : 'bg-[#F8DCE1] text-[#364468] hover:bg-[#F2C6CE] hover:text-[#142347]'
                  }`}
                >
                  <span className="whitespace-nowrap">{cat === 'ALL' ? 'All Media' : cat}</span>
                  <span
                    className={`px-1.5 py-0.5 rounded-full text-[10px] font-bold ${
                      activeCategory === cat
                        ? 'bg-[#FDF2F4] text-[#A64857]'
                        : 'bg-white text-[#625565]'
                    }`}
                  >
                    {count}
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Gallery Grid */}
        {filteredItems.length === 0 ? (
          <div className="py-16 text-center rounded-3xl border border-dashed border-[#E8BFC6] bg-[#FDF2F4]/90">
            <Camera className="w-10 h-10 text-[#8C7A88] mx-auto mb-3" />
            <h3 className="text-lg font-serif font-bold text-[#142347]">
              No Media Uploaded Yet in &ldquo;{activeCategory}&rdquo;
            </h3>
            <p className="text-xs text-[#625565] mt-1 max-w-md mx-auto">
              Only approved, genuine Akheel Events photographs and videos are displayed here. Administrators can upload project media anytime from the Admin Dashboard.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredItems.map((item, idx) => (
              <div
                key={item.id}
                onClick={() => openLightbox(idx)}
                className="group relative rounded-2xl overflow-hidden bg-[#FDF2F4] border border-[#E8BFC6] cursor-pointer shadow-lg hover:border-[#B85D6B]/50 hover:shadow-2xl hover:shadow-[#D995A0]/15 transition-all duration-300 aspect-[16/10]"
              >
                {item.mediaType === 'video' && item.videoUrl ? (
                  <video
                    src={item.videoUrl}
                    poster={item.imageUrl}
                    muted
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <img
                    src={item.imageUrl}
                    alt={item.title}
                    className="w-full h-full object-cover object-center brightness-[1.05] contrast-[1.03] group-hover:scale-105 transition-transform duration-500"
                    loading="lazy"
                  />
                )}
                <div className="absolute inset-0 bg-gradient-to-t from-[#142347]/72 via-[#142347]/10 to-transparent" />

                {/* Category Badge */}
                <div className="absolute top-3.5 left-3.5 flex items-center gap-1.5">
                  <span className="px-2.5 py-1 rounded-md bg-[#FFF6F8]/95 backdrop-blur-md border border-[#E2A8B2] text-[10px] font-bold text-[#9E4554] uppercase tracking-wider">
                    {mapLegacyCategory(item.category)}
                  </span>
                  {item.mediaType === 'video' && (
                    <span className="px-2 py-1 rounded-md bg-rose-600/90 text-white text-[10px] font-bold flex items-center gap-1">
                      <Video className="w-3 h-3" />
                      <span>Video</span>
                    </span>
                  )}
                </div>

                <div className="absolute top-3.5 right-3.5 p-2 rounded-full bg-[#FFF6F8]/95 backdrop-blur-md text-[#142347] opacity-0 group-hover:opacity-100 transition-opacity border border-white/10">
                  <Maximize2 className="w-4 h-4 text-[#9E4554]" />
                </div>

                {/* Title & Caption */}
                <div className="absolute bottom-4 left-4 right-4 text-left">
                  <h4 className="text-base font-serif font-bold text-white group-hover:text-[#F7CBD1] transition-colors">
                    {item.title}
                  </h4>
                  <p className="text-xs text-[#F2DCE0] line-clamp-1 mt-0.5">{item.caption}</p>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Lightbox Modal */}
        {lightboxIndex !== null && filteredItems[lightboxIndex] && (
          <div
            onClick={closeLightbox}
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/95 backdrop-blur-lg p-4 animate-in fade-in duration-200"
          >
            <button
              onClick={closeLightbox}
              className="absolute top-6 right-6 p-3 rounded-full bg-white/90 hover:bg-[#F9DDE2] text-[#142347] z-50 border border-white/15 hover:border-[#B85D6B]/50 transition-all"
              aria-label="Close Lightbox"
            >
              <X className="w-6 h-6" />
            </button>

            <button
              onClick={handlePrev}
              className="absolute left-4 sm:left-8 top-1/2 -translate-y-1/2 p-3 sm:p-4 rounded-full bg-white/90 hover:bg-[#F9DDE2] text-[#142347] z-50 border border-white/15 hover:border-[#B85D6B]/50 transition-all"
              aria-label="Previous Image"
            >
              <ChevronLeft className="w-6 h-6" />
            </button>

            <button
              onClick={handleNext}
              className="absolute right-4 sm:right-8 top-1/2 -translate-y-1/2 p-3 sm:p-4 rounded-full bg-white/90 hover:bg-[#F9DDE2] text-[#142347] z-50 border border-white/15 hover:border-[#B85D6B]/50 transition-all"
              aria-label="Next Image"
            >
              <ChevronRight className="w-6 h-6" />
            </button>

            <div
              onClick={(e) => e.stopPropagation()}
              className="max-w-5xl w-full flex flex-col items-center"
            >
              <div className="relative w-full h-[65vh] sm:h-[75vh] rounded-2xl overflow-hidden border border-white/10 shadow-2xl bg-black flex items-center justify-center">
                {filteredItems[lightboxIndex].mediaType === 'video' &&
                filteredItems[lightboxIndex].videoUrl ? (
                  <video
                    src={filteredItems[lightboxIndex].videoUrl}
                    controls
                    autoPlay
                    className="max-h-full max-w-full"
                  />
                ) : (
                  <img
                    src={filteredItems[lightboxIndex].imageUrl}
                    alt={filteredItems[lightboxIndex].title}
                    className="max-h-full max-w-full object-contain"
                  />
                )}
              </div>

              <div className="mt-4 text-center space-y-1 max-w-xl">
                <span className="inline-block px-2.5 py-0.5 rounded-full bg-[#F6CFD6] text-[#142347] text-[10px] font-bold uppercase tracking-wider border border-[#E2A8B2]">
                  {mapLegacyCategory(filteredItems[lightboxIndex].category)}
                </span>
                <h3 className="text-xl font-serif font-bold text-white">
                  {filteredItems[lightboxIndex].title}
                </h3>
                <p className="text-sm text-[#FCE8EC]">{filteredItems[lightboxIndex].caption}</p>
                <div className="text-xs text-[#F4C7CC] font-medium pt-1">
                  {lightboxIndex + 1} of {filteredItems.length}
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
