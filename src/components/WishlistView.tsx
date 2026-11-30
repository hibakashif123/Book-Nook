import { useMemo, useState } from 'react';
import { ShoppingBag } from 'lucide-react';
import { AppSettings, WishlistItem } from '../types';
import { BookCover } from './BookCover';
import { StatCard } from './RatingsAndBadges';

interface WishlistViewProps {
  items: WishlistItem[];
  settings: AppSettings;
  onAddWish: () => void;
  onDeleteWish: (item: WishlistItem) => void;
}

const selectCls =
  'bg-[var(--card)] border border-[var(--brd)] text-[var(--txt)] text-xs px-2.5 py-1.5 rounded-md outline-none focus:border-[var(--gldd)]';

const PRIORITY_COLORS: Record<string, string> = {
  High: 'var(--red)',
  Medium: 'var(--gld)',
  Low: 'var(--gnl)',
};

export function WishlistView({ items, settings, onAddWish, onDeleteWish }: WishlistViewProps) {
  const [priorityFilter, setPriorityFilter] = useState('');
  const [formatFilter, setFormatFilter] = useState('');
  const [genreFilter, setGenreFilter] = useState('');

  const filtered = useMemo(
    () =>
      items.filter((w) => {
        if (priorityFilter && w.priority !== priorityFilter) return false;
        if (formatFilter && w.format !== formatFilter) return false;
        if (genreFilter && w.genre !== genreFilter) return false;
        return true;
      }),
    [items, priorityFilter, formatFilter, genreFilter]
  );

  const totalCost = useMemo(
    () => items.reduce((sum, w) => sum + (Number(w.price) || 0), 0),
    [items]
  );
  const highCount = useMemo(
    () => items.filter((w) => w.priority === 'High').length,
    [items]
  );

  return (
    <div>
      <div className="flex flex-wrap items-center justify-between gap-3 mb-3.5">
        <h1 className="font-display italic text-[26px] text-[var(--gldi)]">Wishlist</h1>
        <button
          type="button"
          onClick={onAddWish}
          className="px-3.5 py-1.5 text-xs rounded-md bg-[var(--gnd)] border border-[var(--gn)] text-[var(--crm)] hover:bg-[var(--gn)] hover:text-white transition-colors cursor-pointer whitespace-nowrap"
        >
          + Add to Wishlist
        </button>
      </div>

      <div className="grid grid-cols-3 gap-3 mb-4">
        <StatCard label="Items" value={items.length} />
        <StatCard label="Total Cost" value={`$${totalCost.toFixed(2)}`} />
        <StatCard label="High Priority" value={highCount} />
      </div>

      <div className="flex flex-wrap items-center gap-2 mb-4">
        <select
          aria-label="Filter by priority"
          value={priorityFilter}
          onChange={(e) => setPriorityFilter(e.target.value)}
          className={selectCls}
        >
          <option value="" className="bg-[var(--pan)]">All Priority</option>
          <option value="High" className="bg-[var(--pan)]">High</option>
          <option value="Medium" className="bg-[var(--pan)]">Medium</option>
          <option value="Low" className="bg-[var(--pan)]">Low</option>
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
      </div>

      {filtered.length > 0 ? (
        <div className="grid grid-cols-3 sm:grid-cols-5 md:grid-cols-7 lg:grid-cols-9 gap-3">
          {filtered.map((w) => (
            <div key={w.id} className="transition-transform duration-150 hover:-translate-y-0.5">
              <div className="relative">
                <BookCover
                  src={w.coverUrl}
                  title={w.title}
                  className="w-full aspect-[2/3] rounded-md"
                  iconSize={26}
                />
                <span
                  className="absolute top-1.5 right-1.5 rounded px-1.5 py-0.5 text-[9px] text-white font-medium"
                  style={{ backgroundColor: PRIORITY_COLORS[w.priority] || '#666' }}
                >
                  {w.priority}
                </span>
              </div>
              <div className="text-[11px] text-[var(--crmd)] mt-1.5 text-center truncate">
                {w.title}
              </div>
              <div className="text-[10px] text-[var(--txtd)] text-center truncate">{w.author}</div>
              {w.price > 0 && (
                <div className="text-[10px] text-[var(--gldd)] text-center tabular-nums">
                  ${w.price.toFixed(2)}
                </div>
              )}
              <div className="flex items-center justify-center gap-1.5 mt-1.5 flex-wrap">
                {w.link && (
                  <a
                    href={w.link}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-[10px] text-[var(--blu)] underline hover:opacity-80"
                  >
                    Buy
                  </a>
                )}
                <button
                  type="button"
                  onClick={() => onDeleteWish(w)}
                  aria-label={`Remove ${w.title} from wishlist`}
                  className="px-1.5 py-0.5 text-[10px] rounded border border-[var(--red)] text-[var(--red)] hover:bg-[var(--red)] hover:text-white transition-colors cursor-pointer"
                >
                  ✕
                </button>
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="py-10 text-center text-[var(--txtd)] italic">
          <ShoppingBag size={34} strokeWidth={1.4} className="mx-auto mb-2 opacity-65" />
          <div>Your wishlist is empty.</div>
        </div>
      )}
    </div>
  );
}
