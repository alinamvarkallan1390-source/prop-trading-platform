import React, { useCallback, useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  Camera,
  ChevronLeft,
  ChevronRight,
  Expand,
  Heart,
  X,
  ZoomIn,
  ZoomOut,
} from 'lucide-react';
import { SiteConfig } from '../types/site';

interface MasonryGalleryProps {
  config: SiteConfig['gallery'];
}

export const MasonryGallery: React.FC<MasonryGalleryProps> = ({ config }) => {
  const [activeIndex, setActiveIndex] = useState<number | null>(null);
  const [zoomed, setZoomed] = useState(false);
  const [likedIds, setLikedIds] = useState<Record<string, boolean>>({});
  const [touchStartX, setTouchStartX] = useState<number | null>(null);

  const items = config.items;

  const goNext = useCallback(() => {
    if (items.length === 0) return;
    setZoomed(false);
    setActiveIndex((prev) => (prev === null ? 0 : (prev + 1) % items.length));
  }, [items.length]);

  const goPrev = useCallback(() => {
    if (items.length === 0) return;
    setZoomed(false);
    setActiveIndex((prev) =>
      prev === null ? 0 : (prev - 1 + items.length) % items.length
    );
  }, [items.length]);

  const closeLightbox = useCallback(() => {
    setZoomed(false);
    setActiveIndex(null);
  }, []);

  useEffect(() => {
    if (activeIndex === null) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') closeLightbox();
      // RTL intuitive arrows
      if (e.key === 'ArrowLeft') goNext();
      if (e.key === 'ArrowRight') goPrev();
    };
    window.addEventListener('keydown', onKeyDown);
    document.body.style.overflow = 'hidden';
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      document.body.style.overflow = '';
    };
  }, [activeIndex, closeLightbox, goNext, goPrev]);

  const activeItem = activeIndex !== null ? items[activeIndex] : null;

  return (
    <section
      id="section-gallery"
      className="relative py-24 sm:py-32 px-4 sm:px-8 lg:px-16"
    >
      <div className="max-w-7xl mx-auto">
        {/* Section Heading */}
        <div className="text-center max-w-2xl mx-auto mb-14 sm:mb-16">
          <span className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full text-xs sm:text-sm bg-crimson-950/80 border border-gold-500/35 text-gold-200 mb-4">
            <Camera className="w-3.5 h-3.5 text-gold-400" />
            {config.badge}
          </span>
          <h2 className="text-3xl sm:text-5xl font-extrabold text-gold-gradient leading-tight mb-4">
            {config.title}
          </h2>
          <p className="text-cream-200/80 text-sm sm:text-base leading-relaxed">
            {config.subtitle}
          </p>
        </div>

        {/* Masonry Columns */}
        <div className="masonry-grid">
          {items.map((item, idx) => {
            const isLiked = !!likedIds[item.id];
            return (
              <motion.figure
                key={item.id}
                initial={{ opacity: 0, y: 26 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: '-50px' }}
                transition={{ duration: 0.65, delay: (idx % 3) * 0.08 }}
                className="masonry-item group luxury-glass rounded-3xl overflow-hidden border border-gold-500/25 hover:border-gold-400/65 transition-all duration-500"
              >
                {/* Image Wrapper */}
                <div
                  role="button"
                  tabIndex={0}
                  onClick={() => setActiveIndex(idx)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                      e.preventDefault();
                      setActiveIndex(idx);
                    }
                  }}
                  aria-label={`مشاهده تمام‌صفحه: ${item.caption}`}
                  className="relative overflow-hidden cursor-pointer bg-obsidian-900"
                >
                  <img
                    src={item.url}
                    alt={item.caption}
                    loading="lazy"
                    className="w-full h-auto object-cover transform group-hover:scale-105 transition-transform duration-700 ease-out"
                  />

                  {/* Subtle Hover Golden Overlay */}
                  <div className="absolute inset-0 bg-gradient-to-t from-[#090204]/90 via-transparent to-transparent opacity-60 group-hover:opacity-85 transition-opacity duration-300" />

                  {item.dateLabel && (
                    <span className="absolute top-3.5 right-3.5 px-3 py-1 rounded-full text-[11px] font-medium bg-obsidian-950/75 backdrop-blur-md border border-gold-400/35 text-gold-200">
                      {item.dateLabel}
                    </span>
                  )}

                  <span className="absolute top-3.5 left-3.5 w-9 h-9 rounded-full bg-obsidian-950/70 backdrop-blur-md border border-gold-400/35 text-gold-200 flex items-center justify-center opacity-0 group-hover:opacity-100 scale-90 group-hover:scale-100 transition-all duration-300">
                    <Expand className="w-4 h-4" />
                  </span>
                </div>

                {/* Emotional Caption Underneath Each Photo */}
                <figcaption className="p-4 sm:p-5 flex items-start justify-between gap-3 bg-gradient-to-b from-[#17040a]/90 to-[#0e0307]/95">
                  <p className="text-cream-100/95 text-sm sm:text-[15px] leading-relaxed font-normal">
                    {item.caption}
                  </p>
                  <button
                    type="button"
                    onClick={() =>
                      setLikedIds((prev) => ({ ...prev, [item.id]: !prev[item.id] }))
                    }
                    aria-label="ثبت قلب برای این خاطره"
                    className={`shrink-0 w-8 h-8 rounded-full flex items-center justify-center border transition-all ${
                      isLiked
                        ? 'bg-crimson-700/80 border-gold-400 text-gold-200 scale-110'
                        : 'bg-obsidian-900/60 border-gold-500/20 text-cream-200/60 hover:text-crimson-500'
                    }`}
                  >
                    <Heart
                      className={`w-4 h-4 ${isLiked ? 'fill-crimson-500 text-crimson-500' : ''}`}
                    />
                  </button>
                </figcaption>
              </motion.figure>
            );
          })}
        </div>
      </div>

      {/* Full-Screen Cinematic Lightbox with Zoom & Fade Transition */}
      <AnimatePresence>
        {activeItem && activeIndex !== null && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.32 }}
            onClick={closeLightbox}
            onTouchStart={(e) => setTouchStartX(e.touches[0].clientX)}
            onTouchEnd={(e) => {
              if (touchStartX === null) return;
              const diff = e.changedTouches[0].clientX - touchStartX;
              if (diff > 55) goNext();
              else if (diff < -55) goPrev();
              setTouchStartX(null);
            }}
            className="fixed inset-0 z-50 bg-[#050103]/95 backdrop-blur-2xl flex flex-col justify-between p-4 sm:p-6 select-none"
            role="dialog"
            aria-modal="true"
            aria-label="نمایش تمام‌صفحه تصویر"
          >
            {/* Lightbox Top Bar */}
            <div
              onClick={(e) => e.stopPropagation()}
              className="flex items-center justify-between max-w-6xl w-full mx-auto z-20"
            >
              <div className="flex items-center gap-2 text-xs sm:text-sm text-gold-200 bg-obsidian-900/80 border border-gold-500/30 px-3.5 py-1.5 rounded-full">
                <span>
                  تصویر {activeIndex + 1} از {items.length}
                </span>
                {activeItem.dateLabel && (
                  <>
                    <span className="opacity-40">•</span>
                    <span>{activeItem.dateLabel}</span>
                  </>
                )}
              </div>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setZoomed((z) => !z)}
                  aria-label={zoomed ? 'کوچک‌نمایی' : 'بزرگ‌نمایی'}
                  className="w-10 h-10 rounded-full bg-obsidian-900/85 border border-gold-500/35 text-gold-200 hover:bg-crimson-900/70 flex items-center justify-center transition-colors"
                >
                  {zoomed ? <ZoomOut className="w-4 h-4" /> : <ZoomIn className="w-4 h-4" />}
                </button>
                <button
                  type="button"
                  onClick={closeLightbox}
                  aria-label="بستن نمایش تمام‌صفحه"
                  className="w-10 h-10 rounded-full bg-crimson-900/80 border border-gold-400/50 text-cream-50 hover:bg-crimson-700 flex items-center justify-center transition-colors"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
            </div>

            {/* Center Image Stage with Zoom & Cross-Fade Transition */}
            <div
              onClick={(e) => e.stopPropagation()}
              className="relative flex-1 flex items-center justify-center my-3 overflow-hidden"
            >
              <button
                type="button"
                onClick={goPrev}
                aria-label="تصویر قبلی"
                className="absolute right-1 sm:right-4 z-20 w-11 h-11 rounded-full bg-obsidian-900/80 border border-gold-400/40 text-gold-200 hover:bg-crimson-800 flex items-center justify-center shadow-lg transition-all"
              >
                <ChevronRight className="w-6 h-6" />
              </button>

              <AnimatePresence mode="wait">
                <motion.div
                  key={activeItem.id}
                  initial={{ opacity: 0, scale: 0.88, filter: 'blur(8px)' }}
                  animate={{
                    opacity: 1,
                    scale: zoomed ? 1.55 : 1,
                    filter: 'blur(0px)',
                  }}
                  exit={{ opacity: 0, scale: 1.08, filter: 'blur(8px)' }}
                  transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
                  onClick={() => setZoomed((z) => !z)}
                  className={`max-h-[68dvh] max-w-[90vw] sm:max-w-[80vw] flex items-center justify-center ${
                    zoomed ? 'cursor-zoom-out' : 'cursor-zoom-in'
                  }`}
                >
                  <img
                    src={activeItem.url}
                    alt={activeItem.caption}
                    className="max-h-[68dvh] max-w-full w-auto h-auto object-contain rounded-2xl border border-gold-400/40 shadow-[0_25px_90px_rgba(0,0,0,0.9)]"
                  />
                </motion.div>
              </AnimatePresence>

              <button
                type="button"
                onClick={goNext}
                aria-label="تصویر بعدی"
                className="absolute left-1 sm:left-4 z-20 w-11 h-11 rounded-full bg-obsidian-900/80 border border-gold-400/40 text-gold-200 hover:bg-crimson-800 flex items-center justify-center shadow-lg transition-all"
              >
                <ChevronLeft className="w-6 h-6" />
              </button>
            </div>

            {/* Bottom Caption & Filmstrip */}
            <div
              onClick={(e) => e.stopPropagation()}
              className="max-w-3xl w-full mx-auto text-center space-y-3 z-20"
            >
              <p className="text-cream-100 text-sm sm:text-lg font-medium leading-relaxed px-4">
                «{activeItem.caption}»
              </p>

              <div className="flex items-center justify-center gap-2 overflow-x-auto py-1">
                {items.map((thumb, tIdx) => (
                  <button
                    key={thumb.id}
                    type="button"
                    onClick={() => {
                      setZoomed(false);
                      setActiveIndex(tIdx);
                    }}
                    className={`relative w-12 h-12 rounded-xl overflow-hidden shrink-0 border-2 transition-all ${
                      tIdx === activeIndex
                        ? 'border-gold-400 scale-110 shadow-gold-glow'
                        : 'border-white/15 opacity-50 hover:opacity-85'
                    }`}
                  >
                    <img
                      src={thumb.url}
                      alt=""
                      className="w-full h-full object-cover"
                    />
                  </button>
                ))}
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  );
};
