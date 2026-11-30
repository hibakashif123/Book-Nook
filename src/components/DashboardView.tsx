import { DragEvent, useEffect, useMemo, useState } from 'react';
import { Loader2, RefreshCw, Search, Star } from 'lucide-react';
import { Book, SHELF_STYLES, ShelfFrameConfig, ShelfStyleId } from '../types';
import { extractYear, formatDate, resolveShelfIndex, SPINE_COLORS, topValue } from '../utils/formatters';
import {
  buildFallbackPalette,
  extractSpinePaletteFromCover,
  getCachedSpinePalette,
  hexToRgba,
  SpinePalette,
} from '../utils/spinePalette';
import { BookCover } from './BookCover';
import { BookshelfSpine } from './BookshelfSpine';
import { CurrentlyReadingCard } from './CurrentlyReadingCard';
import { FloatingBook3D } from './FloatingBook3D';
import { StarRating, StatusLabel } from './RatingsAndBadges';
import { ReadingSummaryCard } from './ReadingSummaryCard';
import { ThemedShelfDecor } from './ShelfDecor';

interface DashboardViewProps {
  books: Book[];
  shelfStyle: ShelfStyleId;
  framePhotos: Record<string, string>;
  matchingSpines: boolean;
  onMatchSpines: () => void;
  onReorderBooks: (
    fromId: string,
    toId: string | null,
    side: 'before' | 'after',
    targetShelf: number
  ) => void;
  onUpdateBookProgress: (bookId: string, currentPage: number) => void;
  onEditFrame: (frame: ShelfFrameConfig) => void;
  onSelectBook: (id: string) => void;
  onAddBook: () => void;
}

const MONTHS = ['J', 'F', 'M', 'A', 'M', 'J', 'J', 'A', 'S', 'O', 'N', 'D'];

const STATUS_COLORS: Record<string, string> = {
  Finished: 'var(--gn)',
  Started: 'var(--blu)',
  'Not Finished': 'var(--red)',
  DNF: 'var(--gldd)',
};

function getShelfBackTexture(shelfStyle: ShelfStyleId): string | undefined {
  switch (shelfStyle) {
    case 'wooden':
      return 'repeating-linear-gradient(90deg, rgba(0,0,0,0.16) 0px, rgba(0,0,0,0.16) 2px, rgba(255,215,160,0.025) 2px, rgba(255,215,160,0.025) 4px, transparent 4px, transparent 52px)';
    case 'modern':
      return 'repeating-linear-gradient(90deg, rgba(255,255,255,0.025) 0px, rgba(255,255,255,0.025) 7px, rgba(0,0,0,0.22) 7px, rgba(0,0,0,0.22) 14px)';
    case 'royal':
      return 'repeating-linear-gradient(90deg, rgba(165,30,45,0.16) 0px, rgba(165,30,45,0.16) 24px, rgba(15,4,6,0.22) 24px, rgba(15,4,6,0.22) 48px)';
    case 'nordic':
      return 'linear-gradient(125deg, rgba(255,252,242,0.38) 0%, transparent 45%), repeating-linear-gradient(90deg, rgba(135,105,70,0.07) 0px, rgba(135,105,70,0.07) 1px, transparent 1px, transparent 40px)';
    case 'industrial':
      return 'linear-gradient(335deg, rgba(60,30,22,0.28) 23px, transparent 23px), linear-gradient(155deg, rgba(46,24,18,0.28) 23px, transparent 23px), linear-gradient(335deg, rgba(52,28,20,0.24) 23px, transparent 23px), linear-gradient(155deg, rgba(42,22,16,0.24) 23px, transparent 23px)';
    case 'emerald':
      return 'repeating-linear-gradient(90deg, rgba(210,175,95,0.04) 0px, rgba(210,175,95,0.04) 1px, transparent 1px, transparent 58px)';
    default:
      return undefined;
  }
}

function LedgerCell({
  label,
  value,
  sub,
}: {
  label: string;
  value: string | number;
  sub?: string;
}) {
  const strVal = String(value);
  const isLong = strVal.length > 9;

  return (
    <div className="px-4 py-3.5 text-center transition-colors hover:bg-[var(--row-hov)]">
      <div className="text-[11px] text-[var(--txtd)] tracking-wide mb-1">{label}</div>
      <div
        className={`font-display font-semibold text-[var(--gldi)] tabular-nums truncate ${
          isLong ? 'text-sm leading-7' : 'text-[22px] leading-7'
        }`}
        title={strVal}
      >
        {strVal}
      </div>
      {sub ? <div className="text-[10px] text-[var(--gldd)] mt-0.5 tabular-nums">{sub}</div> : null}
    </div>
  );
}

