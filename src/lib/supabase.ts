import { createClient } from '@supabase/supabase-js';
import { DEFAULT_SITE_CONFIG } from '../data/defaultConfig';
import { SiteConfig } from '../types/site';

const SUPABASE_URL =
  import.meta.env.VITE_SUPABASE_URL || 'https://xrpwyragoojiskhbzvkx.supabase.co';
const SUPABASE_ANON_KEY =
  import.meta.env.VITE_SUPABASE_ANON_KEY ||
  'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InhycHd5cmFnb29qaXNraGJ6dmt4Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3OTUzNDM0NTYsImV4cCI6MjExMDkxOTQ1Nn0.EGQoFPQsubSIVwkCrm6CSkiNe3gZOr-1BKWzU_j5y_A';

export const supabase = createClient(SUPABASE_URL, SUPABASE_ANON_KEY);

const LOCAL_STORAGE_KEY = 'formom_site_config_v2';
const LOCAL_PIN_KEY = 'formom_admin_pin_v1';

function mergeWithDefaults(partial: Partial<SiteConfig> | null | undefined): SiteConfig {
  if (!partial || typeof partial !== 'object') {
    return structuredClone(DEFAULT_SITE_CONFIG);
  }
  return {
    ...DEFAULT_SITE_CONFIG,
    ...partial,
    portal: { ...DEFAULT_SITE_CONFIG.portal, ...(partial.portal || {}) },
    hero: { ...DEFAULT_SITE_CONFIG.hero, ...(partial.hero || {}) },
    gallery: {
      ...DEFAULT_SITE_CONFIG.gallery,
      ...(partial.gallery || {}),
      items: Array.isArray(partial.gallery?.items)
        ? partial.gallery.items
        : DEFAULT_SITE_CONFIG.gallery.items,
    },
    letter: { ...DEFAULT_SITE_CONFIG.letter, ...(partial.letter || {}) },
    rose: { ...DEFAULT_SITE_CONFIG.rose, ...(partial.rose || {}) },
    memories: {
      ...DEFAULT_SITE_CONFIG.memories,
      ...(partial.memories || {}),
      items: Array.isArray(partial.memories?.items)
        ? partial.memories.items
        : DEFAULT_SITE_CONFIG.memories.items,
    },
    finale: { ...DEFAULT_SITE_CONFIG.finale, ...(partial.finale || {}) },
    music: {
      ...DEFAULT_SITE_CONFIG.music,
      ...(partial.music || {}),
      tracks:
        Array.isArray(partial.music?.tracks) && partial.music.tracks.length > 0
          ? partial.music.tracks
          : DEFAULT_SITE_CONFIG.music.tracks,
    },
    sectionOrder:
      Array.isArray(partial.sectionOrder) && partial.sectionOrder.length > 0
        ? partial.sectionOrder
        : DEFAULT_SITE_CONFIG.sectionOrder,
  };
}

export async function loadPersistedSiteConfig(): Promise<{
  config: SiteConfig;
  source: 'cloud' | 'local' | 'default';
}> {
  try {
    const { data, error } = await supabase
      .from('formom_site_state')
      .select('config, admin_pin')
      .eq('id', 'main')
      .maybeSingle();

    if (!error && data?.config) {
      const merged = mergeWithDefaults(data.config as Partial<SiteConfig>);
      try {
        localStorage.setItem(LOCAL_STORAGE_KEY, JSON.stringify(merged));
        if (data.admin_pin) {
          localStorage.setItem(LOCAL_PIN_KEY, data.admin_pin);
        }
      } catch {
        // Ignore quota errors
      }
      return { config: merged, source: 'cloud' };
    }

    if (!error && !data) {
      // Seed cloud database on first visit so cloud row exists immediately
      await supabase.from('formom_site_state').upsert({
        id: 'main',
        config: DEFAULT_SITE_CONFIG,
        admin_pin: 'formom',
        updated_at: new Date().toISOString(),
      });
    }
  } catch {
    // Offline fallback below
  }

  try {
    const raw = localStorage.getItem(LOCAL_STORAGE_KEY);
    if (raw) {
      return { config: mergeWithDefaults(JSON.parse(raw)), source: 'local' };
    }
  } catch {
    // Ignore parse error
  }

  return { config: structuredClone(DEFAULT_SITE_CONFIG), source: 'default' };
}

