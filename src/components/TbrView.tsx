import { useMemo, useState } from 'react';
import { BookMarked } from 'lucide-react';
import { AppSettings, TbrItem } from '../types';
import { BookCover } from './BookCover';
import { StatCard } from './RatingsAndBadges';

interface TbrViewProps {
  items: TbrItem[];
  settings: AppSettings;
  onAddTbr: () => void;
  onStartReading: (item: TbrItem) => void;
  onDeleteTbr: (item: TbrItem) => void;
}

const selectCls =
  'bg-[var(--card)] border border-[var(--brd)] text-[var(--txt)] text-xs px-2.5 py-1.5 rounded-md outline-none focus:border-[var(--gldd)]';

export function TbrView({
  items,
  settings,
  onAddTbr,
  onStartReading,
  onDeleteTbr,
}: TbrViewProps) {
  const [genreFilter, setGenreFilter] = useState('');
  const [formatFilter, setFormatFilter] = useState('');

  const filtered = useMemo(
    () =>
      items.filter((t) => {
        if (genreFilter && t.genre !== genreFilter) return false;
        if (formatFilter && t.format !== formatFilter) return false;
        return true;
      }),
    [items, genreFilter, formatFilter]
  );

  const totalValue = useMemo(
    () => items.reduce((sum, t) => sum + (Number(t.price) || 0), 0),
    [items]
  );
  const genreCount = useMemo(() => {
    const set = new Set<string>();
    items.forEach((t) => {
      if (t.genre) set.add(t.genre);
    });
    return set.size;
  }, [items]);

  return (
    <div>
      <div className="flex flex-wrap items-center justify-between gap-3 mb-3.5">
        <h1 className="font-display italic text-[26px] text-[var(--gldi)]">To Be Read</h1>
        <button
          type="button"
          onClick={onAddTbr}
          className="px-3.5 py-1.5 text-xs rounded-md bg-[var(--gnd)] border border-[var(--gn)] text-[var(--crm)] hover:bg-[var(--gn)] hover:text-white transition-colors cursor-pointer whitespace-nowrap"
        >
          + Add TBR
        </button>
      </div>

      <div className="grid grid-cols-3 gap-3 mb-4">
        <StatCard label="TBR Books" value={items.length} />
        <StatCard label="Total Value" value={`$${totalValue.toFixed(2)}`} />
        <StatCard label="Genres" value={genreCount} />
      </div>

      <div className="flex flex-wrap items-center gap-2 mb-4">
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
      </div>

      {filtered.length > 0 ? (
        <div className="grid grid-cols-3 sm:grid-cols-5 md:grid-cols-7 lg:grid-cols-9 gap-3">
          {filtered.map((t) => (
            <div key={t.id} className="transition-transform duration-150 hover:-translate-y-0.5">
              <BookCover
                src={t.coverUrl}
                title={t.title}
                className="w-full aspect-[2/3] rounded-md"
                iconSize={26}
              />
              <div className="text-[11px] text-[var(--crmd)] mt-1.5 text-center truncate">
                {t.title}
              </div>
              <div className="text-[10px] text-[var(--txtd)] text-center truncate">{t.author}</div>
              <div className="text-[10px] text-[var(--txtd)] text-center truncate">{t.genre}</div>
              <div className="flex items-center justify-center gap-1 mt-1.5 flex-wrap">
                <button
                  type="button"
                  onClick={() => onStartReading(t)}
                  className="px-2 py-0.5 text-[10px] rounded bg-[var(--gnd)] border border-[var(--gn)] text-[var(--crm)] hover:bg-[var(--gn)] hover:text-white transition-colors cursor-pointer whitespace-nowrap"
                >
                  Start Reading
                </button>
                <button
                  type="button"
                  onClick={() => onDeleteTbr(t)}
                  aria-label={`Remove ${t.title} from TBR`}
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
          <BookMarked size={34} strokeWidth={1.4} className="mx-auto mb-2 opacity-65" />
          <div>Your TBR list is empty.</div>
        </div>
      )}
    </div>
  );
}
