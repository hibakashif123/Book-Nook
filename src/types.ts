export type PageId = 'dashboard' | 'tracker' | 'review' | 'wishlist' | 'tbr' | 'settings';

export type ThemeId = 'library' | 'midnight' | 'botanical' | 'velvet' | 'parchment';

export type FontId = 'classic' | 'editorial' | 'modern' | 'studio' | 'heritage' | 'minimal';

export type ShelfStyleId = 'wooden' | 'modern' | 'royal' | 'nordic' | 'industrial' | 'emerald';

export type PriorityLevel = 'High' | 'Medium' | 'Low';

export interface Book {
  id: string;
  title: string;
  author: string;
  genre: string;
  format: string;
  status: string;
  rating: number;
  spice: number;
  dnf: 'yes' | 'no';
  fav: 'yes' | 'no';
  startDate: string;
  finishDate: string;
  pages: number;
  currentPage?: number;
  cost: number;
  series: string;
  seriesNum: string;
  audioHours: number;
  coverUrl: string;
  publisher?: string;
  shelf?: number;
  summary: string;
  quote: string;
  moment: string;
  dateAdded: string;
}

export interface SearchBookResult {
  source: 'google' | 'openlibrary';
  title: string;
  author: string;
  genre: string;
  pages: number;
  publisher: string;
  coverUrl: string;
  publishedYear: string;
}

export interface WishlistItem {
  id: string;
  title: string;
  author: string;
  genre: string;
  format: string;
  priority: PriorityLevel;
  price: number;
  release: string;
  link: string;
  coverUrl: string;
  dateAdded: string;
}

export interface TbrItem {
  id: string;
  title: string;
  author: string;
  genre: string;
  format: string;
  price: number;
  coverUrl: string;
  dateAdded: string;
}

export interface ShelfFrameConfig {
  id: string;
  label: string;
  aspectWidth: number;
  aspectHeight: number;
  shape?: 'rect' | 'oval';
  frameColor: string;
  matColor: string;
}

export interface AppSettings {
  theme: ThemeId;
  font: FontId;
  shelfStyle: ShelfStyleId;
  framePhotos?: Record<string, string>;
  genres: string[];
  formats: string[];
  statuses: string[];
}

export interface BookTrackerDB {
  books: Book[];
  wishlist: WishlistItem[];
  tbr: TbrItem[];
  settings: AppSettings;
}

export interface ThemeOption {
  id: ThemeId;
  name: string;
  swatches: [string, string, string];
}

export interface FontOption {
  id: FontId;
  name: string;
  pairLabel: string;
  displayFamily: string;
  bodyFamily: string;
}

export interface ShelfStyleOption {
  id: ShelfStyleId;
  name: string;
  subtitle: string;
  nicheBg: string;
  crownBg: string;
  sideRailBg: string;
  plankTopBg: string;
  plankTopBorder: string;
  plankFrontBg: string;
  accentTrim?: string;
  plinthBg: string;
  swatchColors: [string, string, string];
}

export const STORAGE_KEY = 'booktracker_v3';

export const THEMES: ThemeOption[] = [
  { id: 'library', name: 'Dark Library', swatches: ['#1a1108', '#332510', '#c9993a'] },
  { id: 'midnight', name: 'Midnight Study', swatches: ['#0b111e', '#18243f', '#6ba4e8'] },
  { id: 'botanical', name: 'Botanical Room', swatches: ['#0c1a13', '#1a3427', '#7ec48e'] },
  { id: 'velvet', name: 'Velvet Salon', swatches: ['#190b14', '#34172b', '#df8ea8'] },
  { id: 'parchment', name: 'Warm Parchment', swatches: ['#f4ede0', '#fbf7ef', '#9a6b1f'] },
];