export async function savePersistedSiteConfig(
  config: SiteConfig
): Promise<{ syncedToCloud: boolean; errorMessage?: string }> {
  try {
    localStorage.setItem(LOCAL_STORAGE_KEY, JSON.stringify(config));
  } catch {
    // Ignore local storage quota
  }

  try {
    const currentPin = localStorage.getItem(LOCAL_PIN_KEY) || 'formom';
    const { error } = await supabase.from('formom_site_state').upsert({
      id: 'main',
      config,
      admin_pin: currentPin,
      updated_at: new Date().toISOString(),
    });

    if (error) {
      return { syncedToCloud: false, errorMessage: error.message };
    }
    return { syncedToCloud: true };
  } catch (err) {
    return {
      syncedToCloud: false,
      errorMessage: err instanceof Error ? err.message : 'خطا در اتصال ابری',
    };
  }
}

export async function verifyAdminPassword(input: string): Promise<boolean> {
  const trimmed = input.trim();
  if (!trimmed) return false;

  try {
    const { data, error } = await supabase
      .from('formom_site_state')
      .select('admin_pin')
      .eq('id', 'main')
      .maybeSingle();

    if (!error && data?.admin_pin) {
      localStorage.setItem(LOCAL_PIN_KEY, data.admin_pin);
      if (data.admin_pin === 'formom' && (trimmed === 'formom' || trimmed === '1404')) {
        return true;
      }
      return trimmed === data.admin_pin;
    }
  } catch {
    // Fallback to local
  }

  const savedPin = localStorage.getItem(LOCAL_PIN_KEY) || 'formom';
  if (savedPin === 'formom' && (trimmed === 'formom' || trimmed === '1404')) {
    return true;
  }
  return trimmed === savedPin;
}

export async function updateAdminPassword(newPin: string): Promise<boolean> {
  const clean = newPin.trim();
  if (clean.length < 3) return false;
  localStorage.setItem(LOCAL_PIN_KEY, clean);

  try {
    const { error } = await supabase
      .from('formom_site_state')
      .update({ admin_pin: clean, updated_at: new Date().toISOString() })
      .eq('id', 'main');
    return !error;
  } catch {
    return false;
  }
}

async function compressImageIfNeeded(file: File): Promise<Blob> {
  if (!file.type.startsWith('image/') || file.size < 900 * 1024) {
    return file;
  }
  return new Promise((resolve) => {
    const img = new Image();
    const objectUrl = URL.createObjectURL(file);
    img.onload = () => {
      URL.revokeObjectURL(objectUrl);
      const maxDim = 1600;
      let { width, height } = img;
      if (width > maxDim || height > maxDim) {
        const ratio = Math.min(maxDim / width, maxDim / height);
        width = Math.round(width * ratio);
        height = Math.round(height * ratio);
      }
      const canvas = document.createElement('canvas');
      canvas.width = width;
      canvas.height = height;
      const ctx = canvas.getContext('2d');
      if (!ctx) {
        resolve(file);
        return;
      }
      ctx.drawImage(img, 0, 0, width, height);
      canvas.toBlob(
        (blob) => {
          resolve(blob || file);
        },
        'image/jpeg',
        0.86
      );
    };
    img.onerror = () => {
      URL.revokeObjectURL(objectUrl);
      resolve(file);
    };
    img.src = objectUrl;
  });
}

export async function uploadAssetToCloud(
  file: File,
  folder: 'photos' | 'audio'
): Promise<string> {
  const ext = (file.name.split('.').pop() || (folder === 'photos' ? 'jpg' : 'mp3'))
    .toLowerCase()
    .replace(/[^a-z0-9]/g, '');
  const safePath = `${folder}/${Date.now()}-${Math.random().toString(36).slice(2, 8)}.${ext}`;

  try {
    const payload: Blob = folder === 'photos' ? await compressImageIfNeeded(file) : file;
    const contentType = folder === 'photos' && payload !== file ? 'image/jpeg' : file.type;

    const { error } = await supabase.storage.from('formom-media').upload(safePath, payload, {
      cacheControl: '31536000',
      upsert: true,
      contentType,
    });

    if (!error) {
      const { data } = supabase.storage.from('formom-media').getPublicUrl(safePath);
      if (data?.publicUrl) {
        return data.publicUrl;
      }
    }
  } catch {
    // Fallback to data URL below
  }

  // Fallback to base64 data URL if cloud bucket upload fails
  const blobToRead = folder === 'photos' ? await compressImageIfNeeded(file) : file;
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result));
    reader.onerror = () => reject(new Error('خطا در خواندن فایل'));
    reader.readAsDataURL(blobToRead);
  });
}
