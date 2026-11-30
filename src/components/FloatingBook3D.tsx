import { MouseEvent, useEffect, useState } from 'react';
import { Book } from '../types';
import { getHdCoverUrl, SPINE_COLORS } from '../utils/formatters';
import {
  extractSpinePaletteFromCover,
  getCachedSpinePalette,
  SpinePalette,
} from '../utils/spinePalette';

interface FloatingBook3DProps {
  book: Book;
  onClick?: () => void;
}

export function FloatingBook3D({ book, onClick }: FloatingBook3DProps) {
  const hdSrc = getHdCoverUrl(book.coverUrl);
  const [activeSrc, setActiveSrc] = useState<string | undefined>(hdSrc || book.coverUrl);
  const [imgFailed, setImgFailed] = useState(false);
  const [tilt, setTilt] = useState<{ rx: number; ry: number } | null>(null);
  const [palette, setPalette] = useState<SpinePalette | null>(() =>
    getCachedSpinePalette(book.coverUrl)
  );

  useEffect(() => {
    setActiveSrc(getHdCoverUrl(book.coverUrl) || book.coverUrl);
    setImgFailed(false);

    let active = true;
    if (!book.coverUrl) {
      setPalette(null);
      return;
    }
    const cached = getCachedSpinePalette(book.coverUrl);
    if (cached) {
      setPalette(cached);
      return;
    }
    extractSpinePaletteFromCover(book.coverUrl).then((res) => {
      if (active && res) setPalette(res);
    });
    return () => {
      active = false;
    };
  }, [book.coverUrl, book.id]);

  const hash = Array.from(book.id || book.title).reduce((acc, ch) => acc + ch.charCodeAt(0), 0);
  const fallbackBase = SPINE_COLORS[hash % SPINE_COLORS.length];
  const coverBase = palette?.bg || fallbackBase;
  const spineGradient = palette
    ? `linear-gradient(to bottom, ${palette.topBg} 0%, ${palette.bg} 50%, ${palette.bottomBg} 100%)`
    : fallbackBase;
  const spineInk = palette?.ink || '#fbf2de';
  const spineAccent = palette?.accent || '#e5c176';

  // True 2:3 book aspect ratio with even pixel depth for razor-sharp 3D compositing
  const width = 92;
  const height = 138;
  const depth = 18;
  const halfDepth = depth / 2;

  const handleMouseMove = (e: MouseEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const nx = (e.clientX - rect.left) / rect.width - 0.5;
    const ny = (e.clientY - rect.top) / rect.height - 0.5;
    setTilt({
      rx: Math.round(-ny * 20 + 5),
      ry: Math.round(nx * 40 - 14),
    });
  };

  const handleMouseLeave = () => {
    setTilt(null);
  };

  return (
    <div
      className="relative flex flex-col items-center justify-center w-[124px] h-[162px] shrink-0 select-none cursor-pointer group"
      style={{ perspective: '1100px' }}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      onClick={onClick}
      role={onClick ? 'button' : undefined}
      tabIndex={onClick ? 0 : undefined}
      onKeyDown={
        onClick
          ? (e) => {
              if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault();
                onClick();
              }
            }
          : undefined
      }
      title={onClick ? `Open "${book.title}" in Book Tracker` : book.title}
      aria-label={onClick ? `Inspect ${book.title} in tracker` : book.title}
    >
      <div
        className={
          tilt
            ? 'transition-transform duration-150 ease-out'
            : 'animate-book-float transition-transform duration-300'
        }
        style={{
          width: `${width}px`,
          height: `${height}px`,
          transformStyle: 'preserve-3d',
          transform: tilt
            ? `translateY(-4px) rotateY(${tilt.ry}deg) rotateX(${tilt.rx}deg)`
            : undefined,
        }}
      >
        {/* Front Cover */}
        <div
          className="absolute inset-0 rounded-r-[3px] overflow-hidden border border-black/30 shadow-md"
          style={{
            transform: `translateZ(${halfDepth}px)`,
            backgroundColor: coverBase,
            backfaceVisibility: 'hidden',
          }}
        >
          {activeSrc && !imgFailed ? (
            <img
              src={activeSrc}
              alt={book.title}
              decoding="async"
              referrerPolicy="no-referrer"
              onError={() => {
                if (book.coverUrl && activeSrc !== book.coverUrl) {
                  setActiveSrc(book.coverUrl);
                } else {
                  setImgFailed(true);
                }
              }}
              className="w-full h-full object-cover cover-hd"
            />
          ) : (
            <div className="w-full h-full p-2.5 flex flex-col justify-between text-left bg-gradient-to-br from-white/10 via-transparent to-black/35">
              <div
                className="border rounded-[2px] p-2 h-full flex flex-col justify-between"
                style={{ borderColor: spineAccent }}
              >
                <div
                  className="font-display text-[11px] leading-snug font-semibold line-clamp-5"
                  style={{ color: spineInk }}
                >
                  {book.title}
                </div>
                {book.author && (
                  <div
                    className="text-[8.5px] truncate border-t pt-1 opacity-85"
                    style={{ color: spineInk, borderColor: spineAccent }}
                  >
                    {book.author}
                  </div>
                )}
              </div>
            </div>
          )}
          {/* Crisp minimal spine hinge crease */}
          <div
            className="absolute inset-y-0 left-0 w-1.5 pointer-events-none"
            style={{
              background:
                'linear-gradient(to right, rgba(0,0,0,0.32), rgba(255,255,255,0.12) 55%, transparent)',
            }}
          />
        </div>

        {/* Back Cover */}
        <div
          className="absolute inset-0 rounded-l-[3px] border border-black/40"
          style={{
            transform: `rotateY(180deg) translateZ(${halfDepth}px)`,
            backgroundColor: coverBase,
            filter: 'brightness(0.85)',
          }}
        />

        {/* Spine (Left Edge) — matched to cover color */}
        <div
          className="absolute top-0 bottom-0 flex flex-col items-center justify-between overflow-hidden px-0.5 py-2 border border-black/35"
          style={{
            width: `${depth}px`,
            left: `${-halfDepth}px`,
            transform: 'rotateY(-90deg)',
            background: spineGradient,
          }}
        >
          <span
            className="w-full h-[1px] opacity-80 shrink-0"
            style={{ backgroundColor: spineAccent }}
          />
          <span
            className="text-[7px] font-medium truncate tracking-wide my-1"
            style={{ writingMode: 'vertical-rl', color: spineInk }}
          >
            {book.title.slice(0, 22)}
          </span>
          <span
            className="w-full h-[1px] opacity-80 shrink-0"
            style={{ backgroundColor: spineAccent }}
          />
        </div>

        {/* Pages Fore-Edge (Right Edge) */}
        <div
          className="absolute border-y border-black/20"
          style={{
            width: `${depth - 2}px`,
            height: `${height - 4}px`,
            top: '2px',
            right: `${-(halfDepth - 2)}px`,
            transform: 'rotateY(90deg)',
            backgroundImage:
              'repeating-linear-gradient(to right, #efe6d2 0px, #efe6d2 1px, #d9ccb0 1px, #d9ccb0 2px)',
          }}
        />

        {/* Pages Top Edge */}
        <div
          className="absolute border-x border-black/15"
          style={{
            width: `${width - 3}px`,
            height: `${depth - 2}px`,
            left: '1px',
            top: `${-(halfDepth - 2)}px`,
            transform: 'rotateX(90deg)',
            backgroundImage:
              'repeating-linear-gradient(to bottom, #f4ecda 0px, #f4ecda 1px, #ded2b7 1px, #ded2b7 2px)',
          }}
        />

        {/* Pages Bottom Edge */}
        <div
          className="absolute border-x border-black/15"
          style={{
            width: `${width - 3}px`,
            height: `${depth - 2}px`,
            left: '1px',
            bottom: `${-(halfDepth - 2)}px`,
            transform: 'rotateX(-90deg)',
            backgroundImage:
              'repeating-linear-gradient(to bottom, #e5dac0 0px, #e5dac0 1px, #cfc1a3 1px, #cfc1a3 2px)',
          }}
        />
      </div>

      {/* Soft Floating Shadow */}
      <div
        className={`mt-2.5 w-20 h-2.5 rounded-full pointer-events-none ${
          tilt ? 'opacity-35 scale-90 transition-all duration-150' : 'animate-book-shadow'
        }`}
        style={{
          background: 'radial-gradient(ellipse at center, rgba(0, 0, 0, 0.72) 0%, transparent 72%)',
        }}
      />
    </div>
  );
}
