import React, { useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Crown, Heart, RotateCcw, Sparkles } from 'lucide-react';
import { SiteConfig } from '../types/site';

interface FinaleSceneProps {
  config: SiteConfig['finale'];
  projectName: string;
  onReplayPortal: () => void;
  onTriggerBurst: () => void;
  onSecretAdminTrigger: () => void;
}

interface FloatingHeart {
  id: number;
  left: number;
  size: number;
  duration: number;
  delay: number;
}

export const FinaleScene: React.FC<FinaleSceneProps> = ({
  config,
  projectName,
  onReplayPortal,
  onTriggerBurst,
  onSecretAdminTrigger,
}) => {
  const [hearts, setHearts] = useState<FloatingHeart[]>([]);
  const tapCountRef = useRef(0);
  const tapTimeoutRef = useRef<number | null>(null);

  const handleCelebrate = () => {
    onTriggerBurst();
    const batch: FloatingHeart[] = Array.from({ length: 22 }).map((_, i) => ({
      id: Date.now() + i,
      left: 6 + Math.random() * 88,
      size: 18 + Math.random() * 24,
      duration: 2.6 + Math.random() * 2.1,
      delay: Math.random() * 0.55,
    }));
    setHearts((prev) => [...prev.slice(-20), ...batch]);
  };

  // Hidden 5-tap trigger on subtle crown icon for Admin Panel access on mobile/desktop
  const handleCrownTap = () => {
    tapCountRef.current += 1;
    if (tapTimeoutRef.current) {
      window.clearTimeout(tapTimeoutRef.current);
    }
    if (tapCountRef.current >= 5) {
      tapCountRef.current = 0;
      onSecretAdminTrigger();
      return;
    }
    tapTimeoutRef.current = window.setTimeout(() => {
      tapCountRef.current = 0;
    }, 1800);
  };

  return (
    <footer
      id="section-finale"
      className="relative min-h-[92dvh] flex flex-col justify-between py-24 sm:py-32 px-4 sm:px-8 overflow-hidden"
    >
      {/* Dramatic Cinematic Finale Spotlight */}
      <div
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            'radial-gradient(ellipse at 50% 50%, rgba(163, 29, 64, 0.36) 0%, rgba(212, 175, 55, 0.12) 38%, rgba(7, 2, 4, 0.96) 78%)',
        }}
      />

      {/* Celebratory Floating Hearts Layer */}
      <div className="pointer-events-none fixed inset-0 z-40 overflow-hidden">
        <AnimatePresence>
          {hearts.map((h) => (
            <motion.div
              key={h.id}
              initial={{ opacity: 0, y: '102vh', scale: 0.6 }}
              animate={{ opacity: [0, 1, 1, 0], y: '-12vh', scale: 1.15 }}
              exit={{ opacity: 0 }}
              transition={{ duration: h.duration, delay: h.delay, ease: 'easeOut' }}
              onAnimationComplete={() =>
                setHearts((prev) => prev.filter((item) => item.id !== h.id))
              }
              style={{ left: `${h.left}%`, fontSize: `${h.size}px` }}
              className="absolute bottom-0 drop-shadow-[0_0_16px_rgba(220,40,85,0.85)]"
            >
              ❤️
            </motion.div>
          ))}
        </AnimatePresence>
      </div>

      <div className="relative z-10 max-w-4xl mx-auto my-auto text-center space-y-9">
        {/* Beating Royal Heart Jewel */}
        <motion.div
          initial={{ scale: 0.85, opacity: 0 }}
          whileInView={{ scale: 1, opacity: 1 }}
          viewport={{ once: true }}
          transition={{ duration: 0.8 }}
          className="mx-auto w-24 h-24 rounded-full bg-gradient-to-br from-crimson-600 via-crimson-800 to-obsidian-950 border-2 border-gold-400/70 flex items-center justify-center shadow-[0_0_60px_rgba(200,40,82,0.65),0_0_30px_rgba(212,175,55,0.4)]"
        >
          <Heart className="w-11 h-11 text-gold-200 fill-crimson-500 animate-pulse" />
        </motion.div>

        <div>
          <span className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full text-xs sm:text-sm bg-crimson-950/80 border border-gold-500/35 text-gold-200">
            <Sparkles className="w-3.5 h-3.5 text-gold-400" />
            {config.badge}
          </span>
        </div>

        <motion.blockquote
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 1, ease: [0.22, 1, 0.36, 1] }}
          className="luxury-glass rounded-[2.4rem] p-7 sm:p-12 md:p-14 border border-gold-400/40 shadow-gold-glow"
        >
          <p className="text-2xl sm:text-4xl md:text-[2.65rem] font-black text-gold-gradient leading-[1.65] sm:leading-[1.6]">
            «{config.message}»
          </p>
          <p className="mt-6 text-cream-200/85 text-sm sm:text-lg font-light">
            {config.secondaryNote}
          </p>
        </motion.blockquote>

        {/* Action Buttons */}
        <div className="flex flex-wrap items-center justify-center gap-4 pt-2">
          <button
            type="button"
            onClick={handleCelebrate}
            className="inline-flex items-center gap-2.5 px-8 py-4 rounded-2xl font-extrabold text-sm sm:text-base text-[#1c050c] bg-gradient-to-r from-gold-200 via-gold-400 to-gold-300 shadow-gold-glow hover:scale-105 active:scale-95 transition-all"
          >
            <Heart className="w-4 h-4 fill-crimson-700 text-crimson-800" />
            <span>{config.celebrateButtonText}</span>
          </button>

          <button
            type="button"
            onClick={onReplayPortal}
            className="inline-flex items-center gap-2 px-6 py-4 rounded-2xl font-semibold text-sm sm:text-base text-cream-100 luxury-glass hover:border-gold-400/60 transition-all"
          >
            <RotateCcw className="w-4 h-4 text-gold-400" />
            <span>{config.replayButtonText}</span>
          </button>
        </div>
      </div>

      {/* Subtle Signature Footer with Discreet 5-Tap Admin Trigger */}
      <div className="relative z-10 mt-16 pt-6 border-t border-gold-500/15 max-w-5xl w-full mx-auto flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-cream-200/50">
        <span>ساخته شده با تمام عشق و افتخار • {projectName}</span>
        <button
          type="button"
          onClick={handleCrownTap}
          title="formom"
          aria-label="نشان سلطنتی formom"
          className="p-2 rounded-full text-gold-400/40 hover:text-gold-400/75 transition-colors focus:outline-none"
        >
          <Crown className="w-4 h-4" />
        </button>
      </div>
    </footer>
  );
};
