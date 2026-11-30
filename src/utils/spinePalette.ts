import { SearchBookResult } from '../types';

export interface SpinePalette {
  bg: string;
  topBg: string;
  bottomBg: string;
  accent: string;
  ink: string;
  plateBg: string;
}

const SPINE_CACHE_KEY = 'booktracker_spine_cache_v2';

const memoryCache = new Map<string, SpinePalette>();
const inFlightExtractions = new Map<string, Promise<SpinePalette | null>>();

function parseHexRgb(hex: string): [number, number, number] | null {
  const clean = hex.trim().replace(/^#/, '');
  if (clean.length === 3) {
    const r = parseInt(clean[0] + clean[0], 16);
    const g = parseInt(clean[1] + clean[1], 16);
    const b = parseInt(clean[2] + clean[2], 16);
    if (Number.isNaN(r) || Number.isNaN(g) || Number.isNaN(b)) return null;
    return [r, g, b];
  }
  if (clean.length === 6) {
    const r = parseInt(clean.slice(0, 2), 16);
    const g = parseInt(clean.slice(2, 4), 16);
    const b = parseInt(clean.slice(4, 6), 16);
    if (Number.isNaN(r) || Number.isNaN(g) || Number.isNaN(b)) return null;
    return [r, g, b];
  }
  return null;
}

export function hexToRgba(hex: string, alpha: number): string {
  const rgb = parseHexRgb(hex);
  if (!rgb) return `rgba(201, 153, 58, ${alpha})`;
  return `rgba(${rgb[0]}, ${rgb[1]}, ${rgb[2]}, ${alpha})`;
}

export function buildFallbackPalette(baseHex: string): SpinePalette {
  const rgb = parseHexRgb(baseHex) || [92, 58, 30];
  const topBg = adjustBrightness(rgb[0], rgb[1], rgb[2], 1.18);
  const bottomBg = adjustBrightness(rgb[0], rgb[1], rgb[2], 0.72);
  const lum = relativeLuminance(rgb[0], rgb[1], rgb[2]);
  const isLight = lum > 0.42;
  return {
    bg: rgbToHex(rgb[0], rgb[1], rgb[2]),
    topBg,
    bottomBg,
    accent: isLight ? '#6b471b' : '#e5c176',
    ink: isLight ? '#1c140d' : '#fbf2de',
    plateBg: adjustBrightness(rgb[0], rgb[1], rgb[2], isLight ? 0.8 : 0.62),
  };
}

function loadCacheFromStorage(): Record<string, SpinePalette> {
  try {
    const raw = localStorage.getItem(SPINE_CACHE_KEY);
    return raw ? (JSON.parse(raw) as Record<string, SpinePalette>) : {};
  } catch {
    return {};
  }
}

function saveToCacheStorage(url: string, palette: SpinePalette): void {
  try {
    const existing = loadCacheFromStorage();
    existing[url] = palette;
    localStorage.setItem(SPINE_CACHE_KEY, JSON.stringify(existing));
  } catch {
    // ignore quota errors
  }
}

export function getCachedSpinePalette(coverUrl?: string): SpinePalette | null {
  if (!coverUrl) return null;
  const trimmed = coverUrl.trim();
  if (!trimmed) return null;
  const mem = memoryCache.get(trimmed);
  if (mem) return mem;
  const stored = loadCacheFromStorage()[trimmed];
  if (stored) {
    memoryCache.set(trimmed, stored);
    return stored;
  }
  return null;
}

function rgbToHex(r: number, g: number, b: number): string {
  const clamp = (n: number) => Math.max(0, Math.min(255, Math.round(n)));
  return (
    '#' +
    [clamp(r), clamp(g), clamp(b)]
      .map((v) => v.toString(16).padStart(2, '0'))
      .join('')
  );
}

function relativeLuminance(r: number, g: number, b: number): number {
  const channel = (v: number) => {
    const s = v / 255;
    return s <= 0.03928 ? s / 12.92 : Math.pow((s + 0.055) / 1.055, 2.4);
  };
  return 0.2126 * channel(r) + 0.7152 * channel(g) + 0.0722 * channel(b);
}

function adjustBrightness(r: number, g: number, b: number, factor: number): string {
  return rgbToHex(r * factor, g * factor, b * factor);
}

function contrastRatio(l1: number, l2: number): number {
  const lighter = Math.max(l1, l2);
  const darker = Math.min(l1, l2);
  return (lighter + 0.05) / (darker + 0.05);
}

interface ColorBucket {
  weight: number;
  rSum: number;
  gSum: number;
  bSum: number;
}

function extractDominantColor(
  data: Uint8ClampedArray,
  width: number,
  x0: number,
  x1: number,
  y0: number,
  y1: number
): [number, number, number] {
  const buckets = new Map<string, ColorBucket>();

  for (let y = y0; y < y1; y++) {
    for (let x = x0; x < x1; x++) {
      const idx = (y * width + x) * 4;
      if (data[idx + 3] < 160) continue;

      const r = data[idx];
      const g = data[idx + 1];
      const b = data[idx + 2];

      // Quantize to 24-step color bins to avoid averaging into muddy gray
      const qr = Math.floor(r / 24);
      const qg = Math.floor(g / 24);
      const qb = Math.floor(b / 24);
      const key = `${qr},${qg},${qb}`;

      const max = Math.max(r, g, b);
      const min = Math.min(r, g, b);
      const sat = max === 0 ? 0 : (max - min) / max;

      // Strongly weight left binding edge (x < 10) and vibrant/solid cover colors over pure white margins
      const isLeftEdge = x < 10 ? 2.4 : 1;
      const isNearWhiteMargin = r > 242 && g > 242 && b > 242 && (x < 2 || x >= width - 2);
      const marginWeight = isNearWhiteMargin ? 0.15 : 1;
      const weight = (1 + sat * 1.4) * isLeftEdge * marginWeight;

      const existing = buckets.get(key);
      if (existing) {
        existing.weight += weight;
        existing.rSum += r * weight;
        existing.gSum += g * weight;
        existing.bSum += b * weight;
      } else {
        buckets.set(key, {
          weight,
          rSum: r * weight,
          gSum: g * weight,
          bSum: b * weight,
        });
      }
    }
  }

  let best: ColorBucket | null = null;
  for (const bucket of buckets.values()) {
    if (!best || bucket.weight > best.weight) {
      best = bucket;
    }
  }

  if (!best || best.weight === 0) return [58, 40, 22];
  return [best.rSum / best.weight, best.gSum / best.weight, best.bSum / best.weight];
}

function findAccentColor(
  data: Uint8ClampedArray,
  baseLum: number
): [number, number, number] | null {
  let bestScore = -1;
  let bestRgb: [number, number, number] | null = null;

  for (let i = 0; i < data.length; i += 12) {
    if (data[i + 3] < 180) continue;
    const r = data[i];
    const g = data[i + 1];
    const b = data[i + 2];
    const max = Math.max(r, g, b);
    const min = Math.min(r, g, b);
    const saturation = max === 0 ? 0 : (max - min) / max;
    const lum = relativeLuminance(r, g, b);
    const contrast = contrastRatio(baseLum, lum);

    if (contrast < 2.4) continue;
    const score = saturation * 2.5 + contrast * 0.65;
    if (score > bestScore) {
      bestScore = score;
      bestRgb = [r, g, b];
    }
  }

  return bestRgb;
}

function isStandaloneProtocol(): boolean {
  return typeof window !== 'undefined' && window.location.protocol === 'file:';
}

function normalizeGoogleCover(url?: string): string {
  if (!url) return '';
  return url
    .replace(/^http:\/\//i, 'https://')
    .replace(/([?&]zoom=)[15](?=&|$)/i, '$12')
    .replace(/&edge=curl/gi, '');
}

async function searchGoogleBooksDirect(query: string): Promise<SearchBookResult[]> {
  try {
    const url = `https://www.googleapis.com/books/v1/volumes?q=${encodeURIComponent(query)}&maxResults=8`;
    const resp = await fetch(url, { signal: AbortSignal.timeout(6000) });
    if (!resp.ok) return [];
    const data = (await resp.json()) as {
      items?: Array<{
        volumeInfo?: {
          title?: string;
          authors?: string[];
          categories?: string[];
          pageCount?: number;
          publisher?: string;
          publishedDate?: string;
          imageLinks?: {
            thumbnail?: string;
            smallThumbnail?: string;
          };
        };
      }>;
    };
    const results: SearchBookResult[] = [];
    for (const item of data.items || []) {
      const info = item.volumeInfo;
      if (!info?.title) continue;
      const rawThumb = info.imageLinks?.thumbnail || info.imageLinks?.smallThumbnail || '';
      results.push({
        source: 'google',
        title: info.title,
        author: (info.authors || []).join(', '),
        genre: info.categories?.[0] || '',
        pages: Number(info.pageCount) || 0,
        publisher: info.publisher || '',
        coverUrl: normalizeGoogleCover(rawThumb),
        publishedYear: info.publishedDate ? info.publishedDate.slice(0, 4) : '',
      });
    }
    return results;
  } catch {
    return [];
  }
}

async function searchOpenLibraryDirect(query: string): Promise<SearchBookResult[]> {
  try {
    const url = `https://openlibrary.org/search.json?q=${encodeURIComponent(query)}&limit=8&fields=title,author_name,subject,number_of_pages_median,publisher,cover_i,first_publish_year`;
    const resp = await fetch(url, { signal: AbortSignal.timeout(6000) });
    if (!resp.ok) return [];
    const data = (await resp.json()) as {
      docs?: Array<{
        title?: string;
        author_name?: string[];
        subject?: string[];
        number_of_pages_median?: number;
        publisher?: string[];
        cover_i?: number;
        first_publish_year?: number;
      }>;
    };
    const results: SearchBookResult[] = [];
    for (const doc of data.docs || []) {
      if (!doc.title) continue;
      results.push({
        source: 'openlibrary',
        title: doc.title,
        author: (doc.author_name || []).slice(0, 2).join(', '),
        genre: doc.subject?.[0] || '',
        pages: Number(doc.number_of_pages_median) || 0,
        publisher: doc.publisher?.[0] || '',
        coverUrl: doc.cover_i ? `https://covers.openlibrary.org/b/id/${doc.cover_i}-L.jpg` : '',
        publishedYear: doc.first_publish_year ? String(doc.first_publish_year) : '',
      });
    }
    return results;
  } catch {
    return [];
  }
}

export async function extractSpinePaletteFromCover(coverUrl: string): Promise<SpinePalette | null> {
  const trimmed = coverUrl.trim();
  if (!trimmed) return null;

  const cached = getCachedSpinePalette(trimmed);
  if (cached) return cached;

  const existingPromise = inFlightExtractions.get(trimmed);
  if (existingPromise) return existingPromise;

  const isLocalData = trimmed.startsWith('data:') || trimmed.startsWith('blob:');
  const canUseProxy = !isLocalData && !isStandaloneProtocol();
  const primarySrc = canUseProxy
    ? `/api/books/cover?url=${encodeURIComponent(trimmed)}`
    : trimmed;

  const promise = new Promise<SpinePalette | null>((resolve) => {
    let triedDirect = !canUseProxy;
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => {
      try {
        const w = 48;
        const h = 72;
        const canvas = document.createElement('canvas');
        canvas.width = w;
        canvas.height = h;
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          resolve(null);
          return;
        }
        ctx.drawImage(img, 0, 0, w, h);
        const { data } = ctx.getImageData(0, 0, w, h);

        // Dominant color across the cover (with strong left-edge weighting) + top/bottom edge bands
        const [midR, midG, midB] = extractDominantColor(data, w, 1, w - 1, 3, h - 3);
        const [topR, topG, topB] = extractDominantColor(data, w, 1, Math.floor(w * 0.45), 2, Math.floor(h * 0.34));
        const [botR, botG, botB] = extractDominantColor(data, w, 1, Math.floor(w * 0.45), Math.floor(h * 0.66), h - 2);

        const bg = rgbToHex(midR, midG, midB);
        const topBg = rgbToHex(topR * 0.45 + midR * 0.55, topG * 0.45 + midG * 0.55, topB * 0.45 + midB * 0.55);
        const bottomBg = rgbToHex(botR * 0.45 + midR * 0.55, botG * 0.45 + midG * 0.55, botB * 0.45 + midB * 0.55);
        const midLum = relativeLuminance(midR, midG, midB);

        const isLightSpine = midLum > 0.42;
        const ink = isLightSpine ? '#1c140d' : '#fbf2de';
        const plateBg = isLightSpine
          ? adjustBrightness(midR, midG, midB, 0.8)
          : adjustBrightness(midR, midG, midB, 0.62);

        const accentRgb = findAccentColor(data, midLum);
        const accent = accentRgb
          ? rgbToHex(accentRgb[0], accentRgb[1], accentRgb[2])
          : isLightSpine
            ? '#6b471b'
            : '#e5c176';

        const palette: SpinePalette = {
          bg,
          topBg,
          bottomBg,
          accent,
          ink,
          plateBg,
        };
        memoryCache.set(trimmed, palette);
        saveToCacheStorage(trimmed, palette);
        resolve(palette);
      } catch {
        resolve(null);
      }
    };
    img.onerror = () => {
      if (!triedDirect && typeof navigator !== 'undefined' && navigator.onLine !== false) {
        triedDirect = true;
        img.src = trimmed;
      } else {
        resolve(null);
      }
    };

    if (!isLocalData && typeof navigator !== 'undefined' && navigator.onLine === false) {
      resolve(null);
      return;
    }

    img.src = primarySrc;
  }).finally(() => {
    inFlightExtractions.delete(trimmed);
  });

  inFlightExtractions.set(trimmed, promise);
  return promise;
}

export async function searchBooksOnline(query: string): Promise<SearchBookResult[]> {
  const trimmed = query.trim();
  if (!trimmed) return [];
  if (typeof navigator !== 'undefined' && navigator.onLine === false) return [];

  if (!isStandaloneProtocol()) {
    try {
      const resp = await fetch(`/api/books/search?q=${encodeURIComponent(trimmed)}`, {
        signal: AbortSignal.timeout(6000),
      });
      if (resp.ok) {
        const data = (await resp.json()) as { results?: SearchBookResult[] };
        if (Array.isArray(data.results)) return data.results;
      }
    } catch {
      // Fall back to direct public API calls when server.ts is not running
    }
  }

  const [googleResults, openLibResults] = await Promise.all([
    searchGoogleBooksDirect(trimmed),
    searchOpenLibraryDirect(trimmed),
  ]);

  const seen = new Set<string>();
  const combined: SearchBookResult[] = [];
  for (const item of [...googleResults, ...openLibResults]) {
    const key = `${item.title.toLowerCase()}::${item.author.toLowerCase()}`;
    if (seen.has(key)) continue;
    seen.add(key);
    combined.push(item);
    if (combined.length >= 10) break;
  }

  return combined;
}
