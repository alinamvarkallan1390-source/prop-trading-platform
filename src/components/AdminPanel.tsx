import React, { useEffect, useState } from 'react';
import {
  ArrowDown,
  ArrowUp,
  Camera,
  Check,
  CloudUpload,
  Eye,
  EyeOff,
  Feather,
  FileText,
  Layers,
  Lock,
  Music,
  Plus,
  RotateCcw,
  Save,
  Sparkles,
  Trash2,
  Upload,
  X,
} from 'lucide-react';
import { DEFAULT_SITE_CONFIG } from '../data/defaultConfig';
import {
  updateAdminPassword,
  uploadAssetToCloud,
  verifyAdminPassword,
} from '../lib/supabase';
import { GalleryItem, MemoryCardItem, MusicTrack, SiteConfig } from '../types/site';

type AdminTab = 'letter' | 'texts' | 'gallery' | 'memories' | 'music' | 'layout';

interface AdminPanelProps {
  isOpen: boolean;
  initialTab?: AdminTab;
  isUnlocked: boolean;
  savedConfig: SiteConfig;
  draftConfig: SiteConfig;
  onUnlock: () => void;
  onDraftChange: (next: SiteConfig) => void;
  onSavePermanent: (configToSave: SiteConfig) => Promise<{
    syncedToCloud: boolean;
    errorMessage?: string;
  }>;
  onEnterLivePreview: () => void;
  onCloseAndDiscardOrKeep: () => void;
}

