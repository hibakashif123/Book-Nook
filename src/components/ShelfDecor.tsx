import { ShelfFrameConfig, ShelfStyleId } from '../types';

export function ShelfPlant() {
  return (
    <div
      className="relative flex items-end shrink-0 select-none pointer-events-none"
      aria-hidden="true"
      title="Potted shelf plant"
    >
      <svg width="54" height="78" viewBox="0 0 54 78" fill="none" xmlns="http://www.w3.org/2000/svg">
        <ellipse cx="27" cy="76" rx="16" ry="2.2" fill="rgba(0,0,0,0.45)" />
        <path d="M27 48 C22 36, 13 24, 15 12 C22 17, 27 30, 27 48Z" fill="#2d5a3b" />
        <path d="M28 48 C34 34, 44 22, 41 10 C33 16, 29 30, 28 48Z" fill="#356844" />
        <path d="M27 47 C27 31, 25 18, 28 6 C33 17, 31 32, 27 47Z" fill="#4a875b" />
        <path d="M23 49 C15 44, 6 38, 5 29 C13 31, 20 39, 24 49Z" fill="#3e764e" />
        <path d="M31 49 C39 43, 47 38, 49 28 C41 31, 34 39, 30 49Z" fill="#468356" />
        <path d="M27.5 45 L28 11" stroke="#7fc28f" strokeWidth="0.9" strokeOpacity="0.5" strokeLinecap="round" />
        <path d="M25 46 L16.5 16" stroke="#7fc28f" strokeWidth="0.8" strokeOpacity="0.4" strokeLinecap="round" />
        <path d="M29.5 46 L39 14" stroke="#7fc28f" strokeWidth="0.8" strokeOpacity="0.4" strokeLinecap="round" />
        <ellipse cx="27" cy="49" rx="13" ry="2.5" fill="#2c1b0e" />
        <path
          d="M14 50 L40 50 L36.5 74.5 C36.3 75.5 35.4 76 34.4 76 L19.6 76 C18.6 76 17.7 75.5 17.5 74.5 Z"
          fill="url(#terracottaGrad)"
        />
        <rect x="11.5" y="46.5" width="31" height="5.5" rx="2" fill="url(#terracottaRim)" />
        <rect x="12.5" y="47" width="29" height="1" rx="0.5" fill="rgba(255,220,190,0.28)" />
        <defs>
          <linearGradient id="terracottaGrad" x1="14" y1="50" x2="40" y2="76" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#c86b42" />
            <stop offset="50%" stopColor="#ad522d" />
            <stop offset="100%" stopColor="#7a3418" />
          </linearGradient>
          <linearGradient id="terracottaRim" x1="11.5" y1="46.5" x2="42.5" y2="52" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#d6784e" />
            <stop offset="100%" stopColor="#944221" />
          </linearGradient>
        </defs>
      </svg>
    </div>
  );
}

const WOODEN_TALL_FRAME: ShelfFrameConfig = {
  id: 'wooden-tall',
  label: 'Walnut Landscape Frame',
  aspectWidth: 21,
  aspectHeight: 38,
  shape: 'rect',
  frameColor: '#4f2e16',
  matColor: '#efe3c9',
};

const WOODEN_SMALL_FRAME: ShelfFrameConfig = {
  id: 'wooden-small',
  label: 'Brass Botanical Frame',
  aspectWidth: 16,
  aspectHeight: 29,
  shape: 'rect',
  frameColor: '#9a722c',
  matColor: '#f4ead3',
};

export function ShelfFrames({
  framePhotos = {},
  onEditFrame,
}: {
  framePhotos?: Record<string, string>;
  onEditFrame?: (frame: ShelfFrameConfig) => void;
}) {
  const tallPhoto = framePhotos[WOODEN_TALL_FRAME.id];
  const smallPhoto = framePhotos[WOODEN_SMALL_FRAME.id];

  return (
    <div className="relative flex items-end gap-1.5 shrink-0 select-none">
      <button
        type="button"
        onClick={() => onEditFrame?.(WOODEN_TALL_FRAME)}
        title="Add or crop photo in Walnut Frame"
        aria-label="Add or crop photo in Walnut Frame"
        className="group relative flex items-end cursor-pointer transition-transform duration-150 hover:-translate-y-0.5 hover:scale-[1.04] focus-visible:outline-none"
      >
        <svg width="46" height="62" viewBox="0 0 46 62" fill="none" xmlns="http://www.w3.org/2000/svg">
          <defs>
            <clipPath id="clipWoodenTall">
              <rect x="12.5" y="13" width="21" height="38" />
            </clipPath>
          </defs>
          <ellipse cx="23" cy="60.5" rx="18" ry="1.8" fill="rgba(0,0,0,0.45)" />
          <rect x="4" y="4" width="38" height="56" rx="2" fill="#4f2e16" stroke="#2d1709" strokeWidth="1.2" />
          <rect x="5.2" y="5.2" width="35.6" height="53.6" rx="1.2" stroke="rgba(255,215,160,0.22)" strokeWidth="0.7" />
          <rect x="8.5" y="8.5" width="29" height="47" fill="#efe3c9" />
          {tallPhoto ? (
            <image
              href={tallPhoto}
              x="12.5"
              y="13"
              width="21"
              height="38"
              preserveAspectRatio="xMidYMid slice"
              clipPath="url(#clipWoodenTall)"
            />
          ) : (
            <>
              <rect x="12.5" y="13" width="21" height="38" fill="#1e2d3d" />
              <circle cx="27" cy="21" r="3.2" fill="#f3d68a" />
              <path d="M12.5 41 Q19 34 25 39 T33.5 37 L33.5 51 L12.5 51 Z" fill="#2c4759" />
              <path d="M12.5 45 Q21 39 33.5 44 L33.5 51 L12.5 51 Z" fill="#162430" />
            </>
          )}
          <path d="M12.5 13 L23 13 L12.5 29 Z" fill="rgba(255,255,255,0.09)" />
        </svg>
      </button>

      <button
        type="button"
        onClick={() => onEditFrame?.(WOODEN_SMALL_FRAME)}
        title="Add or crop photo in Brass Frame"
        aria-label="Add or crop photo in Brass Frame"
        className="group relative flex items-end cursor-pointer transition-transform duration-150 hover:-translate-y-0.5 hover:scale-[1.04] focus-visible:outline-none"
      >
        <svg width="34" height="46" viewBox="0 0 34 46" fill="none" xmlns="http://www.w3.org/2000/svg">
          <defs>
            <clipPath id="clipWoodenSmall">
              <rect x="9" y="9" width="16" height="29" />
            </clipPath>
          </defs>
          <ellipse cx="17" cy="44.8" rx="13" ry="1.5" fill="rgba(0,0,0,0.42)" />
          <rect x="3" y="3" width="28" height="41" rx="1.5" fill="#9a722c" stroke="#5b4114" strokeWidth="1" />
          <rect x="4" y="4" width="26" height="39" rx="1" stroke="#e4c278" strokeWidth="0.6" strokeOpacity="0.6" />
          <rect x="6.5" y="6.5" width="21" height="34" fill="#f4ead3" />
          {smallPhoto ? (
            <image
              href={smallPhoto}
              x="9"
              y="9"
              width="16"
              height="29"
              preserveAspectRatio="xMidYMid slice"
              clipPath="url(#clipWoodenSmall)"
            />
          ) : (
            <>
              <rect x="9" y="9" width="16" height="29" fill="#e5d7b8" />
              <path d="M17 33 Q16.5 23 18 14" stroke="#3c6043" strokeWidth="1.2" strokeLinecap="round" />
              <ellipse cx="14.5" cy="25" rx="2.5" ry="1.3" transform="rotate(-25 14.5 25)" fill="#4d7a55" />
              <ellipse cx="19.8" cy="21" rx="2.5" ry="1.3" transform="rotate(25 19.8 21)" fill="#4d7a55" />
              <ellipse cx="15" cy="17.5" rx="2" ry="1" transform="rotate(-20 15 17.5)" fill="#5c8e65" />
            </>
          )}
          <path d="M9 9 L18 9 L9 22 Z" fill="rgba(255,255,255,0.09)" />
        </svg>
      </button>
    </div>
  );
}

export function ShelfLamp({
  lampOn,
  onToggle,
}: {
  lampOn: boolean;
  onToggle: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onToggle}
      title={lampOn ? 'Turn reading lamp off' : 'Turn reading lamp on'}
      aria-label={lampOn ? 'Turn reading lamp off' : 'Turn reading lamp on'}
      className="relative flex items-end shrink-0 cursor-pointer group select-none focus-visible:outline-none"
    >
      {lampOn && (
        <span
          aria-hidden="true"
          className="absolute -left-10 -top-2 w-32 h-32 pointer-events-none transition-opacity duration-200"
          style={{
            background:
              'radial-gradient(ellipse at 54% 34%, rgba(255, 214, 122, 0.36) 0%, rgba(235, 175, 70, 0.14) 42%, transparent 72%)',
          }}
        />
      )}
      <svg
        width="64"
        height="104"
        viewBox="0 0 64 104"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className="relative z-10 transition-transform duration-150 group-hover:scale-[1.03]"
      >
        <ellipse cx="36" cy="102" rx="16" ry="2.2" fill="rgba(0,0,0,0.48)" />
        <path d="M22 97 C22 94 27 92 36 92 C45 92 50 94 50 97 L51 101 L21 101 Z" fill="url(#brassGrad)" />
        <rect x="20" y="99.5" width="32" height="2" rx="1" fill="#6b4b16" />
        <path
          d="M36 92 L36 32 C36 20 28 14 21 18 C17 20 16 24 16 27"
          stroke="url(#brassStem)"
          strokeWidth="3.2"
          strokeLinecap="round"
          fill="none"
        />
        {lampOn && (
          <>
            <polygon points="10,41 25,41 37,96 -1,96" fill="url(#lampCone)" opacity="0.55" />
            <circle cx="17" cy="39" r="3.5" fill="#fff5cc" />
          </>
        )}
        <path
          d="M9 27 C9 23 13 21 17 21 C21 21 25 23 25 27 L29 41 L5 41 Z"
          fill={lampOn ? 'url(#shadeOn)' : 'url(#shadeOff)'}
          stroke="#594013"
          strokeWidth="1"
        />
        <rect x="4.5" y="40" width="25" height="2" rx="1" fill="#cfa247" />
        <circle cx="17" cy="20" r="2" fill="#cfa247" />
        <defs>
          <linearGradient id="brassGrad" x1="21" y1="92" x2="51" y2="101" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#e5be69" />
            <stop offset="50%" stopColor="#b88832" />
            <stop offset="100%" stopColor="#7a561a" />
          </linearGradient>
          <linearGradient id="brassStem" x1="16" y1="16" x2="36" y2="92" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#e3bd68" />
            <stop offset="100%" stopColor="#8d6522" />
          </linearGradient>
          <linearGradient id="shadeOn" x1="17" y1="21" x2="17" y2="41" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#f8df97" />
            <stop offset="100%" stopColor="#e5a93e" />
          </linearGradient>
          <linearGradient id="shadeOff" x1="17" y1="21" x2="17" y2="41" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#526a59" />
            <stop offset="100%" stopColor="#2f4536" />
          </linearGradient>
          <linearGradient id="lampCone" x1="17" y1="41" x2="17" y2="96" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="rgba(255, 224, 138, 0.7)" />
            <stop offset="100%" stopColor="rgba(255, 210, 110, 0)" />
          </linearGradient>
        </defs>
      </svg>
    </button>
  );
}

