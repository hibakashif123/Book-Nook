import { useEffect, useMemo, useState } from 'react';
import { BookOpen, ChevronLeft, ChevronRight, Minus, Plus } from 'lucide-react';
import { Book } from '../types';
import { formatDate, SPINE_COLORS } from '../utils/formatters';
import {
  buildFallbackPalette,
  extractSpinePaletteFromCover,
  getCachedSpinePalette,
  hexToRgba,
  SpinePalette,
} from '../utils/spinePalette';
import { FloatingBook3D } from './FloatingBook3D';

interface CurrentlyReadingCardProps {
  books: Book[];
  onSelectBook: (id: string) => void;
  onUpdateProgress: (bookId: string, currentPage: number) => void;
  onAddBook: () => void;
}

export function CurrentlyReadingCard({
  books,
  onSelectBook,
  onUpdateProgress,
  onAddBook,
}: CurrentlyReadingCardProps) {
  const readingBooks = useMemo(() => {
    const active = books.filter((b) => {
      const s = (b.status || '').trim().toLowerCase();
      return s === 'started' || s.includes('reading');
    });
    return [...active].reverse();
  }, [books]);

  const [selectedIndex, setSelectedIndex] = useState(0);

  useEffect(() => {
    if (selectedIndex >= readingBooks.length) {
      setSelectedIndex(0);
    }
  }, [readingBooks.length, selectedIndex]);

  const activeBook = readingBooks[selectedIndex] || null;

  const [extractedPalette, setExtractedPalette] = useState<SpinePalette | null>(() =>
    activeBook ? getCachedSpinePalette(activeBook.coverUrl) : null
  );

  useEffect(() => {
    let active = true;
    if (!activeBook?.coverUrl) {
      setExtractedPalette(null);
      return;
    }
    const cached = getCachedSpinePalette(activeBook.coverUrl);
    if (cached) {
      setExtractedPalette(cached);
      return;
    }
    setExtractedPalette(null);
    extractSpinePaletteFromCover(activeBook.coverUrl).then((res) => {
      if (active && res) setExtractedPalette(res);
    });
    return () => {
      active = false;
    };
  }, [activeBook?.id, activeBook?.coverUrl]);

  const bookPalette = useMemo<SpinePalette | null>(() => {
    if (!activeBook) return null;
    if (extractedPalette) return extractedPalette;
    const hash = Array.from(activeBook.id || activeBook.title).reduce(
      (acc, ch) => acc + ch.charCodeAt(0),
      0
    );
    return buildFallbackPalette(SPINE_COLORS[hash % SPINE_COLORS.length]);
  }, [activeBook, extractedPalette]);

  const totalPages = Math.max(0, Number(activeBook?.pages) || 0);
  const currentPage = Math.max(
    0,
    totalPages > 0
      ? Math.min(Number(activeBook?.currentPage) || 0, totalPages)
      : Number(activeBook?.currentPage) || 0
  );
  const progressPct = totalPages > 0 ? Math.min(100, Math.round((currentPage / totalPages) * 100)) : 0;

  const [pageDraft, setPageDraft] = useState(String(currentPage));

  useEffect(() => {
    setPageDraft(String(currentPage));
  }, [activeBook?.id, currentPage]);

  const commitPage = (nextRaw: number) => {
    if (!activeBook) return;
    const clamped =
      totalPages > 0 ? Math.max(0, Math.min(totalPages, Math.round(nextRaw))) : Math.max(0, Math.round(nextRaw));
    setPageDraft(String(clamped));
    onUpdateProgress(activeBook.id, clamped);
  };

  return (
    <section
      aria-label="Currently Reading"
      className="relative overflow-hidden bg-[var(--card)] border border-[var(--brd)] rounded-[24px] p-4 sm:p-5 h-full flex flex-col justify-between transition-all duration-500"
      style={{
        backgroundImage: bookPalette
          ? [
              `radial-gradient(ellipse 68% 92% at 82% 58%, ${hexToRgba(bookPalette.bg, 0.68)} 0%, ${hexToRgba(bookPalette.topBg, 0.36)} 40%, ${hexToRgba(bookPalette.bottomBg, 0.12)} 68%, transparent 92%)`,
              `radial-gradient(circle at 82% 54%, ${hexToRgba(bookPalette.accent, 0.2)} 0%, transparent 46%)`,
            ].join(', ')
          : undefined,
      }}
    >
      {/* Header */}
      <div className="relative z-10 flex items-center justify-between gap-2 pb-2.5 mb-2.5 border-b border-[var(--brdd)]">
        <div className="flex items-center gap-2 min-w-0">
          <h2 className="text-xs text-[var(--txtd)] tracking-wide font-medium whitespace-nowrap">
            Currently Reading
          </h2>
          {readingBooks.length > 0 && (
            <span className="text-[11px] text-[var(--gldd)] tabular-nums whitespace-nowrap">
              · {readingBooks.length} active
            </span>
          )}
        </div>

        {readingBooks.length > 1 && (
          <div className="inline-flex items-center gap-1 shrink-0">
            <button
              type="button"
              onClick={() =>
                setSelectedIndex((i) => (i - 1 + readingBooks.length) % readingBooks.length)
              }
              aria-label="Previous currently reading book"
              className="p-1 rounded-md border border-[var(--brdd)] bg-[var(--bg)]/80 text-[var(--txtd)] hover:text-[var(--gldi)] hover:border-[var(--gldd)] transition-colors cursor-pointer"
            >
              <ChevronLeft size={12} />
            </button>
            <span className="text-[10px] text-[var(--txtd)] tabular-nums px-1">
              {selectedIndex + 1}/{readingBooks.length}
            </span>
            <button
              type="button"
              onClick={() => setSelectedIndex((i) => (i + 1) % readingBooks.length)}
              aria-label="Next currently reading book"
              className="p-1 rounded-md border border-[var(--brdd)] bg-[var(--bg)]/80 text-[var(--txtd)] hover:text-[var(--gldi)] hover:border-[var(--gldd)] transition-colors cursor-pointer"
            >
              <ChevronRight size={12} />
            </button>
          </div>
        )}
      </div>

      {activeBook && bookPalette ? (
        <div className="relative z-10 flex items-center justify-between gap-4 flex-1">
          {/* Info + Progress */}
          <div className="min-w-0 flex-1 flex flex-col justify-between gap-2.5">
            <div className="space-y-1">
              <button
                type="button"
                onClick={() => onSelectBook(activeBook.id)}
                className="text-left font-display text-base font-semibold text-[var(--crm)] hover:text-[var(--gldi)] leading-snug line-clamp-2 transition-colors cursor-pointer"
                title={`Open "${activeBook.title}" in Book Tracker`}
              >
                {activeBook.title}
              </button>
              <div className="text-xs text-[var(--txtd)] truncate">
                {[activeBook.author, activeBook.genre, activeBook.format]
                  .filter(Boolean)
                  .join(' · ') || '—'}
              </div>
              <div className="text-[11px] text-[var(--crmd)] tabular-nums flex flex-wrap gap-x-2">
                {activeBook.startDate && <span>Started {formatDate(activeBook.startDate)}</span>}
                {activeBook.series && (
                  <span className="text-[var(--gldd)]">
                    {activeBook.startDate ? '· ' : ''}
                    {activeBook.series}
                    {activeBook.seriesNum ? ` #${activeBook.seriesNum}` : ''}
                  </span>
                )}
              </div>
            </div>

            {/* Reading Progress */}
            <div className="space-y-2 pt-1">
              <div className="flex items-baseline justify-between gap-2 text-[11px]">
                <span className="text-[var(--txtd)]">Reading Progress</span>
                <span className="tabular-nums font-medium text-[var(--gldi)]">
                  {totalPages > 0 ? `${progressPct}%` : `Page ${currentPage}`}
                </span>
              </div>

              <div className="h-2 rounded-full bg-[var(--bg)] overflow-hidden border border-[var(--brdd)]">
                <div
                  className="h-full rounded-full transition-all duration-300"
                  style={{
                    width: `${totalPages > 0 ? Math.max(progressPct, currentPage > 0 ? 3 : 0) : currentPage > 0 ? 100 : 0}%`,
                    backgroundColor: bookPalette.accent || 'var(--gnl)',
                  }}
                />
              </div>

              <div className="flex flex-wrap items-center justify-between gap-2 pt-0.5">
                <div className="inline-flex items-center gap-1">
                  <button
                    type="button"
                    onClick={() => commitPage(currentPage - 10)}
                    disabled={currentPage <= 0}
                    className="px-1.5 py-1 text-[10px] rounded border border-[var(--brd)] bg-[var(--bg)]/80 text-[var(--crmd)] hover:text-[var(--gldi)] hover:border-[var(--gldd)] disabled:opacity-40 transition-colors cursor-pointer tabular-nums whitespace-nowrap shrink-0"
                    title="Back 10 pages"
                  >
                    -10
                  </button>
                  <button
                    type="button"
                    onClick={() => commitPage(currentPage - 1)}
                    disabled={currentPage <= 0}
                    aria-label="Decrease current page"
                    className="p-1 rounded border border-[var(--brd)] bg-[var(--bg)]/80 text-[var(--crmd)] hover:text-[var(--gldi)] hover:border-[var(--gldd)] disabled:opacity-40 transition-colors cursor-pointer"
                  >
                    <Minus size={11} />
                  </button>
                  <input
                    type="number"
                    min={0}
                    max={totalPages > 0 ? totalPages : undefined}
                    aria-label="Current page number"
                    value={pageDraft}
                    onChange={(e) => setPageDraft(e.target.value)}
                    onBlur={() => commitPage(parseInt(pageDraft, 10) || 0)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter') {
                        commitPage(parseInt(pageDraft, 10) || 0);
                      }
                    }}
                    className="w-12 bg-[var(--bg)] border border-[var(--brd)] text-[var(--crm)] text-[11px] text-center py-0.5 px-1 rounded outline-none focus:border-[var(--gldd)] tabular-nums"
                  />
                  <button
                    type="button"
                    onClick={() => commitPage(currentPage + 1)}
                    disabled={totalPages > 0 && currentPage >= totalPages}
                    aria-label="Increase current page"
                    className="p-1 rounded border border-[var(--brd)] bg-[var(--bg)]/80 text-[var(--crmd)] hover:text-[var(--gldi)] hover:border-[var(--gldd)] disabled:opacity-40 transition-colors cursor-pointer"
                  >
                    <Plus size={11} />
                  </button>
                  <button
                    type="button"
                    onClick={() => commitPage(currentPage + 10)}
                    disabled={totalPages > 0 && currentPage >= totalPages}
                    className="px-1.5 py-1 text-[10px] rounded border border-[var(--brd)] bg-[var(--bg)]/80 text-[var(--crmd)] hover:text-[var(--gldi)] hover:border-[var(--gldd)] disabled:opacity-40 transition-colors cursor-pointer tabular-nums whitespace-nowrap shrink-0"
                    title="Forward 10 pages"
                  >
                    +10
                  </button>
                </div>

                <span className="text-[11px] text-[var(--txtd)] tabular-nums whitespace-nowrap">
                  {totalPages > 0
                    ? `${currentPage.toLocaleString()} / ${totalPages.toLocaleString()} p`
                    : 'Set total pages in edit'}
                </span>
              </div>
            </div>
          </div>

          {/* Floating 3D Book */}
          <div className="relative shrink-0 flex items-center justify-center">
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -inset-8 rounded-full blur-2xl transition-colors duration-500"
              style={{
                background: `radial-gradient(circle, ${hexToRgba(bookPalette.bg, 0.72)} 0%, ${hexToRgba(bookPalette.accent, 0.28)} 45%, transparent 75%)`,
              }}
            />
            <div className="relative z-10">
              <FloatingBook3D book={activeBook} onClick={() => onSelectBook(activeBook.id)} />
            </div>
          </div>
        </div>
      ) : (
        <div className="relative z-10 flex-1 flex flex-col items-center justify-center text-center py-5 px-3 gap-2.5">
          <BookOpen size={22} className="text-[var(--gldd)]" />
          <div className="text-xs text-[var(--txtd)] max-w-[260px] leading-relaxed">
            No books marked as <span className="text-[var(--crmd)]">Started</span> right now. Start a book to track your page progress and see it float here.
          </div>
          <button
            type="button"
            onClick={onAddBook}
            className="px-3.5 py-1.5 text-xs rounded-md bg-[var(--gnd)] border border-[var(--gn)] text-[var(--crm)] hover:bg-[var(--gn)] hover:text-white transition-colors cursor-pointer whitespace-nowrap"
          >
            + Add Book
          </button>
        </div>
      )}
    </section>
  );
}
