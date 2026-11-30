import React, { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { Heart, ChevronDown, Sparkles, Mail, Camera } from 'lucide-react';
import { SiteConfig } from '../types/site';

interface HeroSectionProps {
  config: SiteConfig['hero'];
  projectName: string;
}

export const HeroSection: React.FC<HeroSectionProps> = ({ config, projectName }) => {
  const [typedHeadline, setTypedHeadline] = useState('');
  const [doneTyping, setDoneTyping] = useState(false);
  const heroRef = useRef<HTMLElement>(null);
  const portraitRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    setTypedHeadline('');
    setDoneTyping(false);
    const full = config.headline;
    let idx = 0;

    const timer = window.setInterval(() => {
      idx += 1;
      setTypedHeadline(full.slice(0, idx));
      if (idx >= full.length) {
        window.clearInterval(timer);
        setDoneTyping(true);
      }
    }, 62);

    return () => window.clearInterval(timer);
  }, [config.headline]);

  useEffect(() => {
    if (!heroRef.current) return;
    const ctx = gsap.context(() => {
      gsap.from('.hero-fade-up', {
        y: 32,
        opacity: 0,
        duration: 1.15,
        stagger: 0.16,
        ease: 'power3.out',
      });
      if (portraitRef.current) {
        gsap.to(portraitRef.current, {
          y: -10,
          duration: 3.6,
          repeat: -1,
          yoyo: true,
          ease: 'sine.inOut',
        });
      }
    }, heroRef);
    return () => ctx.revert();
  }, []);

  const scrollToSection = (id: string) => {
    const el = document.getElementById(id);
    if (el) el.scrollIntoView({ behavior: 'smooth' });
  };

  return (
    <section
      id="section-hero"
      ref={heroRef}
      className="relative min-h-[100dvh] flex flex-col justify-between pt-6 pb-12 px-4 sm:px-8 lg:px-16 overflow-hidden"
    >
      {/* Animated Golden Aura Lights & Crimson Roses Backdrop */}
      <div className="pointer-events-none absolute inset-0 overflow-hidden">
        <div
          className="absolute -top-24 right-1/4 w-[480px] h-[480px] rounded-full opacity-35 blur-3xl animate-pulse"
          style={{
            background: 'radial-gradient(circle, rgba(212,175,55,0.42), transparent 70%)',
          }}
        />
        <div
          className="absolute top-1/3 -left-24 w-[520px] h-[520px] rounded-full opacity-40 blur-3xl"
          style={{
            background: 'radial-gradient(circle, rgba(163,29,64,0.52), transparent 70%)',
          }}
        />
        <div
          className="absolute bottom-8 right-10 w-[340px] h-[340px] rounded-full opacity-25 blur-3xl"
          style={{
            background: 'radial-gradient(circle, rgba(245,227,175,0.35), transparent 72%)',
          }}
        />
      </div>

      {/* Luxury Top Header */}
      <header className="relative z-10 max-w-7xl w-full mx-auto flex items-center justify-between py-3 border-b border-gold-500/15">
        <div className="flex items-center gap-2.5">
          <span className="w-8 h-8 rounded-xl bg-gradient-to-br from-crimson-700 to-obsidian-900 border border-gold-400/50 flex items-center justify-center text-gold-300 shadow">
            <Heart className="w-4 h-4 fill-crimson-500 text-gold-300" />
          </span>
          <span className="font-extrabold text-sm sm:text-base text-gold-gradient tracking-tight">
            {projectName}
          </span>
        </div>

        <nav
          aria-label="ناوبری سریع بخش‌ها"
          className="hidden md:flex items-center gap-6 text-xs sm:text-sm text-cream-200/80"
        >
          <button
            type="button"
            onClick={() => scrollToSection('section-gallery')}
            className="hover:text-gold-300 transition-colors"
          >
            گالری عکس‌ها
          </button>
          <button
            type="button"
            onClick={() => scrollToSection('section-letter')}
            className="hover:text-gold-300 transition-colors"
          >
            نامه اختصاصی
          </button>
          <button
            type="button"
            onClick={() => scrollToSection('section-rose')}
            className="hover:text-gold-300 transition-colors"
          >
            رز سه‌بعدی
          </button>
          <button
            type="button"
            onClick={() => scrollToSection('section-memories')}
            className="hover:text-gold-300 transition-colors"
          >
            خاطرات ما
          </button>
        </nav>
      </header>

      {/* Main Hero Grid */}
      <div className="relative z-10 max-w-7xl w-full mx-auto my-auto py-10 grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-10 items-center">
        {/* Right Column (RTL): Grand Typography */}
        <div className="lg:col-span-6 text-center lg:text-right space-y-7">
          <div className="hero-fade-up inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-crimson-950/80 border border-gold-400/35 text-gold-200 text-xs sm:text-sm">
            <Sparkles className="w-3.5 h-3.5 text-gold-400" />
            <span>{config.badge}</span>
          </div>

          <h1 className="hero-fade-up text-3xl sm:text-5xl md:text-6xl xl:text-[4rem] font-black leading-[1.38] sm:leading-[1.35] tracking-tight min-h-[3.6em] sm:min-h-[2.7em]">
            <span className="text-gold-gradient drop-shadow-[0_10px_35px_rgba(212,175,55,0.25)]">
              {typedHeadline}
            </span>
            {!doneTyping && <span className="cursor-gold" aria-hidden="true" />}
          </h1>

          <p className="hero-fade-up text-cream-100/85 text-base sm:text-lg md:text-xl leading-relaxed max-w-2xl mx-auto lg:mx-0 font-light">
            {config.subheadline}
          </p>

          <div className="hero-fade-up pt-2 flex flex-wrap items-center justify-center lg:justify-start gap-4">
            <button
              type="button"
              onClick={() => scrollToSection('section-letter')}
              className="inline-flex items-center gap-2.5 px-7 py-3.5 rounded-2xl font-bold text-sm sm:text-base text-[#1c050c] bg-gradient-to-r from-gold-200 via-gold-400 to-gold-300 shadow-gold-glow hover:scale-[1.03] active:scale-95 transition-all"
            >
              <Mail className="w-4 h-4 text-crimson-900" />
              <span>خواندن نامه اختصاصی من</span>
            </button>

            <button
              type="button"
              onClick={() => scrollToSection('section-gallery')}
              className="inline-flex items-center gap-2.5 px-6 py-3.5 rounded-2xl font-semibold text-sm sm:text-base text-cream-100 luxury-glass hover:border-gold-400/60 transition-all"
            >
              <Camera className="w-4 h-4 text-gold-400" />
              <span>تماشای گالری خاطرات</span>
            </button>
          </div>
        </div>

        {/* Left Column (RTL): Featured Royal Portrait Medallion */}
        <div className="lg:col-span-6 flex justify-center">
          <div ref={portraitRef} className="relative w-full max-w-[560px] sm:max-w-[600px]">
            {/* Outer Golden Halo Ring */}
            <div className="absolute -inset-3 rounded-[2.2rem] bg-gradient-to-tr from-crimson-700/50 via-gold-400/45 to-crimson-800/50 blur-xl opacity-80" />

            <div className="relative rounded-[2rem] p-2.5 bg-gradient-to-b from-gold-300/60 via-gold-600/25 to-crimson-800/60 shadow-2xl">
              <div className="relative rounded-[1.6rem] overflow-hidden bg-obsidian-950">
                <img
                  src={config.featuredImage}
                  alt={config.featuredCaption}
                  className="w-full h-auto max-h-[520px] object-cover object-center block"
                  loading="eager"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-[#090204] via-transparent to-transparent opacity-75" />
                <div className="absolute bottom-3.5 inset-x-4 text-center">
                  <span className="inline-block px-4 py-1.5 rounded-full text-xs sm:text-sm font-medium bg-obsidian-950/75 backdrop-blur-md border border-gold-400/40 text-gold-100">
                    {config.featuredCaption}
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Scroll Down Cue */}
      <div className="relative z-10 flex justify-center">
        <button
          type="button"
          onClick={() => scrollToSection('section-gallery')}
          aria-label="اسکرول به پایین"
          className="group flex flex-col items-center gap-1.5 text-xs text-gold-200/70 hover:text-gold-200 transition-colors"
        >
          <span>ورق زدن دنیای خاطرات</span>
          <ChevronDown className="w-5 h-5 text-gold-400 animate-bounce" />
        </button>
      </div>
    </section>
  );
};