export function ShelfTrailingPlant() {
  return (
    <div
      className="relative flex items-end shrink-0 select-none pointer-events-none"
      aria-hidden="true"
      title="Trailing shelf vine"
    >
      <svg width="58" height="66" viewBox="0 0 58 66" fill="none" xmlns="http://www.w3.org/2000/svg">
        <ellipse cx="28" cy="64" rx="15" ry="2" fill="rgba(0,0,0,0.45)" />
        <path d="M27 36 C21 25, 16 14, 21 5 C28 13, 30 25, 27 36Z" fill="#3a6b48" />
        <path d="M29 36 C35 24, 41 16, 40 7 C32 13, 29 25, 29 36Z" fill="#4c845a" />
        <path d="M23 38 C14 31, 9 23, 10 15 C18 19, 22 28, 24 38Z" fill="#2e593b" />
        <ellipse cx="28" cy="37" rx="12" ry="2.2" fill="#2b1b0f" />
        <path
          d="M15 38 L41 38 L38 61.5 C37.8 62.8 36.8 63.5 35.5 63.5 L20.5 63.5 C19.2 63.5 18.2 62.8 18 61.5 Z"
          fill="url(#ceramicPlanter)"
        />
        <rect x="13.5" y="35.5" width="29" height="4.5" rx="2" fill="#e9dfc7" />
        <path d="M21 41 L22.5 62 M28 41 L28 62 M35 41 L33.5 62" stroke="rgba(120,95,65,0.22)" strokeWidth="1" />
        <path d="M20 38 Q10 43 8 56" stroke="#3b6b48" strokeWidth="1.3" strokeLinecap="round" fill="none" />
        <ellipse cx="12" cy="45" rx="3.2" ry="2" transform="rotate(-30 12 45)" fill="#589366" />
        <ellipse cx="8.5" cy="53" rx="3" ry="1.9" transform="rotate(-15 8.5 53)" fill="#457b53" />
        <path d="M36 38 Q46 44 49 58" stroke="#3b6b48" strokeWidth="1.3" strokeLinecap="round" fill="none" />
        <ellipse cx="44" cy="45" rx="3.2" ry="2" transform="rotate(30 44 45)" fill="#589366" />
        <ellipse cx="48" cy="54" rx="3.1" ry="1.9" transform="rotate(15 48 54)" fill="#457b53" />
        <defs>
          <linearGradient id="ceramicPlanter" x1="15" y1="38" x2="41" y2="63.5" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#efe6d1" />
            <stop offset="60%" stopColor="#d8cbb0" />
            <stop offset="100%" stopColor="#b0a081" />
          </linearGradient>
        </defs>
      </svg>
    </div>
  );
}

export function ShelfCandleAndBooks() {
  return (
    <div
      className="relative flex items-end shrink-0 select-none pointer-events-none"
      aria-hidden="true"
      title="Stacked books and amber jar candle"
    >
      <svg width="74" height="58" viewBox="0 0 74 58" fill="none" xmlns="http://www.w3.org/2000/svg">
        <ellipse cx="37" cy="56.5" rx="31" ry="1.8" fill="rgba(0,0,0,0.45)" />
        <rect x="6" y="45" width="62" height="11" rx="1.5" fill="#32463a" stroke="#18241d" strokeWidth="0.9" />
        <rect x="8" y="47" width="56" height="7" rx="0.8" fill="#efe6ce" />
        <line x1="10" y1="49.5" x2="60" y2="49.5" stroke="#c8ba9b" strokeWidth="0.6" />
        <line x1="10" y1="51.8" x2="60" y2="51.8" stroke="#c8ba9b" strokeWidth="0.6" />
        <rect x="6" y="45" width="7" height="11" rx="1" fill="#26382d" />
        <line x1="9.5" y1="46.5" x2="9.5" y2="54.5" stroke="#d5b268" strokeWidth="0.9" />
        <rect x="11" y="34.5" width="52" height="10.5" rx="1.5" fill="#6b2b20" stroke="#3c150e" strokeWidth="0.9" />
        <rect x="14" y="36.5" width="46" height="6.5" rx="0.8" fill="#f3ebd6" />
        <line x1="16" y1="39" x2="57" y2="39" stroke="#cfc1a1" strokeWidth="0.6" />
        <rect x="11" y="34.5" width="7" height="10.5" rx="1" fill="#521f16" />
        <rect x="25" y="34.5" width="24" height="10.5" fill="#521f16" opacity="0.22" />
        <line x1="14.5" y1="36" x2="14.5" y2="43.5" stroke="#e4be73" strokeWidth="0.9" />
        <rect x="27" y="18" width="20" height="16.5" rx="2.5" fill="url(#amberCandleJar)" stroke="#4e2910" strokeWidth="0.8" />
        <rect x="30.5" y="22.5" width="13" height="8" rx="1" fill="#f5ebd2" />
        <line x1="33" y1="25.5" x2="41" y2="25.5" stroke="#8b7350" strokeWidth="0.9" />
        <line x1="34.5" y1="28" x2="39.5" y2="28" stroke="#a68d68" strokeWidth="0.7" />
        <ellipse cx="37" cy="13.5" rx="8" ry="6" fill="rgba(255, 200, 96, 0.24)" />
        <path d="M37 9 C39.6 12.2, 39.8 15.8, 37 16.5 C34.2 15.8, 34.4 12.2, 37 9Z" fill="#ffb84d" />
        <path d="M37 11.2 C38.3 13, 38.4 15.2, 37 15.8 C35.6 15.2, 35.7 13, 37 11.2Z" fill="#fff5cc" />
        <defs>
          <linearGradient id="amberCandleJar" x1="27" y1="18" x2="47" y2="34.5" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#b56528" />
            <stop offset="55%" stopColor="#8c4717" />
            <stop offset="100%" stopColor="#5e2c0c" />
          </linearGradient>
        </defs>
      </svg>
    </div>
  );
}

export function ShelfGlobe() {
  return (
    <div
      className="relative flex items-end shrink-0 select-none pointer-events-none"
      aria-hidden="true"
      title="Vintage study globe"
    >
      <svg width="56" height="72" viewBox="0 0 56 72" fill="none" xmlns="http://www.w3.org/2000/svg">
        <ellipse cx="28" cy="70" rx="16" ry="2" fill="rgba(0,0,0,0.48)" />
        <path d="M16 69 L40 69 L37 64 L19 64 Z" fill="url(#globeWood)" />
        <rect x="14" y="67.5" width="28" height="2.2" rx="1" fill="#3a200d" />
        <rect x="26" y="57" width="4" height="8" rx="1" fill="#a87d2e" />
        <path d="M28 9 A22 22 0 1 1 28 53" stroke="url(#globeBrass)" strokeWidth="2.4" strokeLinecap="round" fill="none" />
        <line x1="28" y1="53" x2="28" y2="57" stroke="#b88832" strokeWidth="2.4" />
        <circle cx="28" cy="31" r="17.5" fill="url(#globeOcean)" stroke="#6c5328" strokeWidth="0.9" />
        <path d="M17 24 C20 21, 25 21, 26 24 C27 27, 23 29, 24 33 C25 36, 21 39, 18 37 C15 34, 14 27, 17 24Z" fill="#6e865f" opacity="0.78" />
        <path d="M31 20 C35 19, 40 22, 41 26 C41 30, 38 33, 35 32 C32 31, 32 28, 30 26 C29 24, 29 21, 31 20Z" fill="#789068" opacity="0.78" />
        <path d="M32 35 C36 34, 39 36, 38 40 C36 43, 32 43, 31 40 C30 38, 30 36, 32 35Z" fill="#6e865f" opacity="0.74" />
        <ellipse cx="28" cy="31" rx="17.5" ry="5" stroke="rgba(100,76,40,0.28)" strokeWidth="0.7" />
        <path d="M28 13.5 C34 19, 34 43, 28 48.5" stroke="rgba(100,76,40,0.24)" strokeWidth="0.7" fill="none" />
        <circle cx="21" cy="23" r="5" fill="rgba(255,250,235,0.22)" />
        <defs>
          <linearGradient id="globeWood" x1="16" y1="64" x2="40" y2="69" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#6c3f1d" />
            <stop offset="100%" stopColor="#3c200b" />
          </linearGradient>
          <linearGradient id="globeBrass" x1="28" y1="9" x2="50" y2="53" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#e5be69" />
            <stop offset="100%" stopColor="#8d6522" />
          </linearGradient>
          <radialGradient id="globeOcean" cx="0.36" cy="0.32" r="0.68">
            <stop offset="0%" stopColor="#f3e6c8" />
            <stop offset="55%" stopColor="#dbc69b" />
            <stop offset="100%" stopColor="#9e8558" />
          </radialGradient>
        </defs>
      </svg>
    </div>
  );
}

/* ============================================================================
 * MODERN SLICK ORNAMENTS
 * ============================================================================ */

const MODERN_FRAME: ShelfFrameConfig = {
  id: 'modern-frame',
  label: 'Minimalist Gallery Frame',
  aspectWidth: 33,
  aspectHeight: 51,
  shape: 'rect',
  frameColor: '#181b22',
  matColor: '#e5e7eb',
};