export function DashboardView({
  books,
  shelfStyle,
  framePhotos,
  matchingSpines,
  onMatchSpines,
  onReorderBooks,
  onUpdateBookProgress,
  onEditFrame,
  onSelectBook,
  onAddBook,
}: DashboardViewProps) {
  const [selectedYear, setSelectedYear] = useState<string>('all');
  const [finderId, setFinderId] = useState<string>('');
  const [quoteSeed, setQuoteSeed] = useState<number>(0);
  const [draggingId, setDraggingId] = useState<string | null>(null);
  const [dropTarget, setDropTarget] = useState<{
    id: string;
    side: 'before' | 'after';
    shelf: number;
  } | null>(null);
  const [hoverShelf, setHoverShelf] = useState<number | null>(null);
  const [lampOn, setLampOn] = useState(true);

  const activeShelfStyle = useMemo(
    () => SHELF_STYLES.find((s) => s.id === shelfStyle) || SHELF_STYLES[0],
    [shelfStyle]
  );

  const shelves = useMemo(() => {
    const grouped = new Map<number, Book[]>();
    let maxShelf = 2; // Always display at least 3 wooden shelves

    books.forEach((b, idx) => {
      const shelfIdx = resolveShelfIndex(b, idx, books.length);
      if (shelfIdx > maxShelf) maxShelf = shelfIdx;
      const list = grouped.get(shelfIdx);
      if (list) {
        list.push(b);
      } else {
        grouped.set(shelfIdx, [b]);
      }
    });

    const tiers: Book[][] = [];
    for (let s = 0; s <= maxShelf; s += 1) {
      tiers.push(grouped.get(s) || []);
    }
    return tiers;
  }, [books]);

  const years = useMemo(() => {
    const set = new Set<string>();
    books.forEach((b) => {
      const y = extractYear(b.finishDate) || extractYear(b.startDate);
      if (y) set.add(y);
    });
    return Array.from(set).sort().reverse();
  }, [books]);

  const filteredBooks = useMemo(() => {
    if (selectedYear === 'all') return books;
    return books.filter((b) => extractYear(b.finishDate || b.startDate) === selectedYear);
  }, [books, selectedYear]);

  const finishedBooks = useMemo(
    () => filteredBooks.filter((b) => b.status === 'Finished'),
    [filteredBooks]
  );
  const startedBooks = useMemo(
    () => filteredBooks.filter((b) => b.status === 'Started'),
    [filteredBooks]
  );

  const totalCost = useMemo(
    () => books.reduce((sum, b) => sum + (Number(b.cost) || 0), 0),
    [books]
  );
  const totalPages = useMemo(
    () => books.reduce((sum, b) => sum + (Number(b.pages) || 0), 0),
    [books]
  );
  const totalAudioHours = useMemo(
    () => books.reduce((sum, b) => sum + (Number(b.audioHours) || 0), 0),
    [books]
  );

  const avgRating = useMemo(() => {
    const rated = finishedBooks.filter((b) => b.rating > 0);
    if (!rated.length) return '—';
    const sum = rated.reduce((acc, b) => acc + b.rating, 0);
    return (sum / rated.length).toFixed(1);
  }, [finishedBooks]);

  const ratingCounts = useMemo(
    () => [1, 2, 3, 4, 5].map((r) => filteredBooks.filter((b) => Number(b.rating) === r).length),
    [filteredBooks]
  );
  const maxRatingCount = Math.max(...ratingCounts, 1);
  const peakRatingCount = Math.max(...ratingCounts);

  const statusCounts = useMemo(() => {
    const map: Record<string, number> = {};
    filteredBooks.forEach((b) => {
      if (b.status) {
        map[b.status] = (map[b.status] || 0) + 1;
      }
    });
    return Object.entries(map);
  }, [filteredBooks]);

  const donutSegments = useMemo(() => {
    const total = filteredBooks.length;
    if (!total) return [];
    const radius = 27;
    const circumference = 2 * Math.PI * radius;
    let offset = 0;

    return statusCounts.map(([status, count]) => {
      const length = (count / total) * circumference;
      const seg = {
        status,
        count,
        color: STATUS_COLORS[status] || 'var(--gldi)',
        dashArray: `${length} ${circumference - length}`,
        dashOffset: -offset,
      };
      offset += length;
      return seg;
    });
  }, [statusCounts, filteredBooks.length]);

  const monthlyCounts = useMemo(
    () =>
      MONTHS.map((_, monthIdx) =>
        books.filter((b) => {
          if (!b.finishDate) return false;
          const parts = b.finishDate.split('-');
          const matchesMonth = parseInt(parts[1], 10) - 1 === monthIdx;
          const matchesYear = selectedYear === 'all' || parts[0] === selectedYear;
          return matchesMonth && matchesYear;
        }).length
      ),
    [books, selectedYear]
  );
  const maxMonthCount = Math.max(...monthlyCounts, 1);
  const peakMonthCount = Math.max(...monthlyCounts);

  const finderBook = useMemo(() => {
    if (!books.length) return null;
    if (finderId) {
      return books.find((b) => b.id === finderId) || books[books.length - 1];
    }
    return books[books.length - 1];
  }, [books, finderId]);

  const [extractedFinderPalette, setExtractedFinderPalette] = useState<SpinePalette | null>(() =>
    finderBook ? getCachedSpinePalette(finderBook.coverUrl) : null
  );

  useEffect(() => {
    let active = true;
    if (!finderBook?.coverUrl) {
      setExtractedFinderPalette(null);
      return;
    }
    const cached = getCachedSpinePalette(finderBook.coverUrl);
    if (cached) {
      setExtractedFinderPalette(cached);
      return;
    }
    setExtractedFinderPalette(null);
    extractSpinePaletteFromCover(finderBook.coverUrl).then((res) => {
      if (active && res) setExtractedFinderPalette(res);
    });
    return () => {
      active = false;
    };
  }, [finderBook?.id, finderBook?.coverUrl]);

  const finderPalette = useMemo<SpinePalette | null>(() => {
    if (!finderBook) return null;
    if (extractedFinderPalette) return extractedFinderPalette;
    const hash = Array.from(finderBook.id || finderBook.title).reduce(
      (acc, ch) => acc + ch.charCodeAt(0),
      0
    );
    return buildFallbackPalette(SPINE_COLORS[hash % SPINE_COLORS.length]);
  }, [finderBook, extractedFinderPalette]);

  const lastFinished = useMemo(
    () =>
      books
        .filter((b) => Boolean(b.finishDate))
        .sort((a, b) => b.finishDate.localeCompare(a.finishDate))
        .slice(0, 3),
    [books]
  );

  const quoteBooks = useMemo(() => books.filter((b) => Boolean(b.quote)), [books]);
  const activeQuote = useMemo(() => {
    if (!quoteBooks.length) return null;
    const idx = quoteSeed % quoteBooks.length;
    return quoteBooks[idx];
  }, [quoteBooks, quoteSeed]);

  const favoriteBooks = useMemo(() => books.filter((b) => b.fav === 'yes'), [books]);

  return (
    <div className="space-y-4">
      {/* Header Row */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="font-display italic text-[28px] text-[var(--gldi)]">Dashboard</h1>
        <div className="flex items-center gap-2.5">
          <select
            aria-label="Filter dashboard by year"
            value={selectedYear}
            onChange={(e) => setSelectedYear(e.target.value)}
            className="bg-[var(--card)] border border-[var(--brd)] text-[var(--txt)] text-xs px-3 py-1.5 rounded-full outline-none focus:border-[var(--gldd)] cursor-pointer"
          >
            <option value="all" className="bg-[var(--pan)]">
              All Years
            </option>
            {years.map((y) => (
              <option key={y} value={y} className="bg-[var(--pan)]">
                {y}
              </option>
            ))}
          </select>
          <button
            type="button"
            onClick={onAddBook}
            className="px-4 py-1.5 text-xs rounded-full bg-[var(--gnd)] border border-[var(--gn)] text-[var(--crm)] hover:bg-[var(--gn)] hover:text-white transition-colors cursor-pointer whitespace-nowrap"
          >
            + Add Book
          </button>
        </div>
      </div>

      {/* Row 1: Focal Hero Split — Bookshelf Showcase (7) + 3D Book Finder Stage (5) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-stretch">
        <section
          aria-label="Your Bookshelf"
          className="lg:col-span-7 bg-[var(--card)] border border-[var(--brd)] rounded-[24px] p-5 flex flex-col justify-between"
        >
          <div className="flex items-center justify-between gap-2 mb-3">
            <div>
              <h2 className="font-display italic text-lg text-[var(--gldi)] leading-tight">
                Your Bookshelf
              </h2>
              <p className="text-[11px] text-[var(--txtd)] tabular-nums">
                {books.length} {books.length === 1 ? 'volume' : 'volumes'} across {shelves.length} shelves
                {books.length > 0 ? ' · Drag books between shelves' : ''}
              </p>
            </div>
            {books.length > 0 && (
              <button
                type="button"
                onClick={onMatchSpines}
                disabled={matchingSpines}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 text-[11px] rounded-full border border-[var(--gldd)] text-[var(--gldi)] hover:bg-[var(--gldd)] hover:text-[var(--bg)] transition-colors cursor-pointer disabled:opacity-60 whitespace-nowrap"
                title="Search Google Books & Open Library to match covers, publishers, and spine colors"
              >
                {matchingSpines ? (
                  <Loader2 size={12} className="animate-spin" />
                ) : (
                  <Search size={12} />
                )}
                <span>{matchingSpines ? 'Matching Spines...' : 'Match Spines'}</span>
              </button>
            )}
          </div>

          {/* Multi-Tiered Styled Bookcase */}
          <div
            className={`relative border border-black/55 overflow-hidden flex-1 flex flex-col shadow-[0_10px_24px_rgba(0,0,0,0.42)] ${
              shelfStyle === 'modern' ? 'rounded-xl' : 'rounded-2xl'
            }`}
          >
            {/* Top Bookcase Crown Trim */}
            <div
              className={`w-full border-b border-black/55 shrink-0 ${
                shelfStyle === 'royal' ? 'h-3.5' : shelfStyle === 'modern' ? 'h-1.5' : 'h-2.5'
              }`}
              style={{
                background: activeShelfStyle.crownBg,
                borderBottomColor:
                  shelfStyle === 'royal' && activeShelfStyle.accentTrim
                    ? activeShelfStyle.accentTrim
                    : undefined,
              }}
            />

            {/* Bookcase Body with Left & Right Side Stiles */}
            <div className="relative flex-1 flex">
              {/* Left Side Panel */}
              <div
                aria-hidden="true"
                className={`${
                  shelfStyle === 'modern' ? 'w-1.5 sm:w-2' : 'w-2.5 sm:w-3'
                } shrink-0 border-r border-black/50`}
                style={{
                  background: activeShelfStyle.sideRailBg,
                }}
              />

              {/* Stacked Shelves */}
              <div className="flex-1 min-w-0 flex flex-col">
                {shelves.map((shelfBooks, shelfIdx) => {
                  const isShelfHovered = draggingId !== null && hoverShelf === shelfIdx;
                  const isLastShelf = shelfIdx === shelves.length - 1;

                  return (
                    <div
                      key={shelfIdx}
                      className={`relative flex-1 flex flex-col justify-end transition-colors ${
                        isShelfHovered ? 'ring-1 ring-inset ring-[var(--gldi)]/45' : ''
                      }`}
                      style={{
                        background: activeShelfStyle.nicheBg,
                        boxShadow:
                          shelfStyle === 'nordic'
                            ? 'inset 0 8px 16px rgba(95, 72, 42, 0.16)'
                            : 'inset 0 12px 22px rgba(0, 0, 0, 0.42)',
                      }}
                      onDragOver={(e: DragEvent<HTMLDivElement>) => {
                        if (!draggingId) return;
                        e.preventDefault();
                        e.dataTransfer.dropEffect = 'move';
                        if (hoverShelf !== shelfIdx) setHoverShelf(shelfIdx);
                      }}
                      onDragLeave={(e: DragEvent<HTMLDivElement>) => {
                        if (!e.currentTarget.contains(e.relatedTarget as Node)) {
                          setHoverShelf((cur) => (cur === shelfIdx ? null : cur));
                        }
                      }}
                      onDrop={(e: DragEvent<HTMLDivElement>) => {
                        e.preventDefault();
                        const fromId = draggingId || e.dataTransfer.getData('text/plain');
                        if (fromId) {
                          if (dropTarget && dropTarget.shelf === shelfIdx) {
                            onReorderBooks(fromId, dropTarget.id, dropTarget.side, shelfIdx);
                          } else {
                            onReorderBooks(fromId, null, 'after', shelfIdx);
                          }
                        }
                        setDraggingId(null);
                        setDropTarget(null);
                        setHoverShelf(null);
                      }}
                    >
                      {/* Realistic theme back-wall paneling / masonry / fluted slats */}
                      <div
                        aria-hidden="true"
                        className="absolute inset-0 pointer-events-none"
                        style={{
                          backgroundImage: getShelfBackTexture(shelfStyle),
                          backgroundSize: shelfStyle === 'industrial' ? '48px 26px' : undefined,
                          backgroundPosition:
                            shelfStyle === 'industrial'
                              ? '0 0, 0 13px, 24px 13px, 24px 26px'
                              : undefined,
                        }}
                      />

                      {/* Royal crimson gilded back-panel border inlay */}
                      {shelfStyle === 'royal' && (
                        <div
                          aria-hidden="true"
                          className="absolute inset-x-3 top-2.5 bottom-4 border border-[#d8b15a]/20 pointer-events-none"
                        />
                      )}

                      {/* Modern concealed under-shelf warm LED strip glow */}
                      {shelfStyle === 'modern' && (
                        <div
                          aria-hidden="true"
                          className="absolute inset-x-0 top-0 h-8 pointer-events-none"
                          style={{
                            background:
                              'linear-gradient(to bottom, rgba(255, 232, 185, 0.16) 0%, transparent 100%)',
                          }}
                        />
                      )}

                      {/* Ambient lighting on top shelf (themed lamp) & middle shelf */}
                      {shelfIdx === 0 && lampOn && (
                        <div
                          aria-hidden="true"
                          className="absolute inset-0 pointer-events-none transition-opacity duration-300"
                          style={{
                            background:
                              shelfStyle === 'modern'
                                ? 'radial-gradient(circle at 88% 46%, rgba(255, 242, 204, 0.18) 0%, transparent 52%)'
                                : 'radial-gradient(circle at 88% 46%, rgba(255, 206, 110, 0.2) 0%, transparent 52%)',
                          }}
                        />
                      )}
                      {shelfIdx === 1 && (shelfStyle === 'wooden' || shelfStyle === 'royal' || shelfStyle === 'emerald' || shelfStyle === 'nordic') && (
                        <div
                          aria-hidden="true"
                          className="absolute inset-0 pointer-events-none"
                          style={{
                            background:
                              'radial-gradient(circle at 90% 58%, rgba(255, 190, 92, 0.14) 0%, transparent 44%)',
                          }}
                        />
                      )}

                      {/* Shelf Row: Books + Theme-Matched Ornaments resting flush on plank */}
                      <div className="relative z-10 flex items-end gap-2.5 overflow-x-auto px-3 pt-4 min-h-[118px]">
                        {/* Left-side Theme Ornament */}
                        <div className="flex items-end shrink-0">
                          <ThemedShelfDecor
                            shelfStyle={shelfStyle}
                            shelfIdx={shelfIdx}
                            side="left"
                            lampOn={lampOn}
                            onToggleLamp={() => setLampOn((v) => !v)}
                            framePhotos={framePhotos}
                            onEditFrame={onEditFrame}
                          />
                        </div>

                        {/* Book Spines on This Shelf */}
                        <div className="flex items-end gap-1 shrink-0">
                          {shelfBooks.length > 0 ? (
                            shelfBooks.map((b, i) => (
                              <BookshelfSpine
                                key={b.id}
                                book={b}
                                index={shelfIdx * 10 + i}
                                isDragging={draggingId === b.id}
                                dropSide={dropTarget?.id === b.id ? dropTarget.side : null}
                                onSelect={() => onSelectBook(b.id)}
                                onDragStart={(e) => {
                                  setDraggingId(b.id);
                                  e.dataTransfer.effectAllowed = 'move';
                                  e.dataTransfer.setData('text/plain', b.id);
                                }}
                                onDragOver={(e) => {
                                  e.preventDefault();
                                  e.stopPropagation();
                                  const fromId = draggingId;
                                  if (hoverShelf !== shelfIdx) setHoverShelf(shelfIdx);
                                  if (!fromId || fromId === b.id) {
                                    setDropTarget(null);
                                    return;
                                  }
                                  e.dataTransfer.dropEffect = 'move';
                                  const rect = e.currentTarget.getBoundingClientRect();
                                  const side: 'before' | 'after' =
                                    e.clientX < rect.left + rect.width / 2 ? 'before' : 'after';
                                  setDropTarget((prev) =>
                                    prev?.id === b.id &&
                                    prev.side === side &&
                                    prev.shelf === shelfIdx
                                      ? prev
                                      : { id: b.id, side, shelf: shelfIdx }
                                  );
                                }}
                                onDrop={(e) => {
                                  e.preventDefault();
                                  e.stopPropagation();
                                  const fromId =
                                    draggingId || e.dataTransfer.getData('text/plain');
                                  if (fromId && fromId !== b.id) {
                                    const rect = e.currentTarget.getBoundingClientRect();
                                    const side: 'before' | 'after' =
                                      e.clientX < rect.left + rect.width / 2 ? 'before' : 'after';
                                    onReorderBooks(fromId, b.id, side, shelfIdx);
                                  }
                                  setDraggingId(null);
                                  setDropTarget(null);
                                  setHoverShelf(null);
                                }}
                                onDragEnd={() => {
                                  setDraggingId(null);
                                  setDropTarget(null);
                                  setHoverShelf(null);
                                }}
                                onMoveStep={(dir) => {
                                  const targetIndex = i + dir;
                                  if (targetIndex < 0 || targetIndex >= shelfBooks.length) return;
                                  const targetBook = shelfBooks[targetIndex];
                                  onReorderBooks(
                                    b.id,
                                    targetBook.id,
                                    dir < 0 ? 'before' : 'after',
                                    shelfIdx
                                  );
                                }}
                              />
                            ))
                          ) : (
                            <div
                              className={`italic text-[11px] pb-3 px-2 opacity-85 ${
                                shelfStyle === 'nordic' ? 'text-[#5c4a32]' : 'text-[var(--txtd)]'
                              }`}
                            >
                              {books.length === 0 && shelfIdx === 0
                                ? 'Add books to fill your shelves.'
                                : draggingId
                                  ? 'Drop book onto this shelf'
                                  : 'Empty shelf · drag books here'}
                            </div>
                          )}
                        </div>

                        {/* Right-side Theme Ornament */}
                        <div className="ml-auto pl-2 flex items-end shrink-0">
                          <ThemedShelfDecor
                            shelfStyle={shelfStyle}
                            shelfIdx={shelfIdx}
                            side="right"
                            lampOn={lampOn}
                            onToggleLamp={() => setLampOn((v) => !v)}
                            framePhotos={framePhotos}
                            onEditFrame={onEditFrame}
                          />
                        </div>
                      </div>

                      {/* Visible Realistic Shelf Plank + Under-Shelf Brackets */}
                      <div className="relative z-10 w-full select-none pointer-events-none">
                        {/* Subtle ambient-occlusion line where back wall meets plank */}
                        <div
                          className="h-[2px] w-full"
                          style={{
                            background:
                              shelfStyle === 'nordic'
                                ? 'rgba(90, 68, 40, 0.22)'
                                : 'rgba(0, 0, 0, 0.45)',
                          }}
                        />
                        {/* Top depth surface where books and ornaments sit */}
                        <div
                          className={`w-full ${shelfStyle === 'modern' ? 'h-1.5' : 'h-2.5'}`}
                          style={{
                            background: activeShelfStyle.plankTopBg,
                            borderTop: `1px solid ${activeShelfStyle.plankTopBorder}`,
                            boxShadow:
                              shelfStyle === 'nordic'
                                ? 'inset 0 1px 2px rgba(90, 68, 40, 0.14)'
                                : 'inset 0 2px 4px rgba(0, 0, 0, 0.3)',
                          }}
                        />
                        {/* Shelf front face with material finish & theme inlay */}
                        <div
                          className={`relative w-full border-y border-black/45 flex items-center justify-between px-3 ${
                            shelfStyle === 'modern'
                              ? 'h-2'
                              : shelfStyle === 'royal'
                                ? 'h-3.5'
                                : 'h-3'
                          }`}
                          style={{
                            background: activeShelfStyle.plankFrontBg,
                            boxShadow: isLastShelf
                              ? 'none'
                              : shelfStyle === 'nordic'
                                ? '0 5px 12px rgba(70, 50, 25, 0.26)'
                                : '0 8px 16px rgba(0, 0, 0, 0.6)',
                          }}
                        >
                          {/* Royal gilt inlay / Emerald brass / Modern steel edge strip */}
                          {(shelfStyle === 'royal' ||
                            shelfStyle === 'emerald' ||
                            shelfStyle === 'modern') &&
                            activeShelfStyle.accentTrim && (
                              <span
                                className="absolute inset-x-0 top-[2px] h-[1px] opacity-80"
                                style={{ backgroundColor: activeShelfStyle.accentTrim }}
                              />
                            )}
                          {shelfStyle === 'royal' && activeShelfStyle.accentTrim && (
                            <span
                              className="absolute inset-x-0 bottom-[2px] h-[1px] opacity-50"
                              style={{ backgroundColor: activeShelfStyle.accentTrim }}
                            />
                          )}
                          {/* Industrial forged iron rivets */}
                          {shelfStyle === 'industrial' && (
                            <>
                              <span className="w-1.5 h-1.5 rounded-full bg-[#6e747e] border border-black/60" />
                              <span className="w-1.5 h-1.5 rounded-full bg-[#6e747e] border border-black/60" />
                            </>
                          )}
                        </div>

                        {/* Under-shelf theme brackets on upper shelves */}
                        {!isLastShelf && shelfStyle !== 'modern' && shelfStyle !== 'nordic' && (
                          <div className="absolute left-0 right-0 top-full flex justify-between px-4 pointer-events-none">
                            <span
                              className="w-3.5 h-2.5 rounded-b-sm border-x border-b border-black/50"
                              style={{
                                background:
                                  shelfStyle === 'royal'
                                    ? 'linear-gradient(to bottom, #d8b15a, #7a5414)'
                                    : shelfStyle === 'emerald'
                                      ? 'linear-gradient(to bottom, #c99c43, #6e4e16)'
                                      : shelfStyle === 'industrial'
                                        ? 'linear-gradient(to bottom, #373c44, #1c1e22)'
                                        : 'linear-gradient(to bottom, #5a3414, #331c08)',
                              }}
                            />
                            <span
                              className="w-3.5 h-2.5 rounded-b-sm border-x border-b border-black/50"
                              style={{
                                background:
                                  shelfStyle === 'royal'
                                    ? 'linear-gradient(to bottom, #d8b15a, #7a5414)'
                                    : shelfStyle === 'emerald'
                                      ? 'linear-gradient(to bottom, #c99c43, #6e4e16)'
                                      : shelfStyle === 'industrial'
                                        ? 'linear-gradient(to bottom, #373c44, #1c1e22)'
                                        : 'linear-gradient(to bottom, #5a3414, #331c08)',
                              }}
                            />
                          </div>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>

              {/* Right Side Panel */}
              <div
                aria-hidden="true"
                className={`${
                  shelfStyle === 'modern' ? 'w-1.5 sm:w-2' : 'w-2.5 sm:w-3'
                } shrink-0 border-l border-black/50`}
                style={{
                  background: activeShelfStyle.sideRailBg,
                }}
              />
            </div>

            {/* Bookcase Bottom Plinth & Brackets */}
            <div
              aria-hidden="true"
              className="h-2.5 w-full border-t border-black/55 shrink-0 flex justify-between items-center px-6"
              style={{
                background: activeShelfStyle.plinthBg,
              }}
            >
              <span
                className="w-4 h-1 rounded-full"
                style={{
                  backgroundColor:
                    shelfStyle === 'royal' || shelfStyle === 'emerald'
                      ? 'rgba(216, 177, 90, 0.35)'
                      : 'rgba(255, 235, 195, 0.14)',
                }}
              />
              <span
                className="w-4 h-1 rounded-full"
                style={{
                  backgroundColor:
                    shelfStyle === 'royal' || shelfStyle === 'emerald'
                      ? 'rgba(216, 177, 90, 0.35)'
                      : 'rgba(255, 235, 195, 0.14)',
                }}
              />
            </div>
          </div>
        </section>

        <section
          aria-label="Book Finder"
          className="relative overflow-hidden lg:col-span-5 bg-[var(--card)] border border-[var(--brd)] rounded-[24px] p-5 flex flex-col justify-between transition-all duration-500"
          style={{
            backgroundImage: finderPalette
              ? [
                  `radial-gradient(ellipse 72% 92% at 80% 56%, ${hexToRgba(finderPalette.bg, 0.72)} 0%, ${hexToRgba(finderPalette.topBg, 0.4)} 40%, ${hexToRgba(finderPalette.bottomBg, 0.14)} 68%, transparent 92%)`,
                  `radial-gradient(circle at 80% 54%, ${hexToRgba(finderPalette.accent, 0.22)} 0%, transparent 46%)`,
                ].join(', ')
              : 'radial-gradient(circle at 82% 58%, rgba(201, 153, 58, 0.12) 0%, transparent 55%)',
          }}
        >
          <div className="relative z-10 flex items-center justify-between gap-3 mb-3">
            <h2 className="font-display italic text-lg text-[var(--gldi)] leading-tight">
              Book Finder
            </h2>
            <select
              aria-label="Choose a book to inspect"
              value={finderBook?.id || ''}
              onChange={(e) => setFinderId(e.target.value)}
              className="max-w-[200px] bg-[var(--bg)] border border-[var(--brd)] text-[var(--txt)] text-xs px-3 py-1 rounded-full outline-none focus:border-[var(--gldd)] truncate cursor-pointer"
            >
              {books.length === 0 ? (
                <option value="" className="bg-[var(--pan)]">
                  — No books yet —
                </option>
              ) : (
                books.map((b) => (
                  <option key={b.id} value={b.id} className="bg-[var(--pan)]">
                    {b.title}
                  </option>
                ))
              )}
            </select>
          </div>

          {finderBook && finderPalette ? (
            <div className="relative z-10 flex items-center justify-between gap-4 flex-1 py-1">
              <div className="min-w-0 flex-1 space-y-1.5">
                <div className="font-display text-base font-semibold text-[var(--crm)] leading-snug line-clamp-2">
                  {finderBook.title}
                </div>
                <div className="text-xs text-[var(--txtd)]">
                  {[finderBook.author, finderBook.genre].filter(Boolean).join(' · ') || '—'}
                </div>
                {finderBook.format && (
                  <div className="text-[11px] text-[var(--txtd)]">
                    {[finderBook.format, finderBook.publisher].filter(Boolean).join(' · ')}
                  </div>
                )}
                <div className="flex flex-wrap items-center gap-2 pt-1">
                  <StatusLabel status={finderBook.status} />
                  <StarRating rating={finderBook.rating} />
                </div>
                {finderBook.series && (
                  <div className="text-[11px] text-[var(--gldd)] pt-0.5">
                    Series: {finderBook.series}
                    {finderBook.seriesNum ? ` #${finderBook.seriesNum}` : ''}
                  </div>
                )}
                {finderBook.pages > 0 && (
                  <div className="text-[11px] text-[var(--txtd)] tabular-nums">
                    {finderBook.pages.toLocaleString()} pages
                  </div>
                )}
              </div>
              <div className="relative shrink-0 flex items-center justify-center">
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute -inset-8 rounded-full blur-2xl transition-colors duration-500"
                  style={{
                    background: `radial-gradient(circle, ${hexToRgba(finderPalette.bg, 0.75)} 0%, ${hexToRgba(finderPalette.accent, 0.3)} 45%, transparent 75%)`,
                  }}
                />
                <div className="relative z-10">
                  <FloatingBook3D
                    book={finderBook}
                    onClick={() => onSelectBook(finderBook.id)}
                  />
                </div>
              </div>
            </div>
          ) : (
            <div className="flex-1 flex items-center justify-center text-xs text-[var(--txtd)] italic py-6">
              Add a book to inspect its floating 3D edition here.
            </div>
          )}
        </section>
      </div>

      {/* Row 2: Unified Reading Ledger Strip */}
      <section
        aria-label="Key reading metrics"
        className="bg-[var(--card)] border border-[var(--brd)] rounded-[22px] overflow-hidden"
      >
        <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-8 divide-x divide-y lg:divide-y-0 divide-[var(--brdd)]">
          <LedgerCell label="Finished" value={finishedBooks.length} sub={`${startedBooks.length} started`} />
          <LedgerCell label="Pages Read" value={totalPages.toLocaleString()} />
          <LedgerCell label="Avg Rating" value={avgRating} />
          <LedgerCell label="Book Cost" value={`$${totalCost.toFixed(2)}`} sub="all time" />
          <LedgerCell label="Hrs Listened" value={totalAudioHours.toFixed(1)} />
          <LedgerCell label="Top Genre" value={topValue(filteredBooks, 'genre')} />
          <LedgerCell label="Top Format" value={topValue(filteredBooks, 'format')} />
          <LedgerCell label="Top Author" value={topValue(filteredBooks, 'author')} />
        </div>
      </section>

      {/* Row 3: Compact Reading Summary (4) + Currently Reading (5) + Rating & Status Stack (3) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-stretch">
        <div className="lg:col-span-4">
          <ReadingSummaryCard books={filteredBooks} selectedYear={selectedYear} />
        </div>

        <div className="lg:col-span-5">
          <CurrentlyReadingCard
            books={books}
            onSelectBook={onSelectBook}
            onUpdateProgress={onUpdateBookProgress}
            onAddBook={onAddBook}
          />
        </div>

        <div className="lg:col-span-3 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-1 gap-4">
          <div className="bg-[var(--card)] border border-[var(--brd)] rounded-[24px] p-4 flex flex-col justify-between">
            <div className="text-xs text-[var(--txtd)] tracking-wide mb-2">Book Rating</div>
            <div className="flex items-end gap-2 h-[66px]">
              {ratingCounts.map((count, i) => {
                const height = Math.max(Math.round((count / maxRatingCount) * 50), 4);
                const isPeak = count > 0 && count === peakRatingCount;
                return (
                  <div key={i} className="flex-1 flex flex-col items-center justify-end gap-1 h-full">
                    <div
                      className="w-full max-w-[30px] rounded-t-full transition-all duration-200"
                      style={{
                        height: `${height}px`,
                        backgroundColor: isPeak ? 'var(--gldi)' : 'var(--gldd)',
                        opacity: count === 0 ? 0.28 : 1,
                      }}
                    />
                    <span className="text-[10px] text-[var(--txtd)] tabular-nums">{count}</span>
                  </div>
                );
              })}
            </div>
            <div className="flex justify-between mt-1.5 text-[10px] text-[var(--txtd)] border-t border-[var(--brdd)] pt-1.5">
              <span>1★</span>
              <span>2★</span>
              <span>3★</span>
              <span>4★</span>
              <span>5★</span>
            </div>
          </div>

          <div className="bg-[var(--card)] border border-[var(--brd)] rounded-[24px] p-4 flex flex-col justify-center">
            <div className="text-xs text-[var(--txtd)] tracking-wide mb-2">Reading Status</div>
            <div className="flex items-center gap-3.5">
              <div className="relative w-[70px] h-[70px] shrink-0">
                <svg viewBox="0 0 76 76" className="w-full h-full -rotate-90" aria-hidden="true">
                  <circle
                    cx="38"
                    cy="38"
                    r="27"
                    fill="none"
                    stroke="var(--brdd)"
                    strokeWidth="11"
                  />
                  {donutSegments.map((seg) => (
                    <circle
                      key={seg.status}
                      cx="38"
                      cy="38"
                      r="27"
                      fill="none"
                      stroke={seg.color}
                      strokeWidth="11"
                      strokeDasharray={seg.dashArray}
                      strokeDashoffset={seg.dashOffset}
                    />
                  ))}
                </svg>
                <div className="absolute inset-0 flex items-center justify-center font-display text-base font-semibold text-[var(--gldi)] tabular-nums">
                  {filteredBooks.length}
                </div>
              </div>
              <div className="text-[11px] leading-5 text-[var(--txt)] min-w-0">
                {statusCounts.length > 0 ? (
                  statusCounts.map(([status, count]) => (
                    <div key={status} className="flex items-center gap-1.5 truncate">
                      <span
                        className="inline-block w-2 h-2 rounded-full shrink-0"
                        style={{ backgroundColor: STATUS_COLORS[status] || 'var(--gldi)' }}
                      />
                      <span className="truncate">
                        {status}: <strong className="tabular-nums font-medium">{count}</strong>
                      </span>
                    </div>
                  ))
                ) : (
                  <div className="text-[var(--txtd)] italic">No books recorded</div>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Row 4: Monthly Cadence (5) + Last Finished (4) + Asymmetric Bookplate Quote (3) */}
      <div className="grid grid-cols-1 md:grid-cols-12 gap-4 items-stretch">
        <div className="md:col-span-5 bg-[var(--card)] border border-[var(--brd)] rounded-[24px] p-5 flex flex-col justify-between">
          <div className="text-xs text-[var(--txtd)] tracking-wide mb-3">Books per Month</div>
          <div>
            <div className="flex items-end gap-1.5 h-[72px]">
              {monthlyCounts.map((count, i) => {
                const height = Math.max(Math.round((count / maxMonthCount) * 56), 3);
                const isPeak = count > 0 && count === peakMonthCount;
                return (
                  <div key={i} className="flex-1 flex flex-col items-center justify-end gap-1 h-full">
                    <div
                      className="w-full rounded-t-full transition-all duration-200"
                      style={{
                        height: `${height}px`,
                        backgroundColor: isPeak ? 'var(--gnl)' : 'var(--gn)',
                        opacity: count === 0 ? 0.25 : 1,
                      }}
                    />
                    <span className="text-[9px] text-[var(--txtd)] tabular-nums min-h-[12px]">
                      {count > 0 ? count : ''}
                    </span>
                  </div>
                );
              })}
            </div>
            <div className="flex gap-1.5 mt-1 border-t border-[var(--brdd)] pt-1.5">
              {MONTHS.map((m, i) => (
                <div key={i} className="flex-1 text-center text-[9px] text-[var(--txtd)]">
                  {m}
                </div>
              ))}
            </div>
          </div>
        </div>

        <div className="md:col-span-4 bg-[var(--card)] border border-[var(--brd)] rounded-[24px] p-5">
          <div className="text-xs text-[var(--txtd)] tracking-wide mb-3">Last Finished</div>
          {lastFinished.length > 0 ? (
            <div className="space-y-2.5">
              {lastFinished.map((b) => (
                <button
                  key={b.id}
                  type="button"
                  onClick={() => onSelectBook(b.id)}
                  className="w-full flex items-center gap-3 text-left hover:opacity-85 transition-opacity cursor-pointer"
                >
                  <BookCover
                    src={b.coverUrl}
                    title={b.title}
                    className="w-[30px] h-[44px] rounded-md shrink-0"
                    iconSize={14}
                  />
                  <div className="min-w-0">
                    <div className="text-xs font-medium text-[var(--crm)] truncate">{b.title}</div>
                    <div className="text-[11px] text-[var(--txtd)] tabular-nums truncate">
                      {[b.author, formatDate(b.finishDate)].filter(Boolean).join(' · ')}
                    </div>
                  </div>
                </button>
              ))}
            </div>
          ) : (
            <div className="text-[var(--txtd)] italic text-xs py-2">No finished books yet.</div>
          )}
        </div>

        {/* Literary Bookplate Asymmetric Silhouette */}
        <div
          className="md:col-span-3 bg-[var(--card)] border border-[var(--brd)] rounded-tl-[28px] rounded-br-[28px] rounded-tr-[10px] rounded-bl-[10px] p-5 flex flex-col justify-between"
          style={{ backgroundColor: 'var(--card)' }}
        >
          <div>
            <div className="flex items-center justify-between mb-2">
              <div className="text-xs text-[var(--txtd)] tracking-wide">Random Quote</div>
              {quoteBooks.length > 1 && (
                <button
                  type="button"
                  onClick={() => setQuoteSeed((s) => s + 1)}
                  className="text-[11px] text-[var(--gldd)] hover:text-[var(--gldi)] inline-flex items-center gap-1 cursor-pointer transition-colors"
                  title="Show another quote"
                >
                  <RefreshCw size={11} />
                  <span>Next</span>
                </button>
              )}
            </div>
            <blockquote
              className="italic text-xs leading-relaxed text-[var(--crmd)] px-3.5 py-3 rounded-xl border border-[var(--brdd)]"
              style={{ backgroundColor: 'var(--quote-bg)' }}
            >
              {activeQuote ? `“${activeQuote.quote}”` : 'Add favorite quotes to see them here.'}
            </blockquote>
          </div>
          {activeQuote && (
            <div className="text-[11px] text-[var(--gldd)] mt-2.5 truncate">
              — {activeQuote.title}
            </div>
          )}
        </div>
      </div>

      {/* Row 5: Favorite Books Showcase */}
      <section
        aria-label="Favorite Books"
        className="bg-[var(--card)] border border-[var(--brd)] rounded-[24px] p-5"
      >
        <div className="flex items-center gap-1.5 text-xs text-[var(--txtd)] tracking-wide mb-3">
          <Star size={13} className="text-[var(--gld)] fill-current" />
          <span>Favorite Books</span>
        </div>
        {favoriteBooks.length > 0 ? (
          <div className="grid grid-cols-3 sm:grid-cols-5 md:grid-cols-8 lg:grid-cols-10 gap-3">
            {favoriteBooks.map((b) => (
              <button
                key={b.id}
                type="button"
                onClick={() => onSelectBook(b.id)}
                className="text-center group cursor-pointer transition-transform duration-150 hover:-translate-y-1"
              >
                <BookCover
                  src={b.coverUrl}
                  title={b.title}
                  className="w-full aspect-[2/3] rounded-lg"
                  iconSize={22}
                />
                <div className="text-[11px] text-[var(--crmd)] mt-1.5 truncate group-hover:text-[var(--gldi)]">
                  {b.title}
                </div>
                <div className="text-[10px] text-[var(--txtd)] truncate">{b.author}</div>
              </button>
            ))}
          </div>
        ) : (
          <div className="text-[var(--txtd)] italic text-xs">
            Mark books as favorite to see them here.
          </div>
        )}
      </section>
    </div>
  );
}
