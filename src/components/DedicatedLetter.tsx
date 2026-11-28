import React, { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Feather, FastForward, MailOpen, RotateCcw, Edit3 } from 'lucide-react';
import { SiteConfig } from '../types/site';

interface DedicatedLetterProps {
  config: SiteConfig['letter'];
  onEditLetter?: () => void;
  showQuickEdit?: boolean;
}

export const DedicatedLetter: React.FC<DedicatedLetterProps> = ({
  config,
  onEditLetter,
  showQuickEdit = false,
}) => {
  const [envelopeState, setEnvelopeState] = useState<'sealed' | 'opening' | 'opened'>(
    'sealed'
  );
  const [typedText, setTypedText] = useState('');
  const [typingFinished, setTypingFinished] = useState(false);
  const typingTimerRef = useRef<number | null>(null);

  const clearTyping = () => {
    if (typingTimerRef.current !== null) {
      window.clearTimeout(typingTimerRef.current);
      typingTimerRef.current = null;
    }
  };

  useEffect(() => {
    if (envelopeState !== 'opened') return;

    clearTyping();
    setTypedText('');
    setTypingFinished(false);

    const fullText = config.body;
    let index = 0;
    const baseSpeed = Math.max(10, Math.min(90, config.typingSpeedMs || 28));

    const step = () => {
      index += 1;
      setTypedText(fullText.slice(0, index));
      if (index >= fullText.length) {
        setTypingFinished(true);
        return;
      }
      const ch = fullText[index - 1];
      const extraPause =
        ch === '\n' ? 240 : ch === '،' || ch === '.' || ch === '؛' ? 140 : 0;
      typingTimerRef.current = window.setTimeout(step, baseSpeed + extraPause);
    };

    typingTimerRef.current = window.setTimeout(step, 350);
    return clearTyping;
  }, [envelopeState, config.body, config.typingSpeedMs]);

  const handleOpenEnvelope = () => {
    if (envelopeState !== 'sealed') return;
    setEnvelopeState('opening');
    window.setTimeout(() => {
      setEnvelopeState('opened');
    }, 1050);
  };

  const handleInstantReveal = () => {
    clearTyping();
    setTypedText(config.body);
    setTypingFinished(true);
  };

  const handleReplay = () => {
    clearTyping();
    setTypedText('');
    setTypingFinished(false);
    setEnvelopeState('sealed');
  };

  return (
    <section
      id="section-letter"
      className="relative py-24 sm:py-32 px-4 sm:px-8 overflow-hidden"
    >
      {/* Warm Candlelight Glow */}
      <div
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            'radial-gradient(circle at 50% 55%, rgba(212, 175, 55, 0.14) 0%, rgba(127, 22, 50, 0.22) 38%, transparent 72%)',
        }}
      />

      <div className="relative z-10 max-w-4xl mx-auto">
        <div className="text-center mb-12 sm:mb-16">
          <span className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full text-xs sm:text-sm bg-crimson-950/80 border border-gold-500/35 text-gold-200 mb-4">
            <Feather className="w-3.5 h-3.5 text-gold-400" />
            {config.badge}
          </span>
          <h2 className="text-3xl sm:text-5xl font-extrabold text-gold-gradient leading-tight">
            {config.sectionTitle}
          </h2>
        </div>

        {/* Stage 1 & 2: 3D Crimson Velvet Envelope with Golden Wax Seal */}
        <AnimatePresence mode="wait">
          {envelopeState !== 'opened' ? (
            <motion.div
              key="envelope-box"
              initial={{ opacity: 0, y: 24 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.94, y: -20 }}
              transition={{ duration: 0.55 }}
              className="max-w-xl mx-auto perspective-1200"
            >
              <div
                role="button"
                tabIndex={0}
                onClick={handleOpenEnvelope}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    handleOpenEnvelope();
                  }
                }}
                aria-label="گشودن پاکت نامه اختصاصی"
                className="group relative w-full aspect-[16/10] sm:aspect-[16/9.5] rounded-3xl cursor-pointer select-none preserve-3d shadow-[0_30px_90px_rgba(0,0,0,0.78),0_0_50px_rgba(163,29,64,0.35)] hover:shadow-gold-glow transition-shadow duration-500"
              >
                {/* Envelope Back Interior */}
                <div className="absolute inset-0 rounded-3xl bg-gradient-to-b from-[#2b0611] to-[#460a1c] border border-gold-400/50 overflow-hidden" />

                {/* Rising Cream Parchment Preview Card During Opening */}
                <motion.div
                  animate={
                    envelopeState === 'opening'
                      ? { y: '-44%', opacity: 1, scale: 0.97 }
                      : { y: '8%', opacity: 0.92, scale: 0.94 }
                  }
                  transition={{ duration: 0.85, ease: [0.22, 1, 0.36, 1] }}
                  className="absolute inset-x-5 sm:inset-x-8 top-5 bottom-5 rounded-2xl parchment-paper p-5 sm:p-7 flex flex-col justify-start border border-gold-600/45 z-10"
                >
                  <div className="border-b border-gold-700/25 pb-2 flex items-center justify-between">
                    <span className="text-sm sm:text-base font-extrabold text-[#5c0f24]">
                      {config.salutation}
                    </span>
                    <span className="text-xs text-[#8a6b18]">♥ formom</span>
                  </div>
                  <p className="mt-3 text-xs sm:text-sm text-[#3d1622]/75 line-clamp-2 leading-relaxed">
                    {config.body}
                  </p>
                </motion.div>

                {/* Envelope Front Pocket Flaps */}
                <div
                  className="absolute inset-0 rounded-3xl z-20 pointer-events-none overflow-hidden"
                  style={{
                    background:
                      'linear-gradient(155deg, transparent 43%, #560d22 43.5%, #3c0817 100%)',
                  }}
                />
                <div
                  className="absolute inset-0 rounded-3xl z-20 pointer-events-none overflow-hidden"
                  style={{
                    background:
                      'linear-gradient(205deg, transparent 43%, #651029 43.5%, #2f0612 100%)',
                  }}
                />
                {/* Bottom Triangle Fold with Gold Foil Trim */}
                <div
                  className="absolute inset-x-0 bottom-0 h-[62%] rounded-b-3xl z-20 pointer-events-none border-t border-gold-400/35"
                  style={{
                    clipPath: 'polygon(0 100%, 50% 14%, 100% 100%)',
                    background: 'linear-gradient(180deg, #74132e 0%, #380715 100%)',
                  }}
                />

                {/* Top 3D Opening Flap */}
                <motion.div
                  animate={
                    envelopeState === 'opening'
                      ? { rotateX: 180, zIndex: 5 }
                      : { rotateX: 0, zIndex: 30 }
                  }
                  transition={{ duration: 0.72, ease: [0.4, 0, 0.2, 1] }}
                  style={{
                    transformOrigin: 'top center',
                    clipPath: 'polygon(0 0, 100% 0, 50% 62%)',
                    background:
                      'linear-gradient(180deg, #861736 0%, #5c0f24 70%, #440a1a 100%)',
                  }}
                  className="absolute inset-0 rounded-t-3xl border-t border-gold-300/60 shadow-xl"
                />

                {/* Embossed Golden Wax Seal */}
                <motion.div
                  animate={
                    envelopeState === 'opening'
                      ? { scale: 1.35, opacity: 0 }
                      : { scale: 1, opacity: 1 }
                  }
                  transition={{ duration: 0.45 }}
                  className="absolute inset-0 z-40 flex flex-col items-center justify-center pointer-events-none pt-6"
                >
                  <div className="w-16 h-16 sm:w-20 sm:h-20 rounded-full bg-gradient-to-br from-gold-200 via-gold-500 to-[#7a5a10] p-1 shadow-[0_10px_30px_rgba(0,0,0,0.65),0_0_25px_rgba(212,175,55,0.55)] group-hover:scale-110 transition-transform duration-300 flex items-center justify-center">
                    <div className="w-full h-full rounded-full border-2 border-[#5c0f24]/45 flex items-center justify-center bg-gradient-to-br from-gold-300 to-gold-600">
                      <span className="font-serif font-black text-xl sm:text-2xl text-[#3d0a18] drop-shadow">
                        {config.sealInitial || 'M'}
                      </span>
                    </div>
                  </div>
                </motion.div>
              </div>

              <div className="mt-7 text-center">
                <button
                  type="button"
                  onClick={handleOpenEnvelope}
                  className="inline-flex items-center gap-2.5 px-7 py-3.5 rounded-full font-bold text-sm sm:text-base text-[#1c050c] bg-gradient-to-r from-gold-200 via-gold-400 to-gold-300 shadow-gold-glow hover:scale-105 active:scale-95 transition-all"
                >
                  <MailOpen className="w-4 h-4 text-crimson-900" />
                  <span>{config.envelopeLabel}</span>
                </button>
              </div>
            </motion.div>
          ) : (
            /* Stage 3: Unfolded Royal Parchment Letter with Typewriter Text */
            <motion.article
              key="opened-parchment"
              initial={{ opacity: 0, y: 40, scale: 0.95 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              transition={{ duration: 0.75, ease: [0.22, 1, 0.36, 1] }}
              className="relative max-w-3xl mx-auto rounded-[2rem] parchment-paper p-6 sm:p-12 md:p-14"
            >
              {/* Inner Gold Filigree Frame */}
              <div className="pointer-events-none absolute inset-3 sm:inset-5 rounded-[1.5rem] border border-[#b38e24]/40" />

              {/* Letter Header */}
              <div className="relative z-10 flex flex-wrap items-center justify-between gap-3 pb-5 mb-7 border-b border-[#b38e24]/30">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-full bg-gradient-to-br from-[#7f1632] to-[#3d0a18] text-gold-200 flex items-center justify-center font-bold shadow">
                    {config.sealInitial || 'M'}
                  </div>
                  <h3 className="text-xl sm:text-2xl font-black text-[#4d0c1e]">
                    {config.salutation}
                  </h3>
                </div>

                <div className="flex items-center gap-2">
                  {!typingFinished && (
                    <button
                      type="button"
                      onClick={handleInstantReveal}
                      className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-xs font-bold bg-[#5c0f24]/10 text-[#5c0f24] hover:bg-[#5c0f24]/20 transition-colors"
                    >
                      <FastForward className="w-3.5 h-3.5" />
                      <span>نمایش کامل نامه</span>
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={handleReplay}
                    className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-xs font-semibold bg-[#8a6b18]/15 text-[#5c430c] hover:bg-[#8a6b18]/25 transition-colors"
                  >
                    <RotateCcw className="w-3.5 h-3.5" />
                    <span>بستن پاکت</span>
                  </button>
                </div>
              </div>

              {/* Typed Letter Body */}
              <div className="relative z-10 min-h-[220px] text-[#280d15] text-base sm:text-lg md:text-[19px] leading-[2.15] whitespace-pre-line font-medium">
                {typedText}
                {!typingFinished && (
                  <span
                    className="inline-block w-[2.5px] h-5 bg-[#7f1632] mr-1 align-middle animate-pulse"
                    aria-hidden="true"
                  />
                )}
              </div>

              {/* Signature Footer */}
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: typingFinished ? 1 : 0.35 }}
                transition={{ duration: 0.6 }}
                className="relative z-10 mt-10 pt-6 border-t border-[#b38e24]/30 flex flex-wrap items-center justify-between gap-4"
              >
                <p className="text-lg sm:text-xl font-black text-[#6e112b]">
                  {config.signature}
                </p>

                {showQuickEdit && onEditLetter && (
                  <button
                    type="button"
                    onClick={onEditLetter}
                    className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-bold bg-[#4d0c1e] text-gold-100 hover:bg-[#6e112b] transition-colors shadow"
                  >
                    <Edit3 className="w-3.5 h-3.5" />
                    <span>ویرایش متن نامه</span>
                  </button>
                )}
              </motion.div>
            </motion.article>
          )}
        </AnimatePresence>
      </div>
    </section>
  );
};
