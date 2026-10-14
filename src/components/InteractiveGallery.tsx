'use client';

import React, { useState, useEffect } from 'react';
import Image from 'next/image';
import {
  Camera,
  Maximize2,
  X,
  ChevronLeft,
  ChevronRight,
  Sparkles,
  Layers,
} from 'lucide-react';
import { GalleryItem } from '@/types';

const INITIAL_GALLERY_ITEMS: GalleryItem[] = [
  {
    id: 'g-1',
    title: 'Grand Royal Wedding Mandapam',
    category: 'MANDAPAM',
    imageUrl: '/images/hero_mandapam.jpg',
    caption: 'Lavishly decorated 45ft elevated floral stage with golden chandeliers and Italian marble hall.',
  },
  {
    id: 'g-2',
    title: 'Pillarless 1,500-Capacity Royal Auditorium',
    category: 'MANDAPAM',
    imageUrl: '/images/grand_auditorium.jpg',
    caption: '12,000 sq ft grand auditorium with golden false ceiling lighting and unobstructed guest sightlines.',
  },
  {
    id: 'g-3',
    title: 'Traditional Vedic Muhurtham Mandapam',
    category: 'MANDAPAM',
    imageUrl: '/images/mandapam_kalasam.jpg',
    caption: 'Sacred ceremonial altar adorned with golden Kalasams, brass deepam lamps, and fresh yellow marigold garlands.',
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
    title: 'Sangeet & Celebration Light Stage',
    category: 'STAGE',
    imageUrl: '/images/sangeet_stage.jpg',
    caption: 'Vibrant celebration stage with illuminated fairy light drapery, floral ring arches, and majestic chandeliers.',
  },
  {
    id: 'g-6',
    title: 'Sannidhi Mini Banquet & Engagement Stage',
    category: 'STAGE',
    imageUrl: '/images/mini_hall.jpg',
    caption: 'Cozy 350-capacity air-conditioned banquet hall set up for an intimate engagement ceremony.',
  },
  {
    id: 'g-7',
    title: 'Annapoorna Royal Dining Plaza',
    category: 'DINING',
    imageUrl: '/images/dining_hall.jpg',
    caption: '500-seater hygienic banquet dining with granite tables and stainless steel commercial buffet.',
  },
  {
    id: 'g-8',
    title: 'Imperial Buffet & Banquet Spread',
    category: 'DINING',
    imageUrl: '/images/dining_buffet.jpg',
    caption: 'Lavish food counters with copper and brass chafing dishes, live counters, and sparkling chandeliers.',
  },
  {
    id: 'g-9',
    title: 'Ensuite Luxury Bridal Dressing Salon',
    category: 'SUITES',
    imageUrl: '/images/bridal_suite.jpg',
    caption: 'Hollywood illuminated vanity mirror, teakwood wardrobes, and private air-conditioned suite.',
  },
  {
    id: 'g-10',
    title: 'Executive Groom & VIP Rest Suite',
    category: 'SUITES',
    imageUrl: '/images/groom_suite.jpg',
    caption: 'Ultra-luxurious dressing salon with teakwood furniture, full-length illuminated mirror, and velvet armchairs.',
  },
  {
    id: 'g-11',
    title: 'Illuminated Campus Facade at Twilight',
    category: 'EXTERIOR',
    imageUrl: '/images/exterior_facade.jpg',
    caption: 'Modern luxury architectural glass exterior with warm lighting and wide paved parking bays.',
  },
  {
    id: 'g-12',
    title: 'Imperial Reception Lobby & Chandelier Foyer',
    category: 'EXTERIOR',
    imageUrl: '/images/entrance_lobby.jpg',
    caption: 'Double-height entrance foyer with sparkling chandeliers, polished marble, and welcome desk.',
  },
  {
    id: 'g-13',
    title: 'Grand Highway Entrance Portico & Courtyard',
    category: 'EXTERIOR',
    imageUrl: '/images/grand_entrance.jpg',
    caption: 'Illuminated golden welcome arch, landscaped palm tree driveway, and dedicated valet parking bays.',
  },
];

