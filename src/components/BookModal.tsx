import { FormEvent, useEffect, useState } from 'react';
import { Loader2, Search } from 'lucide-react';
import { AppSettings, Book, SearchBookResult } from '../types';
import { generateId } from '../utils/formatters';
import { searchBooksOnline } from '../utils/spinePalette';
import { BookCover } from './BookCover';

interface BookModalProps {
  open: boolean;
  editingBook: Book | null;
  settings: AppSettings;
  onClose: () => void;
  onSave: (book: Book, isEdit: boolean) => void;
}

const inputCls =
  'bg-[var(--bg)] border border-[var(--brd)] text-[var(--txt)] text-xs px-2.5 py-1.5 rounded-md outline-none focus:border-[var(--gldd)] transition-colors w-full';
const labelCls = 'text-[11px] text-[var(--txtd)] tracking-wide';

export function BookModal({ open, editingBook, settings, onClose, onSave }: BookModalProps) {
  const [title, setTitle] = useState('');
  const [author, setAuthor] = useState('');
  const [genre, setGenre] = useState('');
  const [format, setFormat] = useState('');
  const [status, setStatus] = useState('');
  const [rating, setRating] = useState(0);
  const [spice, setSpice] = useState(0);
  const [dnf, setDnf] = useState<'yes' | 'no'>('no');
  const [fav, setFav] = useState<'yes' | 'no'>('no');
  const [startDate, setStartDate] = useState('');
  const [finishDate, setFinishDate] = useState('');
  const [pages, setPages] = useState('');
  const [currentPage, setCurrentPage] = useState('');
  const [cost, setCost] = useState('');
  const [audioHours, setAudioHours] = useState('');
  const [series, setSeries] = useState('');
  const [seriesNum, setSeriesNum] = useState('');
  const [coverUrl, setCoverUrl] = useState('');
  const [publisher, setPublisher] = useState('');
  const [summary, setSummary] = useState('');
  const [quote, setQuote] = useState('');
  const [moment, setMoment] = useState('');
  const [error, setError] = useState('');

  const [lookupQuery, setLookupQuery] = useState('');
  const [searching, setSearching] = useState(false);
  const [searchResults, setSearchResults] = useState<SearchBookResult[]>([]);
  const [searchMessage, setSearchMessage] = useState('');

  useEffect(() => {
    if (!open) return;
    setError('');
    setSearchResults([]);
    setSearchMessage('');
    if (editingBook) {
      setTitle(editingBook.title);
      setAuthor(editingBook.author || '');
      setGenre(editingBook.genre || settings.genres[0] || '');
      setFormat(editingBook.format || settings.formats[0] || '');
      setStatus(editingBook.status || settings.statuses[0] || '');
      setRating(editingBook.rating || 0);
      setSpice(editingBook.spice || 0);
      setDnf(editingBook.dnf || 'no');
      setFav(editingBook.fav || 'no');
      setStartDate(editingBook.startDate || '');
      setFinishDate(editingBook.finishDate || '');
      setPages(editingBook.pages ? String(editingBook.pages) : '');
      setCurrentPage(editingBook.currentPage ? String(editingBook.currentPage) : '');
      setCost(editingBook.cost ? String(editingBook.cost) : '');
      setAudioHours(editingBook.audioHours ? String(editingBook.audioHours) : '');
      setSeries(editingBook.series || '');
      setSeriesNum(editingBook.seriesNum || '');
      setCoverUrl(editingBook.coverUrl || '');
      setPublisher(editingBook.publisher || '');
      setSummary(editingBook.summary || '');
      setQuote(editingBook.quote || '');
      setMoment(editingBook.moment || '');
      setLookupQuery(`${editingBook.title} ${editingBook.author || ''}`.trim());
    } else {
      setTitle('');
      setAuthor('');
      setGenre(settings.genres[0] || '');
      setFormat(settings.formats[0] || '');
      setStatus(settings.statuses[0] || '');
      setRating(0);
      setSpice(0);
      setDnf('no');
      setFav('no');
      setStartDate('');
      setFinishDate('');
      setPages('');
      setCurrentPage('');
      setCost('');
      setAudioHours('');
      setSeries('');
      setSeriesNum('');
      setCoverUrl('');
      setPublisher('');
      setSummary('');
      setQuote('');
      setMoment('');
      setLookupQuery('');
    }
  }, [open, editingBook, settings]);

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open, onClose]);

  if (!open) return null;

  const handleBookSearch = async () => {
    const q = lookupQuery.trim() || `${title} ${author}`.trim();
    if (!q) return;
    if (typeof navigator !== 'undefined' && navigator.onLine === false) {
      setSearchResults([]);
      setSearchMessage('Offline mode — enter book details and cover URL manually.');
      return;
    }
    setSearching(true);
    setSearchMessage('');
    try {
      const results = await searchBooksOnline(q);
      setSearchResults(results);
      if (results.length === 0) {
        setSearchMessage('No matching editions found.');
      }
    } catch {
      setSearchMessage('Search failed. Please try again.');
    } finally {
      setSearching(false);
    }
  };

  const applySearchResult = (res: SearchBookResult) => {
    if (res.title) setTitle(res.title);
    if (res.author) setAuthor(res.author);
    if (res.pages > 0) setPages(String(res.pages));
    if (res.coverUrl) setCoverUrl(res.coverUrl);
    if (res.publisher) setPublisher(res.publisher);
    if (res.genre) {
      const matchedGenre = settings.genres.find(
        (g) =>
          res.genre.toLowerCase().includes(g.toLowerCase()) ||
          g.toLowerCase().includes(res.genre.toLowerCase())
      );
      if (matchedGenre) setGenre(matchedGenre);
    }
    setSearchResults([]);
    setSearchMessage('');
  };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    const trimmed = title.trim();
    if (!trimmed) {
      setError('Title is required.');
      return;
    }

    const parsedPages = Math.max(0, parseInt(pages, 10) || 0);
    const rawCurrent = Math.max(0, parseInt(currentPage, 10) || 0);
    const clampedCurrent = parsedPages > 0 ? Math.min(rawCurrent, parsedPages) : rawCurrent;

    const book: Book = {
      id: editingBook ? editingBook.id : generateId(),
      title: trimmed,
      author: author.trim(),
      genre,
      format,
      status,
      rating: Number(rating) || 0,
      spice: Number(spice) || 0,
      dnf,
      fav,
      startDate,
      finishDate,
      pages: parsedPages,
      currentPage: clampedCurrent,
      cost: parseFloat(cost) || 0,
      series: series.trim(),
      seriesNum: seriesNum.trim(),
      audioHours: parseFloat(audioHours) || 0,
      coverUrl: coverUrl.trim(),
      publisher: publisher.trim(),
      summary: summary.trim(),
      quote: quote.trim(),
      moment: moment.trim(),
      dateAdded: editingBook ? editingBook.dateAdded : new Date().toISOString(),
    };

    onSave(book, Boolean(editingBook));
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-start justify-center p-5 overflow-y-auto"
      style={{ backgroundColor: 'var(--modal-ov)' }}
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
      role="dialog"
      aria-modal="true"
      aria-labelledby="book-modal-title"
    >
      <form
        onSubmit={handleSubmit}
        className="bg-[var(--pan)] border border-[var(--gldd)] rounded-xl p-6 w-full max-w-[680px] my-auto shadow-2xl"
      >
        <h2 id="book-modal-title" className="font-display italic text-lg text-[var(--gldi)] mb-3.5">
          {editingBook ? 'Edit Book' : 'Add Book'}
        </h2>

        {/* Google Books & Open Library Search */}
        <div className="mb-4 pb-3.5 border-b border-[var(--brd)]">
          <label className={`${labelCls} block mb-1.5`}>
            Search Google Books / Open Library (auto-fills cover, pages, publisher &amp; spine)
          </label>
          <div className="flex gap-2">
            <input
              type="text"
              value={lookupQuery}
              onChange={(e) => setLookupQuery(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter') {
                  e.preventDefault();
                  handleBookSearch();
                }
              }}
              placeholder="Search by book title, author, or ISBN..."
              className={inputCls}
            />
            <button
              type="button"
              onClick={handleBookSearch}
              disabled={searching}
              className="px-3.5 py-1.5 text-xs rounded-md border border-[var(--gldd)] text-[var(--gldi)] hover:bg-[var(--gldd)] hover:text-[var(--bg)] transition-colors cursor-pointer inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 disabled:opacity-60"
            >
              {searching ? <Loader2 size={13} className="animate-spin" /> : <Search size={13} />}
              <span>Search</span>
            </button>
          </div>

          {searchMessage && (
            <div className="text-[11px] text-[var(--txtd)] mt-2 italic">{searchMessage}</div>
          )}

          {searchResults.length > 0 && (
            <div className="mt-2.5 max-h-[210px] overflow-y-auto divide-y divide-[var(--brdd)] border border-[var(--brd)] rounded-md bg-[var(--bg)]">
              {searchResults.map((res, idx) => (
                <button
                  key={`${res.source}-${res.title}-${idx}`}
                  type="button"
                  onClick={() => applySearchResult(res)}
                  className="w-full flex items-center gap-2.5 p-2 text-left hover:bg-[var(--row-hov)] transition-colors cursor-pointer"
                >
                  <BookCover
                    src={res.coverUrl}
                    title={res.title}
                    className="w-[30px] h-[44px] rounded-[2px] shrink-0"
                    iconSize={14}
                  />
                  <div className="min-w-0 flex-1">
                    <div className="text-xs text-[var(--crm)] font-medium truncate">
                      {res.title}
                    </div>
                    <div className="text-[10px] text-[var(--txtd)] truncate">
                      {[res.author, res.publisher, res.pages ? `${res.pages}p` : '']
                        .filter(Boolean)
                        .join(' · ') || 'Unknown details'}
                    </div>
                  </div>
                  <span className="text-[10px] text-[var(--gldd)] shrink-0">Use</span>
                </button>
              ))}
            </div>
          )}
        </div>

        {error && (
          <div className="mb-3 px-3 py-2 rounded-md border border-[var(--red)] text-[var(--red)] text-xs bg-[var(--bg)]">
            {error}
          </div>
        )}

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 mb-3">
          <div className="sm:col-span-2 flex flex-col gap-1">
            <label className={labelCls}>Title *</label>
            <input
              type="text"
              value={title}
              onChange={(e) => {
                setTitle(e.target.value);
                if (error) setError('');
              }}
              placeholder="Book title"
              className={inputCls}
              autoFocus
            />
          </div>
          <div className="flex flex-col gap-1">
            <label className={labelCls}>Author</label>
            <input
              type="text"
              value={author}
              onChange={(e) => setAuthor(e.target.value)}
              placeholder="Author name"
              className={inputCls}
            />
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 mb-3">
          <div className="flex flex-col gap-1">
            <label className={labelCls}>Genre</label>
            <select value={genre} onChange={(e) => setGenre(e.target.value)} className={inputCls}>
              {settings.genres.map((g) => (
                <option key={g} value={g} className="bg-[var(--pan)]">
                  {g}
                </option>
              ))}
            </select>
          </div>
          <div className="flex flex-col gap-1">
            <label className={labelCls}>Format</label>
            <select value={format} onChange={(e) => setFormat(e.target.value)} className={inputCls}>
              {settings.formats.map((f) => (
                <option key={f} value={f} className="bg-[var(--pan)]">
                  {f}
                </option>
              ))}
            </select>
          </div>
          <div className="flex flex-col gap-1">
            <label className={labelCls}>Status</label>
            <select value={status} onChange={(e) => setStatus(e.target.value)} className={inputCls}>
              {settings.statuses.map((s) => (
                <option key={s} value={s} className="bg-[var(--pan)]">
                  {s}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 mb-3">
          <div className="flex flex-col gap-1">
            <label className={labelCls}>Star Rating</label>
            <select
              value={rating}
              onChange={(e) => setRating(Number(e.target.value))}
              className={inputCls}
            >
              <option value={0} className="bg-[var(--pan)]">No rating</option>
              {[1, 2, 3, 4, 5].map((n) => (
                <option key={n} value={n} className="bg-[var(--pan)]">
                  {n} {n === 1 ? 'Star' : 'Stars'}
                </option>
              ))}
            </select>
          </div>
          <div className="flex flex-col gap-1">
            <label className={labelCls}>Spice (0–5)</label>
            <select
              value={spice}
              onChange={(e) => setSpice(Number(e.target.value))}
              className={inputCls}
            >
              <option value={0} className="bg-[var(--pan)]">None</option>
              {[1, 2, 3, 4, 5].map((n) => (
                <option key={n} value={n} className="bg-[var(--pan)]">
                  {n}
                </option>
              ))}
            </select>
          </div>
          <div className="flex flex-col gap-1">
            <label className={labelCls}>DNF?</label>
            <select
              value={dnf}
              onChange={(e) => setDnf(e.target.value as 'yes' | 'no')}
              className={inputCls}
            >
              <option value="no" className="bg-[var(--pan)]">No</option>
              <option value="yes" className="bg-[var(--pan)]">Yes (DNF)</option>
            </select>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-4 gap-3 mb-3">
          <div className="flex flex-col gap-1">
            <label className={labelCls}>Start Date</label>
            <input
              type="date"
              value={startDate}
              onChange={(e) => setStartDate(e.target.value)}
              className={inputCls}
            />
          </div>
          <div className="flex flex-col gap-1">
            <label className={labelCls}>Finish Date</label>
            <input
              type="date"
              value={finishDate}
              onChange={(e) => setFinishDate(e.target.value)}
              className={inputCls}
            />
          </div>
          <div className="flex flex-col gap-1">
            <label className={labelCls}>Total Pages</label>
            <input
              type="number"
              min={0}
              value={pages}
              onChange={(e) => setPages(e.target.value)}
              placeholder="0"
              className={inputCls}
            />
          </div>
          <div className="flex flex-col gap-1">
            <label className={labelCls}>Current Page</label>
            <input
              type="number"
              min={0}
              value={currentPage}
              onChange={(e) => setCurrentPage(e.target.value)}
              placeholder="0"
              className={inputCls}
            />
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 mb-3">
          <div className="flex flex-col gap-1">
            <label className={labelCls}>Cost ($)</label>
            <input
              type="number"
              step="0.01"
              min={0}
              value={cost}
              onChange={(e) => setCost(e.target.value)}
              placeholder="0.00"
              className={inputCls}
            />
          </div>
          <div className="flex flex-col gap-1">
            <label className={labelCls}>Audio Hours</label>
            <input
              type="number"
              step="0.1"
              min={0}
              value={audioHours}
              onChange={(e) => setAudioHours(e.target.value)}
              placeholder="0"
              className={inputCls}
            />
          </div>
          <div className="flex flex-col gap-1">
            <label className={labelCls}>Favorite?</label>
            <select
              value={fav}
              onChange={(e) => setFav(e.target.value as 'yes' | 'no')}
              className={inputCls}
            >
              <option value="no" className="bg-[var(--pan)]">No</option>
              <option value="yes" className="bg-[var(--pan)]">Yes ★</option>
            </select>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 mb-3">
          <div className="flex flex-col gap-1">
            <label className={labelCls}>Series Name</label>
            <input
              type="text"
              value={series}
              onChange={(e) => setSeries(e.target.value)}
              placeholder="Series (optional)"
              className={inputCls}
            />
          </div>
          <div className="flex flex-col gap-1">
            <label className={labelCls}>Series #</label>
            <input
              type="number"
              value={seriesNum}
              onChange={(e) => setSeriesNum(e.target.value)}
              placeholder="#"
              className={inputCls}
            />
          </div>
          <div className="flex flex-col gap-1">
            <label className={labelCls}>Publisher</label>
            <input
              type="text"
              value={publisher}
              onChange={(e) => setPublisher(e.target.value)}
              placeholder="Publisher (optional)"
              className={inputCls}
            />
          </div>
        </div>

        <div className="flex flex-col gap-1 mb-3">
          <label className={labelCls}>Cover URL (optional)</label>
          <input
            type="url"
            value={coverUrl}
            onChange={(e) => setCoverUrl(e.target.value)}
            placeholder="https://..."
            className={inputCls}
          />
        </div>

        <div className="flex flex-col gap-1 mb-3">
          <label className={labelCls}>Summary</label>
          <textarea
            value={summary}
            onChange={(e) => setSummary(e.target.value)}
            placeholder="Brief summary..."
            className={`${inputCls} min-h-[65px] resize-y`}
          />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mb-3">
          <div className="flex flex-col gap-1">
            <label className={labelCls}>Favorite Quote</label>
            <textarea
              value={quote}
              onChange={(e) => setQuote(e.target.value)}
              placeholder="A memorable quote..."
              className={`${inputCls} min-h-[55px] resize-y`}
            />
          </div>
          <div className="flex flex-col gap-1">
            <label className={labelCls}>Favorite Moment</label>
            <textarea
              value={moment}
              onChange={(e) => setMoment(e.target.value)}
              placeholder="Favorite scene..."
              className={`${inputCls} min-h-[55px] resize-y`}
            />
          </div>
        </div>

        <div className="flex justify-end gap-2.5 mt-4 pt-3.5 border-t border-[var(--brd)]">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-1.5 text-xs rounded-md border border-[var(--gldd)] text-[var(--gldi)] hover:bg-[var(--gldd)] hover:text-[var(--bg)] transition-colors cursor-pointer"
          >
            Cancel
          </button>
          <button
            type="submit"
            className="px-4 py-1.5 text-xs rounded-md bg-[var(--gnd)] border border-[var(--gn)] text-[var(--crm)] hover:bg-[var(--gn)] hover:text-white transition-colors cursor-pointer"
          >
            Save Book
          </button>
        </div>
      </form>
    </div>
  );
}