export const FONTS: FontOption[] = [
  {
    id: 'classic',
    name: 'Classic Library',
    pairLabel: 'Playfair Display · Lora',
    displayFamily: "'Playfair Display', Georgia, serif",
    bodyFamily: "'Lora', Georgia, serif",
  },
  {
    id: 'editorial',
    name: 'Editorial Serif',
    pairLabel: 'Cormorant · Source Serif',
    displayFamily: "'Cormorant Garamond', Georgia, serif",
    bodyFamily: "'Source Serif 4', Georgia, serif",
  },
  {
    id: 'modern',
    name: 'Modern Literary',
    pairLabel: 'Fraunces · Plus Jakarta',
    displayFamily: "'Fraunces', Georgia, serif",
    bodyFamily: "'Plus Jakarta Sans', system-ui, sans-serif",
  },
  {
    id: 'studio',
    name: 'Crisp Studio',
    pairLabel: 'Outfit · DM Sans',
    displayFamily: "'Outfit', system-ui, sans-serif",
    bodyFamily: "'DM Sans', system-ui, sans-serif",
  },
  {
    id: 'heritage',
    name: 'Heritage Press',
    pairLabel: 'Baskerville · Merriweather',
    displayFamily: "'Libre Baskerville', Georgia, serif",
    bodyFamily: "'Merriweather', Georgia, serif",
  },
  {
    id: 'minimal',
    name: 'Clean Minimal',
    pairLabel: 'Manrope · Public Sans',
    displayFamily: "'Manrope', system-ui, sans-serif",
    bodyFamily: "'Public Sans', system-ui, sans-serif",
  },
];