function ModernArtFrame({
  photo,
  onEdit,
}: {
  photo?: string;
  onEdit?: (frame: ShelfFrameConfig) => void;
}) {
  return (
    <button
      type="button"
      onClick={() => onEdit?.(MODERN_FRAME)}
      title="Add or crop photo in Gallery Frame"
      aria-label="Add or crop photo in Gallery Frame"
      className="relative flex items-end gap-1.5 shrink-0 select-none cursor-pointer transition-transform duration-150 hover:-translate-y-0.5 hover:scale-[1.04] focus-visible:outline-none"
    >
      <svg width="50" height="64" viewBox="0 0 50 64" fill="none">
        <defs>
          <clipPath id="clipModernFrame">
            <rect x="8.5" y="7.5" width="33" height="51" />
          </clipPath>
        </defs>
        <ellipse cx="25" cy="62.5" rx="19" ry="1.6" fill="rgba(0,0,0,0.5)" />
        <rect x="5" y="4" width="40" height="58" rx="1" fill="#181b22" stroke="#475569" strokeWidth="1" />
        <rect x="8.5" y="7.5" width="33" height="51" fill="#e5e7eb" />
        {photo ? (
          <image
            href={photo}
            x="8.5"
            y="7.5"
            width="33"
            height="51"
            preserveAspectRatio="xMidYMid slice"
            clipPath="url(#clipModernFrame)"
          />
        ) : (
          <>
            <path d="M14 48 L14 31 C14 23 36 23 36 31 L36 48 Z" fill="#1e2430" />
            <circle cx="25" cy="21" r="5" fill="#cbd5e1" />
            <line x1="14" y1="52" x2="36" y2="52" stroke="#64748b" strokeWidth="1" />
          </>
        )}
        <path d="M8.5 7.5 L24 7.5 L8.5 29 Z" fill="rgba(255,255,255,0.08)" />
      </svg>
    </button>
  );
}

function ModernDeskLamp({ lampOn, onToggle }: { lampOn: boolean; onToggle: () => void }) {
  return (
    <button
      type="button"
      onClick={onToggle}
      title={lampOn ? 'Turn architectural lamp off' : 'Turn architectural lamp on'}
      aria-label={lampOn ? 'Turn architectural lamp off' : 'Turn architectural lamp on'}
      className="relative flex items-end shrink-0 cursor-pointer group select-none focus-visible:outline-none"
    >
      {lampOn && (
        <span
          aria-hidden="true"
          className="absolute -left-10 -top-2 w-32 h-32 pointer-events-none"
          style={{
            background:
              'radial-gradient(ellipse at 45% 32%, rgba(255, 240, 200, 0.28) 0%, rgba(190, 215, 255, 0.08) 48%, transparent 72%)',
          }}
        />
      )}
      <svg width="64" height="98" viewBox="0 0 64 98" fill="none" className="relative z-10 transition-transform duration-150 group-hover:scale-[1.03]">
        <ellipse cx="38" cy="96" rx="16" ry="2" fill="rgba(0,0,0,0.5)" />
        <rect x="22" y="91" width="32" height="5" rx="1.2" fill="url(#modBase)" />
        <path d="M44 91 L44 26 L12 26" stroke="url(#modArm)" strokeWidth="2.8" strokeLinecap="square" />
        <rect x="8" y="23.5" width="24" height="4.5" rx="1.5" fill="#1e242e" stroke="#94a3b8" strokeWidth="0.7" />
        {lampOn && (
          <>
            <polygon points="10,28 30,28 40,92 0,92" fill="url(#modCone)" opacity="0.45" />
            <rect x="11" y="27.5" width="18" height="1.8" rx="0.9" fill="#fff7e2" />
          </>
        )}
        <defs>
          <linearGradient id="modBase" x1="22" y1="91" x2="54" y2="96" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#475569" />
            <stop offset="100%" stopColor="#1e242e" />
          </linearGradient>
          <linearGradient id="modArm" x1="12" y1="26" x2="44" y2="91" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#cbd5e1" />
            <stop offset="100%" stopColor="#475569" />
          </linearGradient>
          <linearGradient id="modCone" x1="20" y1="28" x2="20" y2="92" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="rgba(255, 245, 220, 0.72)" />
            <stop offset="100%" stopColor="rgba(255, 245, 220, 0)" />
          </linearGradient>
        </defs>
      </svg>
    </button>
  );
}

function ModernSculpturalVase() {
  return (
    <div className="relative flex items-end shrink-0 select-none pointer-events-none" aria-hidden="true">
      <svg width="52" height="72" viewBox="0 0 52 72" fill="none">
        <ellipse cx="26" cy="70" rx="14" ry="1.8" fill="rgba(0,0,0,0.45)" />
        {/* Dried eucalyptus stems */}
        <path d="M26 36 L19 10" stroke="#7c8b82" strokeWidth="1.2" strokeLinecap="round" />
        <path d="M26 36 L33 13" stroke="#6c7b73" strokeWidth="1.2" strokeLinecap="round" />
        <ellipse cx="18" cy="20" rx="3.8" ry="2.6" transform="rotate(-25 18 20)" fill="#8ca196" />
        <ellipse cx="23" cy="14" rx="3.4" ry="2.3" transform="rotate(20 23 14)" fill="#9cb2a6" />
        <ellipse cx="32" cy="24" rx="3.6" ry="2.4" transform="rotate(25 32 24)" fill="#7d9186" />
        <ellipse cx="35" cy="16" rx="3" ry="2.1" transform="rotate(-15 35 16)" fill="#8ca196" />
        {/* Sculptural architectural ceramic vase */}
        <path d="M16 48 C14 38, 20 34, 22 33 L30 33 C32 34, 38 38, 36 48 L34 69 L18 69 Z" fill="url(#modVase)" />
        <circle cx="26" cy="51" r="4.5" fill="#181c23" />
        <defs>
          <linearGradient id="modVase" x1="15" y1="33" x2="37" y2="69" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#f1f5f9" />
            <stop offset="65%" stopColor="#cbd5e1" />
            <stop offset="100%" stopColor="#94a3b8" />
          </linearGradient>
        </defs>
      </svg>
    </div>
  );
}

function ModernClockAndBooks() {
  return (
    <div className="relative flex items-end shrink-0 select-none pointer-events-none" aria-hidden="true">
      <svg width="74" height="56" viewBox="0 0 74 56" fill="none">
        <ellipse cx="37" cy="54.5" rx="30" ry="1.6" fill="rgba(0,0,0,0.48)" />
        <rect x="6" y="44" width="60" height="10" rx="1" fill="#1e242e" stroke="#475569" strokeWidth="0.7" />
        <rect x="9" y="46" width="54" height="6" fill="#e2e8f0" />
        <rect x="11" y="34" width="50" height="10" rx="1" fill="#334155" stroke="#64748b" strokeWidth="0.7" />
        <rect x="14" y="36" width="44" height="6" fill="#f1f5f9" />
        {/* Minimalist steel arch desk clock */}
        <path d="M25 34 L25 22 C25 14 45 14 45 22 L45 34 Z" fill="url(#modClock)" stroke="#94a3b8" strokeWidth="0.8" />
        <circle cx="35" cy="24" r="6" fill="#0f172a" stroke="#cbd5e1" strokeWidth="0.6" />
        <line x1="35" y1="24" x2="35" y2="20" stroke="#e2e8f0" strokeWidth="1" strokeLinecap="round" />
        <line x1="35" y1="24" x2="38.5" y2="25" stroke="#94a3b8" strokeWidth="0.9" strokeLinecap="round" />
        {/* Concrete sphere */}
        <circle cx="53" cy="29" r="5" fill="url(#modOrb)" />
        <defs>
          <linearGradient id="modClock" x1="25" y1="14" x2="45" y2="34" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#475569" />
            <stop offset="100%" stopColor="#1e293b" />
          </linearGradient>
          <radialGradient id="modOrb" cx="0.35" cy="0.3" r="0.7">
            <stop offset="0%" stopColor="#e2e8f0" />
            <stop offset="100%" stopColor="#64748b" />
          </radialGradient>
        </defs>
      </svg>
    </div>
  );
}

function ModernSnakePlant() {
  return (
    <div className="relative flex items-end shrink-0 select-none pointer-events-none" aria-hidden="true">
      <svg width="50" height="78" viewBox="0 0 50 78" fill="none">
        <ellipse cx="25" cy="76" rx="14" ry="1.8" fill="rgba(0,0,0,0.48)" />
        <path d="M18 52 C16 34, 15 18, 19 8 C23 18, 23 34, 22 52Z" fill="#3a6b4c" />
        <path d="M23 52 C24 30, 24 14, 27 4 C31 15, 30 34, 28 52Z" fill="#4f8863" />
        <path d="M29 52 C31 35, 34 21, 33 11 C29 20, 27 36, 26 52Z" fill="#2f593e" />
        <path d="M19.5 14 L18 22 M27 10 L26 24 M32 16 L30 26" stroke="#a6cfa0" strokeWidth="0.9" strokeOpacity="0.45" />
        <rect x="13" y="51" width="24" height="24" rx="2" fill="url(#modPot)" stroke="#475569" strokeWidth="0.8" />
        <rect x="12" y="50" width="26" height="3" rx="1" fill="#334155" />
        <defs>
          <linearGradient id="modPot" x1="13" y1="51" x2="37" y2="75" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#262c36" />
            <stop offset="100%" stopColor="#0f1318" />
          </linearGradient>
        </defs>
      </svg>
    </div>
  );
}

function ModernKineticSculpture() {
  return (
    <div className="relative flex items-end shrink-0 select-none pointer-events-none" aria-hidden="true">
      <svg width="54" height="70" viewBox="0 0 54 70" fill="none">
        <ellipse cx="27" cy="68.5" rx="15" ry="1.8" fill="rgba(0,0,0,0.5)" />
        <rect x="15" y="61" width="24" height="7" rx="1" fill="#1e242e" stroke="#475569" strokeWidth="0.7" />
        <line x1="27" y1="61" x2="27" y2="33" stroke="#94a3b8" strokeWidth="2" />
        <circle cx="27" cy="31" r="17" stroke="url(#modRing)" strokeWidth="1.8" fill="none" />
        <ellipse cx="27" cy="31" rx="11" ry="17" transform="rotate(28 27 31)" stroke="#cbd5e1" strokeWidth="1.2" fill="none" />
        <circle cx="27" cy="31" r="4.5" fill="url(#modSphere)" />
        <defs>
          <linearGradient id="modRing" x1="10" y1="14" x2="44" y2="48" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#e2e8f0" />
            <stop offset="100%" stopColor="#475569" />
          </linearGradient>
          <radialGradient id="modSphere" cx="0.35" cy="0.3" r="0.7">
            <stop offset="0%" stopColor="#f8fafc" />
            <stop offset="100%" stopColor="#475569" />
          </radialGradient>
        </defs>
      </svg>
    </div>
  );
}

