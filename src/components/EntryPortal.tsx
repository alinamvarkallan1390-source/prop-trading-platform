import React, { useRef, useState } from 'react';
import gsap from 'gsap';
import { Sparkles, Volume2 } from 'lucide-react';
import { SiteConfig } from '../types/site';
import { RosePetalsCanvas } from './three/RosePetalsCanvas';

interface EntryPortalProps {
  config: SiteConfig['portal'];
  onEnterComplete: () => void;
  onStartAudio: () => void;
}

export const EntryPortal: React.FC<EntryPortalProps> = ({
  config,
  onEnterComplete,
  onStartAudio,
}) => {
  const [isOpening, setIsOpening] = useState(false);
  const [btnTilt, setBtnTilt] = useState({ rx: 0, ry: 0 });

  const rootRef = useRef<HTMLDivElement>(null);
  const leftGateRef = useRef<HTMLDivElement>(null);
  const rightGateRef = useRef<HTMLDivElement>(null);
  const centerContentRef = useRef<HTMLDivElement>(null);
  const lightFlashRef = useRef<HTMLDivElement>(null);

  const handleEnterClick = () => {
    if (isOpening) return;
    setIsOpening(true);
    onStartAudio();

    const tl = gsap.timeline({
      onComplete: () => {
        onEnterComplete();
      },
    });

    tl.to(centerContentRef.current, {
      scale: 1.08,
      opacity: 0,
      filter: 'blur(10px)',
      duration: 0.75,
      ease: 'power2.in',
    })
      .to(
        lightFlashRef.current,
        {
          opacity: 1,
          scale: 2.3,
          duration: 1.15,
          ease: 'power3.inOut',
        },
        0.15
      )
      .to(
        rightGateRef.current,
        {
          xPercent: 104,
          rotateY: -28,
          duration: 1.45,
          ease: 'power3.inOut',
        },
        0.25
      )
      .to(
        leftGateRef.current,
        {
          xPercent: -104,
          rotateY: 28,
          duration: 1.45,
          ease: 'power3.inOut',
        },
        0.25
      )
      .to(
        rootRef.current,
        {
          opacity: 0,
          duration: 0.55,
          ease: 'power2.out',
        },
        1.35
      );
  };

  const handleBtnMove = (e: React.PointerEvent<HTMLButtonElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const nx = (e.clientX - rect.left) / rect.width - 0.5;
    const ny = (e.clientY - rect.top) / rect.height - 0.5;
    setBtnTilt({ rx: -ny * 18, ry: nx * 20 });
  };

  return (
    <div
      ref={rootRef}
      className="fixed inset-0 z-50 flex items-center justify-center overflow-hidden perspective-1200 select-none"
      style={{
        background:
          'radial-gradient(ellipse at 50% 42%, #380817 0%, #17040a 48%, #070204 100%)',
      }}
    >
      {/* Gate Doors (Right & Left wings that open outward with golden light) */}
      <div
        ref={rightGateRef}
        className="pointer-events-none absolute top-0 right-0 w-1/2 h-full border-l border-gold-400/35 z-10 origin-right"
        style={{
          background:
            'linear-gradient(270deg, #090204 0%, #1d050d 72%, #310815 100%)',
          boxShadow: '-12px 0 60px rgba(212, 175, 55, 0.16)',
        }}
      >
        <div className="absolute inset-6 border border-gold-500/20 rounded-r-3xl" />
      </div>

      <div
        ref={leftGateRef}
        className="pointer-events-none absolute top-0 left-0 w-1/2 h-full border-r border-gold-400/35 z-10 origin-left"
        style={{
          background:
            'linear-gradient(90deg, #090204 0%, #1d050d 72%, #310815 100%)',
          boxShadow: '12px 0 60px rgba(212, 175, 55, 0.16)',
        }}
      >
        <div className="absolute inset-6 border border-gold-500/20 rounded-l-3xl" />
      </div>

      {/* 3D Drifting Velvet Rose Petals & Golden Dust */}
      <RosePetalsCanvas
        burst={isOpening}
        className="absolute inset-0 pointer-events-none z-20"
      />

      {/* Volumetric Gate of Light Burst */}
      <div
        ref={lightFlashRef}
        className="pointer-events-none absolute w-[65vw] h-[65vw] max-w-[680px] max-h-[680px] rounded-full opacity-0 z-30"
        style={{
          background:
            'radial-gradient(circle, rgba(255,250,232,0.98) 0%, rgba(245,215,130,0.78) 28%, rgba(196,40,82,0.35) 60%, transparent 78%)',
          filter: 'blur(12px)',
        }}
      />

      {/* Center Luxury Invitation Content */}
      <div
        ref={centerContentRef}
        className="relative z-40 max-w-2xl mx-auto px-6 text-center flex flex-col items-center"
      >
        {/* Royal Emblem */}
        <div className="mb-7 relative flex items-center justify-center">
          <div className="absolute w-20 h-20 rounded-full bg-gold-500/20 blur-xl animate-pulse" />
          <div className="w-16 h-16 rounded-2xl rotate-45 border border-gold-400/50 bg-gradient-to-br from-[#470a1c] to-[#140308] flex items-center justify-center shadow-gold-glow">
            <span className="-rotate-45 text-2xl font-bold text-gold-gradient tracking-widest">
              ♥
            </span>
          </div>
        </div>

        <p className="text-gold-200/80 text-xs sm:text-sm tracking-wide font-light mb-4">
          {config.subtitle}
        </p>

        <h1 className="text-2xl sm:text-4xl md:text-5xl font-extrabold text-gold-gradient leading-relaxed mb-10 drop-shadow-[0_6px_30px_rgba(212,175,55,0.28)]">
          «{config.headline}»
        </h1>

        {/* 3D Interactive Luxury Portal Button */}
        <div className="perspective-1200">
          <button
            type="button"
            onClick={handleEnterClick}
            onPointerMove={handleBtnMove}
            onPointerLeave={() => setBtnTilt({ rx: 0, ry: 0 })}
            style={{
              transform: `rotateX(${btnTilt.rx}deg) rotateY(${btnTilt.ry}deg) translateZ(12px)`,
              transition: 'transform 0.18s ease-out, box-shadow 0.35s ease',
            }}
            className="group relative px-9 sm:px-12 py-4 sm:py-5 rounded-2xl font-extrabold text-base sm:text-xl text-[#fff8eb] preserve-3d shadow-[0_18px_50px_rgba(163,29,64,0.55),0_0_30px_rgba(212,175,55,0.38)] hover:shadow-[0_24px_70px_rgba(200,40,82,0.75),0_0_45px_rgba(212,175,55,0.65)] active:scale-95 focus:outline-none focus:ring-2 focus:ring-gold-400"
          >
            {/* Button 3D Base Extrusion */}
            <span
              aria-hidden="true"
              className="absolute inset-0 rounded-2xl translate-y-1.5 bg-gradient-to-r from-[#4b091c] via-[#7a5b12] to-[#4b091c] -z-10"
            />
            {/* Button Surface */}
            <span
              aria-hidden="true"
              className="absolute inset-0 rounded-2xl bg-gradient-to-r from-[#6e102b] via-[#9c193d] to-[#6e102b] border border-gold-300/65 overflow-hidden"
            >
              <span className="absolute inset-0 bg-[radial-gradient(circle_at_50%_0%,rgba(255,243,205,0.38),transparent_65%)] group-hover:opacity-100 opacity-75 transition-opacity" />
            </span>

            <span className="relative z-10 flex items-center gap-3">
              <Sparkles className="w-5 h-5 text-gold-200 animate-pulse" />
              <span>{config.buttonText}</span>
              <Sparkles className="w-5 h-5 text-gold-200 animate-pulse" />
            </span>
          </button>
        </div>

        <div className="mt-8 inline-flex items-center gap-2 text-xs text-cream-200/60">
          <Volume2 className="w-3.5 h-3.5 text-gold-400/80" />
          <span>{config.hintText}</span>
        </div>
      </div>
    </div>
  );
};
