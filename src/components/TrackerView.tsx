import { ChangeEvent, useMemo, useState } from 'react';
import { BookOpen, Star } from 'lucide-react';
import { AppSettings, Book } from '../types';
import { extractYear, formatDate } from '../utils/formatters';
import { BookCover } from './BookCover';
import { SpiceRating, StarRating, StatusLabel } from './RatingsAndBadges';

interface TrackerViewProps {
  books: Book[];
  settings: AppSettings;
  highlightedId: string | null;
  onAddBook: () => void;
  onEditBook: (book: Book) => void;
  onDeleteBook: (book: Book) => void;
  onExport: () => void;
  onImport: (file: File) => void;
}

const selectCls =
  'bg-[var(--card)] border border-[var(--brd)] text-[var(--txt)] text-xs px-2.5 py-1.5 rounded-md outline-none focus:border-[var(--gldd)]';

export function TrackerView({
  books,
  settings,
  highlightedId,
  onAddBook,
  onEditBook,
  onDeleteBook,
  onExport,
  onImport,
}: TrackerViewProps) {
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [genreFilter, setGenreFilter] = useState('');
  const [formatFilter, setFormatFilter] = useState('');
  const [yearFilter, setYearFilter] = useState('');
  const [sortBy, setSortBy] = useState('added');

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
    return books
      .filter((b) => {
        if (q && !`${b.title} ${b.author || ''}`.toLowerCase().includes(q)) return false;
        if (statusFilter && b.status !== statusFilter) return false;
        if (genreFilter && b.genre !== genreFilter) return false;
        if (formatFilter && b.format !== formatFilter) return false;
        if (yearFilter && extractYear(b.finishDate || b.startDate) !== yearFilter) return false;
        return true;
      })
      .sort((a, b) => {
        if (sortBy === 'title') return (a.title || '').localeCompare(b.title || '');
        if (sortBy === 'author') return (a.author || '').localeCompare(b.author || '');
        if (sortBy === 'rating') return (b.rating || 0) - (a.rating || 0);
        if (sortBy === 'start') return (b.startDate || '').localeCompare(a.startDate || '');
        if (sortBy === 'finish') return (b.finishDate || '').localeCompare(a.finishDate || '');
        return (b.dateAdded || '').localeCompare(a.dateAdded || '');
      });
  }, [books, search, statusFilter, genreFilter, formatFilter, yearFilter, sortBy]);

  const handleFileChange = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) onImport(file);
    e.target.value = '';
  };

  return (
    <div>
      <div className="flex flex-wrap items-center justify-between gap-3 mb-3.5">
        <h1 className="font-display italic text-[26px] text-[var(--gldi)]">Book Tracker</h1>
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={onAddBook}
            className="px-3.5 py-1.5 text-xs rounded-md bg-[var(--gnd)] border border-[var(--gn)] text-[var(--crm)] hover:bg-[var(--gn)] hover:text-white transition-colors cursor-pointer whitespace-nowrap"
          >
            + Add Book
          </button>
          <button
            type="button"
            onClick={onExport}
            className="px-2.5 py-1.5 text-[11px] rounded-md border border-[var(--gldd)] text-[var(--gldi)] hover:bg-[var(--gldd)] hover:text-[var(--bg)] transition-colors cursor-pointer whitespace-nowrap"
          >
            Export JSON
          </button>
          <label className="px-2.5 py-1.5 text-[11px] rounded-md border border-[var(--gldd)] text-[var(--gldi)] hover:bg-[var(--gldd)] hover:text-[var(--bg)] transition-colors cursor-pointer whitespace-nowrap">
            Import JSON
            <input type="file" accept=".json" onChange={handleFileChange} className="hidden" />
          </label>
        </div>
      </div>

      <div className="flex flex-wrap items-center gap-2 mb-3.5">
        <input
          type="text"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search title or author..."
          className="flex-1 min-w-[160px] bg-[var(--card)] border border-[var(--brd)] text-[var(--txt)] text-xs px-2.5 py-1.5 rounded-md outline-none focus:border-[var(--gldd)]"
        />
        <select
          aria-label="Filter by status"
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className={selectCls}
        >
          <option value="" className="bg-[var(--pan)]">All Status</option>
          {settings.statuses.map((s) => (
            <option key={s} value={s} className="bg-[var(--pan)]">{s}</option>
          ))}
        </select>
        <select
          aria-label="Filter by genre"
          value={genreFilter}
          onChange={(e) => setGenreFilter(e.target.value)}
          className={selectCls}
        >
          <option value="" className="bg-[var(--pan)]">All Genre</option>
          {settings.genres.map((g) => (
            <option key={g} value={g} className="bg-[var(--pan)]">{g}</option>
          ))}
        </select>
        <select
          aria-label="Filter by format"
          value={formatFilter}
          onChange={(e) => setFormatFilter(e.target.value)}
          className={selectCls}
        >
          <option value="" className="bg-[var(--pan)]">All Format</option>
          {settings.formats.map((f) => (
            <option key={f} value={f} className="bg-[var(--pan)]">{f}</option>
          ))}
        </select>
        <select
          aria-label="Filter by year"
          value={yearFilter}
          onChange={(e) => setYearFilter(e.target.value)}
          className={selectCls}
        >
          <option value="" className="bg-[var(--pan)]">All Years</option>
          {years.map((y) => (
            <option key={y} value={y} className="bg-[var(--pan)]">{y}</option>
          ))}
        </select>
        <select
          aria-label="Sort books"
          value={sortBy}
          onChange={(e) => setSortBy(e.target.value)}
          className={selectCls}
        >
          <option value="added" className="bg-[var(--pan)]">Date Added</option>
          <option value="title" className="bg-[var(--pan)]">Title</option>
          <option value="author" className="bg-[var(--pan)]">Author</option>
          <option value="rating" className="bg-[var(--pan)]">Rating</option>
          <option value="start" className="bg-[var(--pan)]">Start Date</option>
          <option value="finish" className="bg-[var(--pan)]">Finish Date</option>
        </select>
      </div>

      <div className="bg-[var(--card)] border border-[var(--brd)] rounded-[10px] overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full border-collapse text-xs">
            <thead>
              <tr className="bg-[var(--pan)] text-[var(--gldd)] text-[11px] font-medium border-b border-[var(--brd)]">
                <th className="py-2.5 px-3 text-left font-medium">#</th>
                <th className="py-2.5 px-3 text-left font-medium">Cover</th>
                <th className="py-2.5 px-3 text-left font-medium">Title</th>
                <th className="py-2.5 px-3 text-left font-medium">Author</th>
                <th className="py-2.5 px-3 text-left font-medium">Genre</th>
                <th className="py-2.5 px-3 text-left font-medium">Format</th>
                <th className="py-2.5 px-3 text-left font-medium">Status</th>
                <th className="py-2.5 px-3 text-left font-medium">Rating</th>
                <th className="py-2.5 px-3 text-left font-medium">Spice</th>
                <th className="py-2.5 px-3 text-left font-medium">Start</th>
                <th className="py-2.5 px-3 text-left font-medium">Finish</th>
                <th className="py-2.5 px-3 text-right font-medium">Pages</th>
                <th className="py-2.5 px-3 text-right font-medium">Cost</th>
                <th className="py-2.5 px-3 text-center font-medium">Fav</th>
                <th className="py-2.5 px-3 text-right font-medium">Actions</th>
              </tr>
            </thead>
            <tbody>
              {filtered.length > 0 ? (
                filtered.map((b, idx) => (
                  <tr
                    key={b.id}
                    data-book-id={b.id}
                    className={`border-b border-[var(--brdd)] transition-colors ${
                      highlightedId === b.id
                        ? 'bg-[var(--row-hov)]'
                        : 'hover:bg-[var(--row-hov)]'
                    }`}
                  >
                    <td className="py-2 px-3 text-[var(--txtd)] tabular-nums">{idx + 1}</td>
                    <td className="py-2 px-3">
                      <BookCover
                        src={b.coverUrl}
                        title={b.title}
                        className="w-[30px] h-[44px] rounded-[3px]"
                        iconSize={14}
                      />
                    </td>
                    <td className="py-2 px-3 max-w-[180px]">
                      <div className="text-[var(--crm)] truncate font-medium" title={b.title}>
                        {b.title}
                      </div>
                      {b.series && (
                        <div className="text-[10px] text-[var(--gldd)] truncate">
                          {b.series}
                          {b.seriesNum ? ` #${b.seriesNum}` : ''}
                        </div>
                      )}
                    </td>
                    <td className="py-2 px-3 whitespace-nowrap">{b.author || '—'}</td>
                    <td className="py-2 px-3 whitespace-nowrap">{b.genre || '—'}</td>
                    <td className="py-2 px-3 whitespace-nowrap">{b.format || '—'}</td>
                    <td className="py-2 px-3">
                      <StatusLabel status={b.status} />
                    </td>
                    <td className="py-2 px-3 whitespace-nowrap">
                      <StarRating rating={b.rating} />
                    </td>
                    <td className="py-2 px-3 whitespace-nowrap">
                      <SpiceRating spice={b.spice} />
                    </td>
                    <td className="py-2 px-3 text-[11px] whitespace-nowrap tabular-nums">
                      {formatDate(b.startDate)}
                    </td>
                    <td className="py-2 px-3 text-[11px] whitespace-nowrap tabular-nums">
                      {formatDate(b.finishDate)}
                    </td>
                    <td className="py-2 px-3 text-[11px] text-right tabular-nums">
                      {b.pages || '—'}
                    </td>
                    <td className="py-2 px-3 text-[11px] text-right tabular-nums">
                      {b.cost ? `$${b.cost.toFixed(2)}` : '—'}
                    </td>
                    <td className="py-2 px-3 text-center">
                      {b.fav === 'yes' && (
                        <Star size={13} className="inline text-[var(--gld)] fill-current" />
                      )}
                    </td>
                    <td className="py-2 px-3 text-right">
                      <div className="inline-flex items-center gap-1">
                        <button
                          type="button"
                          onClick={() => onEditBook(b)}
                          className="px-2 py-1 text-[11px] rounded border border-[var(--gldd)] text-[var(--gldi)] hover:bg-[var(--gldd)] hover:text-[var(--bg)] transition-colors cursor-pointer"
                        >
                          Edit
                        </button>
                        <button
                          type="button"
                          onClick={() => onDeleteBook(b)}
                          aria-label={`Delete ${b.title}`}
                          className="px-2 py-1 text-[11px] rounded border border-[var(--red)] text-[var(--red)] hover:bg-[var(--red)] hover:text-white transition-colors cursor-pointer"
                        >
                          ✕
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan={15} className="py-10 px-4 text-center text-[var(--txtd)] italic">
                    <div className="flex flex-col items-center gap-2">
                      <BookOpen size={30} strokeWidth={1.4} className="opacity-65" />
                      <div>No books found. Add your first book to get started.</div>
                      <button
                        type="button"
                        onClick={onAddBook}
                        className="mt-1 px-3.5 py-1.5 text-xs not-italic rounded-md bg-[var(--gnd)] border border-[var(--gn)] text-[var(--crm)] hover:bg-[var(--gn)] hover:text-white transition-colors cursor-pointer"
                      >
                        + Add First Book
                      </button>
                    </div>
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      <div className="mt-2.5 text-[11px] text-[var(--txtd)] tabular-nums">
        Showing {filtered.length} of {books.length} books
      </div>
    </div>
  );
}
