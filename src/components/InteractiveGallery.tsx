'use client';

import React, { useState } from 'react';
import Image from 'next/image';
import {
  Camera,
  Maximize2,
  X,
  ChevronLeft,
  ChevronRight,
  Sparkles,
} from 'lucide-react';

interface GalleryItem {
  id: string;
  title: string;
  category: 'ALL' | 'MANDAPAM' | 'STAGE' | 'DINING' | 'SUITES' | 'EXTERIOR';
  imageUrl: string;
  caption: string;
}

const GALLERY_ITEMS: GalleryItem[] = [
  {
    id: 'g-1',
    title: 'Grand Royal Wedding Mandapam',
    category: 'MANDAPAM',
    imageUrl: '/images/hero_mandapam.jpg',
    caption: 'Lavishly decorated 45ft elevated floral stage with golden chandeliers and Italian marble hall.',
  },
  {
    id: 'g-2',
    title: 'Illuminated Campus Facade at Twilight',
    category: 'EXTERIOR',
    imageUrl: '/images/exterior_facade.jpg',
    caption: 'Modern luxury architectural glass exterior with warm lighting and wide paved parking bays.',
  },
  {
    id: 'g-3',
    title: 'Annapoorna Royal Dining Hall',
    category: 'DINING',
    imageUrl: '/images/dining_hall.jpg',
    caption: '500-seater hygienic banquet dining with granite tables and stainless steel commercial buffet.',
  },
  {
    id: 'g-4',
    title: 'Designer Floral Reception Stage',
    category: 'STAGE',
    imageUrl: '/images/reception_stage.jpg',
    caption: 'Circular floral arch with pastel roses, fairy lights canopy, and royal couple couch.',
  },
  {
    id: 'g-5',
    title: 'Sannidhi Mini Banquet & Sangeet Hall',
    category: 'STAGE',
    imageUrl: '/images/mini_hall.jpg',
    caption: 'Cozy 350-capacity air-conditioned banquet hall set up for an intimate engagement ceremony.',
  },
  {
    id: 'g-6',
    title: 'Ensuite Luxury Bridal Dressing Salon',
    category: 'SUITES',
    imageUrl: '/images/bridal_suite.jpg',
    caption: 'Hollywood illuminated vanity mirror, teakwood wardrobes, and private air-conditioned suite.',
  },
  {
    id: 'g-7',
    title: 'Pillarless 1,500-Capacity Royal Auditorium',
    category: 'MANDAPAM',
    imageUrl: '/images/grand_auditorium.jpg',
    caption: '12,000 sq ft grand auditorium with golden false ceiling lighting and unobstructed guest sightlines.',
  },
  {
    id: 'g-8',
    title: 'Imperial Reception Lobby & Chandelier Foyer',
    category: 'EXTERIOR',
    imageUrl: '/images/entrance_lobby.jpg',
    caption: 'Double-height entrance foyer with sparkling chandeliers, polished marble, and welcome desk.',
  },
];