/* ============================================================================
 * OLD ROYAL ORNAMENTS
 * ============================================================================ */

const ROYAL_FRAME: ShelfFrameConfig = {
  id: 'royal-frame',
  label: 'Gilded Royal Cameo Frame',
  aspectWidth: 22,
  aspectHeight: 30,
  shape: 'oval',
  frameColor: '#ba8a2e',
  matColor: '#2a0d12',
};

function RoyalGiltFrames({
  photo,
  onEdit,
}: {
  photo?: string;
  onEdit?: (frame: ShelfFrameConfig) => void;
}) {
  return (
    <button
      type="button"
      onClick={() => onEdit?.(ROYAL_FRAME)}
      title="Add or crop photo in Gilded Royal Frame"
      aria-label="Add or crop photo in Gilded Royal Frame"
      className="relative flex items-end gap-1.5 shrink-0 select-none cursor-pointer transition-transform duration-150 hover:-translate-y-0.5 hover:scale-[1.04] focus-visible:outline-none"
    >
      <svg width="48" height="64" viewBox="0 0 48 64" fill="none">
        <defs>
          <linearGradient id="royalGoldFrame" x1="4" y1="4" x2="44" y2="62" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#f2d27d" />
            <stop offset="50%" stopColor="#ba8a2e" />
            <stop offset="100%" stopColor="#7a5414" />
          </linearGradient>
          <clipPath id="clipRoyalOval">
            <ellipse cx="24" cy="33" rx="11" ry="15" />
          </clipPath>
        </defs>
        <ellipse cx="24" cy="62.5" rx="18" ry="1.8" fill="rgba(0,0,0,0.5)" />
        <rect x="4" y="4" width="40" height="58" rx="3" fill="url(#royalGoldFrame)" stroke="#614210" strokeWidth="1.2" />
        <rect x="8" y="8" width="32" height="50" rx="1" fill="#2a0d12" stroke="#f0cf7b" strokeWidth="0.7" />
        {photo ? (
          <>
            <image
              href={photo}
              x="13"
              y="18"
              width="22"
              height="30"
              preserveAspectRatio="xMidYMid slice"
              clipPath="url(#clipRoyalOval)"
            />
            <ellipse cx="24" cy="33" rx="11" ry="15" stroke="#e4be66" strokeWidth="1.1" fill="none" />
          </>
        ) : (
          <>
            <ellipse cx="24" cy="33" rx="10" ry="14" fill="#4f1620" stroke="#e4be66" strokeWidth="1" />
            <circle cx="24" cy="27" r="4" fill="#f2dec0" />
            <path d="M18 39 C19 33, 29 33, 30 39 Z" fill="#d4af5a" />
            <path d="M19 20 L21 16 L24 19 L27 16 L29 20 Z" fill="#f3d27a" />
          </>
        )}
      </svg>
    </button>
  );
}

function RoyalParlorLamp({ lampOn, onToggle }: { lampOn: boolean; onToggle: () => void }) {
  return (
    <button
      type="button"
      onClick={onToggle}
      title={lampOn ? 'Turn royal parlor lamp off' : 'Turn royal parlor lamp on'}
      aria-label={lampOn ? 'Turn royal parlor lamp off' : 'Turn royal parlor lamp on'}
      className="relative flex items-end shrink-0 cursor-pointer group select-none focus-visible:outline-none"
    >
      {lampOn && (
        <span
          aria-hidden="true"
          className="absolute -left-10 -top-2 w-34 h-34 pointer-events-none"
          style={{
            background:
              'radial-gradient(ellipse at 50% 42%, rgba(255, 208, 108, 0.42) 0%, rgba(216, 130, 50, 0.14) 48%, transparent 74%)',
          }}
        />
      )}
      <svg width="64" height="104" viewBox="0 0 64 104" fill="none" className="relative z-10 transition-transform duration-150 group-hover:scale-[1.03]">
        <ellipse cx="32" cy="102" rx="17" ry="2.2" fill="rgba(0,0,0,0.52)" />
        {/* Ornate gilt pedestal */}
        <path d="M18 100 L46 100 L42 93 L22 93 Z" fill="url(#royalLampGold)" />
        <path d="M29 93 L29 52 C29 48 35 48 35 52 L35 93 Z" fill="url(#royalLampGold)" />
        <ellipse cx="32" cy="72" rx="5.5" ry="3.5" fill="#e5be66" stroke="#6b4910" strokeWidth="0.7" />
        {/* Stained amber Tiffany dome shade */}
        {lampOn && <polygon points="10,49 54,49 60,96 4,96" fill="url(#royalLampCone)" opacity="0.45" />}
        <path
          d="M8 48 C10 27, 54 27, 56 48 Z"
          fill={lampOn ? 'url(#royalShadeOn)' : 'url(#royalShadeOff)'}
          stroke="#754f12"
          strokeWidth="1.1"
        />
        <path d="M16 48 C18 33, 24 29, 32 29 C40 29, 46 33, 48 48" stroke="#6e4b14" strokeWidth="0.8" fill="none" />
        <line x1="32" y1="29" x2="32" y2="48" stroke="#6e4b14" strokeWidth="0.8" />
        {/* Beaded gilt fringe */}
        <path d="M9 48 L55 48" stroke="#f2cf78" strokeWidth="2.2" strokeDasharray="2 2" />
        <circle cx="32" cy="26" r="3" fill="#e8c26b" />
        <defs>
          <linearGradient id="royalLampGold" x1="18" y1="48" x2="46" y2="100" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#f3d485" />
            <stop offset="50%" stopColor="#b88427" />
            <stop offset="100%" stopColor="#6b480e" />
          </linearGradient>
          <radialGradient id="royalShadeOn" cx="0.5" cy="0.6" r="0.6">
            <stop offset="0%" stopColor="#fff3c4" />
            <stop offset="55%" stopColor="#e8a944" />
            <stop offset="100%" stopColor="#9e4326" />
          </radialGradient>
          <linearGradient id="royalShadeOff" x1="32" y1="28" x2="32" y2="48" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#6e2a28" />
            <stop offset="100%" stopColor="#3c1414" />
          </linearGradient>
          <linearGradient id="royalLampCone" x1="32" y1="48" x2="32" y2="96" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="rgba(255, 212, 118, 0.72)" />
            <stop offset="100%" stopColor="rgba(255, 212, 118, 0)" />
          </linearGradient>
        </defs>
      </svg>
    </button>
  );
}

function RoyalPorcelainUrn() {
  return (
    <div className="relative flex items-end shrink-0 select-none pointer-events-none" aria-hidden="true">
      <svg width="54" height="74" viewBox="0 0 54 74" fill="none">
        <ellipse cx="27" cy="72" rx="15" ry="2" fill="rgba(0,0,0,0.48)" />
        {/* Deep foliage */}
        <path d="M27 36 C19 25, 11 20, 12 13 C20 15, 25 25, 27 36Z" fill="#294e34" />
        <path d="M27 36 C35 25, 43 20, 42 13 C34 15, 29 25, 27 36Z" fill="#325d3e" />
        {/* Velvet crimson roses */}
        <circle cx="20" cy="23" r="5.5" fill="#7c1927" />
        <circle cx="20" cy="22.5" r="3" fill="#a82638" />
        <circle cx="33" cy="24" r="5.5" fill="#8f1e2e" />
        <circle cx="33" cy="23.5" r="3" fill="#ba2e42" />
        <circle cx="27" cy="17" r="6" fill="#9c2132" />
        <circle cx="27" cy="16.5" r="3.2" fill="#cc384d" />
        {/* Porcelain & gold urn */}
        <path d="M18 33 L36 33 L33 38 C39 42, 39 54, 32 58 L33 65 L37 70 L17 70 L21 65 L22 58 C15 54, 15 42, 21 38 Z" fill="url(#royalUrn)" stroke="#c99c42" strokeWidth="0.9" />
        <path d="M15 41 C11 41, 11 49, 16 50" stroke="#d8b058" strokeWidth="1.5" fill="none" />
        <path d="M39 41 C43 41, 43 49, 38 50" stroke="#d8b058" strokeWidth="1.5" fill="none" />
        <rect x="20" y="69" width="14" height="2.5" rx="1" fill="#c99c42" />
        <defs>
          <linearGradient id="royalUrn" x1="16" y1="33" x2="38" y2="70" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#fbf5e6" />
            <stop offset="65%" stopColor="#dfd3b8" />
            <stop offset="100%" stopColor="#b8a581" />
          </linearGradient>
        </defs>
      </svg>
    </div>
  );
}