export const AdminPanel: React.FC<AdminPanelProps> = ({
  isOpen,
  initialTab = 'letter',
  isUnlocked,
  draftConfig,
  onUnlock,
  onDraftChange,
  onSavePermanent,
  onEnterLivePreview,
  onCloseAndDiscardOrKeep,
}) => {
  const [activeTab, setActiveTab] = useState<AdminTab>(initialTab);
  const [pinInput, setPinInput] = useState('');
  const [pinError, setPinError] = useState('');
  const [checkingPin, setCheckingPin] = useState(false);

  const [isSaving, setIsSaving] = useState(false);
  const [uploadingKey, setUploadingKey] = useState<string | null>(null);
  const [toast, setToast] = useState<{ type: 'ok' | 'warn'; text: string } | null>(null);

  // New Gallery Photo form
  const [newPhotoUrl, setNewPhotoUrl] = useState('');
  const [newPhotoCaption, setNewPhotoCaption] = useState('');
  const [newPhotoDate, setNewPhotoDate] = useState('');

  // New Memory Card form
  const [newMemImage, setNewMemImage] = useState('/images/gallery-roses-embrace.jpg');
  const [newMemDate, setNewMemDate] = useState('');
  const [newMemTitle, setNewMemTitle] = useState('');
  const [newMemQuote, setNewMemQuote] = useState('');

  // New Music Track form
  const [newTrackTitle, setNewTrackTitle] = useState('');
  const [newTrackUrl, setNewTrackUrl] = useState('');

  // Change PIN form
  const [newAdminPin, setNewAdminPin] = useState('');

  useEffect(() => {
    setActiveTab(initialTab);
  }, [initialTab]);

  if (!isOpen) return null;

  const showNotice = (text: string, type: 'ok' | 'warn' = 'ok') => {
    setToast({ text, type });
    window.setTimeout(() => setToast(null), 4200);
  };

  const handlePinSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setCheckingPin(true);
    setPinError('');
    const ok = await verifyAdminPassword(pinInput);
    setCheckingPin(false);
    if (ok) {
      setPinInput('');
      onUnlock();
    } else {
      setPinError('رمز عبور نادرست است. (رمز پیش‌فرض: formom یا 1404)');
    }
  };

  const handleSaveClick = async () => {
    setIsSaving(true);
    const res = await onSavePermanent(draftConfig);
    setIsSaving(false);
    if (res.syncedToCloud) {
      showNotice('تمام تغییرات به‌صورت دائمی در فضای ابری و مرورگر ذخیره شد ✨', 'ok');
    } else {
      showNotice(
        `در حافظه دستگاه ذخیره شد (${res.errorMessage || 'بررسی اتصال اینترنت'})`,
        'warn'
      );
    }
  };

  const handleFileUpload = async (
    file: File | undefined,
    folder: 'photos' | 'audio',
    key: string,
    onDone: (url: string) => void
  ) => {
    if (!file) return;
    setUploadingKey(key);
    try {
      const uploadedUrl = await uploadAssetToCloud(file, folder);
      onDone(uploadedUrl);
      showNotice('فایل با موفقیت آپلود و جایگذاری شد ✨', 'ok');
    } catch {
      showNotice('خطا در آپلود فایل. لطفاً دوباره تلاش کنید.', 'warn');
    } finally {
      setUploadingKey(null);
    }
  };

  // Gallery Helpers
  const addGalleryPhoto = () => {
    if (!newPhotoUrl.trim()) {
      showNotice('لطفاً ابتدا یک عکس آپلود کنید یا آدرس تصویر را وارد نمایید.', 'warn');
      return;
    }
    const item: GalleryItem = {
      id: `gal-${Date.now()}`,
      url: newPhotoUrl.trim(),
      caption: newPhotoCaption.trim() || 'یک لحظه فراموش‌نشدنی در کنار تو مامان قشنگم ❤️',
      dateLabel: newPhotoDate.trim() || undefined,
    };
    onDraftChange({
      ...draftConfig,
      gallery: {
        ...draftConfig.gallery,
        items: [item, ...draftConfig.gallery.items],
      },
    });
    setNewPhotoUrl('');
    setNewPhotoCaption('');
    setNewPhotoDate('');
    showNotice('عکس جدید به گالری اضافه شد (برای ماندگاری روی ذخیره دائمی کلیک کنید).');
  };

  const updateGalleryItem = (id: string, patch: Partial<GalleryItem>) => {
    onDraftChange({
      ...draftConfig,
      gallery: {
        ...draftConfig.gallery,
        items: draftConfig.gallery.items.map((it) =>
          it.id === id ? { ...it, ...patch } : it
        ),
      },
    });
  };

  const removeGalleryItem = (id: string) => {
    onDraftChange({
      ...draftConfig,
      gallery: {
        ...draftConfig.gallery,
        items: draftConfig.gallery.items.filter((it) => it.id !== id),
      },
    });
  };

  const moveGalleryItem = (idx: number, dir: -1 | 1) => {
    const arr = [...draftConfig.gallery.items];
    const target = idx + dir;
    if (target < 0 || target >= arr.length) return;
    [arr[idx], arr[target]] = [arr[target], arr[idx]];
    onDraftChange({
      ...draftConfig,
      gallery: { ...draftConfig.gallery, items: arr },
    });
  };

  // Memories Helpers
  const addMemoryCard = () => {
    if (!newMemTitle.trim() && !newMemQuote.trim()) {
      showNotice('لطفاً عنوان یا متن خاطره را وارد کنید.', 'warn');
      return;
    }
    const item: MemoryCardItem = {
      id: `mem-${Date.now()}`,
      imageUrl: newMemImage.trim() || '/images/gallery-roses-embrace.jpg',
      date: newMemDate.trim() || 'خاطره ماندگار',
      title: newMemTitle.trim() || 'لحظه‌ای ناب کنار مامان',
      quote: newMemQuote.trim() || 'تو زیباترین آرامش زندگی منی ❤️',
    };
    onDraftChange({
      ...draftConfig,
      memories: {
        ...draftConfig.memories,
        items: [...draftConfig.memories.items, item],
      },
    });
    setNewMemDate('');
    setNewMemTitle('');
    setNewMemQuote('');
    showNotice('کارت خاطره جدید اضافه شد ✨');
  };

  const updateMemoryItem = (id: string, patch: Partial<MemoryCardItem>) => {
    onDraftChange({
      ...draftConfig,
      memories: {
        ...draftConfig.memories,
        items: draftConfig.memories.items.map((m) =>
          m.id === id ? { ...m, ...patch } : m
        ),
      },
    });
  };

  const removeMemoryItem = (id: string) => {
    onDraftChange({
      ...draftConfig,
      memories: {
        ...draftConfig.memories,
        items: draftConfig.memories.items.filter((m) => m.id !== id),
      },
    });
  };

  // Music Helpers
  const addCustomMusicTrack = () => {
    if (!newTrackUrl.trim()) {
      showNotice('لطفاً فایل صوتی را آپلود کنید یا لینک مستقیم آن را بنویسید.', 'warn');
      return;
    }
    const newId = `track-custom-${Date.now()}`;
    const track: MusicTrack = {
      id: newId,
      title: newTrackTitle.trim() || 'موسیقی اختصاصی مامان',
      subtitle: 'آهنگ سفارشی اضافه‌شده در پنل مدیریت',
      url: newTrackUrl.trim(),
      isCustom: true,
    };
    onDraftChange({
      ...draftConfig,
      music: {
        ...draftConfig.music,
        activeTrackId: newId,
        tracks: [track, ...draftConfig.music.tracks],
      },
    });
    setNewTrackTitle('');
    setNewTrackUrl('');
    showNotice('موسیقی جدید اضافه و به‌عنوان آهنگ فعال انتخاب شد ♪');
  };

  // Section Order Helpers
  const moveSectionOrder = (idx: number, dir: -1 | 1) => {
    const arr = [...draftConfig.sectionOrder];
    const target = idx + dir;
    if (target < 0 || target >= arr.length) return;
    [arr[idx], arr[target]] = [arr[target], arr[idx]];
    onDraftChange({ ...draftConfig, sectionOrder: arr });
  };

  const toggleSectionEnabled = (idx: number) => {
    const arr = draftConfig.sectionOrder.map((sec, i) =>
      i === idx ? { ...sec, enabled: !sec.enabled } : sec
    );
    onDraftChange({ ...draftConfig, sectionOrder: arr });
  };

  // Password Screen if locked
  if (!isUnlocked) {
    return (
      <div className="fixed inset-0 z-50 bg-[#060103]/92 backdrop-blur-2xl flex items-center justify-center p-4">
        <div className="w-full max-w-md luxury-glass rounded-3xl p-7 sm:p-9 border border-gold-400/40 shadow-gold-glow text-right relative">
          <button
            type="button"
            onClick={onCloseAndDiscardOrKeep}
            aria-label="بستن"
            className="absolute top-5 left-5 w-9 h-9 rounded-full bg-obsidian-900/80 border border-gold-500/30 text-cream-100 flex items-center justify-center hover:bg-crimson-900/60"
          >
            <X className="w-4 h-4" />
          </button>

          <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-crimson-700 to-obsidian-950 border border-gold-400/50 flex items-center justify-center mb-5 shadow-gold-glow">
            <Lock className="w-6 h-6 text-gold-300" />
          </div>

          <h2 className="text-2xl font-extrabold text-gold-gradient mb-2">
            ورود به پنل مدیریت مخفی
          </h2>
          <p className="text-xs sm:text-sm text-cream-200/75 mb-6 leading-relaxed">
            برای ویرایش متن نامه، عکس‌های گالری، خاطرات، موسیقی و چیدمان بخش‌ها رمز عبور را وارد کنید.
          </p>

          <form onSubmit={handlePinSubmit} className="space-y-4">
            <div>
              <label className="block text-xs font-semibold text-gold-200 mb-2">
                رمز عبور مدیریت
              </label>
              <input
                type="password"
                autoFocus
                value={pinInput}
                onChange={(e) => setPinInput(e.target.value)}
                placeholder="رمز عبور را وارد کنید..."
                className="w-full px-4 py-3 rounded-xl bg-obsidian-950/90 border border-gold-500/35 text-cream-50 focus:outline-none focus:border-gold-400 text-sm"
              />
              {pinError && (
                <p className="mt-2 text-xs text-rose-400 font-medium">{pinError}</p>
              )}
            </div>

            <button
              type="submit"
              disabled={checkingPin}
              className="w-full py-3.5 rounded-xl font-extrabold text-sm text-[#1c050c] bg-gradient-to-r from-gold-200 via-gold-400 to-gold-300 shadow-gold-glow hover:opacity-95 transition-opacity"
            >
              {checkingPin ? 'در حال بررسی...' : 'بازگشایی پنل مدیریت'}
            </button>
          </form>
        </div>
      </div>
    );
  }

  const tabs: { id: AdminTab; label: string; icon: React.ReactNode }[] = [
    { id: 'letter', label: 'نامه اختصاصی', icon: <Feather className="w-4 h-4" /> },
    { id: 'texts', label: 'متن تمام بخش‌ها', icon: <FileText className="w-4 h-4" /> },
    { id: 'gallery', label: 'گالری عکس‌ها', icon: <Camera className="w-4 h-4" /> },
    { id: 'memories', label: 'کارت‌های خاطرات', icon: <Sparkles className="w-4 h-4" /> },
    { id: 'music', label: 'موسیقی پس‌زمینه', icon: <Music className="w-4 h-4" /> },
    { id: 'layout', label: 'ترتیب بخش‌ها و امنیت', icon: <Layers className="w-4 h-4" /> },
  ];

  return (
    <div className="fixed inset-0 z-50 bg-[#050103]/94 backdrop-blur-2xl flex flex-col overflow-hidden">
      {/* Top Sticky Action Header */}
      <div className="border-b border-gold-500/25 bg-[#0f0307]/95 px-4 sm:px-8 py-3.5 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-crimson-700 to-obsidian-900 border border-gold-400/50 flex items-center justify-center text-gold-300">
            <Lock className="w-5 h-5" />
          </div>
          <div>
            <h2 className="text-base sm:text-lg font-extrabold text-gold-gradient">
              پنل مدیریت اختصاصی formom
            </h2>
            <p className="text-[11px] sm:text-xs text-cream-200/65">
              تغییرات پس از ذخیره در فضای ابری، روی تمام دستگاه‌ها نمایش داده می‌شوند
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2 sm:gap-3">
          <button
            type="button"
            onClick={onEnterLivePreview}
            className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl text-xs sm:text-sm font-bold bg-obsidian-900 border border-gold-400/45 text-gold-200 hover:bg-crimson-950 transition-colors"
          >
            <Eye className="w-4 h-4 text-gold-400" />
            <span>پیش‌نمایش زنده سایت</span>
          </button>

          <button
            type="button"
            disabled={isSaving}
            onClick={handleSaveClick}
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl text-xs sm:text-sm font-extrabold text-[#1b050b] bg-gradient-to-r from-gold-200 via-gold-400 to-gold-300 shadow-gold-glow hover:scale-[1.02] active:scale-95 transition-all"
          >
            <Save className="w-4 h-4 text-crimson-900" />
            <span>{isSaving ? 'در حال ذخیره ابری...' : 'ذخیره دائمی تغییرات'}</span>
          </button>

          <button
            type="button"
            onClick={onCloseAndDiscardOrKeep}
            aria-label="بستن پنل"
            className="w-10 h-10 rounded-xl bg-crimson-950/80 border border-gold-500/30 text-cream-100 hover:bg-crimson-800 flex items-center justify-center transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>
      </div>

      {/* Toast Notification */}
      {toast && (
        <div
          className={`mx-auto mt-3 px-5 py-2.5 rounded-full text-xs sm:text-sm font-bold flex items-center gap-2 shadow-lg ${
            toast.type === 'ok'
              ? 'bg-emerald-950/90 border border-emerald-400/50 text-emerald-100'
              : 'bg-amber-950/90 border border-amber-400/50 text-amber-100'
          }`}
        >
          <Check className="w-4 h-4" />
          <span>{toast.text}</span>
        </div>
      )}

      {/* Navigation Tabs */}
      <div className="border-b border-gold-500/15 bg-[#0a0205]/80 px-4 sm:px-8 py-2.5 flex items-center gap-2 overflow-x-auto">
        {tabs.map((t) => (
          <button
            key={t.id}
            type="button"
            onClick={() => setActiveTab(t.id)}
            className={`shrink-0 inline-flex items-center gap-2 px-4 py-2 rounded-xl text-xs sm:text-sm font-bold transition-all ${
              activeTab === t.id
                ? 'bg-gradient-to-r from-crimson-800 to-crimson-700 text-gold-100 border border-gold-400/60 shadow'
                : 'text-cream-200/70 hover:text-cream-50 hover:bg-white/5 border border-transparent'
            }`}
          >
            {t.icon}
            <span>{t.label}</span>
          </button>
        ))}
      </div>

      {/* Main Scrollable Content Area */}
      <div className="flex-1 overflow-y-auto p-4 sm:p-8">
        <div className="max-w-5xl mx-auto space-y-8 pb-16">
          {/* TAB 1: DEDICATED LETTER EDITOR */}
          {activeTab === 'letter' && (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
              <div className="lg:col-span-7 luxury-glass rounded-3xl p-6 space-y-5">
                <h3 className="text-lg font-extrabold text-gold-gradient flex items-center gap-2">
                  <Feather className="w-5 h-5 text-gold-400" />
                  ویرایش کامل نامه اختصاصی مادر
                </h3>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs text-gold-200 mb-1.5">
                      عنوان بخش نامه
                    </label>
                    <input
                      type="text"
                      value={draftConfig.letter.sectionTitle}
                      onChange={(e) =>
                        onDraftChange({
                          ...draftConfig,
                          letter: {
                            ...draftConfig.letter,
                            sectionTitle: e.target.value,
                          },
                        })
                      }
                      className="w-full px-3.5 py-2.5 rounded-xl bg-obsidian-950/90 border border-gold-500/30 text-sm text-cream-50 focus:outline-none focus:border-gold-400"
                    />
                  </div>

                  <div>
                    <label className="block text-xs text-gold-200 mb-1.5">
                      حرف روی مهر مومی طلایی پاکت
                    </label>
                    <input
                      type="text"
                      maxLength={3}
                      value={draftConfig.letter.sealInitial}
                      onChange={(e) =>
                        onDraftChange({
                          ...draftConfig,
                          letter: {
                            ...draftConfig.letter,
                            sealInitial: e.target.value,
                          },
                        })
                      }
                      className="w-full px-3.5 py-2.5 rounded-xl bg-obsidian-950/90 border border-gold-500/30 text-sm text-cream-50 focus:outline-none focus:border-gold-400"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs text-gold-200 mb-1.5">
                    متن روی دکمه باز کردن پاکت
                  </label>
                  <input
                    type="text"
                    value={draftConfig.letter.envelopeLabel}
                    onChange={(e) =>
                      onDraftChange({
                        ...draftConfig,
                        letter: {
                          ...draftConfig.letter,
                          envelopeLabel: e.target.value,
                        },
                      })
                    }
                    className="w-full px-3.5 py-2.5 rounded-xl bg-obsidian-950/90 border border-gold-500/30 text-sm text-cream-50 focus:outline-none focus:border-gold-400"
                  />
                </div>

                <div>
                  <label className="block text-xs text-gold-200 mb-1.5">
                    خطاب ابتدای نامه (مثلاً: مامان مهربان و بی‌تکرار من،)
                  </label>
                  <input
                    type="text"
                    value={draftConfig.letter.salutation}
                    onChange={(e) =>
                      onDraftChange({
                        ...draftConfig,
                        letter: { ...draftConfig.letter, salutation: e.target.value },
                      })
                    }
                    className="w-full px-3.5 py-2.5 rounded-xl bg-obsidian-950/90 border border-gold-500/30 text-sm text-cream-50 focus:outline-none focus:border-gold-400"
                  />
                </div>

                <div>
                  <label className="block text-xs text-gold-200 mb-1.5">
                    متن اصلی نامه (با افکت تایپ خودکار نمایش داده می‌شود)
                  </label>
                  <textarea
                    rows={10}
                    value={draftConfig.letter.body}
                    onChange={(e) =>
                      onDraftChange({
                        ...draftConfig,
                        letter: { ...draftConfig.letter, body: e.target.value },
                      })
                    }
                    className="w-full px-4 py-3 rounded-2xl bg-obsidian-950/90 border border-gold-500/35 text-sm sm:text-base leading-loose text-cream-50 focus:outline-none focus:border-gold-400"
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 items-center">
                  <div>
                    <label className="block text-xs text-gold-200 mb-1.5">
                      امضای پایان نامه
                    </label>
                    <input
                      type="text"
                      value={draftConfig.letter.signature}
                      onChange={(e) =>
                        onDraftChange({
                          ...draftConfig,
                          letter: { ...draftConfig.letter, signature: e.target.value },
                        })
                      }
                      className="w-full px-3.5 py-2.5 rounded-xl bg-obsidian-950/90 border border-gold-500/30 text-sm text-cream-50 focus:outline-none focus:border-gold-400"
                    />
                  </div>

                  <div>
                    <label className="block text-xs text-gold-200 mb-1.5">
                      سرعت تایپ شدن حروف ({draftConfig.letter.typingSpeedMs} میلی‌ثانیه)
                    </label>
                    <input
                      type="range"
                      min={12}
                      max={75}
                      value={draftConfig.letter.typingSpeedMs}
                      onChange={(e) =>
                        onDraftChange({
                          ...draftConfig,
                          letter: {
                            ...draftConfig.letter,
                            typingSpeedMs: Number(e.target.value),
                          },
                        })
                      }
                      className="w-full accent-[#d4af37]"
                    />
                  </div>
                </div>
              </div>

              {/* Instant Parchment Preview */}
              <div className="lg:col-span-5 space-y-3">
                <span className="text-xs font-bold text-gold-300 block">
                  پیش‌نمایش کاغذ سلطنتی نامه:
                </span>
                <div className="rounded-3xl parchment-paper p-6 sm:p-8 space-y-4">
                  <div className="flex items-center gap-2.5 pb-3 border-b border-[#b38e24]/30">
                    <span className="w-8 h-8 rounded-full bg-[#5c0f24] text-gold-200 flex items-center justify-center text-xs font-bold">
                      {draftConfig.letter.sealInitial || 'M'}
                    </span>
                    <h4 className="font-black text-base text-[#4d0c1e]">
                      {draftConfig.letter.salutation}
                    </h4>
                  </div>
                  <p className="text-sm leading-[2.05] text-[#2b0d16] whitespace-pre-line">
                    {draftConfig.letter.body}
                  </p>
                  <div className="pt-3 border-t border-[#b38e24]/30 text-sm font-black text-[#6e112b]">
                    {draftConfig.letter.signature}
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* TAB 2: ALL SITE TEXTS */}
          {activeTab === 'texts' && (
            <div className="space-y-6">
              {/* Portal Texts */}
              <div className="luxury-glass rounded-3xl p-6 space-y-4">
                <h3 className="text-base font-extrabold text-gold-gradient">
                  ۱. صفحه ورود سینمایی (دروازه نور)
                </h3>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs text-gold-200 mb-1">نام پروژه (سربرگ)</label>
                    <input
                      type="text"
                      value={draftConfig.projectName}
                      onChange={(e) =>
                        onDraftChange({ ...draftConfig, projectName: e.target.value })
                      }
                      className="w-full px-3.5 py-2.5 rounded-xl bg-obsidian-950 border border-gold-500/30 text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-xs text-gold-200 mb-1">متن دکمه ورود سه‌بعدی</label>
                    <input
                      type="text"
                      value={draftConfig.portal.buttonText}
                      onChange={(e) =>
                        onDraftChange({
                          ...draftConfig,
                          portal: { ...draftConfig.portal, buttonText: e.target.value },
                        })
                      }
                      className="w-full px-3.5 py-2.5 rounded-xl bg-obsidian-950 border border-gold-500/30 text-sm"
                    />
                  </div>
                </div>
                <div>
                  <label className="block text-xs text-gold-200 mb-1">جمله اصلی صفحه ورود</label>
                  <input
                    type="text"
                    value={draftConfig.portal.headline}
                    onChange={(e) =>
                      onDraftChange({
                        ...draftConfig,
                        portal: { ...draftConfig.portal, headline: e.target.value },
                      })
                    }
                    className="w-full px-3.5 py-2.5 rounded-xl bg-obsidian-950 border border-gold-500/30 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs text-gold-200 mb-1">زیرعنوان بالای صفحه ورود</label>
                  <input
                    type="text"
                    value={draftConfig.portal.subtitle}
                    onChange={(e) =>
                      onDraftChange({
                        ...draftConfig,
                        portal: { ...draftConfig.portal, subtitle: e.target.value },
                      })
                    }
                    className="w-full px-3.5 py-2.5 rounded-xl bg-obsidian-950 border border-gold-500/30 text-sm"
                  />
                </div>
              </div>

              {/* Hero Texts */}
              <div className="luxury-glass rounded-3xl p-6 space-y-4">
                <h3 className="text-base font-extrabold text-gold-gradient">
                  ۲. بخش اصلی (Hero)
                </h3>
                <div>
                  <label className="block text-xs text-gold-200 mb-1">
                    تیتر بزرگ تایپ‌شونده بخش اصلی
                  </label>
                  <input
                    type="text"
                    value={draftConfig.hero.headline}
                    onChange={(e) =>
                      onDraftChange({
                        ...draftConfig,
                        hero: { ...draftConfig.hero, headline: e.target.value },
                      })
                    }
                    className="w-full px-3.5 py-2.5 rounded-xl bg-obsidian-950 border border-gold-500/30 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs text-gold-200 mb-1">متن احساسی زیر تیتر اصلی</label>
                  <textarea
                    rows={3}
                    value={draftConfig.hero.subheadline}
                    onChange={(e) =>
                      onDraftChange({
                        ...draftConfig,
                        hero: { ...draftConfig.hero, subheadline: e.target.value },
                      })
                    }
                    className="w-full px-3.5 py-2.5 rounded-xl bg-obsidian-950 border border-gold-500/30 text-sm"
                  />
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs text-gold-200 mb-1">
                      توضیح زیر قاب عکس اصلی
                    </label>
                    <input
                      type="text"
                      value={draftConfig.hero.featuredCaption}
                      onChange={(e) =>
                        onDraftChange({
                          ...draftConfig,
                          hero: { ...draftConfig.hero, featuredCaption: e.target.value },
                        })
                      }
                      className="w-full px-3.5 py-2.5 rounded-xl bg-obsidian-950 border border-gold-500/30 text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-xs text-gold-200 mb-1">
                      آپلود یا تغییر عکس قاب اصلی
                    </label>
                    <label className="flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-crimson-900/70 border border-gold-400/40 text-xs font-bold text-gold-100 cursor-pointer hover:bg-crimson-800">
                      <Upload className="w-4 h-4" />
                      <span>
                        {uploadingKey === 'hero-img'
                          ? 'در حال آپلود...'
                          : 'انتخاب تصویر جدید از دستگاه'}
                      </span>
                      <input
                        type="file"
                        accept="image/*"
                        className="hidden"
                        onChange={(e) =>
                          handleFileUpload(
                            e.target.files?.[0],
                            'photos',
                            'hero-img',
                            (url) =>
                              onDraftChange({
                                ...draftConfig,
                                hero: { ...draftConfig.hero, featuredImage: url },
                              })
                          )
                        }
                      />
                    </label>
                  </div>
                </div>
              </div>

              {/* Rose & Finale Texts */}
              <div className="luxury-glass rounded-3xl p-6 space-y-4">
                <h3 className="text-base font-extrabold text-gold-gradient">
                  ۳. بخش رز سه‌بعدی و سکانس پایانی سورپرایز
                </h3>
                <div>
                  <label className="block text-xs text-gold-200 mb-1">
                    جمله عاشقانه پس از شکفتن گل رز سه‌بعدی
                  </label>
                  <input
                    type="text"
                    value={draftConfig.rose.quoteAfterBloom}
                    onChange={(e) =>
                      onDraftChange({
                        ...draftConfig,
                        rose: { ...draftConfig.rose, quoteAfterBloom: e.target.value },
                      })
                    }
                    className="w-full px-3.5 py-2.5 rounded-xl bg-obsidian-950 border border-gold-500/30 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs text-gold-200 mb-1">
                    پیام بزرگ سکانس پایانی سورپرایز
                  </label>
                  <textarea
                    rows={3}
                    value={draftConfig.finale.message}
                    onChange={(e) =>
                      onDraftChange({
                        ...draftConfig,
                        finale: { ...draftConfig.finale, message: e.target.value },
                      })
                    }
                    className="w-full px-3.5 py-2.5 rounded-xl bg-obsidian-950 border border-gold-500/30 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs text-gold-200 mb-1">
                    یادداشت کوتاه زیر پیام پایانی
                  </label>
                  <input
                    type="text"
                    value={draftConfig.finale.secondaryNote}
                    onChange={(e) =>
                      onDraftChange({
                        ...draftConfig,
                        finale: { ...draftConfig.finale, secondaryNote: e.target.value },
                      })
                    }
                    className="w-full px-3.5 py-2.5 rounded-xl bg-obsidian-950 border border-gold-500/30 text-sm"
                  />
                </div>
              </div>
            </div>
          )}

          {/* TAB 3: GALLERY MANAGER */}
          {activeTab === 'gallery' && (
            <div className="space-y-6">
              {/* Add Unlimited Photos Card */}
              <div className="luxury-glass rounded-3xl p-6 space-y-4 border border-gold-400/40">
                <h3 className="text-base sm:text-lg font-extrabold text-gold-gradient flex items-center gap-2">
                  <Plus className="w-5 h-5 text-gold-400" />
                  افزودن عکس جدید به گالری خاطرات (بدون محدودیت تعداد)
                </h3>

                <div className="grid grid-cols-1 md:grid-cols-12 gap-4 items-end">
                  <div className="md:col-span-5">
                    <label className="block text-xs text-gold-200 mb-1.5">
                      آپلود مستقیم از گوشی/کامپیوتر یا لینک عکس
                    </label>
                    <div className="flex gap-2">
                      <input
                        type="text"
                        value={newPhotoUrl}
                        onChange={(e) => setNewPhotoUrl(e.target.value)}
                        placeholder="https://... یا آپلود فایل"
                        className="flex-1 px-3 py-2.5 rounded-xl bg-obsidian-950 border border-gold-500/30 text-xs"
                      />
                      <label className="shrink-0 inline-flex items-center gap-1.5 px-3.5 py-2.5 rounded-xl bg-crimson-800 hover:bg-crimson-700 text-gold-100 text-xs font-bold cursor-pointer">
                        <CloudUpload className="w-4 h-4" />
                        <span>
                          {uploadingKey === 'new-gal' ? '...' : 'آپلود عکس'}
                        </span>
                        <input
                          type="file"
                          accept="image/*"
                          className="hidden"
                          onChange={(e) =>
                            handleFileUpload(
                              e.target.files?.[0],
                              'photos',
                              'new-gal',
                              (url) => setNewPhotoUrl(url)
                            )
                          }
                        />
                      </label>
                    </div>
                  </div>

                  <div className="md:col-span-4">
                    <label className="block text-xs text-gold-200 mb-1.5">
                      توضیح کوتاه و احساسی زیر عکس
                    </label>
                    <input
                      type="text"
                      value={newPhotoCaption}
                      onChange={(e) => setNewPhotoCaption(e.target.value)}
                      placeholder="توضیح عاشقانه زیر این عکس..."
                      className="w-full px-3 py-2.5 rounded-xl bg-obsidian-950 border border-gold-500/30 text-xs"
                    />
                  </div>

                  <div className="md:col-span-3 flex gap-2">
                    <input
                      type="text"
                      value={newPhotoDate}
                      onChange={(e) => setNewPhotoDate(e.target.value)}
                      placeholder="برچسب (مثلاً بهار)"
                      className="w-full px-3 py-2.5 rounded-xl bg-obsidian-950 border border-gold-500/30 text-xs"
                    />
                    <button
                      type="button"
                      onClick={addGalleryPhoto}
                      className="shrink-0 px-4 py-2.5 rounded-xl font-bold text-xs text-[#1c050c] bg-gold-400 hover:bg-gold-300"
                    >
                      افزودن
                    </button>
                  </div>
                </div>
              </div>

              {/* Existing Gallery Items */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {draftConfig.gallery.items.map((item, idx) => (
                  <div
                    key={item.id}
                    className="luxury-glass rounded-2xl p-4 flex gap-4 items-start"
                  >
                    <div className="w-24 h-28 rounded-xl overflow-hidden shrink-0 bg-obsidian-950 border border-gold-500/30 relative group">
                      <img
                        src={item.url}
                        alt=""
                        className="w-full h-full object-cover"
                      />
                      <label className="absolute inset-0 bg-black/70 opacity-0 group-hover:opacity-100 flex items-center justify-center text-[10px] font-bold text-gold-200 cursor-pointer transition-opacity text-center p-1">
                        {uploadingKey === item.id ? 'در حال آپلود...' : 'تغییر عکس'}
                        <input
                          type="file"
                          accept="image/*"
                          className="hidden"
                          onChange={(e) =>
                            handleFileUpload(
                              e.target.files?.[0],
                              'photos',
                              item.id,
                              (url) => updateGalleryItem(item.id, { url })
                            )
                          }
                        />
                      </label>
                    </div>

                    <div className="flex-1 space-y-2">
                      <textarea
                        rows={2}
                        value={item.caption}
                        onChange={(e) =>
                          updateGalleryItem(item.id, { caption: e.target.value })
                        }
                        className="w-full px-3 py-2 rounded-xl bg-obsidian-950/90 border border-gold-500/25 text-xs leading-relaxed"
                      />
                      <div className="flex items-center justify-between gap-2">
                        <input
                          type="text"
                          value={item.dateLabel || ''}
                          onChange={(e) =>
                            updateGalleryItem(item.id, { dateLabel: e.target.value })
                          }
                          placeholder="برچسب زمان/مکان"
                          className="w-36 px-2.5 py-1.5 rounded-lg bg-obsidian-950/90 border border-gold-500/20 text-[11px]"
                        />

                        <div className="flex items-center gap-1">
                          <button
                            type="button"
                            onClick={() => moveGalleryItem(idx, -1)}
                            aria-label="جابه‌جایی به بالا"
                            className="p-1.5 rounded-lg bg-obsidian-900 text-gold-300 hover:bg-crimson-900"
                          >
                            <ArrowUp className="w-3.5 h-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={() => moveGalleryItem(idx, 1)}
                            aria-label="جابه‌جایی به پایین"
                            className="p-1.5 rounded-lg bg-obsidian-900 text-gold-300 hover:bg-crimson-900"
                          >
                            <ArrowDown className="w-3.5 h-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={() => removeGalleryItem(item.id)}
                            aria-label="حذف عکس"
                            className="p-1.5 rounded-lg bg-rose-950/80 text-rose-300 hover:bg-rose-800"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* TAB 4: MEMORIES CARDS MANAGER */}
          {activeTab === 'memories' && (
            <div className="space-y-6">
              <div className="luxury-glass rounded-3xl p-6 space-y-4 border border-gold-400/40">
                <h3 className="text-base sm:text-lg font-extrabold text-gold-gradient flex items-center gap-2">
                  <Plus className="w-5 h-5 text-gold-400" />
                  افزودن کارت شیشه‌ای خاطره جدید
                </h3>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <div>
                    <label className="block text-xs text-gold-200 mb-1">تاریخ یا مناسبت</label>
                    <input
                      type="text"
                      value={newMemDate}
                      onChange={(e) => setNewMemDate(e.target.value)}
                      placeholder="مثلاً: اردیبهشت ۱۴۰۴ • شمال"
                      className="w-full px-3 py-2 rounded-xl bg-obsidian-950 border border-gold-500/30 text-xs"
                    />
                  </div>
                  <div>
                    <label className="block text-xs text-gold-200 mb-1">عنوان کوتاه خاطره</label>
                    <input
                      type="text"
                      value={newMemTitle}
                      onChange={(e) => setNewMemTitle(e.target.value)}
                      placeholder="مثلاً: سفر خاطره‌انگیز ما"
                      className="w-full px-3 py-2 rounded-xl bg-obsidian-950 border border-gold-500/30 text-xs"
                    />
                  </div>
                  <div>
                    <label className="block text-xs text-gold-200 mb-1">تصویر کارت خاطره</label>
                    <div className="flex gap-2">
                      <input
                        type="text"
                        value={newMemImage}
                        onChange={(e) => setNewMemImage(e.target.value)}
                        className="flex-1 px-3 py-2 rounded-xl bg-obsidian-950 border border-gold-500/30 text-xs"
                      />
                      <label className="shrink-0 px-3 py-2 rounded-xl bg-crimson-800 text-gold-100 text-xs font-bold cursor-pointer flex items-center gap-1">
                        <Upload className="w-3.5 h-3.5" />
                        <span>آپلود</span>
                        <input
                          type="file"
                          accept="image/*"
                          className="hidden"
                          onChange={(e) =>
                            handleFileUpload(
                              e.target.files?.[0],
                              'photos',
                              'new-mem',
                              (url) => setNewMemImage(url)
                            )
                          }
                        />
                      </label>
                    </div>
                  </div>
                </div>
                <div className="flex flex-col sm:flex-row gap-3">
                  <input
                    type="text"
                    value={newMemQuote}
                    onChange={(e) => setNewMemQuote(e.target.value)}
                    placeholder="جمله خاطره‌انگیز این روز را بنویسید..."
                    className="flex-1 px-3.5 py-2.5 rounded-xl bg-obsidian-950 border border-gold-500/30 text-xs"
                  />
                  <button
                    type="button"
                    onClick={addMemoryCard}
                    className="px-6 py-2.5 rounded-xl font-bold text-xs text-[#1b050b] bg-gold-400 hover:bg-gold-300 shrink-0"
                  >
                    افزودن خاطره جدید
                  </button>
                </div>
              </div>

              <div className="space-y-4">
                {draftConfig.memories.items.map((mem) => (
                  <div
                    key={mem.id}
                    className="luxury-glass rounded-2xl p-4 flex flex-col sm:flex-row gap-4 items-start"
                  >
                    <div className="w-full sm:w-36 h-28 rounded-xl overflow-hidden shrink-0 bg-obsidian-950 relative group border border-gold-500/30">
                      <img
                        src={mem.imageUrl}
                        alt=""
                        className="w-full h-full object-cover"
                      />
                      <label className="absolute inset-0 bg-black/70 opacity-0 group-hover:opacity-100 flex items-center justify-center text-xs font-bold text-gold-200 cursor-pointer transition-opacity">
                        تغییر عکس
                        <input
                          type="file"
                          accept="image/*"
                          className="hidden"
                          onChange={(e) =>
                            handleFileUpload(
                              e.target.files?.[0],
                              'photos',
                              mem.id,
                              (url) => updateMemoryItem(mem.id, { imageUrl: url })
                            )
                          }
                        />
                      </label>
                    </div>

                    <div className="flex-1 w-full space-y-2.5">
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                        <input
                          type="text"
                          value={mem.title}
                          onChange={(e) =>
                            updateMemoryItem(mem.id, { title: e.target.value })
                          }
                          className="px-3 py-2 rounded-xl bg-obsidian-950 border border-gold-500/25 text-xs font-bold"
                        />
                        <input
                          type="text"
                          value={mem.date}
                          onChange={(e) =>
                            updateMemoryItem(mem.id, { date: e.target.value })
                          }
                          className="px-3 py-2 rounded-xl bg-obsidian-950 border border-gold-500/25 text-xs text-gold-200"
                        />
                      </div>
                      <div className="flex gap-2 items-start">
                        <textarea
                          rows={2}
                          value={mem.quote}
                          onChange={(e) =>
                            updateMemoryItem(mem.id, { quote: e.target.value })
                          }
                          className="flex-1 px-3 py-2 rounded-xl bg-obsidian-950 border border-gold-500/25 text-xs leading-relaxed"
                        />
                        <button
                          type="button"
                          onClick={() => removeMemoryItem(mem.id)}
                          aria-label="حذف خاطره"
                          className="p-2.5 rounded-xl bg-rose-950/80 text-rose-300 hover:bg-rose-800"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* TAB 5: BACKGROUND MUSIC MANAGER */}
          {activeTab === 'music' && (
            <div className="space-y-6">
              <div className="luxury-glass rounded-3xl p-6 space-y-5">
                <h3 className="text-base sm:text-lg font-extrabold text-gold-gradient">
                  انتخاب و مدیریت موسیقی پس‌زمینه سایت
                </h3>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 items-center">
                  <div>
                    <label className="block text-xs text-gold-200 mb-1.5">
                      بلندی پیش‌فرض صدا ({Math.round(draftConfig.music.volume * 100)}٪)
                    </label>
                    <input
                      type="range"
                      min={0.1}
                      max={1}
                      step={0.05}
                      value={draftConfig.music.volume}
                      onChange={(e) =>
                        onDraftChange({
                          ...draftConfig,
                          music: {
                            ...draftConfig.music,
                            volume: parseFloat(e.target.value),
                          },
                        })
                      }
                      className="w-full accent-[#d4af37]"
                    />
                  </div>

                  <label className="flex items-center gap-3 cursor-pointer text-sm text-cream-100">
                    <input
                      type="checkbox"
                      checked={draftConfig.music.autoplayOnEnter}
                      onChange={(e) =>
                        onDraftChange({
                          ...draftConfig,
                          music: {
                            ...draftConfig.music,
                            autoplayOnEnter: e.target.checked,
                          },
                        })
                      }
                      className="w-4 h-4 accent-[#d4af37]"
                    />
                    <span>شروع خودکار موسیقی به محض کلیک روی «ورود به دنیای من»</span>
                  </label>
                </div>

                <div className="space-y-2.5">
                  {draftConfig.music.tracks.map((track) => {
                    const isSelected = track.id === draftConfig.music.activeTrackId;
                    return (
                      <div
                        key={track.id}
                        className={`p-4 rounded-2xl border flex flex-wrap items-center justify-between gap-3 transition-all ${
                          isSelected
                            ? 'bg-crimson-900/55 border-gold-400 shadow-gold-glow'
                            : 'bg-obsidian-950/75 border-gold-500/20'
                        }`}
                      >
                        <div>
                          <div className="font-bold text-sm text-gold-100">
                            {track.title}
                          </div>
                          <div className="text-xs text-cream-200/65">{track.subtitle}</div>
                        </div>

                        <div className="flex items-center gap-2">
                          <audio
                            controls
                            preload="none"
                            src={track.url}
                            className="h-8 w-44 sm:w-56"
                          />
                          <button
                            type="button"
                            onClick={() =>
                              onDraftChange({
                                ...draftConfig,
                                music: { ...draftConfig.music, activeTrackId: track.id },
                              })
                            }
                            className={`px-4 py-2 rounded-xl text-xs font-bold ${
                              isSelected
                                ? 'bg-gold-400 text-[#1b050b]'
                                : 'bg-obsidian-800 text-gold-200 hover:bg-crimson-800'
                            }`}
                          >
                            {isSelected ? 'آهنگ فعال ✓' : 'انتخاب این آهنگ'}
                          </button>

                          {track.isCustom && (
                            <button
                              type="button"
                              onClick={() => {
                                const filtered = draftConfig.music.tracks.filter(
                                  (t) => t.id !== track.id
                                );
                                onDraftChange({
                                  ...draftConfig,
                                  music: {
                                    ...draftConfig.music,
                                    tracks: filtered,
                                    activeTrackId:
                                      isSelected && filtered[0]
                                        ? filtered[0].id
                                        : draftConfig.music.activeTrackId,
                                  },
                                });
                              }}
                              className="p-2 rounded-xl bg-rose-950 text-rose-300"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Add Custom MP3/WAV */}
              <div className="luxury-glass rounded-3xl p-6 space-y-4 border border-gold-400/35">
                <h4 className="text-sm sm:text-base font-extrabold text-gold-gradient">
                  افزودن آهنگ دلخواه (آپلود فایل MP3/WAV یا لینک مستقیم)
                </h4>
                <div className="grid grid-cols-1 sm:grid-cols-12 gap-3 items-end">
                  <div className="sm:col-span-4">
                    <label className="block text-xs text-gold-200 mb-1">نام آهنگ</label>
                    <input
                      type="text"
                      value={newTrackTitle}
                      onChange={(e) => setNewTrackTitle(e.target.value)}
                      placeholder="مثلاً: آهنگ مورد علاقه مامان"
                      className="w-full px-3 py-2.5 rounded-xl bg-obsidian-950 border border-gold-500/30 text-xs"
                    />
                  </div>
                  <div className="sm:col-span-5">
                    <label className="block text-xs text-gold-200 mb-1">
                      آدرس فایل صوتی یا آپلود از دستگاه
                    </label>
                    <div className="flex gap-2">
                      <input
                        type="text"
                        value={newTrackUrl}
                        onChange={(e) => setNewTrackUrl(e.target.value)}
                        placeholder="https://...mp3"
                        className="flex-1 px-3 py-2.5 rounded-xl bg-obsidian-950 border border-gold-500/30 text-xs"
                      />
                      <label className="shrink-0 px-3.5 py-2.5 rounded-xl bg-crimson-800 hover:bg-crimson-700 text-gold-100 text-xs font-bold cursor-pointer flex items-center gap-1.5">
                        <CloudUpload className="w-4 h-4" />
                        <span>
                          {uploadingKey === 'new-audio' ? 'در حال آپلود...' : 'آپلود فایل صوتی'}
                        </span>
                        <input
                          type="file"
                          accept="audio/*"
                          className="hidden"
                          onChange={(e) =>
                            handleFileUpload(
                              e.target.files?.[0],
                              'audio',
                              'new-audio',
                              (url) => setNewTrackUrl(url)
                            )
                          }
                        />
                      </label>
                    </div>
                  </div>
                  <div className="sm:col-span-3">
                    <button
                      type="button"
                      onClick={addCustomMusicTrack}
                      className="w-full py-2.5 rounded-xl font-bold text-xs text-[#1c050c] bg-gold-400 hover:bg-gold-300"
                    >
                      افزودن به لیست پخش
                    </button>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* TAB 6: SECTION ORDER, SECURITY & BACKUP */}
          {activeTab === 'layout' && (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
              <div className="lg:col-span-7 luxury-glass rounded-3xl p-6 space-y-4">
                <h3 className="text-base sm:text-lg font-extrabold text-gold-gradient">
                  تنظیم ترتیب و نمایش بخش‌های سایت
                </h3>
                <p className="text-xs text-cream-200/70">
                  با دکمه‌های بالا و پایین ترتیب قرارگیری بخش‌ها را تغییر دهید یا نمایش هر بخش را فعال/غیرفعال کنید.
                </p>

                <div className="space-y-2.5">
                  {draftConfig.sectionOrder.map((sec, idx) => (
                    <div
                      key={sec.id}
                      className="p-3.5 rounded-2xl bg-obsidian-950/85 border border-gold-500/25 flex items-center justify-between gap-3"
                    >
                      <div className="flex items-center gap-3">
                        <span className="w-7 h-7 rounded-lg bg-crimson-900/80 text-gold-200 text-xs font-bold flex items-center justify-center">
                          {idx + 1}
                        </span>
                        <span
                          className={`text-sm font-semibold ${
                            sec.enabled ? 'text-cream-50' : 'text-cream-200/40 line-through'
                          }`}
                        >
                          {sec.label}
                        </span>
                      </div>

                      <div className="flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => moveSectionOrder(idx, -1)}
                          disabled={idx === 0}
                          className="p-2 rounded-lg bg-obsidian-900 text-gold-200 disabled:opacity-30 hover:bg-crimson-900"
                        >
                          <ArrowUp className="w-4 h-4" />
                        </button>
                        <button
                          type="button"
                          onClick={() => moveSectionOrder(idx, 1)}
                          disabled={idx === draftConfig.sectionOrder.length - 1}
                          className="p-2 rounded-lg bg-obsidian-900 text-gold-200 disabled:opacity-30 hover:bg-crimson-900"
                        >
                          <ArrowDown className="w-4 h-4" />
                        </button>
                        <button
                          type="button"
                          onClick={() => toggleSectionEnabled(idx)}
                          className={`px-3 py-1.5 rounded-lg text-xs font-bold flex items-center gap-1 ${
                            sec.enabled
                              ? 'bg-emerald-950/80 text-emerald-200 border border-emerald-500/30'
                              : 'bg-obsidian-800 text-cream-200/60'
                          }`}
                        >
                          {sec.enabled ? (
                            <>
                              <Eye className="w-3.5 h-3.5" /> فعال
                            </>
                          ) : (
                            <>
                              <EyeOff className="w-3.5 h-3.5" /> مخفی
                            </>
                          )}
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Security & Reset */}
              <div className="lg:col-span-5 space-y-6">
                <div className="luxury-glass rounded-3xl p-6 space-y-4">
                  <h3 className="text-base font-extrabold text-gold-gradient">
                    تغییر رمز عبور پنل مدیریت
                  </h3>
                  <input
                    type="password"
                    value={newAdminPin}
                    onChange={(e) => setNewAdminPin(e.target.value)}
                    placeholder="رمز عبور جدید (حداقل ۳ کاراکتر)..."
                    className="w-full px-3.5 py-2.5 rounded-xl bg-obsidian-950 border border-gold-500/30 text-xs"
                  />
                  <button
                    type="button"
                    onClick={async () => {
                      if (newAdminPin.trim().length < 3) {
                        showNotice('رمز جدید باید حداقل ۳ کاراکتر باشد.', 'warn');
                        return;
                      }
                      await updateAdminPassword(newAdminPin);
                      setNewAdminPin('');
                      showNotice('رمز عبور پنل مدیریت با موفقیت تغییر یافت 🔒');
                    }}
                    className="w-full py-2.5 rounded-xl font-bold text-xs text-[#1c050c] bg-gold-400 hover:bg-gold-300"
                  >
                    به‌روزرسانی رمز عبور
                  </button>
                </div>

                <div className="luxury-glass rounded-3xl p-6 space-y-4 border border-rose-500/25">
                  <h3 className="text-base font-extrabold text-gold-200">
                    بازگردانی به محتوای اولیه
                  </h3>
                  <p className="text-xs text-cream-200/70 leading-relaxed">
                    در صورت نیاز می‌توانید تمام تنظیمات پیش‌فرض را به پیش‌نویس برگردانید و سپس ذخیره کنید.
                  </p>
                  <button
                    type="button"
                    onClick={() => {
                      onDraftChange(structuredClone(DEFAULT_SITE_CONFIG));
                      showNotice('تنظیمات اولیه در پیش‌نویس بارگذاری شد.');
                    }}
                    className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-bold bg-crimson-950 border border-gold-500/30 text-gold-200 hover:bg-crimson-900"
                  >
                    <RotateCcw className="w-4 h-4" />
                    <span>بازنشانی پیش‌نویس به حالت اولیه</span>
                  </button>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
