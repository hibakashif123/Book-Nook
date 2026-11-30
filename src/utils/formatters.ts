export function generateId(): string {
  return Date.now().toString(36) + Math.random().toString(36).slice(2);
}

export function formatDate(dateStr?: string): string {
  if (!dateStr) return '—';
  const parts = dateStr.split('-');
  return parts.length === 3 ? `${parts[2]}/${parts[1]}/${parts[0].slice(2)}` : dateStr;
}

export function extractYear(dateStr?: string): string | null {
  return dateStr ? dateStr.split('-')[0] : null;
}

export function topValue<T extends object>(arr: T[], field: keyof T): string {
  const counts: Record<string, number> = {};
  for (const item of arr) {
    const val = item[field];
    if (typeof val === 'string' && val.trim()) {
      counts[val] = (counts[val] || 0) + 1;
    }
  }
  const entries = Object.entries(counts).sort((a, b) => b[1] - a[1]);
  return entries.length > 0 ? entries[0][0] : '—';
}

export function getStatusTone(status: string): {
  bg: string;
  text: string;
  border: string;
} {
  switch (status) {
    case 'Finished':
      return {
        bg: 'rgba(45, 107, 69, 0.22)',
        text: 'var(--gnl)',
        border: 'rgba(74, 158, 106, 0.45)',
      };
    case 'Started':
      return {
        bg: 'rgba(43, 98, 176, 0.22)',
        text: 'var(--blu)',
        border: 'rgba(75, 139, 194, 0.45)',
      };
    case 'Not Finished':
      return {
        bg: 'rgba(184, 50, 50, 0.2)',
        text: 'var(--red)',
        border: 'rgba(201, 76, 76, 0.45)',
      };
    case 'DNF':
      return {
        bg: 'rgba(184, 139, 61, 0.22)',
        text: 'var(--gld)',
        border: 'rgba(184, 139, 61, 0.45)',
      };
    default:
      return {
        bg: 'rgba(120, 80, 180, 0.2)',
        text: 'var(--gldi)',
        border: 'rgba(130, 90, 190, 0.45)',
      };
  }
}

export const SPINE_COLORS = [
  '#8b4513',
  '#556b2f',
  '#4a235a',
  '#1a3a5c',
  '#5c2a1a',
  '#2a5c3a',
  '#5c4a1a',
  '#3a1a5c',
  '#1a4a3a',
  '#5c1a3a',
];

export function getHdCoverUrl(url?: string): string | undefined {
  if (!url) return undefined;
  const trimmed = url.trim();
  if (!trimmed) return undefined;

  // Open Library: upgrade -S.jpg or -M.jpg to -L.jpg
  if (trimmed.includes('covers.openlibrary.org')) {
    return trimmed.replace(/-(S|M)(\.(?:jpg|jpeg|png|webp))(\?.*)?$/i, '-L$2$3');
  }

  // Google Books: upgrade zoom=1 or zoom=5 to zoom=3 and remove curled edge
  if (trimmed.includes('books.google.') || trimmed.includes('googleusercontent.com')) {
    return trimmed
      .replace(/([?&]zoom=)[15](?=&|$)/i, '$13')
      .replace(/&edge=curl/gi, '')
      .replace(/([?&]w=)\d+/i, '$1800');
  }

  // Amazon / Goodreads thumbnails: upgrade small size suffixes to high-res
  if (trimmed.includes('media-amazon.com') || trimmed.includes('images-na.ssl-images-amazon.com') || trimmed.includes('gr-assets.com')) {
    return trimmed.replace(/\._S[XY]\d+_\./i, '._SL800_.').replace(/\._AC_U[XY]\d+_\./i, '._AC_SL800_.');
  }

  return trimmed;
}

export function resolveShelfIndex(
  book: { shelf?: number },
  index: number,
  totalBooks: number
): number {
  if (typeof book.shelf === 'number' && Number.isFinite(book.shelf) && book.shelf >= 0) {
    return Math.floor(book.shelf);
  }
  const perShelf = totalBooks <= 9 ? 3 : totalBooks <= 18 ? 6 : 8;
  return Math.floor(index / perShelf);
}
