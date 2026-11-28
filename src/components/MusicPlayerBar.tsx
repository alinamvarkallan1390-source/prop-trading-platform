import React, { useState } from 'react';
import { Music, Pause, Play, Volume2, VolumeX, ChevronUp, Lock } from 'lucide-react';
import { AnimatePresence, motion } from 'framer-motion';
import { MusicTrack } from '../types/site';

interface MusicPlayerBarProps {
  tracks: MusicTrack[];
  activeTrackId: string;
  isPlaying: boolean;
  isMuted: boolean;
  volume: number;
  onTogglePlay: () => void;
  onToggleMute: () => void;
  onVolumeChange: (v: number) => void;
  onSelectTrack: (id: string) => void;
  onOpenAdmin?: () => void;
  isAdminUnlocked?: boolean;
}

export const MusicPlayerBar: React.FC<MusicPlayerBarProps> = ({
  tracks,
  activeTrackId,
  isPlaying,
  isMuted,
  volume,
  onTogglePlay,
  onToggleMute,
  onVolumeChange,
  onSelectTrack,
  onOpenAdmin,
  isAdminUnlocked,
}) => {
  const [expanded, setExpanded] = useState(false);
  const currentTrack = tracks.find((t) => t.id === activeTrackId) || tracks[0];

  return (
    <div className="fixed bottom-4 left-4 sm:bottom-6 sm:left-6 z-40 flex flex-col items-end">
      <AnimatePresence>
        {expanded && (
          <motion.div
            initial={{ opacity: 0, y: 14, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 10, scale: 0.95 }}
            className="mb-3 w-72 sm:w-80 luxury-glass rounded-2xl p-4 text-right shadow-gold-glow"
          >
            <div className="flex items-center justify-between mb-3 pb-2 border-b border-gold-500/20">
              <span className="text-xs font-bold text-gold-300 flex items-center gap-1.5">
                <Music className="w-3.5 h-3.5" />
                انتخاب موسیقی متن
              </span>
              <button
                type="button"
                onClick={onToggleMute}
                className="text-cream-200/80 hover:text-gold-300 transition-colors p-1"
                aria-label={isMuted ? 'وصل صدا' : 'قطع صدا'}
              >
                {isMuted ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4" />}
              </button>
            </div>

            <div className="space-y-1.5 max-h-44 overflow-y-auto pl-1 mb-3">
              {tracks.map((track) => {
                const active = track.id === currentTrack?.id;
                return (
                  <button
                    key={track.id}
                    type="button"
                    onClick={() => onSelectTrack(track.id)}
                    className={`w-full text-right px-3 py-2 rounded-xl text-xs transition-all flex items-center justify-between ${
                      active
                        ? 'bg-crimson-800/80 border border-gold-400/50 text-gold-100'
                        : 'bg-obsidian-900/60 hover:bg-crimson-950/70 text-cream-200/80 border border-transparent'
                    }`}
                  >
                    <div className="truncate">
                      <div className="font-bold truncate">{track.title}</div>
                      <div className="text-[11px] opacity-70 truncate">{track.subtitle}</div>
                    </div>
                    {active && isPlaying && (
                      <span className="text-gold-300 text-[10px] font-bold shrink-0 mr-2">
                        در حال پخش
                      </span>
                    )}
                  </button>
                );
              })}
            </div>

            {/* Volume Control */}
            <div className="flex items-center gap-2.5 pt-1">
              <span className="text-[11px] text-cream-200/70 shrink-0">بلندی صدا</span>
              <input
                type="range"
                min={0}
                max={1}
                step={0.02}
                value={isMuted ? 0 : volume}
                onChange={(e) => onVolumeChange(parseFloat(e.target.value))}
                aria-label="تنظیم بلندی صدای موسیقی"
                className="w-full accent-[#d4af37] cursor-pointer h-1.5 bg-obsidian-800 rounded-lg"
              />
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      <div className="flex items-center gap-2">
        {isAdminUnlocked && onOpenAdmin && (
          <button
            type="button"
            onClick={onOpenAdmin}
            className="luxury-glass px-3.5 py-2.5 rounded-full text-xs font-bold text-gold-200 hover:border-gold-400 transition-all flex items-center gap-1.5 shadow-gold-glow"
          >
            <Lock className="w-3.5 h-3.5 text-gold-400" />
            <span>پنل مدیریت</span>
          </button>
        )}

        <div className="luxury-glass rounded-full p-1.5 pl-3 flex items-center gap-2 shadow-gold-glow border border-gold-500/35">
          <button
            type="button"
            onClick={onTogglePlay}
            aria-label={isPlaying ? 'توقف موسیقی' : 'پخش موسیقی'}
            className="w-9 h-9 rounded-full bg-gradient-to-br from-gold-300 via-gold-500 to-gold-600 text-[#1b050b] flex items-center justify-center hover:scale-105 active:scale-95 transition-transform shadow"
          >
            {isPlaying ? <Pause className="w-4 h-4 fill-current" /> : <Play className="w-4 h-4 fill-current ml-0.5" />}
          </button>

          <button
            type="button"
            onClick={() => setExpanded((prev) => !prev)}
            className="flex items-center gap-2 text-right group focus:outline-none"
          >
            {/* Animated Equalizer Bars */}
            <div className="flex items-end gap-[2px] h-3.5">
              {[0.5, 1, 0.65, 0.85].map((h, idx) => (
                <span
                  key={idx}
                  className="w-[2.5px] rounded-full bg-gold-400 transition-all duration-300"
                  style={{
                    height: isPlaying && !isMuted ? `${Math.round(h * 14)}px` : '4px',
                    animation:
                      isPlaying && !isMuted
                        ? `pulse ${0.7 + idx * 0.2}s ease-in-out infinite alternate`
                        : 'none',
                  }}
                />
              ))}
            </div>
            <span className="text-xs font-medium text-cream-100 max-w-[120px] sm:max-w-[165px] truncate">
              {currentTrack?.title || 'موسیقی متن'}
            </span>
            <ChevronUp
              className={`w-3.5 h-3.5 text-gold-400 transition-transform ${
                expanded ? 'rotate-180' : ''
              }`}
            />
          </button>
        </div>
      </div>
    </div>
  );
};
