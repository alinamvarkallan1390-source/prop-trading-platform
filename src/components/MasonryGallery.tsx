import React, { useCallback, useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  BookOpen,
  Camera,
  ChevronLeft,
  ChevronRight,
  Expand,
  Grid,
  Heart,
  Pause,
  Play,
  Sparkles,
  Volume2,
  VolumeX,
  X,
  ZoomIn,
  ZoomOut,
} from 'lucide-react';
import { GalleryItem, SiteConfig } from '../types/site';

interface MasonryGalleryProps {
  config: SiteConfig['gallery'];
}

// Synthesize a delicate, realistic luxury parchment page-turn whisper using Web Audio API
function playPageTurnWhisper(enabled: boolean) {
  if (!enabled || typeof window === 'undefined') return;
  try {
    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return;
    const ctx = new AudioCtx();
    const duration = 0.34;
    const bufferSize = Math.floor(ctx.sampleRate * duration);
    const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
    const data = buffer.getChannelData(0);

    for (let i = 0; i < bufferSize; i++) {
      const t = i / bufferSize;
      // Soft paper friction envelope: gentle rise, silky taper
      const env = Math.sin(Math.PI * Math.pow(t, 0.72)) * (1 - 0.35 * t);
      data[i] = (Math.random() * 2 - 1) * env * 0.16;
    }

    const noise = ctx.createBufferSource();
    noise.buffer = buffer;

    const bandpass = ctx.createBiquadFilter();
    bandpass.type = 'bandpass';
    bandpass.frequency.setValueAtTime(950, ctx.currentTime);
    bandpass.frequency.exponentialRampToValueAtTime(1850, ctx.currentTime + 0.16);
    bandpass.frequency.exponentialRampToValueAtTime(680, ctx.currentTime + duration);
    bandpass.Q.value = 1.15;

    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0.08, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + duration);

    noise.connect(bandpass);
    bandpass.connect(gain);
    gain.connect(ctx.destination);
    noise.start();
    noise.onended = () => {
      ctx.close().catch(() => {});
    };
  } catch {
    // Ignore audio context errors if blocked
  }
}

