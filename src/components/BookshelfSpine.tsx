import { DragEvent, KeyboardEvent, useEffect, useState } from 'react';
import { Book } from '../types';
import {
  extractSpinePaletteFromCover,
  getCachedSpinePalette,
  SpinePalette,
} from '../utils/spinePalette';

interface BookshelfSpineProps {
  book: Book;
  index: number;
  isDragging?: boolean;
  dropSide?: 'before' | 'after' | null;
  onSelect: () => void;
  onDragStart?: (e: DragEvent<HTMLButtonElement>) => void;
  onDragOver?: (e: DragEvent<HTMLButtonElement>) => void;
  onDrop?: (e: DragEvent<HTMLButtonElement>) => void;
  onDragEnd?: () => void;
  onMoveStep?: (direction: -1 | 1) => void;
}

const FALLBACK_PALETTES: SpinePalette[] = [
  { bg: '#6e2c1c', topBg: '#6e2c1c', bottomBg: '#5a2215', accent: '#e4be73', ink: '#fbf1d8', plateBg: '#461a10' },
  { bg: '#26442f', topBg: '#26442f', bottomBg: '#1d3624', accent: '#d8b96e', ink: '#f2ead4', plateBg: '#162b1d' },
  { bg: '#1e324a', topBg: '#1e324a', bottomBg: '#162639', accent: '#dfc07c', ink: '#eef2f9', plateBg: '#122031' },
  { bg: '#47254a', topBg: '#47254a', bottomBg: '#371b39', accent: '#e5c17d', ink: '#f8edf5', plateBg: '#2d1530' },
  { bg: '#5a4320', topBg: '#5a4320', bottomBg: '#473417', accent: '#f0cf85', ink: '#fcf5e3', plateBg: '#3b2b12' },
  { bg: '#1d4440', topBg: '#1d4440', bottomBg: '#153431', accent: '#d9be7a', ink: '#eaf5f2', plateBg: '#112b28' },
  { bg: '#4f1e2e', topBg: '#4f1e2e', bottomBg: '#3d1523', accent: '#e7c482', ink: '#faedf1', plateBg: '#33111c' },
  { bg: '#323947', topBg: '#323947', bottomBg: '#252b36', accent: '#d8c28a', ink: '#f0f3f7', plateBg: '#1f242e' },
];

type SpinePattern = 'hubs' | 'plate' | 'filigree' | 'stripe' | 'classic';
const PATTERNS: SpinePattern[] = ['hubs', 'plate', 'filigree', 'stripe', 'classic'];

function getAuthorShort(author?: string): string {
  if (!author) return '';
  const firstAuthor = author.split(',')[0].trim();
  const parts = firstAuthor.split(/\s+/);
  if (parts.length === 1) return parts[0].slice(0, 7);
  return parts[parts.length - 1].slice(0, 8);
}

function getPublisherMark(publisher?: string): string {
  if (!publisher) return '';
  const cleaned = publisher.replace(/[^a-zA-Z0-9\s]/g, '').trim();
  if (!cleaned) return '';
  const words = cleaned.split(/\s+/).filter(Boolean);
  if (words.length >= 2) {
    return `${words[0][0]}${words[1][0]}`.toUpperCase();
  }
  return cleaned.slice(0, 3).toUpperCase();
}

