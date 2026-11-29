import React, { useCallback, useEffect, useRef, useState } from 'react';
import { Eye, Save, Settings, X } from 'lucide-react';
import { DEFAULT_SITE_CONFIG } from './data/defaultConfig';
import { loadPersistedSiteConfig, savePersistedSiteConfig } from './lib/supabase';
import { SiteConfig } from './types/site';
import { EntryPortal } from './components/EntryPortal';
import { HeroSection } from './components/HeroSection';
import { MasonryGallery } from './components/MasonryGallery';
import { DedicatedLetter } from './components/DedicatedLetter';
import { InteractiveRose3D } from './components/InteractiveRose3D';
import { MemoriesParallax } from './components/MemoriesParallax';
import { FinaleScene } from './components/FinaleScene';
import { MusicPlayerBar } from './components/MusicPlayerBar';
import { AdminPanel } from './components/AdminPanel';
import { RosePetalsCanvas } from './components/three/RosePetalsCanvas';

export const App: React.FC = () => {
  const [savedConfig, setSavedConfig] = useState<SiteConfig>(() =>
    structuredClone(DEFAULT_SITE_CONFIG)
  );
  const [draftConfig, setDraftConfig] = useState<SiteConfig>(() =>
    structuredClone(DEFAULT_SITE_CONFIG)
  );

  const isDirectAdminRoute =
    typeof window !== 'undefined' &&
    (window.location.pathname === '/admin' ||
      window.location.hash === '#admin' ||
      new URLSearchParams(window.location.search).get('admin') === '1');

  const [hasEnteredWorld, setHasEnteredWorld] = useState<boolean>(isDirectAdminRoute);
  const [isAdminOpen, setIsAdminOpen] = useState<boolean>(isDirectAdminRoute);
  const [adminInitialTab, setAdminInitialTab] = useState<
    'letter' | 'texts' | 'gallery' | 'memories' | 'music' | 'layout'
  >('letter');
  const [isAdminUnlocked, setIsAdminUnlocked] = useState<boolean>(() => {
    try {
      return sessionStorage.getItem('formom_admin_unlocked') === '1';
    } catch {
      return false;
    }
  });
  const [isLivePreview, setIsLivePreview] = useState<boolean>(false);
  const [petalBurst, setPetalBurst] = useState<boolean>(false);
  const [previewSaveBanner, setPreviewSaveBanner] = useState<string | null>(null);

  // Audio state
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [isMuted, setIsMuted] = useState(false);
  const [volume, setVolume] = useState(DEFAULT_SITE_CONFIG.music.volume);
  const [activeTrackId, setActiveTrackId] = useState(
    DEFAULT_SITE_CONFIG.music.activeTrackId
  );

  const activeConfig = isLivePreview || isAdminOpen ? draftConfig : savedConfig;

  // Load persisted config from Supabase / LocalStorage on mount
  useEffect(() => {
    let mounted = true;
    loadPersistedSiteConfig().then(({ config }) => {
      if (!mounted) return;
      setSavedConfig(config);
      setDraftConfig(structuredClone(config));
      setVolume(config.music.volume);
      setActiveTrackId(config.music.activeTrackId);
    });
    return () => {
      mounted = false;
    };
  }, []);

  // Sync activeTrackId & volume when config changes in preview/save
  useEffect(() => {
    setActiveTrackId(activeConfig.music.activeTrackId);
  }, [activeConfig.music.activeTrackId]);

  useEffect(() => {
    document.title = activeConfig.projectName || 'formom — برای مامانم ❤️';
  }, [activeConfig.projectName]);

  // Keyboard shortcut Ctrl + Shift + M for Hidden Admin Panel
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.shiftKey && e.key.toLowerCase() === 'm') {
        e.preventDefault();
        setAdminInitialTab('letter');
        setIsAdminOpen(true);
      }
    };
    const onHashChange = () => {
      if (window.location.hash === '#admin') {
        setIsAdminOpen(true);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('hashchange', onHashChange);
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('hashchange', onHashChange);
    };
  }, []);

  // Resolve current audio URL
  const currentTrack =
    activeConfig.music.tracks.find((t) => t.id === activeTrackId) ||
    activeConfig.music.tracks[0];

  useEffect(() => {
    const audio = audioRef.current;
    if (!audio) return;
    audio.volume = isMuted ? 0 : Math.max(0, Math.min(1, volume));
  }, [volume, isMuted]);

  useEffect(() => {
    const audio = audioRef.current;
    if (!audio || !currentTrack) return;
    const wasPlaying = isPlaying;
    audio.src = currentTrack.url;
    audio.load();
    if (wasPlaying) {
      audio.play().catch(() => setIsPlaying(false));
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [currentTrack?.url]);

  const handleStartAudioOnPortalClick = useCallback(() => {
    if (!activeConfig.music.autoplayOnEnter) return;
    const audio = audioRef.current;
    if (!audio || !currentTrack) return;
    audio.src = currentTrack.url;
    audio.volume = isMuted ? 0 : Math.max(0, Math.min(1, volume));
    audio
      .play()
      .then(() => setIsPlaying(true))
      .catch(() => setIsPlaying(false));
  }, [activeConfig.music.autoplayOnEnter, currentTrack, isMuted, volume]);

  const handleTogglePlay = () => {
    const audio = audioRef.current;
    if (!audio) return;
    if (isPlaying) {
      audio.pause();
      setIsPlaying(false);
    } else {
      audio
        .play()
        .then(() => setIsPlaying(true))
        .catch(() => setIsPlaying(false));
    }
  };

  const handleTriggerBurst = () => {
    setPetalBurst(true);
    window.setTimeout(() => setPetalBurst(false), 2600);
  };

  const handlePermanentSave = async (configToSave: SiteConfig) => {
    const cleanClone = structuredClone(configToSave);
    setSavedConfig(cleanClone);
    setDraftConfig(structuredClone(cleanClone));
    const result = await savePersistedSiteConfig(cleanClone);
    return result;
  };

  const handleUnlockAdmin = () => {
    setIsAdminUnlocked(true);
    try {
      sessionStorage.setItem('formom_admin_unlocked', '1');
    } catch {
      // Ignore
    }
  };

  const renderSection = (sectionId: string) => {
    switch (sectionId) {
      case 'hero':
        return (
          <HeroSection
            key="hero"
            config={activeConfig.hero}
            projectName={activeConfig.projectName}
          />
        );
      case 'gallery':
        return <MasonryGallery key="gallery" config={activeConfig.gallery} />;
      case 'letter':
        return (
          <DedicatedLetter
            key="letter"
            config={activeConfig.letter}
            showQuickEdit={isAdminUnlocked}
            onEditLetter={() => {
              setAdminInitialTab('letter');
              setIsAdminOpen(true);
            }}
          />
        );
      case 'rose':
        return <InteractiveRose3D key="rose" config={activeConfig.rose} />;
      case 'memories':
        return <MemoriesParallax key="memories" config={activeConfig.memories} />;
      case 'finale':
        return (
          <FinaleScene
            key="finale"
            config={activeConfig.finale}
            projectName={activeConfig.projectName}
            onReplayPortal={() => {
              window.scrollTo({ top: 0, behavior: 'smooth' });
              setHasEnteredWorld(false);
            }}
            onTriggerBurst={handleTriggerBurst}
            onSecretAdminTrigger={() => {
              setAdminInitialTab('letter');
              setIsAdminOpen(true);
            }}
          />
        );
      default:
        return null;
    }
  };

  return (
    <div dir="rtl" className="min-h-screen relative text-cream-100 selection:bg-crimson-700">
      {/* Persistent Audio Element */}
      <audio
        ref={audioRef}
        loop
        preload="auto"
        src={currentTrack?.url}
        onEnded={() => setIsPlaying(false)}
      />

      {/* Section 1: Cinematic Full-Screen Entry Portal */}
      {!hasEnteredWorld && (
        <EntryPortal
          config={activeConfig.portal}
          onStartAudio={handleStartAudioOnPortalClick}
          onEnterComplete={() => setHasEnteredWorld(true)}
        />
      )}

      {/* Ambient 3D Falling Velvet Petals & Golden Light Dust in Main World */}
      {hasEnteredWorld && <RosePetalsCanvas burst={petalBurst} density="subtle" />}

      {/* Live Preview Banner when testing Admin Draft */}
      {isLivePreview && !isAdminOpen && (
        <div className="fixed top-3 inset-x-4 z-50 max-w-3xl mx-auto luxury-glass rounded-2xl px-4 py-2.5 border border-gold-400/70 shadow-gold-glow flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2 text-xs sm:text-sm font-bold text-gold-200">
            <Eye className="w-4 h-4 text-gold-400" />
            <span>
              {previewSaveBanner || 'حالت پیش‌نمایش زنده تغییرات فعال است'}
            </span>
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setIsAdminOpen(true)}
              className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl text-xs font-bold bg-obsidian-900 border border-gold-400/40 text-gold-200 hover:bg-crimson-900"
            >
              <Settings className="w-3.5 h-3.5" />
              <span>بازگشت به پنل ویرایش</span>
            </button>
            <button
              type="button"
              onClick={async () => {
                await handlePermanentSave(draftConfig);
                setPreviewSaveBanner('تغییرات ذخیره شد ✓');
                window.setTimeout(() => {
                  setPreviewSaveBanner(null);
                  setIsLivePreview(false);
                }, 1400);
              }}
              className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl text-xs font-extrabold text-[#1c050c] bg-gold-400 hover:bg-gold-300"
            >
              <Save className="w-3.5 h-3.5" />
              <span>ذخیره دائمی</span>
            </button>
            <button
              type="button"
              onClick={() => {
                setDraftConfig(structuredClone(savedConfig));
                setIsLivePreview(false);
              }}
              aria-label="لغو پیش‌نمایش"
              className="p-1.5 rounded-xl bg-crimson-950 text-cream-100 hover:bg-crimson-800"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>
      )}

      {/* Main Cinematic Experience Sections */}
      {hasEnteredWorld && (
        <main className="relative z-10">
          {activeConfig.sectionOrder
            .filter((sec) => sec.enabled)
            .map((sec) => renderSection(sec.id))}
        </main>
      )}

      {/* Floating Luxury Music Controller */}
      {hasEnteredWorld && (
        <MusicPlayerBar
          tracks={activeConfig.music.tracks}
          activeTrackId={activeTrackId}
          isPlaying={isPlaying}
          isMuted={isMuted}
          volume={volume}
          onTogglePlay={handleTogglePlay}
          onToggleMute={() => setIsMuted((m) => !m)}
          onVolumeChange={(v) => {
            setIsMuted(false);
            setVolume(v);
          }}
          onSelectTrack={(id) => {
            setActiveTrackId(id);
            setIsPlaying(true);
            setTimeout(() => {
              audioRef.current?.play().catch(() => {});
            }, 50);
          }}
          isAdminUnlocked={isAdminUnlocked}
          onOpenAdmin={() => setIsAdminOpen(true)}
        />
      )}

      {/* Hidden & Secure Admin Panel */}
      <AdminPanel
        isOpen={isAdminOpen}
        initialTab={adminInitialTab}
        isUnlocked={isAdminUnlocked}
        savedConfig={savedConfig}
        draftConfig={draftConfig}
        onUnlock={handleUnlockAdmin}
        onDraftChange={setDraftConfig}
        onSavePermanent={handlePermanentSave}
        onEnterLivePreview={() => {
          setHasEnteredWorld(true);
          setIsLivePreview(true);
          setIsAdminOpen(false);
        }}
        onCloseAndDiscardOrKeep={() => {
          setIsAdminOpen(false);
          if (window.location.pathname === '/admin') {
            window.history.replaceState({}, '', '/');
          }
          if (window.location.hash === '#admin') {
            window.history.replaceState({}, '', window.location.pathname);
          }
        }}
      />
    </div>
  );
};

export default App;