export const MasonryGallery: React.FC<MasonryGalleryProps> = ({ config }) => {
  const items = config.items;

  // 3D Auto-Flipping Royal Book State
  const [bookIndex, setBookIndex] = useState(0);
  const [flipTarget, setFlipTarget] = useState<{
    fromIdx: number;
    toIdx: number;
    dir: 'next' | 'prev';
  } | null>(null);
  const [isAutoFlipping, setIsAutoFlipping] = useState(false);
  const [flipSpeedMs, setFlipSpeedMs] = useState<number>(3600);
  const [autoProgress, setAutoProgress] = useState(0);
  const [pageSoundOn, setPageSoundOn] = useState(true);
  const [viewMode, setViewMode] = useState<'both' | 'book' | 'masonry'>('both');

  // Lightbox State (also supports Fullscreen Auto-Flipping!)
  const [activeIndex, setActiveIndex] = useState<number | null>(null);
  const [lightboxAutoFlip, setLightboxAutoFlip] = useState(false);
  const [zoomed, setZoomed] = useState(false);
  const [likedIds, setLikedIds] = useState<Record<string, boolean>>({});
  const [touchStartX, setTouchStartX] = useState<number | null>(null);

  const flipLockRef = useRef(false);

  // Keep bookIndex in bounds if items change in Admin
  useEffect(() => {
    if (items.length > 0 && bookIndex >= items.length) {
      setBookIndex(0);
    }
  }, [items.length, bookIndex]);

  const triggerBookFlip = useCallback(
    (dir: 'next' | 'prev', explicitIndex?: number) => {
      if (items.length <= 1 || flipLockRef.current) return;
      const fromIdx = bookIndex;
      const toIdx =
        explicitIndex !== undefined
          ? explicitIndex
          : dir === 'next'
          ? (fromIdx + 1) % items.length
          : (fromIdx - 1 + items.length) % items.length;

      if (toIdx === fromIdx) return;

      flipLockRef.current = true;
      setAutoProgress(0);
      playPageTurnWhisper(pageSoundOn);
      setFlipTarget({ fromIdx, toIdx, dir });

      window.setTimeout(() => {
        setBookIndex(toIdx);
        setFlipTarget(null);
        flipLockRef.current = false;
      }, 860);
    },
    [bookIndex, items.length, pageSoundOn]
  );

  // Smooth 60fps timer for Auto-Flipping Book
  useEffect(() => {
    if (!isAutoFlipping || activeIndex !== null || items.length <= 1) {
      setAutoProgress(0);
      return;
    }

    let startTs = performance.now();
    let rafId = 0;

    const tick = (now: number) => {
      if (flipLockRef.current) {
        startTs = now;
        setAutoProgress(0);
      } else {
        const elapsed = now - startTs;
        const pct = Math.min(100, (elapsed / flipSpeedMs) * 100);
        setAutoProgress(pct);
        if (elapsed >= flipSpeedMs) {
          startTs = now;
          triggerBookFlip('next');
        }
      }
      rafId = requestAnimationFrame(tick);
    };

    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, [isAutoFlipping, activeIndex, flipSpeedMs, items.length, triggerBookFlip]);

  // Lightbox Navigation
  const goNextLightbox = useCallback(() => {
    if (items.length === 0) return;
    setZoomed(false);
    playPageTurnWhisper(pageSoundOn);
    setActiveIndex((prev) => (prev === null ? 0 : (prev + 1) % items.length));
  }, [items.length, pageSoundOn]);

  const goPrevLightbox = useCallback(() => {
    if (items.length === 0) return;
    setZoomed(false);
    playPageTurnWhisper(pageSoundOn);
    setActiveIndex((prev) =>
      prev === null ? 0 : (prev - 1 + items.length) % items.length
    );
  }, [items.length, pageSoundOn]);

  const closeLightbox = useCallback(() => {
    setZoomed(false);
    setLightboxAutoFlip(false);
    setActiveIndex(null);
  }, []);

  // Fullscreen Lightbox Auto-Flip timer
  useEffect(() => {
    if (activeIndex === null || !lightboxAutoFlip || items.length <= 1) return;
    const id = window.setInterval(() => {
      goNextLightbox();
    }, flipSpeedMs);
    return () => window.clearInterval(id);
  }, [activeIndex, lightboxAutoFlip, flipSpeedMs, items.length, goNextLightbox]);

  useEffect(() => {
    if (activeIndex === null) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') closeLightbox();
      if (e.key === 'ArrowLeft') goNextLightbox();
      if (e.key === 'ArrowRight') goPrevLightbox();
      if (e.key === ' ') {
        e.preventDefault();
        setLightboxAutoFlip((p) => !p);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    document.body.style.overflow = 'hidden';
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      document.body.style.overflow = '';
    };
  }, [activeIndex, closeLightbox, goNextLightbox, goPrevLightbox]);

  const currentBookItem: GalleryItem | undefined = items[bookIndex];
  const turningFromItem: GalleryItem | undefined =
    flipTarget !== null ? items[flipTarget.fromIdx] : undefined;
  const turningToItem: GalleryItem | undefined =
    flipTarget !== null ? items[flipTarget.toIdx] : undefined;
  const activeItem = activeIndex !== null ? items[activeIndex] : null;

  // Base spread shows destination photo underneath on the revealed side during flip!
  const spreadRightItem =
    flipTarget && flipTarget.dir === 'prev' ? turningToItem : currentBookItem;
  const spreadLeftItem =
    flipTarget && flipTarget.dir === 'next' ? turningToItem : currentBookItem;

  return (
    <section
      id="section-gallery"
      className="relative py-24 sm:py-32 px-4 sm:px-8 lg:px-16 overflow-hidden"
    >
      {/* Ambient Royal Spotlight */}
      <div
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            'radial-gradient(ellipse at 50% 28%, rgba(163, 29, 64, 0.24) 0%, rgba(212, 175, 55, 0.08) 40%, transparent 72%)',
        }}
      />

      <div className="relative z-10 max-w-7xl mx-auto">
        {/* Section Heading */}
        <div className="text-center max-w-3xl mx-auto mb-10 sm:mb-14">
          <span className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full text-xs sm:text-sm bg-crimson-950/80 border border-gold-500/35 text-gold-200 mb-4">
            <BookOpen className="w-3.5 h-3.5 text-gold-400" />
            {config.badge} • {items.length} قاب اختصاصی
          </span>
          <h2 className="text-3xl sm:text-5xl font-extrabold text-gold-gradient leading-tight mb-4">
            {config.title}
          </h2>
          <p className="text-cream-200/80 text-sm sm:text-base leading-relaxed">
            {config.subtitle}
          </p>
        </div>

        {/* Luxury Control Bar: Auto-Flip Trigger + Speed + View Switcher */}
        <div className="max-w-5xl mx-auto mb-10 flex flex-wrap items-center justify-center gap-3 sm:gap-4">
          {/* Primary One-Click Auto-Flip Button */}
          <button
            type="button"
            onClick={() => {
              if (viewMode === 'masonry') setViewMode('both');
              setIsAutoFlipping((prev) => !prev);
            }}
            className={`group relative inline-flex items-center gap-3 px-7 sm:px-9 py-4 rounded-2xl font-extrabold text-sm sm:text-base transition-all duration-300 shadow-gold-glow ${
              isAutoFlipping
                ? 'bg-gradient-to-r from-crimson-700 via-crimson-600 to-crimson-700 text-gold-100 border border-gold-300 scale-[1.02]'
                : 'bg-gradient-to-r from-gold-200 via-gold-400 to-gold-300 text-[#1b050b] hover:scale-105 active:scale-95'
            }`}
          >
            {isAutoFlipping ? (
              <>
                <Pause className="w-5 h-5 fill-current animate-pulse" />
                <span>توقف ورق زدن خودکار آلبوم</span>
              </>
            ) : (
              <>
                <Play className="w-5 h-5 fill-current" />
                <span>ورق زدن خودکار عکس‌ها ✨</span>
              </>
            )}
          </button>

          {/* Fullscreen Auto-Flipping Cinema Button */}
          <button
            type="button"
            onClick={() => {
              setIsAutoFlipping(false);
              setActiveIndex(bookIndex);
              setLightboxAutoFlip(true);
            }}
            className="inline-flex items-center gap-2 px-5 py-4 rounded-2xl font-bold text-xs sm:text-sm text-gold-100 luxury-glass hover:border-gold-400/70 transition-all"
          >
            <Sparkles className="w-4 h-4 text-gold-400" />
            <span>ورق زدن خودکار تمام‌صفحه سینمایی</span>
          </button>

          {/* Speed Selector */}
          <div className="inline-flex items-center rounded-2xl luxury-glass p-1 border border-gold-500/30">
            {[
              { label: 'آرام', ms: 5000 },
              { label: 'متوسط', ms: 3600 },
              { label: 'سریع', ms: 2300 },
            ].map((sp) => (
              <button
                key={sp.ms}
                type="button"
                onClick={() => setFlipSpeedMs(sp.ms)}
                className={`px-3 py-2 rounded-xl text-xs font-bold transition-all ${
                  flipSpeedMs === sp.ms
                    ? 'bg-gold-400 text-[#1b050b] shadow'
                    : 'text-cream-200/75 hover:text-gold-200'
                }`}
              >
                {sp.label}
              </button>
            ))}
          </div>

          {/* Paper Whisper Sound Toggle */}
          <button
            type="button"
            onClick={() => setPageSoundOn((s) => !s)}
            title={pageSoundOn ? 'صدای ورق خوردن کاغذ فعال' : 'صدای ورق خوردن بی‌صدا'}
            aria-label="تنظیم صدای ورق خوردن آلبوم"
            className="p-3.5 rounded-2xl luxury-glass text-gold-300 hover:border-gold-400/60 transition-all"
          >
            {pageSoundOn ? <Volume2 className="w-4 h-4" /> : <VolumeX className="w-4 h-4 opacity-60" />}
          </button>

          {/* View Mode Selector */}
          <div className="inline-flex items-center rounded-2xl luxury-glass p-1 border border-gold-500/30">
            <button
              type="button"
              onClick={() => setViewMode('both')}
              className={`px-3 py-2 rounded-xl text-xs font-bold transition-all ${
                viewMode === 'both'
                  ? 'bg-crimson-800 text-gold-100 border border-gold-400/40'
                  : 'text-cream-200/70 hover:text-cream-50'
              }`}
            >
              آلبوم + گالری
            </button>
            <button
              type="button"
              onClick={() => setViewMode('book')}
              className={`px-3 py-2 rounded-xl text-xs font-bold transition-all flex items-center gap-1 ${
                viewMode === 'book'
                  ? 'bg-crimson-800 text-gold-100 border border-gold-400/40'
                  : 'text-cream-200/70 hover:text-cream-50'
              }`}
            >
              <BookOpen className="w-3.5 h-3.5" />
              فقط آلبوم
            </button>
            <button
              type="button"
              onClick={() => setViewMode('masonry')}
              className={`px-3 py-2 rounded-xl text-xs font-bold transition-all flex items-center gap-1 ${
                viewMode === 'masonry'
                  ? 'bg-crimson-800 text-gold-100 border border-gold-400/40'
                  : 'text-cream-200/70 hover:text-cream-50'
              }`}
            >
              <Grid className="w-3.5 h-3.5" />
              فقط گالری
            </button>
          </div>
        </div>

        {/* ============================================================
            PART 1: 3D INTERACTIVE AUTO-FLIPPING ROYAL HARDCOVER ALBUM
            ============================================================ */}
        {viewMode !== 'masonry' && currentBookItem && (
          <div className="mb-20 max-w-5xl mx-auto">
            <div
              onTouchStart={(e) => setTouchStartX(e.touches[0].clientX)}
              onTouchEnd={(e) => {
                if (touchStartX === null) return;
                const dx = e.changedTouches[0].clientX - touchStartX;
                if (dx > 45) triggerBookFlip('next');
                else if (dx < -45) triggerBookFlip('prev');
                setTouchStartX(null);
              }}
              className="relative book-leather-cover rounded-[2rem] sm:rounded-[2.6rem] p-3 sm:p-6 md:p-8 select-none"
            >
              {/* Ornate Gold Corner Brackets on Leather Binding */}
              <span className="pointer-events-none absolute top-2.5 right-2.5 w-7 h-7 border-t-2 border-r-2 border-gold-400/70 rounded-tr-xl" />
              <span className="pointer-events-none absolute top-2.5 left-2.5 w-7 h-7 border-t-2 border-l-2 border-gold-400/70 rounded-tl-xl" />
              <span className="pointer-events-none absolute bottom-2.5 right-2.5 w-7 h-7 border-b-2 border-r-2 border-gold-400/70 rounded-br-xl" />
              <span className="pointer-events-none absolute bottom-2.5 left-2.5 w-7 h-7 border-b-2 border-l-2 border-gold-400/70 rounded-bl-xl" />

              {/* Auto-Flip Golden Progress Ribbon at Top of Book */}
              <div className="mb-3 sm:mb-4 flex items-center justify-between gap-3 px-2">
                <div className="flex items-center gap-2 text-xs sm:text-sm font-bold text-gold-200">
                  <Sparkles className="w-4 h-4 text-gold-400" />
                  <span>
                    برگ {bookIndex + 1} از {items.length}
                  </span>
                  {isAutoFlipping && (
                    <span className="px-2.5 py-0.5 rounded-full text-[11px] bg-gold-400/20 border border-gold-400/50 text-gold-200 animate-pulse">
                      در حال ورق خوردن خودکار...
                    </span>
                  )}
                </div>

                <div className="flex-1 max-w-xs h-1.5 rounded-full bg-obsidian-950/80 overflow-hidden border border-gold-500/25">
                  <div
                    className="h-full bg-gradient-to-r from-gold-600 via-gold-400 to-gold-200 transition-[width] duration-75"
                    style={{
                      width: isAutoFlipping
                        ? `${autoProgress}%`
                        : `${((bookIndex + 1) / items.length) * 100}%`,
                    }}
                  />
                </div>
              </div>

              {/* Book Inner Pages Stage with Stacked Paper Edges & 3D Perspective */}
              <div className="relative flex items-stretch perspective-2400">
                {/* Right Paper Stack Thickness Edge */}
                <div className="hidden sm:block w-2.5 rounded-r-lg book-pages-stack-right shadow-inner shrink-0" />

                {/* Open Two-Page Spread */}
                <div className="relative flex-1 grid grid-cols-1 md:grid-cols-2 rounded-2xl overflow-hidden shadow-[0_20px_60px_rgba(0,0,0,0.75)] min-h-[470px] sm:min-h-[520px] preserve-3d">
                  {/* RIGHT PAGE (RTL): Royal Cream Parchment Story & Calligraphy */}
                  <div className="relative parchment-paper p-6 sm:p-9 md:p-11 flex flex-col justify-between border-b md:border-b-0 md:border-l border-[#b38e24]/40 z-10">
                    <div className="pointer-events-none absolute inset-3 rounded-xl border border-[#b38e24]/30" />

                    <div className="relative z-10 flex items-center justify-between">
                      <span className="px-3.5 py-1 rounded-full text-xs font-extrabold bg-[#5c0f24]/10 text-[#5c0f24] border border-[#5c0f24]/25">
                        {spreadRightItem?.dateLabel || 'قاب ماندگار'}
                      </span>
                      <span className="text-xs font-bold text-[#8a6b18]">
                        ♥ formom
                      </span>
                    </div>

                    <div className="relative z-10 my-6 sm:my-auto text-right space-y-4">
                      <div className="w-12 h-0.5 bg-gradient-to-l from-[#7f1632] to-[#d4af37] rounded-full" />
                      <p className="text-lg sm:text-2xl font-black text-[#360c18] leading-[1.95]">
                        «{spreadRightItem?.caption}»
                      </p>
                    </div>

                    <div className="relative z-10 flex items-center justify-between pt-4 border-t border-[#b38e24]/30">
                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => triggerBookFlip('prev')}
                          aria-label="برگ قبلی"
                          className="w-10 h-10 rounded-full bg-[#4d0c1e]/10 hover:bg-[#4d0c1e] text-[#4d0c1e] hover:text-gold-100 border border-[#4d0c1e]/30 flex items-center justify-center transition-all"
                        >
                          <ChevronRight className="w-5 h-5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => triggerBookFlip('next')}
                          aria-label="ورق زدن به برگ بعدی"
                          className="inline-flex items-center gap-1.5 px-4 h-10 rounded-full bg-[#5c0f24] hover:bg-[#7f1632] text-gold-100 text-xs font-bold shadow transition-all"
                        >
                          <span>ورق بزن</span>
                          <ChevronLeft className="w-4 h-4" />
                        </button>
                      </div>

                      <button
                        type="button"
                        onClick={() => {
                          if (!spreadRightItem) return;
                          setLikedIds((prev) => ({
                            ...prev,
                            [spreadRightItem.id]: !prev[spreadRightItem.id],
                          }));
                        }}
                        aria-label="پسندیدن این برگ"
                        className="w-9 h-9 rounded-full border border-[#7f1632]/30 flex items-center justify-center text-[#7f1632] hover:scale-110 transition-transform"
                      >
                        <Heart
                          className={`w-4 h-4 ${
                            spreadRightItem && likedIds[spreadRightItem.id]
                              ? 'fill-[#a31d40] text-[#a31d40]'
                              : ''
                          }`}
                        />
                      </button>
                    </div>
                  </div>

                  {/* LEFT PAGE (RTL): Museum Gold-Framed Portrait Page */}
                  <div
                    onClick={() => triggerBookFlip('next')}
                    role="button"
                    tabIndex={0}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' || e.key === ' ') {
                        e.preventDefault();
                        triggerBookFlip('next');
                      }
                    }}
                    aria-label="برای ورق زدن صفحه کلیک کنید"
                    className="relative bg-[#140409] p-4 sm:p-6 flex items-center justify-center cursor-pointer group overflow-hidden z-10"
                  >
                    <div className="relative w-full h-[320px] sm:h-[440px] rounded-xl overflow-hidden border-2 border-gold-400/55 shadow-[0_14px_45px_rgba(0,0,0,0.8)] bg-obsidian-950 flex items-center justify-center">
                      {spreadLeftItem && (
                        <>
                          <img
                            src={spreadLeftItem.url}
                            alt=""
                            aria-hidden="true"
                            className="absolute inset-0 w-full h-full object-cover blur-2xl scale-110 opacity-45"
                          />
                          <img
                            key={spreadLeftItem.id}
                            src={spreadLeftItem.url}
                            alt={spreadLeftItem.caption}
                            className="relative z-10 w-full h-full object-contain animate-ken-burns"
                          />
                        </>
                      )}

                      <div className="pointer-events-none absolute inset-0 z-20 bg-gradient-to-t from-black/60 via-transparent to-transparent opacity-60 group-hover:opacity-80 transition-opacity" />

                      {/* Corner Page-Curl Hint */}
                      <div className="absolute bottom-3 left-3 z-30 px-3 py-1.5 rounded-full bg-obsidian-950/80 backdrop-blur-md border border-gold-400/45 text-[11px] font-bold text-gold-200 flex items-center gap-1.5">
                        <span>کلیک برای ورق زدن</span>
                        <ChevronLeft className="w-3.5 h-3.5 text-gold-400" />
                      </div>

                      {/* Open in Fullscreen Lightbox */}
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          setIsAutoFlipping(false);
                          setActiveIndex(bookIndex);
                        }}
                        aria-label="بزرگ‌نمایی تمام‌صفحه"
                        className="absolute top-3 left-3 z-30 w-9 h-9 rounded-full bg-obsidian-950/80 backdrop-blur-md border border-gold-400/45 text-gold-200 hover:bg-crimson-800 flex items-center justify-center transition-all"
                      >
                        <Expand className="w-4 h-4" />
                      </button>
                    </div>
                  </div>

                  {/* Center Book Spine Crease Shadow (Desktop) */}
                  <div
                    aria-hidden="true"
                    className="hidden md:block pointer-events-none absolute inset-y-0 left-1/2 -translate-x-1/2 w-14 book-spine-shadow z-30"
                  />

                  {/* ====================================================
                      REAL 3D TURNING PAGE LEAF OVERLAY (Desktop & Mobile)
                      ==================================================== */}
                  <AnimatePresence>
                    {flipTarget && turningFromItem && turningToItem && (
                      <motion.div
                        key={`${flipTarget.fromIdx}-${flipTarget.toIdx}-${flipTarget.dir}`}
                        initial={{
                          rotateY: 0,
                        }}
                        animate={{
                          rotateY: flipTarget.dir === 'next' ? 180 : -180,
                        }}
                        exit={{ opacity: 0 }}
                        transition={{
                          duration: 0.84,
                          ease: [0.645, 0.045, 0.355, 1.0],
                        }}
                        style={{
                          transformOrigin:
                            flipTarget.dir === 'next' ? 'right center' : 'left center',
                        }}
                        className={`pointer-events-none absolute inset-y-0 ${
                          flipTarget.dir === 'next'
                            ? 'left-0 w-full md:w-1/2'
                            : 'right-0 w-full md:w-1/2'
                        } z-40 preserve-3d shadow-[0_25px_70px_rgba(0,0,0,0.85)]`}
                      >
                        {/* Front Face of Turning Leaf */}
                        <div className="absolute inset-0 backface-hidden overflow-hidden bg-[#16040a] p-4 sm:p-6 flex items-center justify-center border border-gold-400/50">
                          <div className="relative w-full h-full rounded-xl overflow-hidden border border-gold-400/40 bg-obsidian-950 flex items-center justify-center">
                            <img
                              src={turningFromItem.url}
                              alt=""
                              aria-hidden="true"
                              className="absolute inset-0 w-full h-full object-cover blur-2xl scale-110 opacity-45"
                            />
                            <img
                              src={turningFromItem.url}
                              alt=""
                              className="relative z-10 w-full h-full object-contain"
                            />
                            {/* Moving Golden Paper Curl Highlight */}
                            <div
                              className="absolute inset-0 z-20"
                              style={{
                                background:
                                  'linear-gradient(90deg, rgba(255,244,214,0.28) 0%, transparent 45%, rgba(0,0,0,0.48) 100%)',
                              }}
                            />
                          </div>
                        </div>

                        {/* Back Face of Turning Leaf (Parchment / New Page Landing) */}
                        <div
                          style={{ transform: 'rotateY(180deg)' }}
                          className="absolute inset-0 backface-hidden parchment-paper p-6 sm:p-10 flex flex-col justify-center items-center text-center border border-[#b38e24]/50"
                        >
                          <span className="text-xs font-extrabold text-[#7f1632] mb-2">
                            {turningToItem.dateLabel || 'خاطره عاشقانه'}
                          </span>
                          <p className="text-base sm:text-xl font-black text-[#360c18] leading-loose line-clamp-4">
                            «{turningToItem.caption}»
                          </p>
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>

                {/* Left Paper Stack Thickness Edge */}
                <div className="hidden sm:block w-2.5 rounded-l-lg book-pages-stack-left shadow-inner shrink-0" />
              </div>

              {/* Quick Page Thumbnail Ribbon Under Book */}
              <div className="mt-5 flex items-center gap-2 overflow-x-auto py-1.5 px-1">
                {items.map((thumb, idx) => {
                  const isCurrent = idx === bookIndex;
                  return (
                    <button
                      key={thumb.id}
                      type="button"
                      onClick={() =>
                        triggerBookFlip(idx > bookIndex ? 'next' : 'prev', idx)
                      }
                      aria-label={`رفتن به برگ ${idx + 1}`}
                      className={`relative w-12 h-12 sm:w-14 sm:h-14 rounded-xl overflow-hidden shrink-0 border-2 transition-all duration-300 ${
                        isCurrent
                          ? 'border-gold-300 scale-110 shadow-gold-glow'
                          : 'border-gold-500/20 opacity-55 hover:opacity-90'
                      }`}
                    >
                      <img
                        src={thumb.url}
                        alt=""
                        loading="lazy"
                        className="w-full h-full object-cover object-top"
                      />
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        )}

        {/* ============================================================
            PART 2: FULL MASONRY GALLERY WALL
            ============================================================ */}
        {viewMode !== 'book' && (
          <div>
            {viewMode === 'both' && (
              <div className="flex items-center justify-center gap-3 mb-10">
                <div className="h-[1px] w-16 sm:w-28 bg-gradient-to-l from-gold-400/60 to-transparent" />
                <span className="inline-flex items-center gap-2 text-xs sm:text-sm font-bold text-gold-200">
                  <Camera className="w-4 h-4 text-gold-400" />
                  نمای کامل دیوار خاطرات ({items.length} تصویر)
                </span>
                <div className="h-[1px] w-16 sm:w-28 bg-gradient-to-r from-gold-400/60 to-transparent" />
              </div>
            )}

            <div className="masonry-grid">
              {items.map((item, idx) => {
                const isLiked = !!likedIds[item.id];
                return (
                  <motion.figure
                    key={item.id}
                    initial={{ opacity: 0, y: 26 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true, margin: '-50px' }}
                    transition={{ duration: 0.6, delay: (idx % 3) * 0.06 }}
                    className="masonry-item group luxury-glass rounded-3xl overflow-hidden border border-gold-500/25 hover:border-gold-400/65 transition-all duration-500"
                  >
                    <div
                      role="button"
                      tabIndex={0}
                      onClick={() => {
                        setBookIndex(idx);
                        setActiveIndex(idx);
                      }}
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

                    <figcaption className="p-4 sm:p-5 flex items-start justify-between gap-3 bg-gradient-to-b from-[#17040a]/90 to-[#0e0307]/95">
                      <p className="text-cream-100/95 text-sm sm:text-[15px] leading-relaxed font-normal">
                        {item.caption}
                      </p>
                      <button
                        type="button"
                        onClick={() =>
                          setLikedIds((prev) => ({
                            ...prev,
                            [item.id]: !prev[item.id],
                          }))
                        }
                        aria-label="ثبت قلب برای این خاطره"
                        className={`shrink-0 w-8 h-8 rounded-full flex items-center justify-center border transition-all ${
                          isLiked
                            ? 'bg-crimson-700/80 border-gold-400 text-gold-200 scale-110'
                            : 'bg-obsidian-900/60 border-gold-500/20 text-cream-200/60 hover:text-crimson-500'
                        }`}
                      >
                        <Heart
                          className={`w-4 h-4 ${
                            isLiked ? 'fill-crimson-500 text-crimson-500' : ''
                          }`}
                        />
                      </button>
                    </figcaption>
                  </motion.figure>
                );
              })}
            </div>
          </div>
        )}
      </div>

      {/* ============================================================
          PART 3: FULL-SCREEN 3D AUTO-FLIPPING CINEMA LIGHTBOX
          ============================================================ */}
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
              if (diff > 55) goNextLightbox();
              else if (diff < -55) goPrevLightbox();
              setTouchStartX(null);
            }}
            className="fixed inset-0 z-50 bg-[#050103]/96 backdrop-blur-2xl flex flex-col justify-between p-4 sm:p-6 select-none"
            role="dialog"
            aria-modal="true"
            aria-label="نمایش تمام‌صفحه تصویر"
          >
            {/* Lightbox Top Bar with Auto-Flip Toggle */}
            <div
              onClick={(e) => e.stopPropagation()}
              className="flex flex-wrap items-center justify-between gap-2 max-w-6xl w-full mx-auto z-20"
            >
              <div className="flex items-center gap-2 text-xs sm:text-sm text-gold-200 bg-obsidian-900/85 border border-gold-500/30 px-3.5 py-2 rounded-full">
                <span>
                  برگ {activeIndex + 1} از {items.length}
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
                  onClick={() => setLightboxAutoFlip((p) => !p)}
                  className={`inline-flex items-center gap-2 px-4 py-2 rounded-full text-xs font-extrabold transition-all ${
                    lightboxAutoFlip
                      ? 'bg-gold-400 text-[#1b050b] shadow-gold-glow'
                      : 'bg-obsidian-900/85 border border-gold-400/45 text-gold-200 hover:bg-crimson-900'
                  }`}
                >
                  {lightboxAutoFlip ? (
                    <>
                      <Pause className="w-3.5 h-3.5 fill-current" />
                      <span>در حال ورق زدن خودکار</span>
                    </>
                  ) : (
                    <>
                      <Play className="w-3.5 h-3.5 fill-current" />
                      <span>ورق زدن خودکار</span>
                    </>
                  )}
                </button>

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

            {/* Center Image Stage with 3D Page-Flip & Zoom Transition */}
            <div
              onClick={(e) => e.stopPropagation()}
              className="relative flex-1 flex items-center justify-center my-3 overflow-hidden perspective-2400"
            >
              <button
                type="button"
                onClick={goPrevLightbox}
                aria-label="تصویر قبلی"
                className="absolute right-1 sm:right-4 z-20 w-11 h-11 rounded-full bg-obsidian-900/80 border border-gold-400/40 text-gold-200 hover:bg-crimson-800 flex items-center justify-center shadow-lg transition-all"
              >
                <ChevronRight className="w-6 h-6" />
              </button>

              <AnimatePresence mode="wait">
                <motion.div
                  key={activeItem.id}
                  initial={{ opacity: 0, rotateY: -32, scale: 0.9, filter: 'blur(6px)' }}
                  animate={{
                    opacity: 1,
                    rotateY: 0,
                    scale: zoomed ? 1.55 : 1,
                    filter: 'blur(0px)',
                  }}
                  exit={{ opacity: 0, rotateY: 32, scale: 0.94, filter: 'blur(6px)' }}
                  transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
                  onClick={() => setZoomed((z) => !z)}
                  className={`max-h-[68dvh] max-w-[90vw] sm:max-w-[80vw] flex items-center justify-center ${
                    zoomed ? 'cursor-zoom-out' : 'cursor-zoom-in'
                  }`}
                >
                  <img
                    src={activeItem.url}
                    alt={activeItem.caption}
                    className="max-h-[68dvh] max-w-full w-auto h-auto object-contain rounded-2xl border-2 border-gold-400/50 shadow-[0_25px_90px_rgba(0,0,0,0.92)]"
                  />
                </motion.div>
              </AnimatePresence>

              <button
                type="button"
                onClick={goNextLightbox}
                aria-label="تصویر بعدی"
                className="absolute left-1 sm:left-4 z-20 w-11 h-11 rounded-full bg-obsidian-900/80 border border-gold-400/40 text-gold-200 hover:bg-crimson-800 flex items-center justify-center shadow-lg transition-all"
              >
                <ChevronLeft className="w-6 h-6" />
              </button>
            </div>

            {/* Bottom Caption & Filmstrip */}
            <div
              onClick={(e) => e.stopPropagation()}
              className="max-w-4xl w-full mx-auto text-center space-y-3 z-20"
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
                      playPageTurnWhisper(pageSoundOn);
                      setActiveIndex(tIdx);
                    }}
                    className={`relative w-11 h-11 sm:w-12 sm:h-12 rounded-xl overflow-hidden shrink-0 border-2 transition-all ${
                      tIdx === activeIndex
                        ? 'border-gold-400 scale-110 shadow-gold-glow'
                        : 'border-white/15 opacity-50 hover:opacity-85'
                    }`}
                  >
                    <img
                      src={thumb.url}
                      alt=""
                      className="w-full h-full object-cover object-top"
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
