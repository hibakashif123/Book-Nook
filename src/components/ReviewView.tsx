import { useMemo, useState } from 'react';
import { BookOpen, Sparkles, Star } from 'lucide-react';
import { AppSettings, Book } from '../types';
import { extractYear, formatDate } from '../utils/formatters';
import { BookCover } from './BookCover';
import { SpiceRating, StarRating, StatusLabel } from './RatingsAndBadges';

interface ReviewViewProps {
  books: Book[];
  settings: AppSettings;
  onEditBook: (book: Book) => void;
}

const selectCls =
  'bg-[var(--card)] border border-[var(--brd)] text-[var(--txt)] text-xs px-2.5 py-1.5 rounded-md outline-none focus:border-[var(--gldd)]';

export function ReviewView({ books, settings, onEditBook }: ReviewViewProps) {
  const [mode, setMode] = useState<'gallery' | 'list'>('gallery');
  const [search, setSearch] = useState('');
  const [genre, setGenre] = useState('');
  const [status, setStatus] = useState('');
  const [format, setFormat] = useState('');
  const [rating, setRating] = useState('');
  const [author, setAuthor] = useState('');
  const [year, setYear] = useState('');
  const [dnf, setDnf] = useState('');

  const authors = useMemo(() => {
    const set = new Set<string>();
    books.forEach((b) => {
      if (b.author) set.add(b.author);
    });
    return Array.from(set).sort();
  }, [books]);

  const years = useMemo(() => {
    const set = new Set<string>();
    books.forEach((b) => {
      const y = extractYear(b.finishDate) || extractYear(b.startDate);
      if (y) set.add(y);
    });
    return Array.from(set).sort().reverse();
  }, [books]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return books.filter((b) => {
      if (q && !`${b.title} ${b.author || ''}`.toLowerCase().includes(q)) return false;
      if (genre && b.genre !== genre) return false;
      if (status && b.status !== status) return false;
      if (format && b.format !== format) return false;
      if (rating && Number(b.rating) !== Number(rating)) return false;
      if (author && b.author !== author) return false;
      if (year && extractYear(b.finishDate || b.startDate) !== year) return false;
      if (dnf === 'yes' && b.dnf !== 'yes') return false;
      if (dnf === 'no' && b.dnf === 'yes') return false;
      return true;
    });
  }, [books, search, genre, status, format, rating, author, year, dnf]);

  return (
    <div>
      <h1 className="font-display italic text-[26px] text-[var(--gldi)] mb-4">
        Reviews &amp; Gallery
      </h1>

      <div className="flex flex-wrap gap-2 mb-3.5">
        <button
          type="button"
          onClick={() => setMode('gallery')}
          className={`px-3.5 py-1.5 text-xs rounded-md border transition-colors cursor-pointer whitespace-nowrap ${
            mode === 'gallery'
              ? 'bg-[var(--gldd)] border-[var(--gldd)] text-[var(--bg)] font-medium'
              : 'border-[var(--gldd)] text-[var(--gldi)] hover:bg-[var(--gldd)] hover:text-[var(--bg)]'
          }`}
        >
          Gallery View
        </button>
        <button
          type="button"
          onClick={() => setMode('list')}
          className={`px-3.5 py-1.5 text-xs rounded-md border transition-colors cursor-pointer whitespace-nowrap ${
            mode === 'list'
              ? 'bg-[var(--gldd)] border-[var(--gldd)] text-[var(--bg)] font-medium'
              : 'border-[var(--gldd)] text-[var(--gldi)] hover:bg-[var(--gldd)] hover:text-[var(--bg)]'
          }`}
        >
          List View
        </button>
      </div>

      <div className="flex flex-wrap items-center gap-2 mb-4">
        <input
          type="text"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search..."
          className="flex-1 min-w-[140px] bg-[var(--card)] border border-[var(--brd)] text-[var(--txt)] text-xs px-2.5 py-1.5 rounded-md outline-none focus:border-[var(--gldd)]"
        />
        <select aria-label="Genre filter" value={genre} onChange={(e) => setGenre(e.target.value)} className={selectCls}>
          <option value="" className="bg-[var(--pan)]">All Genre</option>
          {settings.genres.map((g) => (
            <option key={g} value={g} className="bg-[var(--pan)]">{g}</option>
          ))}
        </select>
        <select aria-label="Status filter" value={status} onChange={(e) => setStatus(e.target.value)} className={selectCls}>
          <option value="" className="bg-[var(--pan)]">All Status</option>
          {settings.statuses.map((s) => (
            <option key={s} value={s} className="bg-[var(--pan)]">{s}</option>
          ))}
        </select>
        <select aria-label="Format filter" value={format} onChange={(e) => setFormat(e.target.value)} className={selectCls}>
          <option value="" className="bg-[var(--pan)]">All Format</option>
          {settings.formats.map((f) => (
            <option key={f} value={f} className="bg-[var(--pan)]">{f}</option>
          ))}
        </select>
        <select aria-label="Rating filter" value={rating} onChange={(e) => setRating(e.target.value)} className={selectCls}>
          <option value="" className="bg-[var(--pan)]">All Ratings</option>
          {[5, 4, 3, 2, 1].map((r) => (
            <option key={r} value={String(r)} className="bg-[var(--pan)]">{r} ★</option>
          ))}
        </select>
        <select aria-label="Author filter" value={author} onChange={(e) => setAuthor(e.target.value)} className={selectCls}>
          <option value="" className="bg-[var(--pan)]">All Authors</option>
          {authors.map((a) => (
            <option key={a} value={a} className="bg-[var(--pan)]">{a}</option>
          ))}
        </select>
        <select aria-label="Year filter" value={year} onChange={(e) => setYear(e.target.value)} className={selectCls}>
          <option value="" className="bg-[var(--pan)]">All Years</option>
          {years.map((y) => (
            <option key={y} value={y} className="bg-[var(--pan)]">{y}</option>
          ))}
        </select>
        <select aria-label="DNF filter" value={dnf} onChange={(e) => setDnf(e.target.value)} className={selectCls}>
          <option value="" className="bg-[var(--pan)]">All</option>
          <option value="no" className="bg-[var(--pan)]">Not DNF</option>
          <option value="yes" className="bg-[var(--pan)]">DNF</option>
        </select>
      </div>

      {filtered.length === 0 ? (
        <div className="py-10 text-center text-[var(--txtd)] italic">
          <BookOpen size={34} strokeWidth={1.4} className="mx-auto mb-2 opacity-65" />
          <div>No books match your filters.</div>
        </div>
      ) : mode === 'gallery' ? (
        <div className="grid grid-cols-3 sm:grid-cols-5 md:grid-cols-7 lg:grid-cols-9 gap-3">
          {filtered.map((b) => (
            <button
              key={b.id}
              type="button"
              onClick={() => onEditBook(b)}
              className="text-center group cursor-pointer transition-transform duration-150 hover:-translate-y-0.5"
            >
              <BookCover
                src={b.coverUrl}
                title={b.title}
                className="w-full aspect-[2/3] rounded-md"
                iconSize={26}
              />
              <div className="text-[11px] text-[var(--crmd)] mt-1.5 truncate group-hover:text-[var(--gldi)]">
                {b.title}
              </div>
              <div className="text-[10px] text-[var(--txtd)] truncate">{b.author}</div>
              <div className="mt-0.5 flex justify-center">
                <StarRating rating={b.rating} />
              </div>
              <div className="mt-1">
                <StatusLabel status={b.status} />
              </div>
            </button>
          ))}
        </div>
      ) : (
        <div className="space-y-3.5">
          {filtered.map((b) => (
            <div
              key={b.id}
              className="flex flex-col sm:flex-row gap-4 bg-[var(--card)] border border-[var(--brd)] rounded-xl p-4"
            >
              <BookCover
                src={b.coverUrl}
                title={b.title}
                className="w-[85px] h-[125px] rounded-md shrink-0"
                iconSize={28}
              />
              <div className="flex-1 min-w-0">
                <div className="font-display text-base text-[var(--crm)] mb-0.5">{b.title}</div>
                <div className="text-[11px] text-[var(--txtd)] mb-1.5">
                  {[b.author, b.genre, b.format].filter(Boolean).join(' · ') || '—'}
                </div>

                <div className="flex flex-wrap items-center gap-2 mb-1.5">
                  <StatusLabel status={b.status} />
                  <StarRating rating={b.rating} />
                  <SpiceRating spice={b.spice} />
                  {b.fav === 'yes' && (
                    <span className="inline-flex items-center gap-1 text-[11px] text-[var(--gld)]">
                      <Star size={12} className="fill-current" />
                      <span>Favorite</span>
                    </span>
                  )}
                  {b.dnf === 'yes' && <StatusLabel status="DNF" />}
                </div>

                {b.series && (
                  <div className="text-[11px] text-[var(--gldd)] mb-1">
                    Series: {b.series}
                    {b.seriesNum ? ` #${b.seriesNum}` : ''}
                  </div>
                )}

                <div className="text-[11px] text-[var(--txtd)] mb-2 tabular-nums">
                  {[
                    b.startDate ? `Start: ${formatDate(b.startDate)}` : '',
                    b.finishDate ? `Finish: ${formatDate(b.finishDate)}` : '',
                    b.pages ? `${b.pages} pages` : '',
                    b.audioHours ? `${b.audioHours}h audio` : '',
                  ]
                    .filter(Boolean)
                    .join(' · ')}
                </div>

                {b.summary && (
                  <p className="text-xs leading-relaxed text-[var(--crmd)] mb-2">{b.summary}</p>
                )}

                {b.quote && (
                  <blockquote
                    className="italic text-xs text-[var(--crmd)] px-3.5 py-2 rounded-md border border-[var(--brdd)] my-1.5"
                    style={{ backgroundColor: 'var(--quote-bg)' }}
                  >
                    “{b.quote}”
                  </blockquote>
                )}

                {b.moment && (
                  <div className="flex items-start gap-1.5 text-[11px] text-[var(--txtd)] mt-1.5">
                    <Sparkles size={12} className="mt-0.5 shrink-0 text-[var(--gld)]" />
                    <span>{b.moment}</span>
                  </div>
                )}

                <div className="mt-2.5">
                  <button
                    type="button"
                    onClick={() => onEditBook(b)}
                    className="px-2.5 py-1 text-[11px] rounded border border-[var(--gldd)] text-[var(--gldi)] hover:bg-[var(--gldd)] hover:text-[var(--bg)] transition-colors cursor-pointer"
                  >
                    Edit
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