function RoyalCandelabrumAndTomes() {
  return (
    <div className="relative flex items-end shrink-0 select-none pointer-events-none" aria-hidden="true">
      <svg width="76" height="68" viewBox="0 0 76 68" fill="none">
        <ellipse cx="38" cy="66.5" rx="31" ry="1.8" fill="rgba(0,0,0,0.5)" />
        {/* Gilt-tooled leather tomes */}
        <rect x="6" y="55" width="64" height="11" rx="1.5" fill="#461318" stroke="#26080b" strokeWidth="0.9" />
        <rect x="10" y="57" width="54" height="7" fill="#f1e4c2" />
        <rect x="6" y="55" width="8" height="11" fill="#320b0f" />
        <line x1="8" y1="57" x2="8" y2="64" stroke="#e4be66" strokeWidth="1" />
        <rect x="12" y="45" width="52" height="10" rx="1.5" fill="#1b3024" stroke="#0d1a12" strokeWidth="0.9" />
        <rect x="16" y="47" width="44" height="6" fill="#f4ebd2" />
        <rect x="12" y="45" width="8" height="10" fill="#122118" />
        <line x1="14" y1="47" x2="14" y2="53" stroke="#e4be66" strokeWidth="1" />
        {/* Brass Twin Candelabrum */}
        <path d="M29 44 L47 44 L43 40 L33 40 Z" fill="#c99c42" />
        <line x1="38" y1="40" x2="38" y2="25" stroke="#e2ba64" strokeWidth="2.4" />
        <path d="M25 27 C25 34, 38 34, 38 29 C38 34, 51 34, 51 27" stroke="#d8ad54" strokeWidth="2" fill="none" />
        {/* Wax taper candles */}
        <rect x="23" y="16" width="4" height="11" rx="0.8" fill="#fbf3dc" />
        <rect x="49" y="16" width="4" height="11" rx="0.8" fill="#fbf3dc" />
        {/* Twin warm candle flames */}
        <ellipse cx="25" cy="11.5" rx="5.5" ry="5" fill="rgba(255, 200, 90, 0.28)" />
        <path d="M25 8 C26.8 10.6, 26.8 13.5, 25 14 C23.2 13.5, 23.2 10.6, 25 8Z" fill="#ffb84d" />
        <ellipse cx="51" cy="11.5" rx="5.5" ry="5" fill="rgba(255, 200, 90, 0.28)" />
        <path d="M51 8 C52.8 10.6, 52.8 13.5, 51 14 C49.2 13.5, 49.2 10.6, 51 8Z" fill="#ffb84d" />
      </svg>
    </div>
  );
}

function RoyalInkwellHourglass() {
  return (
    <div className="relative flex items-end shrink-0 select-none pointer-events-none" aria-hidden="true">
      <svg width="58" height="62" viewBox="0 0 58 62" fill="none">
        <ellipse cx="29" cy="60.5" rx="22" ry="1.8" fill="rgba(0,0,0,0.48)" />
        {/* Brass Hourglass */}
        <rect x="10" y="55" width="22" height="4" rx="1" fill="#c99c42" />
        <rect x="10" y="21" width="22" height="4" rx="1" fill="#c99c42" />
        <line x1="12.5" y1="25" x2="12.5" y2="55" stroke="#a67c2c" strokeWidth="1.4" />
        <line x1="29.5" y1="25" x2="29.5" y2="55" stroke="#a67c2c" strokeWidth="1.4" />
        <path d="M14.5 25 C14.5 34, 21 38, 21 40 C21 42, 14.5 46, 14.5 55 L27.5 55 C27.5 46, 21 42, 21 40 C21 38, 27.5 34, 27.5 25 Z" fill="rgba(255,245,225,0.22)" stroke="#e4be66" strokeWidth="0.7" />
        <path d="M16 55 L26 55 C26 50, 22 48, 21 46 C20 48, 16 50, 16 55Z" fill="#e6c47a" />
        <path d="M17.5 31 L24.5 31 C24 34, 21.5 36, 21 37 C20.5 36, 18 34, 17.5 31Z" fill="#e6c47a" />
        {/* Inkwell & Feather Quill */}
        <path d="M38 59 L50 59 L48.5 48 L39.5 48 Z" fill="#1e293b" stroke="#d8b058" strokeWidth="0.9" />
        <rect x="41" y="45" width="6" height="3" rx="0.8" fill="#c99c42" />
        <path d="M44 45 C45 34, 51 20, 56 12 C51 17, 45 26, 43 45 Z" fill="#f5ecd6" />
      </svg>
    </div>
  );
}

function RoyalArmillarySphere() {
  return (
    <div className="relative flex items-end shrink-0 select-none pointer-events-none" aria-hidden="true">
      <svg width="58" height="74" viewBox="0 0 58 74" fill="none">
        <ellipse cx="29" cy="72" rx="16" ry="2" fill="rgba(0,0,0,0.5)" />
        <path d="M17 70 L41 70 L37 64 L21 64 Z" fill="#4f1812" stroke="#c99c42" strokeWidth="0.8" />
        <rect x="27" y="55" width="4" height="9" fill="#c99c42" />
        <circle cx="29" cy="34" r="20" stroke="url(#armGold)" strokeWidth="2.2" fill="none" />
        <ellipse cx="29" cy="34" rx="20" ry="7" transform="rotate(-22 29 34)" stroke="#e5be66" strokeWidth="1.6" fill="none" />
        <ellipse cx="29" cy="34" rx="8" ry="20" transform="rotate(15 29 34)" stroke="#b88832" strokeWidth="1.4" fill="none" />
        <line x1="14" y1="49" x2="44" y2="19" stroke="#f0d07a" strokeWidth="1.6" />
        <circle cx="29" cy="34" r="4.5" fill="url(#armGold)" />
        <defs>
          <linearGradient id="armGold" x1="10" y1="14" x2="48" y2="54" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#f7dc92" />
            <stop offset="100%" stopColor="#8d6218" />
          </linearGradient>
        </defs>
      </svg>
    </div>
  );
}

/* ============================================================================
 * NORDIC BIRCH ORNAMENTS
 * ============================================================================ */

const NORDIC_FRAME: ShelfFrameConfig = {
  id: 'nordic-frame',
  label: 'Nordic Birch Frame',
  aspectWidth: 31,
  aspectHeight: 47,
  shape: 'rect',
  frameColor: '#d1b588',
  matColor: '#faf6ee',
};

function NordicOakFrames({
  photo,
  onEdit,
}: {
  photo?: string;
  onEdit?: (frame: ShelfFrameConfig) => void;
}) {
  return (
    <button
      type="button"
      onClick={() => onEdit?.(NORDIC_FRAME)}
      title="Add or crop photo in Nordic Oak Frame"
      aria-label="Add or crop photo in Nordic Oak Frame"
      className="relative flex items-end gap-1.5 shrink-0 select-none cursor-pointer transition-transform duration-150 hover:-translate-y-0.5 hover:scale-[1.04] focus-visible:outline-none"
    >
      <svg width="46" height="60" viewBox="0 0 46 60" fill="none">
        <defs>
          <clipPath id="clipNordicFrame">
            <rect x="7.5" y="7.5" width="31" height="47" />
          </clipPath>
        </defs>
        <ellipse cx="23" cy="58.5" rx="17" ry="1.5" fill="rgba(75,55,30,0.28)" />
        <rect x="4" y="4" width="38" height="54" rx="1.5" fill="#d1b588" stroke="#9e8258" strokeWidth="1" />
        <rect x="7.5" y="7.5" width="31" height="47" fill="#faf6ee" />
        {photo ? (
          <image
            href={photo}
            x="7.5"
            y="7.5"
            width="31"
            height="47"
            preserveAspectRatio="xMidYMid slice"
            clipPath="url(#clipNordicFrame)"
          />
        ) : (
          <>
            <circle cx="23" cy="23" r="6" fill="#d88c66" opacity="0.85" />
            <path d="M11 45 L21 32 L30 42 L35 37 L35 50 L11 50 Z" fill="#829684" />
          </>
        )}
        <path d="M7.5 7.5 L20 7.5 L7.5 26 Z" fill="rgba(255,255,255,0.12)" />
      </svg>
    </button>
  );
}

function NordicDomeLamp({ lampOn, onToggle }: { lampOn: boolean; onToggle: () => void }) {
  return (
    <button
      type="button"
      onClick={onToggle}
      title={lampOn ? 'Turn Nordic lamp off' : 'Turn Nordic lamp on'}
      aria-label={lampOn ? 'Turn Nordic lamp off' : 'Turn Nordic lamp on'}
      className="relative flex items-end shrink-0 cursor-pointer group select-none focus-visible:outline-none"
    >
      {lampOn && (
        <span
          aria-hidden="true"
          className="absolute -left-10 -top-2 w-32 h-32 pointer-events-none"
          style={{
            background:
              'radial-gradient(ellipse at 50% 42%, rgba(255, 226, 156, 0.45) 0%, rgba(255, 210, 120, 0.14) 50%, transparent 74%)',
          }}
        />
      )}
      <svg width="62" height="94" viewBox="0 0 62 94" fill="none" className="relative z-10 transition-transform duration-150 group-hover:scale-[1.03]">
        <ellipse cx="31" cy="92" rx="17" ry="2" fill="rgba(75,55,30,0.28)" />
        <rect x="20" y="85" width="22" height="6" rx="3" fill="#cfa974" />
        <rect x="29.5" y="45" width="3" height="40" fill="#d6b484" />
        {lampOn && <polygon points="10,46 52,46 56,90 6,90" fill="url(#nordicCone)" opacity="0.5" />}
        <path
          d="M8 46 C8 25, 54 25, 54 46 Z"
          fill={lampOn ? '#fff8e8' : '#e4dccb'}
          stroke="#b89b72"
          strokeWidth="1"
        />
        <defs>
          <linearGradient id="nordicCone" x1="31" y1="46" x2="31" y2="90" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="rgba(255, 224, 150, 0.72)" />
            <stop offset="100%" stopColor="rgba(255, 224, 150, 0)" />
          </linearGradient>
        </defs>
      </svg>
    </button>
  );
}

function NordicCeramicVase() {
  return (
    <div className="relative flex items-end shrink-0 select-none pointer-events-none" aria-hidden="true">
      <svg width="52" height="72" viewBox="0 0 52 72" fill="none">
        <ellipse cx="26" cy="70" rx="14" ry="1.8" fill="rgba(75,55,30,0.28)" />
        <path d="M26 38 Q20 22 14 11" stroke="#6c7d63" strokeWidth="1.2" strokeLinecap="round" />
        <path d="M26 38 Q33 24 39 14" stroke="#7d8f73" strokeWidth="1.2" strokeLinecap="round" />
        <ellipse cx="17" cy="21" rx="3.4" ry="1.8" transform="rotate(-35 17 21)" fill="#8fa684" />
        <ellipse cx="21" cy="14" rx="3.2" ry="1.7" transform="rotate(20 21 14)" fill="#9eb592" />
        <ellipse cx="34" cy="24" rx="3.4" ry="1.8" transform="rotate(30 34 24)" fill="#869c7b" />
        <ellipse cx="37" cy="17" rx="3" ry="1.6" transform="rotate(-20 37 17)" fill="#9eb592" />
        <path d="M21 36 L31 36 L33 43 C37 49, 37 64, 32 69 L20 69 C15 64, 15 49, 19 43 Z" fill="#f2ece0" stroke="#c8bba4" strokeWidth="0.9" />
        <circle cx="22" cy="52" r="0.8" fill="#a8987e" />
        <circle cx="30" cy="58" r="0.9" fill="#a8987e" />
        <circle cx="25" cy="61" r="0.7" fill="#a8987e" />
      </svg>
    </div>
  );
}