export const SHELF_STYLES: ShelfStyleOption[] = [
  {
    id: 'wooden',
    name: 'Wooden Shelves',
    subtitle: 'Warm oak & natural grain',
    nicheBg: 'var(--shelf-bg)',
    crownBg: 'linear-gradient(to bottom, #825227 0%, #633b18 65%, #46270c 100%)',
    sideRailBg: 'linear-gradient(to right, #4f2c11 0%, #75461e 48%, #3e210a 100%)',
    plankTopBg: 'linear-gradient(to bottom, #9b6a38 0%, #835428 65%, #6b411c 100%)',
    plankTopBorder: 'rgba(253, 230, 138, 0.22)',
    plankFrontBg:
      'repeating-linear-gradient(90deg, rgba(255,210,150,0.06) 0px, rgba(255,210,150,0.06) 14px, rgba(0,0,0,0.1) 14px, rgba(0,0,0,0.1) 28px), linear-gradient(to bottom, #73451d 0%, #553112 60%, #3a200a 100%)',
    plinthBg: 'linear-gradient(to bottom, #4b2b10, #2b1707)',
    swatchColors: ['#835428', '#553112', '#2b1707'],
  },
  {
    id: 'modern',
    name: 'Modern Slick',
    subtitle: 'Matte slate & brushed steel',
    nicheBg: 'linear-gradient(to bottom, #161920 0%, #1d212b 100%)',
    crownBg: 'linear-gradient(to bottom, #2f3542 0%, #20242d 100%)',
    sideRailBg: 'linear-gradient(to right, #1b1f27 0%, #2e3440 50%, #171a21 100%)',
    plankTopBg: 'linear-gradient(to bottom, #3b4252 0%, #2b303c 100%)',
    plankTopBorder: 'rgba(226, 232, 240, 0.25)',
    plankFrontBg: 'linear-gradient(to bottom, #262b36 0%, #1a1e26 70%, #11141a 100%)',
    accentTrim: 'rgba(203, 213, 225, 0.35)',
    plinthBg: 'linear-gradient(to bottom, #1e222b, #12151b)',
    swatchColors: ['#3b4252', '#1a1e26', '#cbd5e1'],
  },
  {
    id: 'royal',
    name: 'Old Royal',
    subtitle: 'Mahogany, crimson & gilt trim',
    nicheBg:
      'radial-gradient(circle at 50% 45%, rgba(88, 22, 30, 0.42) 0%, rgba(28, 9, 12, 0.92) 100%)',
    crownBg: 'linear-gradient(to bottom, #5c221b 0%, #3c130e 70%, #260a07 100%)',
    sideRailBg: 'linear-gradient(to right, #2e0e0b 0%, #561e18 48%, #240a08 100%)',
    plankTopBg: 'linear-gradient(to bottom, #6d2a22 0%, #4e1a14 70%, #38100c 100%)',
    plankTopBorder: 'rgba(235, 195, 105, 0.45)',
    plankFrontBg:
      'repeating-linear-gradient(90deg, rgba(240,198,110,0.05) 0px, rgba(240,198,110,0.05) 18px, rgba(0,0,0,0.14) 18px, rgba(0,0,0,0.14) 36px), linear-gradient(to bottom, #4b1812 0%, #310d09 65%, #1d0604 100%)',
    accentTrim: '#d8b15a',
    plinthBg: 'linear-gradient(to bottom, #3a110d, #1c0705)',
    swatchColors: ['#5c221b', '#d8b15a', '#3c0f16'],
  },
  {
    id: 'nordic',
    name: 'Nordic Birch',
    subtitle: 'Pale ash & sunlit linen',
    nicheBg: 'linear-gradient(to bottom, #ece3d2 0%, #dfd3be 100%)',
    crownBg: 'linear-gradient(to bottom, #d9c39f 0%, #c1a87f 100%)',
    sideRailBg: 'linear-gradient(to right, #b69b72 0%, #d8c29e 52%, #a88d65 100%)',
    plankTopBg: 'linear-gradient(to bottom, #ead9bc 0%, #d6be96 100%)',
    plankTopBorder: 'rgba(255, 255, 255, 0.55)',
    plankFrontBg:
      'repeating-linear-gradient(90deg, rgba(160,125,80,0.07) 0px, rgba(160,125,80,0.07) 16px, rgba(255,255,255,0.1) 16px, rgba(255,255,255,0.1) 32px), linear-gradient(to bottom, #cfb489 0%, #b7996c 70%, #9b7e54 100%)',
    plinthBg: 'linear-gradient(to bottom, #b7996c, #8e7249)',
    swatchColors: ['#ead9bc', '#cfb489', '#ece3d2'],
  },
  {
    id: 'industrial',
    name: 'Industrial Loft',
    subtitle: 'Reclaimed timber & forged iron',
    nicheBg: 'linear-gradient(to bottom, #191a1c 0%, #232428 100%)',
    crownBg: 'linear-gradient(to bottom, #303338 0%, #1d1f23 100%)',
    sideRailBg: 'linear-gradient(to right, #1b1d21 0%, #34383f 50%, #17191c 100%)',
    plankTopBg: 'linear-gradient(to bottom, #6e5540 0%, #523e2d 100%)',
    plankTopBorder: 'rgba(214, 180, 140, 0.2)',
    plankFrontBg:
      'repeating-linear-gradient(90deg, rgba(0,0,0,0.18) 0px, rgba(0,0,0,0.18) 10px, rgba(255,220,180,0.04) 10px, rgba(255,220,180,0.04) 22px), linear-gradient(to bottom, #4a3728 0%, #33251b 70%, #211811 100%)',
    accentTrim: '#474c54',
    plinthBg: 'linear-gradient(to bottom, #26292e, #15171a)',
    swatchColors: ['#523e2d', '#34383f', '#191a1c'],
  },
  {
    id: 'emerald',
    name: 'Botanical Brass',
    subtitle: 'Forest lacquer & aged brass',
    nicheBg: 'linear-gradient(to bottom, #0f2118 0%, #162e22 100%)',
    crownBg: 'linear-gradient(to bottom, #274f3b 0%, #183627 70%, #0f2419 100%)',
    sideRailBg: 'linear-gradient(to right, #11271c 0%, #244a37 50%, #0e2017 100%)',
    plankTopBg: 'linear-gradient(to bottom, #2c5942 0%, #1f4431 100%)',
    plankTopBorder: 'rgba(218, 178, 95, 0.35)',
    plankFrontBg: 'linear-gradient(to bottom, #1e4230 0%, #132d20 70%, #0b1c14 100%)',
    accentTrim: '#c99c43',
    plinthBg: 'linear-gradient(to bottom, #163324, #0c1d14)',
    swatchColors: ['#244a37', '#c99c43', '#0f2118'],
  },
];

export const DEFAULT_DB: BookTrackerDB = {
  books: [],
  wishlist: [],
  tbr: [],
  settings: {
    theme: 'library',
    font: 'classic',
    shelfStyle: 'wooden',
    framePhotos: {},
    genres: [
      'Romance',
      'Fantasy',
      'Mystery',
      'Thriller',
      'Science Fiction',
      'Non-Fiction',
      'Historical Fiction',
      'Contemporary',
      'Horror',
      'Biography',
      'Self-Help',
      'Young Adult',
    ],
    formats: ['Physical Book', 'Ebook', 'Kindle', 'Audiobook'],
    statuses: ['Finished', 'Started', 'Not Finished', 'DNF'],
  },
};
