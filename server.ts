import express from 'express';
import dns from 'dns/promises';
import net from 'net';
import path from 'path';
import { fileURLToPath } from 'url';
import { createServer as createViteServer } from 'vite';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const UPGRADE_HTTP_HOSTS = new Set([
  'books.google.com',
  'books.googleusercontent.com',
  'covers.openlibrary.org',
]);

const MAX_IMAGE_BYTES = 5 * 1024 * 1024;

function isPrivateOrReservedIp(ip: string): boolean {
  if (net.isIPv4(ip)) {
    const parts = ip.split('.').map(Number);
    const [a, b] = parts;
    if (a === 0 || a === 10 || a === 127) return true;
    if (a === 169 && b === 254) return true;
    if (a === 172 && b >= 16 && b <= 31) return true;
    if (a === 192 && b === 168) return true;
    if (a === 100 && b >= 64 && b <= 127) return true;
    if (a >= 224) return true;
    return false;
  }
  if (net.isIPv6(ip)) {
    const lower = ip.toLowerCase();
    if (lower === '::' || lower === '::1') return true;
    if (lower.startsWith('fc') || lower.startsWith('fd')) return true;
    if (lower.startsWith('fe8') || lower.startsWith('fe9') || lower.startsWith('fea') || lower.startsWith('feb')) return true;
    if (lower.startsWith('ff')) return true;
    if (lower.startsWith('::ffff:')) {
      return isPrivateOrReservedIp(lower.slice(7));
    }
    return false;
  }
  return true;
}

async function validatePublicImageUrl(rawUrl: string): Promise<URL | null> {
  try {
    const parsed = new URL(rawUrl);
    if (parsed.username || parsed.password) return null;
    if (parsed.protocol === 'http:' && UPGRADE_HTTP_HOSTS.has(parsed.hostname)) {
      parsed.protocol = 'https:';
    }
    if (parsed.protocol !== 'https:') return null;

    const host = parsed.hostname.toLowerCase();
    if (!host || host === 'localhost' || host.endsWith('.local') || host.endsWith('.internal')) {
      return null;
    }

    if (net.isIP(host)) {
      if (isPrivateOrReservedIp(host)) return null;
      return parsed;
    }

    const records = await dns.lookup(host, { all: true });
    if (!records.length) return null;
    for (const rec of records) {
      if (isPrivateOrReservedIp(rec.address)) return null;
    }

    return parsed;
  } catch {
    return null;
  }
}

function normalizeGoogleCover(url?: string): string {
  if (!url) return '';
  return url
    .replace(/^http:\/\//i, 'https://')
    .replace(/([?&]zoom=)[15](?=&|$)/i, '$12')
    .replace(/&edge=curl/gi, '');
}

interface SearchBookResult {
  source: 'google' | 'openlibrary';
  title: string;
  author: string;
  genre: string;
  pages: number;
  publisher: string;
  coverUrl: string;
  publishedYear: string;
}

async function searchGoogleBooks(query: string): Promise<SearchBookResult[]> {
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

async function searchOpenLibrary(query: string): Promise<SearchBookResult[]> {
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

async function fetchAllowlistedImage(initialUrl: URL): Promise<Response | null> {
  let currentUrl: URL | null = initialUrl;
  for (let redirects = 0; redirects <= 2; redirects++) {
    if (!currentUrl) return null;
    const resp = await fetch(currentUrl.toString(), {
      redirect: 'manual',
      signal: AbortSignal.timeout(6000),
      headers: {
        Accept: 'image/*',
      },
    });
    if (resp.status >= 300 && resp.status < 400) {
      const location = resp.headers.get('location');
      if (!location) return null;
      const nextParsed = await validatePublicImageUrl(new URL(location, currentUrl).toString());
      if (!nextParsed) return null;
      currentUrl = nextParsed;
      continue;
    }
    return resp;
  }
  return null;
}

async function startServer() {
  const app = express();
  const port = Number(process.env.PORT) || 3000;

  app.get('/api/books/search', async (req, res) => {
    const rawQ = typeof req.query.q === 'string' ? req.query.q.trim() : '';
    if (!rawQ || rawQ.length > 140) {
      res.status(400).json({ error: 'Query must be between 1 and 140 characters.' });
      return;
    }

    const [googleResults, openLibResults] = await Promise.all([
      searchGoogleBooks(rawQ),
      searchOpenLibrary(rawQ),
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

    res.json({ results: combined });
  });

  app.get('/api/books/cover', async (req, res) => {
    const rawUrl = typeof req.query.url === 'string' ? req.query.url.trim() : '';
    const parsed = await validatePublicImageUrl(rawUrl);
    if (!parsed) {
      res.status(400).json({ error: 'Invalid or unsupported cover URL.' });
      return;
    }

    try {
      const upstream = await fetchAllowlistedImage(parsed);
      if (!upstream || !upstream.ok) {
        res.status(502).json({ error: 'Could not load cover image.' });
        return;
      }

      const contentType = upstream.headers.get('content-type') || '';
      if (!contentType.toLowerCase().startsWith('image/')) {
        res.status(415).json({ error: 'Upstream resource is not an image.' });
        return;
      }

      const buf = Buffer.from(await upstream.arrayBuffer());
      if (buf.byteLength === 0 || buf.byteLength > MAX_IMAGE_BYTES) {
        res.status(413).json({ error: 'Cover image exceeds allowed size.' });
        return;
      }

      res.setHeader('Content-Type', contentType);
      res.setHeader('Cache-Control', 'public, max-age=86400');
      res.setHeader('Cross-Origin-Resource-Policy', 'same-origin');
      res.send(buf);
    } catch {
      res.status(502).json({ error: 'Cover fetch timed out.' });
    }
  });

  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(__dirname, 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distDir, 'index.html'));
    });
  }

  app.listen(port, '0.0.0.0', () => {
    console.log(`Server running on http://0.0.0.0:${port}`);
  });
}

startServer();