function NordicCoffeeAndBooks() {
  return (
    <div className="relative flex items-end shrink-0 select-none pointer-events-none" aria-hidden="true">
      <svg width="72" height="54" viewBox="0 0 72 54" fill="none">
        <ellipse cx="36" cy="52.5" rx="29" ry="1.5" fill="rgba(75,55,30,0.28)" />
        <rect x="6" y="42" width="58" height="10" rx="1.5" fill="#d9ccb4" stroke="#b3a286" strokeWidth="0.8" />
        <rect x="10" y="32" width="50" height="10" rx="1.5" fill="#8c9d89" stroke="#62735f" strokeWidth="0.8" />
        <rect x="14" y="34" width="42" height="6" fill="#f7f2e7" />
        {/* Stoneware Mug */}
        <rect x="18" y="18" width="16" height="14" rx="2.5" fill="#efe9dc" stroke="#bfb29a" strokeWidth="0.8" />
        <path d="M34 21 C38 21, 38 29, 34 29" stroke="#bfb29a" strokeWidth="1.5" fill="none" />
        {/* Beeswax pillar candle */}
        <rect x="43" y="14" width="12" height="18" rx="1.5" fill="#e5c687" />
        <path d="M49 7 C50.8 9.5, 50.8 12.5, 49 13 C47.2 12.5, 47.2 9.5, 49 7Z" fill="#ffb84d" />
      </svg>
    </div>
  );
}

function NordicBasketPlant() {
  return (
    <div className="relative flex items-end shrink-0 select-none pointer-events-none" aria-hidden="true">
      <svg width="54" height="74" viewBox="0 0 54 74" fill="none">
        <ellipse cx="27" cy="72" rx="15" ry="1.8" fill="rgba(75,55,30,0.28)" />
        <path d="M27 44 C18 32, 8 24, 11 12 C21 15, 26 28, 27 44Z" fill="#3e724e" />
        <path d="M27 44 C36 30, 45 22, 42 10 C32 14, 28 28, 27 44Z" fill="#4f8961" />
        <path d="M27 44 C26 28, 26 14, 28 6 C32 16, 30 30, 27 44Z" fill="#5e9b71" />
        {/* Seagrass woven basket */}
        <path d="M13 48 C11 58, 14 70, 19 71 L35 71 C40 70, 43 58, 41 48 Z" fill="#caa772" stroke="#9b7b4b" strokeWidth="0.9" />
        <path d="M13 54 L41 54 M14 60 L40 60 M16 66 L38 66" stroke="#8f6f41" strokeWidth="0.8" />
      </svg>
    </div>
  );
}

function NordicWoodSculpture() {
  return (
    <div className="relative flex items-end shrink-0 select-none pointer-events-none" aria-hidden="true">
      <svg width="52" height="58" viewBox="0 0 52 58" fill="none">
        <ellipse cx="26" cy="56.5" rx="18" ry="1.5" fill="rgba(75,55,30,0.28)" />
        {/* Wooden rainbow arch */}
        <path d="M8 55 L8 42 C8 30, 32 30, 32 42 L32 55 L26 55 L26 42 C26 37, 14 37, 14 42 L14 55 Z" fill="#cfa875" stroke="#a67f4d" strokeWidth="0.8" />
        {/* Wooden songbird */}
        <path d="M28 53 C28 45, 36 42, 43 44 L47 41 L45 48 C42 52, 34 55, 28 53Z" fill="#b48a57" />
        <circle cx="42" cy="45.5" r="0.8" fill="#2d2418" />
      </svg>
    </div>
  );
}

/* ============================================================================
 * INDUSTRIAL LOFT ORNAMENTS
 * ============================================================================ */

const INDUSTRIAL_FRAME: ShelfFrameConfig = {
  id: 'industrial-frame',
  label: 'Riveted Iron Loft Frame',
  aspectWidth: 32,
  aspectHeight: 48,
  shape: 'rect',
  frameColor: '#26292e',
  matColor: '#172c42',
};

function IndustrialBlueprintFrame({
  photo,
  onEdit,
}: {
  photo?: string;
  onEdit?: (frame: ShelfFrameConfig) => void;
}) {
  return (
    <button
      type="button"
      onClick={() => onEdit?.(INDUSTRIAL_FRAME)}
      title="Add or crop photo in Industrial Iron Frame"
      aria-label="Add or crop photo in Industrial Iron Frame"
      className="relative flex items-end shrink-0 select-none cursor-pointer transition-transform duration-150 hover:-translate-y-0.5 hover:scale-[1.04] focus-visible:outline-none"
    >
      <svg width="48" height="62" viewBox="0 0 48 62" fill="none">
        <defs>
          <clipPath id="clipIndustrialFrame">
            <rect x="8" y="8" width="32" height="48" />
          </clipPath>
        </defs>
        <ellipse cx="24" cy="60.5" rx="18" ry="1.7" fill="rgba(0,0,0,0.52)" />
        <rect x="4" y="4" width="40" height="56" rx="1" fill="#26292e" stroke="#111316" strokeWidth="1.2" />
        <rect x="8" y="8" width="32" height="48" fill="#172c42" />
        {photo ? (
          <image
            href={photo}
            x="8"
            y="8"
            width="32"
            height="48"
            preserveAspectRatio="xMidYMid slice"
            clipPath="url(#clipIndustrialFrame)"
          />
        ) : (
          <>
            <circle cx="24" cy="30" r="10" stroke="rgba(186,216,245,0.6)" strokeWidth="0.9" strokeDasharray="2 2" />
            <line x1="12" y1="30" x2="36" y2="30" stroke="rgba(186,216,245,0.5)" strokeWidth="0.8" />
            <line x1="24" y1="16" x2="24" y2="44" stroke="rgba(186,216,245,0.5)" strokeWidth="0.8" />
          </>
        )}
        <path d="M8 8 L22 8 L8 27 Z" fill="rgba(255,255,255,0.08)" />
        <circle cx="7" cy="7" r="1" fill="#8b919c" />
        <circle cx="41" cy="7" r="1" fill="#8b919c" />
        <circle cx="7" cy="57" r="1" fill="#8b919c" />
        <circle cx="41" cy="57" r="1" fill="#8b919c" />
      </svg>
    </button>
  );
}

function IndustrialEdisonLamp({ lampOn, onToggle }: { lampOn: boolean; onToggle: () => void }) {
  return (
    <button
      type="button"
      onClick={onToggle}
      title={lampOn ? 'Turn Edison cage lamp off' : 'Turn Edison cage lamp on'}
      aria-label={lampOn ? 'Turn Edison cage lamp off' : 'Turn Edison cage lamp on'}
      className="relative flex items-end shrink-0 cursor-pointer group select-none focus-visible:outline-none"
    >
      {lampOn && (
        <span
          aria-hidden="true"
          className="absolute -left-10 -top-2 w-32 h-32 pointer-events-none"
          style={{
            background:
              'radial-gradient(ellipse at 50% 38%, rgba(255, 178, 72, 0.44) 0%, rgba(235, 130, 40, 0.16) 46%, transparent 72%)',
          }}
        />
      )}
      <svg width="62" height="100" viewBox="0 0 62 100" fill="none" className="relative z-10 transition-transform duration-150 group-hover:scale-[1.03]">
        <ellipse cx="34" cy="98" rx="16" ry="2" fill="rgba(0,0,0,0.54)" />
        {/* Iron pipe base & elbow */}
        <rect x="21" y="92" width="26" height="5" rx="1" fill="#2c2f36" stroke="#111316" strokeWidth="0.9" />
        <path d="M36 92 L36 22 C36 16 22 16 22 24 L22 30" stroke="#3f444e" strokeWidth="3.5" strokeLinecap="round" />
        <rect x="17" y="29" width="10" height="6" rx="1" fill="#9c6f34" />
        {/* Wire cage & Edison filament */}
        <ellipse cx="22" cy="44" rx="10" ry="13" stroke="#525864" strokeWidth="1.2" fill={lampOn ? 'rgba(255,180,75,0.22)' : 'rgba(20,24,30,0.3)'} />
        <path d="M22 31 L22 57 M13 44 L31 44" stroke="#525864" strokeWidth="0.8" />
        <ellipse cx="22" cy="43" rx="5.5" ry="8" fill={lampOn ? 'rgba(255, 210, 120, 0.65)' : 'rgba(120,130,145,0.2)'} />
        {lampOn && (
          <path d="M20 40 L22 45 L24 40" stroke="#fff3c4" strokeWidth="1.3" strokeLinecap="round" />
        )}
      </svg>
    </button>
  );
}

function IndustrialMetalCactus() {
  return (
    <div className="relative flex items-end shrink-0 select-none pointer-events-none" aria-hidden="true">
      <svg width="50" height="72" viewBox="0 0 50 72" fill="none">
        <ellipse cx="25" cy="70" rx="14" ry="1.8" fill="rgba(0,0,0,0.5)" />
        <rect x="21" y="18" width="8" height="32" rx="4" fill="#3c6e4b" />
        <path d="M21 36 L15 36 C13 36, 13 34, 13 26 L13 24 C13 22, 16 22, 16 24 L16 32 L21 32" fill="#346041" />
        <path d="M29 31 L34 31 C36 31, 36 29, 36 22 L36 20 C36 18, 33 18, 33 20 L33 27 L29 27" fill="#467d57" />
        {/* Ribbed galvanized tin pot */}
        <path d="M13 49 L37 49 L34 69 L16 69 Z" fill="url(#indTin)" stroke="#383c42" strokeWidth="0.8" />
        <line x1="14" y1="55" x2="36" y2="55" stroke="#474c54" strokeWidth="0.9" />
        <line x1="15" y1="62" x2="35" y2="62" stroke="#474c54" strokeWidth="0.9" />
        <defs>
          <linearGradient id="indTin" x1="13" y1="49" x2="37" y2="69" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#9ca3af" />
            <stop offset="50%" stopColor="#6b7280" />
            <stop offset="100%" stopColor="#4b5563" />
          </linearGradient>
        </defs>
      </svg>
    </div>
  );
}