export default function InteractiveGallery() {
  const [activeCategory, setActiveCategory] = useState<string>('ALL');
  const [lightboxIndex, setLightboxIndex] = useState<number | null>(null);

  const filteredItems =
    activeCategory === 'ALL'
      ? GALLERY_ITEMS
      : GALLERY_ITEMS.filter((item) => item.category === activeCategory);

  const openLightbox = (index: number) => {
    setLightboxIndex(index);
  };

  const closeLightbox = () => {
    setLightboxIndex(null);
  };

  const handlePrev = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (lightboxIndex !== null) {
      setLightboxIndex((lightboxIndex - 1 + filteredItems.length) % filteredItems.length);
    }
  };

  const handleNext = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (lightboxIndex !== null) {
      setLightboxIndex((lightboxIndex + 1) % filteredItems.length);
    }
  };

  return (
    <section id="gallery" className="py-24 bg-slate-900/60 border-t border-b border-white/5 relative">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Section Header */}
        <div className="text-center max-w-3xl mx-auto mb-12 space-y-3">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-amber-500/10 border border-amber-500/30 text-amber-300 text-xs font-semibold uppercase tracking-wider">
            <Camera className="w-3.5 h-3.5" />
            <span>Visual Showcase</span>
          </div>
          <h2 className="text-3xl sm:text-4xl font-serif font-bold text-white tracking-tight">
            CVR Convention Hall Gallery
          </h2>
          <p className="text-sm sm:text-base text-slate-400">
            Glimpse into memorable celebrations, royal floral mandapams, banquet dining, and luxury suites at Tangutur.
          </p>

          {/* Filter Categories */}
          <div className="flex flex-wrap justify-center gap-2 pt-6">
            {[
              { id: 'ALL', label: 'All Photographs' },
              { id: 'MANDAPAM', label: 'Royal Mandapam' },
              { id: 'STAGE', label: 'Stage & Reception' },
              { id: 'DINING', label: 'Dining Plaza' },
              { id: 'SUITES', label: 'Bridal Suites' },
              { id: 'EXTERIOR', label: 'Exterior & Campus' },
            ].map((cat) => (
              <button
                key={cat.id}
                onClick={() => setActiveCategory(cat.id)}
                className={`px-4 py-2 rounded-xl text-xs font-semibold transition-all ${
                  activeCategory === cat.id
                    ? 'bg-amber-500 text-slate-950 font-bold shadow-md shadow-amber-500/20'
                    : 'bg-slate-800 text-slate-300 hover:bg-slate-700 hover:text-white'
                }`}
              >
                {cat.label}
              </button>
            ))}
          </div>
        </div>

        {/* Gallery Image Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredItems.map((item, idx) => (
            <div
              key={item.id}
              onClick={() => openLightbox(idx)}
              className="group relative rounded-2xl overflow-hidden bg-slate-950 border border-slate-800 cursor-pointer shadow-lg hover:border-amber-400/50 transition-all aspect-[16/10]"
            >
              <Image
                src={item.imageUrl}
                alt={item.title}
                fill
                className="object-cover object-center group-hover:scale-105 transition-transform duration-500"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-slate-950 via-slate-950/20 to-transparent opacity-80 group-hover:opacity-90 transition-opacity" />

              {/* Hover Zoom Icon */}
              <div className="absolute top-4 right-4 p-2 rounded-full bg-slate-950/60 backdrop-blur-md text-white opacity-0 group-hover:opacity-100 transition-opacity">
                <Maximize2 className="w-4 h-4 text-amber-400" />
              </div>

              {/* Title & Caption */}
              <div className="absolute bottom-4 left-4 right-4 text-left">
                <span className="text-[10px] font-bold text-amber-400 uppercase tracking-widest">
                  {item.category}
                </span>
                <h4 className="text-base font-serif font-bold text-white group-hover:text-amber-300 transition-colors">
                  {item.title}
                </h4>
                <p className="text-xs text-slate-300 line-clamp-1 mt-0.5">{item.caption}</p>
              </div>
            </div>
          ))}
        </div>

        {/* Lightbox Modal */}
        {lightboxIndex !== null && (
          <div
            onClick={closeLightbox}
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/95 backdrop-blur-lg p-4 animate-in fade-in duration-200"
          >
            {/* Close Button */}
            <button
              onClick={closeLightbox}
              className="absolute top-6 right-6 p-3 rounded-full bg-slate-900/80 hover:bg-slate-800 text-white z-50"
              aria-label="Close Lightbox"
            >
              <X className="w-6 h-6" />
            </button>

            {/* Prev Button */}
            <button
              onClick={handlePrev}
              className="absolute left-6 top-1/2 -translate-y-1/2 p-3 rounded-full bg-slate-900/80 hover:bg-slate-800 text-white z-50"
              aria-label="Previous Image"
            >
              <ChevronLeft className="w-6 h-6" />
            </button>

            {/* Next Button */}
            <button
              onClick={handleNext}
              className="absolute right-6 top-1/2 -translate-y-1/2 p-3 rounded-full bg-slate-900/80 hover:bg-slate-800 text-white z-50"
              aria-label="Next Image"
            >
              <ChevronRight className="w-6 h-6" />
            </button>

            {/* Lightbox Content Container */}
            <div
              onClick={(e) => e.stopPropagation()}
              className="max-w-5xl w-full flex flex-col items-center"
            >
              <div className="relative w-full h-[65vh] sm:h-[75vh] rounded-2xl overflow-hidden border border-white/10 shadow-2xl">
                <Image
                  src={filteredItems[lightboxIndex].imageUrl}
                  alt={filteredItems[lightboxIndex].title}
                  fill
                  className="object-contain"
                  priority
                />
              </div>

              <div className="mt-4 text-center space-y-1 max-w-xl">
                <h3 className="text-xl font-serif font-bold text-white">
                  {filteredItems[lightboxIndex].title}
                </h3>
                <p className="text-sm text-slate-300">
                  {filteredItems[lightboxIndex].caption}
                </p>
                <div className="text-xs text-amber-400 font-medium pt-1">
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