export function BookshelfSpine({
  book,
  index,
  isDragging = false,
  dropSide = null,
  onSelect,
  onDragStart,
  onDragOver,
  onDrop,
  onDragEnd,
  onMoveStep,
}: BookshelfSpineProps) {
  const [extracted, setExtracted] = useState<SpinePalette | null>(() =>
    getCachedSpinePalette(book.coverUrl)
  );

  useEffect(() => {
    let active = true;
    if (!book.coverUrl) {
      setExtracted(null);
      return;
    }

    const cached = getCachedSpinePalette(book.coverUrl);
    if (cached) {
      setExtracted(cached);
      return;
    }

    extractSpinePaletteFromCover(book.coverUrl).then((res) => {
      if (active && res) {
        setExtracted(res);
      }
    });

    return () => {
      active = false;
    };
  }, [book.coverUrl]);

  const hash = Array.from(book.id || book.title).reduce((acc, ch) => acc + ch.charCodeAt(0), 0);
  const fallback = FALLBACK_PALETTES[(hash + index) % FALLBACK_PALETTES.length];
  const palette = extracted || fallback;
  const pattern = PATTERNS[(hash + index * 3) % PATTERNS.length];

  const height = 90 + ((index * 9 + hash) % 28);
  const pages = Number(book.pages) || 0;
  const width = pages >= 450 ? 35 : pages >= 280 ? 31 : 28;
  const authorShort = getAuthorShort(book.author);
  const pubMark = getPublisherMark(book.publisher);
  const isLightText = palette.ink.toLowerCase() === '#fbf2de' || palette.ink.toLowerCase() === '#fbf1d8';

  const handleKeyDown = (e: KeyboardEvent<HTMLButtonElement>) => {
    if (!onMoveStep) return;
    if (e.altKey && e.key === 'ArrowLeft') {
      e.preventDefault();
      onMoveStep(-1);
    } else if (e.altKey && e.key === 'ArrowRight') {
      e.preventDefault();
      onMoveStep(1);
    }
  };

  return (
    <div className="relative flex items-end shrink-0">
      {dropSide === 'before' && (
        <span
          aria-hidden="true"
          className="absolute -left-[3px] top-0 bottom-0 w-[3px] rounded-full bg-[var(--gldi)] shadow-[0_0_8px_var(--gldi)] z-30 pointer-events-none"
        />
      )}

      <button
        type="button"
        draggable={Boolean(onDragStart)}
        onDragStart={onDragStart}
        onDragOver={onDragOver}
        onDrop={onDrop}
        onDragEnd={onDragEnd}
        onKeyDown={handleKeyDown}
        title={`${book.title}${book.author ? ` — ${book.author}` : ''}${book.publisher ? ` (${book.publisher})` : ''} · Drag to reorder`}
        onClick={onSelect}
        style={{
          background: `linear-gradient(to bottom, ${palette.topBg} 0%, ${palette.bg} 50%, ${palette.bottomBg} 100%)`,
          height: `${height}px`,
          width: `${width}px`,
        }}
        className={`group relative rounded-t-[3px] rounded-b-[1px] flex flex-col items-center justify-between py-2 px-0.5 cursor-grab active:cursor-grabbing transition-all duration-150 overflow-hidden border border-black/45 shadow-[1px_3px_8px_rgba(0,0,0,0.48)] shrink-0 select-none ${
          isDragging ? 'opacity-40 scale-95' : 'hover:-translate-y-2'
        }`}
      >
        {/* Subtle diagonal cloth grain on stripe pattern */}
        {pattern === 'stripe' && (
          <span
            aria-hidden="true"
            className="absolute inset-0 opacity-20 pointer-events-none"
            style={{
              backgroundImage:
                'repeating-linear-gradient(135deg, transparent 0px, transparent 2px, rgba(255,255,255,0.2) 2px, rgba(255,255,255,0.2) 3px)',
            }}
          />
        )}

        {/* Top Headband & Spine Ornament */}
        <div className="relative z-10 w-full flex flex-col items-center gap-[3px] shrink-0">
          {pattern === 'hubs' && (
            <>
              <span
                className="w-full h-[3px] rounded-full shadow-[0_1px_1px_rgba(0,0,0,0.55),inset_0_1px_0_rgba(255,255,255,0.28)]"
                style={{ backgroundColor: palette.plateBg }}
              />
              <span className="w-4/5 h-[1px] opacity-85" style={{ backgroundColor: palette.accent }} />
              <span
                className="w-full h-[3px] rounded-full shadow-[0_1px_1px_rgba(0,0,0,0.55),inset_0_1px_0_rgba(255,255,255,0.28)]"
                style={{ backgroundColor: palette.plateBg }}
              />
            </>
          )}

          {pattern === 'filigree' && (
            <>
              <span className="w-full h-[1px]" style={{ backgroundColor: palette.accent }} />
              <span className="w-full h-[1px] opacity-60" style={{ backgroundColor: palette.accent }} />
              <span
                className="w-1.5 h-1.5 rotate-45 mt-0.5 border"
                style={{ borderColor: palette.accent }}
              />
            </>
          )}

          {pattern === 'plate' && (
            <span
              className="w-1.5 h-1.5 rotate-45 opacity-85"
              style={{ backgroundColor: palette.accent }}
            />
          )}

          {pattern === 'stripe' && (
            <span
              className="w-full h-2 opacity-85 border-y"
              style={{
                backgroundColor: palette.plateBg,
                borderColor: palette.accent,
              }}
            />
          )}

          {pattern === 'classic' && (
            <>
              <span className="w-full h-[1.5px]" style={{ backgroundColor: palette.accent }} />
              <span
                className="w-1 h-1 rounded-full mt-0.5"
                style={{ backgroundColor: palette.accent }}
              />
            </>
          )}
        </div>

        {/* Spine Title Text */}
        <div
          className={`relative z-10 flex-1 flex items-center justify-center min-h-0 my-1 px-0.5 ${
            pattern === 'plate' ? 'rounded-[2px] border px-1 py-1' : ''
          }`}
          style={
            pattern === 'plate'
              ? {
                  backgroundColor: palette.plateBg,
                  borderColor: palette.accent,
                }
              : undefined
          }
        >
          <span
            className="font-display text-[9.5px] font-semibold tracking-wide leading-none truncate max-h-full"
            style={{
              writingMode: 'vertical-rl',
              color: pattern === 'plate' ? '#fbf2de' : palette.ink,
              textShadow:
                pattern === 'plate' || isLightText
                  ? '0 1px 1px rgba(0,0,0,0.65)'
                  : '0 1px 0 rgba(255,255,255,0.45)',
            }}
          >
            {book.title}
          </span>
        </div>

        {/* Bottom Author, Publisher Mark & Tailband */}
        <div className="relative z-10 w-full flex flex-col items-center gap-[2px] shrink-0">
          {authorShort && (
            <span
              className="text-[6.5px] uppercase tracking-wider opacity-90 truncate max-w-full px-0.5 leading-none"
              style={{ color: palette.accent }}
            >
              {authorShort}
            </span>
          )}
          {pubMark && (
            <span
              className="text-[5.5px] font-mono-tabular opacity-75 leading-none"
              style={{ color: palette.ink }}
            >
              {pubMark}
            </span>
          )}

          {pattern === 'hubs' && (
            <>
              <span
                className="w-full h-[3px] rounded-full shadow-[0_1px_1px_rgba(0,0,0,0.55),inset_0_1px_0_rgba(255,255,255,0.28)]"
                style={{ backgroundColor: palette.plateBg }}
              />
              <span className="w-4/5 h-[1px] opacity-85" style={{ backgroundColor: palette.accent }} />
            </>
          )}

          {pattern === 'filigree' && (
            <>
              <span
                className="w-1.5 h-1.5 rotate-45 mb-0.5 border"
                style={{ borderColor: palette.accent }}
              />
              <span className="w-full h-[1px] opacity-60" style={{ backgroundColor: palette.accent }} />
              <span className="w-full h-[1px]" style={{ backgroundColor: palette.accent }} />
            </>
          )}

          {pattern === 'plate' && (
            <span
              className="w-1.5 h-1.5 rotate-45 opacity-85"
              style={{ backgroundColor: palette.accent }}
            />
          )}

          {pattern === 'stripe' && (
            <span className="w-full h-[2px] opacity-85" style={{ backgroundColor: palette.accent }} />
          )}

          {pattern === 'classic' && (
            <span className="w-full h-[1.5px]" style={{ backgroundColor: palette.accent }} />
          )}
        </div>

        {/* 3D Cylindrical Spine Curvature Lighting */}
        <span
          aria-hidden="true"
          className="absolute inset-0 pointer-events-none z-20"
          style={{
            background:
              'linear-gradient(to right, rgba(0,0,0,0.32) 0%, rgba(255,255,255,0.16) 24%, rgba(255,255,255,0.03) 56%, rgba(0,0,0,0.36) 100%)',
          }}
        />
      </button>

      {dropSide === 'after' && (
        <span
          aria-hidden="true"
          className="absolute -right-[3px] top-0 bottom-0 w-[3px] rounded-full bg-[var(--gldi)] shadow-[0_0_8px_var(--gldi)] z-30 pointer-events-none"
        />
      )}
    </div>
  );
}