function IndustrialCameraAndBooks() {
  return (
    <div className="relative flex items-end shrink-0 select-none pointer-events-none" aria-hidden="true">
      <svg width="74" height="58" viewBox="0 0 74 58" fill="none">
        <ellipse cx="37" cy="56.5" rx="30" ry="1.7" fill="rgba(0,0,0,0.5)" />
        <rect x="6" y="45" width="60" height="11" rx="1.2" fill="#3a2c22" stroke="#1e150e" strokeWidth="0.9" />
        <rect x="11" y="35" width="52" height="10" rx="1.2" fill="#2c3138" stroke="#13161a" strokeWidth="0.9" />
        {/* Vintage mechanical camera */}
        <rect x="21" y="17" width="30" height="18" rx="2" fill="#1e2229" stroke="#64748b" strokeWidth="0.8" />
        <rect x="21" y="17" width="30" height="5" rx="1" fill="#9ca3af" />
        <circle cx="36" cy="27" r="6.5" fill="#111827" stroke="#cbd5e1" strokeWidth="1.2" />
        <circle cx="36" cy="27" r="3.5" fill="#2563eb" opacity="0.45" />
        <rect x="25" y="14" width="5" height="3" fill="#6b7280" />
      </svg>
    </div>
  );
}

function IndustrialApothecaryBottles() {
  return (
    <div className="relative flex items-end shrink-0 select-none pointer-events-none" aria-hidden="true">
      <svg width="56" height="62" viewBox="0 0 56 62" fill="none">
        <ellipse cx="28" cy="60.5" rx="20" ry="1.7" fill="rgba(0,0,0,0.5)" />
        {/* Amber bottle */}
        <rect x="10" y="28" width="16" height="32" rx="3" fill="url(#indBottle1)" stroke="#4a2409" strokeWidth="0.8" />
        <rect x="14.5" y="21" width="7" height="7" fill="#7c3e12" />
        <rect x="15" y="18" width="6" height="3.5" rx="1" fill="#b0895a" />
        <rect x="12.5" y="38" width="11" height="12" fill="#efe4cc" />
        {/* Smoked glass bottle */}
        <rect x="30" y="35" width="14" height="25" rx="2.5" fill="#2d3b38" stroke="#182220" strokeWidth="0.8" />
        <rect x="34" y="29" width="6" height="6" fill="#23302d" />
        <rect x="34.5" y="26.5" width="5" height="3" rx="0.8" fill="#a88254" />
        <defs>
          <linearGradient id="indBottle1" x1="10" y1="28" x2="26" y2="60" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#b86220" />
            <stop offset="100%" stopColor="#632f0a" />
          </linearGradient>
        </defs>
      </svg>
    </div>
  );
}

function IndustrialTypewriter() {
  return (
    <div className="relative flex items-end shrink-0 select-none pointer-events-none" aria-hidden="true">
      <svg width="62" height="58" viewBox="0 0 62 58" fill="none">
        <ellipse cx="31" cy="56.5" rx="24" ry="1.7" fill="rgba(0,0,0,0.5)" />
        {/* Paper sheet */}
        <rect x="19" y="10" width="24" height="22" fill="#f3ebd6" stroke="#c8bc9e" strokeWidth="0.7" />
        <line x1="23" y1="15" x2="39" y2="15" stroke="#78716c" strokeWidth="0.8" />
        <line x1="23" y1="19" x2="35" y2="19" stroke="#78716c" strokeWidth="0.8" />
        {/* Cast-iron carriage & body */}
        <rect x="10" y="28" width="42" height="5" rx="2" fill="#4b5563" />
        <path d="M12 33 L50 33 L54 54 L8 54 Z" fill="#22252a" stroke="#111316" strokeWidth="1" />
        <rect x="15" y="42" width="32" height="9" rx="1" fill="#111316" />
        <circle cx="19" cy="45" r="1.3" fill="#d1d5db" />
        <circle cx="24" cy="45" r="1.3" fill="#d1d5db" />
        <circle cx="29" cy="45" r="1.3" fill="#d1d5db" />
        <circle cx="34" cy="45" r="1.3" fill="#d1d5db" />
        <circle cx="39" cy="45" r="1.3" fill="#d1d5db" />
        <circle cx="43" cy="45" r="1.3" fill="#d1d5db" />
      </svg>
    </div>
  );
}

/* ============================================================================
 * BOTANICAL BRASS ORNAMENTS (EMERALD)
 * ============================================================================ */

const EMERALD_FRAME: ShelfFrameConfig = {
  id: 'emerald-frame',
  label: 'Conservatory Brass Frame',
  aspectWidth: 30,
  aspectHeight: 48,
  shape: 'rect',
  frameColor: '#9c752b',
  matColor: '#f2ead4',
};

function EmeraldBotanicalFrames({
  photo,
  onEdit,
}: {
  photo?: string;
  onEdit?: (frame: ShelfFrameConfig) => void;
}) {
  return (
    <button
      type="button"
      onClick={() => onEdit?.(EMERALD_FRAME)}
      title="Add or crop photo in Brass Botanical Frame"
      aria-label="Add or crop photo in Brass Botanical Frame"
      className="relative flex items-end gap-1.5 shrink-0 select-none cursor-pointer transition-transform duration-150 hover:-translate-y-0.5 hover:scale-[1.04] focus-visible:outline-none"
    >
      <svg width="46" height="62" viewBox="0 0 46 62" fill="none">
        <defs>
          <clipPath id="clipEmeraldFrame">
            <rect x="8" y="8" width="30" height="48" />
          </clipPath>
        </defs>
        <ellipse cx="23" cy="60.5" rx="17" ry="1.7" fill="rgba(0,0,0,0.48)" />
        <rect x="4" y="4" width="38" height="56" rx="2" fill="#9c752b" stroke="#5b4112" strokeWidth="1.1" />
        <rect x="8" y="8" width="30" height="48" fill="#f2ead4" />
        {photo ? (
          <image
            href={photo}
            x="8"
            y="8"
            width="30"
            height="48"
            preserveAspectRatio="xMidYMid slice"
            clipPath="url(#clipEmeraldFrame)"
          />
        ) : (
          <>
            <path d="M23 48 Q22 30 24 14" stroke="#2f5e3e" strokeWidth="1.4" strokeLinecap="round" />
            <ellipse cx="18" cy="36" rx="4.5" ry="1.7" transform="rotate(-25 18 36)" fill="#3b744d" />
            <ellipse cx="28" cy="32" rx="4.5" ry="1.7" transform="rotate(25 28 32)" fill="#3b744d" />
            <ellipse cx="19" cy="26" rx="4" ry="1.5" transform="rotate(-25 19 26)" fill="#4b8c60" />
            <ellipse cx="27" cy="22" rx="4" ry="1.5" transform="rotate(25 27 22)" fill="#4b8c60" />
          </>
        )}
        <path d="M8 8 L21 8 L8 26 Z" fill="rgba(255,255,255,0.09)" />
      </svg>
    </button>
  );
}

function EmeraldBankerLamp({ lampOn, onToggle }: { lampOn: boolean; onToggle: () => void }) {
  return (
    <button
      type="button"
      onClick={onToggle}
      title={lampOn ? 'Turn emerald banker lamp off' : 'Turn emerald banker lamp on'}
      aria-label={lampOn ? 'Turn emerald banker lamp off' : 'Turn emerald banker lamp on'}
      className="relative flex items-end shrink-0 cursor-pointer group select-none focus-visible:outline-none"
    >
      {lampOn && (
        <span
          aria-hidden="true"
          className="absolute -left-10 -top-2 w-32 h-32 pointer-events-none"
          style={{
            background:
              'radial-gradient(ellipse at 50% 42%, rgba(162, 240, 178, 0.24) 0%, rgba(255, 224, 140, 0.2) 45%, transparent 74%)',
          }}
        />
      )}
      <svg width="64" height="100" viewBox="0 0 64 100" fill="none" className="relative z-10 transition-transform duration-150 group-hover:scale-[1.03]">
        <ellipse cx="34" cy="98" rx="16" ry="2" fill="rgba(0,0,0,0.5)" />
        <path d="M20 97 C20 93, 25 91, 34 91 C43 91, 48 93, 48 97 Z" fill="url(#emBrass)" />
        <path d="M36 91 L36 32 C36 22, 24 22, 24 30" stroke="url(#emBrass)" strokeWidth="3.2" strokeLinecap="round" fill="none" />
        {lampOn && <polygon points="10,41 38,41 44,94 4,94" fill="url(#emCone)" opacity="0.48" />}
        {/* Classic Emerald Glass Shade */}
        <path
          d="M11 30 C11 26, 37 26, 37 30 L40 42 L8 42 Z"
          fill={lampOn ? 'url(#emShadeOn)' : '#1d4a31'}
          stroke="#d4ac54"
          strokeWidth="1"
        />
        <line x1="29" y1="42" x2="29" y2="54" stroke="#e4be66" strokeWidth="1" />
        <circle cx="29" cy="55" r="1.6" fill="#e4be66" />
        <defs>
          <linearGradient id="emBrass" x1="20" y1="22" x2="48" y2="97" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#edd080" />
            <stop offset="100%" stopColor="#8c631c" />
          </linearGradient>
          <linearGradient id="emShadeOn" x1="24" y1="26" x2="24" y2="42" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#3ba86b" />
            <stop offset="55%" stopColor="#1e7545" />
            <stop offset="100%" stopColor="#124a2b" />
          </linearGradient>
          <linearGradient id="emCone" x1="24" y1="42" x2="24" y2="94" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="rgba(255, 240, 175, 0.72)" />
            <stop offset="100%" stopColor="rgba(255, 240, 175, 0)" />
          </linearGradient>
        </defs>
      </svg>
    </button>
  );
}

