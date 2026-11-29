export type SectionId = 'hero' | 'gallery' | 'letter' | 'rose' | 'memories' | 'finale';

export interface SectionOrderItem {
  id: SectionId;
  label: string;
  enabled: boolean;
}

export interface GalleryItem {
  id: string;
  url: string;
  caption: string;
  dateLabel?: string;
}

export interface MemoryCardItem {
  id: string;
  imageUrl: string;
  date: string;
  title: string;
  quote: string;
}

export interface MusicTrack {
  id: string;
  title: string;
  subtitle: string;
  url: string;
  isCustom?: boolean;
}

export interface SiteConfig {
  projectName: string;
  portal: {
    subtitle: string;
    headline: string;
    buttonText: string;
    hintText: string;
  };
  hero: {
    badge: string;
    headline: string;
    subheadline: string;
    featuredImage: string;
    featuredCaption: string;
  };
  gallery: {
    badge: string;
    title: string;
    subtitle: string;
    items: GalleryItem[];
  };
  letter: {
    badge: string;
    sectionTitle: string;
    envelopeLabel: string;
    sealInitial: string;
    salutation: string;
    body: string;
    signature: string;
    typingSpeedMs: number;
  };
  rose: {
    badge: string;
    title: string;
    instructionBefore: string;
    quoteAfterBloom: string;
    subtextAfterBloom: string;
  };
  memories: {
    badge: string;
    title: string;
    subtitle: string;
    items: MemoryCardItem[];
  };
  finale: {
    badge: string;
    message: string;
    secondaryNote: string;
    celebrateButtonText: string;
    replayButtonText: string;
  };
  music: {
    activeTrackId: string;
    volume: number;
    autoplayOnEnter: boolean;
    tracks: MusicTrack[];
  };
  sectionOrder: SectionOrderItem[];
}