export default function InteractiveGallery() {
  const [items, setItems] = useState<GalleryItem[]>(INITIAL_GALLERY_ITEMS);
  const [activeCategory, setActiveCategory] = useState<string>('ALL');
  const [lightboxIndex, setLightboxIndex] = useState<number | null>(null);

  // Dynamically load gallery from API to reflect admin updates
  useEffect(() => {
    fetch('/api/gallery')
      .then((res) => res.json())
      .then((data) => {
        if (data.success && Array.isArray(data.gallery) && data.gallery.length > 0) {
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
      : items.filter(
          (item) => item.category.toUpperCase() === activeCategory.toUpperCase()
        );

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

  // Keyboard navigation for lightbox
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

  return (
    <section id="gallery" className="py-24 bg-slate-900/60 border-t border-b border-white/5 relative scroll-mt-32">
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
              { id: 'ALL', label: 'All Photographs', count: items.length },
              {
                id: 'MANDAPAM',
                label: 'Royal Mandapam',
                count: items.filter((i) => i.category.toUpperCase() === 'MANDAPAM').length,
              },
              {
                id: 'STAGE',
                label: 'Stage & Reception',
                count: items.filter((i) => i.category.toUpperCase() === 'STAGE').length,
              },
              {
                id: 'DINING',
                label: 'Dining Plaza',
                count: items.filter((i) => i.category.toUpperCase() === 'DINING').length,
              },
              {
                id: 'SUITES',
                label: 'Bridal & VIP Suites',
                count: items.filter((i) => i.category.toUpperCase() === 'SUITES').length,
              },
              {
                id: 'EXTERIOR',
                label: 'Exterior & Campus',
                count: items.filter((i) => i.category.toUpperCase() === 'EXTERIOR').length,
              },
            ].map((cat) => (
              <button
                key={cat.id}
                onClick={() => setActiveCategory(cat.id)}
                className={`px-4 py-2 rounded-xl text-xs font-semibold transition-all flex items-center gap-1.5 ${
                  activeCategory === cat.id
                    ? 'bg-amber-500 text-slate-950 font-bold shadow-md shadow-amber-500/20'
                    : 'bg-slate-800 text-slate-300 hover:bg-slate-700 hover:text-white'
                }`}
              >
                <span>{cat.label}</span>
                <span
                  className={`px-1.5 py-0.5 rounded-full text-[10px] font-bold ${
                    activeCategory === cat.id
                      ? 'bg-slate-950 text-amber-300'
                      : 'bg-slate-900 text-slate-400'
                  }`}
                >
                  {cat.count}
                </span>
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
              className="group relative rounded-2xl overflow-hidden bg-slate-950 border border-slate-800 cursor-pointer shadow-lg hover:border-amber-400/50 hover:shadow-2xl hover:shadow-amber-500/10 transition-all duration-300 aspect-[16/10]"
            >
              <img
                src={item.imageUrl}
                alt={item.title}
                className="w-full h-full object-cover object-center group-hover:scale-105 transition-transform duration-500"
                loading="lazy"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-slate-950 via-slate-950/25 to-transparent opacity-80 group-hover:opacity-90 transition-opacity" />

              {/* Category Badge & Hover Zoom Icon */}
              <div className="absolute top-3.5 left-3.5">
                <span className="px-2.5 py-1 rounded-md bg-slate-950/80 backdrop-blur-md border border-amber-500/30 text-[10px] font-bold text-amber-400 uppercase tracking-wider">
                  {item.category}
                </span>
              </div>

              <div className="absolute top-3.5 right-3.5 p-2 rounded-full bg-slate-950/80 backdrop-blur-md text-white opacity-0 group-hover:opacity-100 transition-opacity border border-white/10">
                <Maximize2 className="w-4 h-4 text-amber-400" />
              </div>

              {/* Title & Caption */}
              <div className="absolute bottom-4 left-4 right-4 text-left">
                <h4 className="text-base font-serif font-bold text-white group-hover:text-amber-300 transition-colors">
                  {item.title}
                </h4>
                <p className="text-xs text-slate-300 line-clamp-1 mt-0.5">{item.caption}</p>
              </div>
            </div>
          ))}
        </div>

        {/* Lightbox Modal */}
        {lightboxIndex !== null && filteredItems[lightboxIndex] && (
          <div
            onClick={closeLightbox}
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/95 backdrop-blur-lg p-4 animate-in fade-in duration-200"
          >
            {/* Close Button */}
            <button
              onClick={closeLightbox}
              className="absolute top-6 right-6 p-3 rounded-full bg-slate-900/80 hover:bg-slate-800 text-white z-50 border border-white/15 hover:border-amber-400/50 transition-all"
              aria-label="Close Lightbox"
            >
              <X className="w-6 h-6" />
            </button>

            {/* Prev Button */}
            <button
              onClick={handlePrev}
              className="absolute left-4 sm:left-8 top-1/2 -translate-y-1/2 p-3 sm:p-4 rounded-full bg-slate-900/80 hover:bg-slate-800 text-white z-50 border border-white/15 hover:border-amber-400/50 transition-all"
              aria-label="Previous Image"
            >
              <ChevronLeft className="w-6 h-6" />
            </button>

            {/* Next Button */}
            <button
              onClick={handleNext}
              className="absolute right-4 sm:right-8 top-1/2 -translate-y-1/2 p-3 sm:p-4 rounded-full bg-slate-900/80 hover:bg-slate-800 text-white z-50 border border-white/15 hover:border-amber-400/50 transition-all"
              aria-label="Next Image"
            >
              <ChevronRight className="w-6 h-6" />
            </button>

            {/* Lightbox Content Container */}
            <div
              onClick={(e) => e.stopPropagation()}
              className="max-w-5xl w-full flex flex-col items-center"
            >
              <div className="relative w-full h-[65vh] sm:h-[75vh] rounded-2xl overflow-hidden border border-white/10 shadow-2xl bg-black flex items-center justify-center">
                <img
                  src={filteredItems[lightboxIndex].imageUrl}
                  alt={filteredItems[lightboxIndex].title}
                  className="max-h-full max-w-full object-contain"
                />
              </div>

              <div className="mt-4 text-center space-y-1 max-w-xl">
                <span className="inline-block px-2.5 py-0.5 rounded-full bg-amber-500/20 text-amber-300 text-[10px] font-bold uppercase tracking-wider border border-amber-500/30">
                  {filteredItems[lightboxIndex].category}
                </span>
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