function EmeraldGlassTerrarium() {
  return (
    <div className="relative flex items-end shrink-0 select-none pointer-events-none" aria-hidden="true">
      <svg width="54" height="70" viewBox="0 0 54 70" fill="none">
        <ellipse cx="27" cy="68.5" rx="16" ry="1.8" fill="rgba(0,0,0,0.48)" />
        {/* Brass geometric Wardian house */}
        <path d="M12 67 L42 67 L42 34 L27 16 L12 34 Z" fill="rgba(210, 245, 225, 0.14)" stroke="#c99c43" strokeWidth="1.3" />
        <line x1="27" y1="16" x2="27" y2="67" stroke="rgba(201,156,67,0.55)" strokeWidth="0.9" />
        <line x1="12" y1="34" x2="42" y2="34" stroke="#c99c43" strokeWidth="1" />
        {/* Soil & Moss */}
        <rect x="13.5" y="57" width="27" height="9" fill="#2c1d11" />
        <path d="M14 57 Q20 53 27 56 Q34 53 40 57 Z" fill="#4b875b" />
        {/* Mini ferns inside */}
        <path d="M22 56 C19 46, 17 41, 20 36 C23 41, 24 47, 22 56Z" fill="#5da670" />
        <path d="M31 56 C33 45, 36 41, 34 35 C30 41, 29 48, 31 56Z" fill="#468356" />
        <path d="M14 28 L25 18 L14 42 Z" fill="rgba(255,255,255,0.08)" />
      </svg>
    </div>
  );
}

function EmeraldMisterAndBooks() {
  return (
    <div className="relative flex items-end shrink-0 select-none pointer-events-none" aria-hidden="true">
      <svg width="72" height="58" viewBox="0 0 72 58" fill="none">
        <ellipse cx="36" cy="56.5" rx="28" ry="1.7" fill="rgba(0,0,0,0.48)" />
        <rect x="6" y="45" width="58" height="11" rx="1.4" fill="#183827" stroke="#0c2015" strokeWidth="0.9" />
        <rect x="10" y="47" width="50" height="7" fill="#efe6ce" />
        <rect x="11" y="35" width="48" height="10" rx="1.4" fill="#2e543f" stroke="#162b1f" strokeWidth="0.9" />
        <rect x="14" y="37" width="42" height="6" fill="#f4ecd8" />
        {/* Brass plant mister */}
        <path d="M23 35 L39 35 L37 22 L25 22 Z" fill="url(#emMisterGrad)" stroke="#6e4e16" strokeWidth="0.8" />
        <rect x="28" y="17" width="6" height="5" fill="#d8b058" />
        <path d="M28 19 L21 17 L21 21 Z" fill="#c99c43" />
        <path d="M34 19 C38 19, 39 24, 37 28" stroke="#c99c43" strokeWidth="1.3" fill="none" />
        {/* Glowing votive */}
        <rect x="44" y="24" width="12" height="11" rx="2" fill="rgba(255,215,120,0.35)" stroke="#c99c43" strokeWidth="0.8" />
        <path d="M50 18 C51.5 20.5, 51.5 23, 50 23.5 C48.5 23, 48.5 20.5, 50 18Z" fill="#ffb84d" />
        <defs>
          <linearGradient id="emMisterGrad" x1="23" y1="22" x2="39" y2="35" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#f0d080" />
            <stop offset="100%" stopColor="#94681c" />
          </linearGradient>
        </defs>
      </svg>
    </div>
  );
}

function EmeraldConservatoryPalm() {
  return (
    <div className="relative flex items-end shrink-0 select-none pointer-events-none" aria-hidden="true">
      <svg width="56" height="76" viewBox="0 0 56 76" fill="none">
        <ellipse cx="28" cy="74" rx="15" ry="1.9" fill="rgba(0,0,0,0.48)" />
        <path d="M28 49 Q16 32 7 22" stroke="#3c754d" strokeWidth="1.5" strokeLinecap="round" />
        <path d="M28 49 Q26 26 24 10" stroke="#4a8a5d" strokeWidth="1.5" strokeLinecap="round" />
        <path d="M28 49 Q39 30 48 20" stroke="#3c754d" strokeWidth="1.5" strokeLinecap="round" />
        <ellipse cx="14" cy="29" rx="5" ry="1.4" transform="rotate(-35 14 29)" fill="#589c6c" />
        <ellipse cx="25" cy="20" rx="5" ry="1.5" transform="rotate(-15 25 20)" fill="#62aa77" />
        <ellipse cx="41" cy="28" rx="5" ry="1.4" transform="rotate(35 41 28)" fill="#589c6c" />
        {/* Glazed jade ceramic pot */}
        <path d="M15 48 L41 48 L37 73 L19 73 Z" fill="url(#emPot)" stroke="#c99c43" strokeWidth="0.9" />
        <rect x="13.5" y="45.5" width="29" height="4.5" rx="2" fill="#2d6647" stroke="#c99c43" strokeWidth="0.7" />
        <defs>
          <linearGradient id="emPot" x1="15" y1="48" x2="41" y2="73" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#327551" />
            <stop offset="100%" stopColor="#163c27" />
          </linearGradient>
        </defs>
      </svg>
    </div>
  );
}

function EmeraldCurioDome() {
  return (
    <div className="relative flex items-end shrink-0 select-none pointer-events-none" aria-hidden="true">
      <svg width="52" height="66" viewBox="0 0 52 66" fill="none">
        <ellipse cx="26" cy="64.5" rx="16" ry="1.8" fill="rgba(0,0,0,0.48)" />
        {/* Turned dark wood & brass cloche base */}
        <rect x="11" y="59" width="30" height="5" rx="1.5" fill="#2f1c0e" stroke="#c99c43" strokeWidth="0.8" />
        {/* Glass cloche bell jar */}
        <path d="M14 59 L14 34 C14 20, 38 20, 38 34 L38 59 Z" fill="rgba(215, 245, 230, 0.14)" stroke="rgba(220,235,220,0.42)" strokeWidth="1" />
        <circle cx="26" cy="21" r="2.2" fill="#d4ac54" />
        {/* Mounted brass butterfly inside */}
        <line x1="26" y1="59" x2="26" y2="41" stroke="#c99c43" strokeWidth="1.2" />
        <ellipse cx="21.5" cy="39" rx="4.5" ry="3" transform="rotate(-25 21.5 39)" fill="#e4be66" />
        <ellipse cx="30.5" cy="39" rx="4.5" ry="3" transform="rotate(25 30.5 39)" fill="#e4be66" />
        <path d="M17 33 C17 25, 23 23, 25 23" stroke="rgba(255,255,255,0.22)" strokeWidth="1.2" strokeLinecap="round" fill="none" />
      </svg>
    </div>
  );
}

/* ============================================================================
 * THEME-MATCHED ORNAMENT DISPATCHER
 * ============================================================================ */

export function ThemedShelfDecor({
  shelfStyle,
  shelfIdx,
  side,
  lampOn,
  onToggleLamp,
  framePhotos = {},
  onEditFrame,
}: {
  shelfStyle: ShelfStyleId;
  shelfIdx: number;
  side: 'left' | 'right';
  lampOn: boolean;
  onToggleLamp: () => void;
  framePhotos?: Record<string, string>;
  onEditFrame?: (frame: ShelfFrameConfig) => void;
}) {
  const tier = shelfIdx % 3;

  if (shelfStyle === 'modern') {
    if (side === 'left') {
      if (tier === 0) {
        return <ModernArtFrame photo={framePhotos[MODERN_FRAME.id]} onEdit={onEditFrame} />;
      }
      if (tier === 1) return <ModernSculpturalVase />;
      return <ModernSnakePlant />;
    }
    if (tier === 0) return <ModernDeskLamp lampOn={lampOn} onToggle={onToggleLamp} />;
    if (tier === 1) return <ModernClockAndBooks />;
    return <ModernKineticSculpture />;
  }

  if (shelfStyle === 'royal') {
    if (side === 'left') {
      if (tier === 0) {
        return <RoyalGiltFrames photo={framePhotos[ROYAL_FRAME.id]} onEdit={onEditFrame} />;
      }
      if (tier === 1) return <RoyalPorcelainUrn />;
      return <RoyalInkwellHourglass />;
    }
    if (tier === 0) return <RoyalParlorLamp lampOn={lampOn} onToggle={onToggleLamp} />;
    if (tier === 1) return <RoyalCandelabrumAndTomes />;
    return <RoyalArmillarySphere />;
  }

  if (shelfStyle === 'nordic') {
    if (side === 'left') {
      if (tier === 0) {
        return <NordicOakFrames photo={framePhotos[NORDIC_FRAME.id]} onEdit={onEditFrame} />;
      }
      if (tier === 1) return <NordicCeramicVase />;
      return <NordicBasketPlant />;
    }
    if (tier === 0) return <NordicDomeLamp lampOn={lampOn} onToggle={onToggleLamp} />;
    if (tier === 1) return <NordicCoffeeAndBooks />;
    return <NordicWoodSculpture />;
  }

  if (shelfStyle === 'industrial') {
    if (side === 'left') {
      if (tier === 0) {
        return (
          <IndustrialBlueprintFrame
            photo={framePhotos[INDUSTRIAL_FRAME.id]}
            onEdit={onEditFrame}
          />
        );
      }
      if (tier === 1) return <IndustrialMetalCactus />;
      return <IndustrialApothecaryBottles />;
    }
    if (tier === 0) return <IndustrialEdisonLamp lampOn={lampOn} onToggle={onToggleLamp} />;
    if (tier === 1) return <IndustrialCameraAndBooks />;
    return <IndustrialTypewriter />;
  }

  if (shelfStyle === 'emerald') {
    if (side === 'left') {
      if (tier === 0) {
        return (
          <EmeraldBotanicalFrames
            photo={framePhotos[EMERALD_FRAME.id]}
            onEdit={onEditFrame}
          />
        );
      }
      if (tier === 1) return <EmeraldGlassTerrarium />;
      return <EmeraldConservatoryPalm />;
    }
    if (tier === 0) return <EmeraldBankerLamp lampOn={lampOn} onToggle={onToggleLamp} />;
    if (tier === 1) return <EmeraldMisterAndBooks />;
    return <EmeraldCurioDome />;
  }

  // Default: 'wooden' (Classic Cozy Library)
  if (side === 'left') {
    if (tier === 0) return <ShelfFrames framePhotos={framePhotos} onEditFrame={onEditFrame} />;
    if (tier === 1) return <ShelfTrailingPlant />;
    return <ShelfPlant />;
  }
  if (tier === 0) return <ShelfLamp lampOn={lampOn} onToggle={onToggleLamp} />;
  if (tier === 1) return <ShelfCandleAndBooks />;
  return <ShelfGlobe />;
}
