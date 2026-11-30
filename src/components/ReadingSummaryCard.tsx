import { useMemo, useState } from 'react';
import { AlignLeft, BarChart3, CircleDot, PieChart } from 'lucide-react';
import { Book } from '../types';

interface ReadingSummaryCardProps {
  books: Book[];
  selectedYear: string;
}

type SummaryChartType = 'pie' | 'donut' | 'bar' | 'column';

const CHART_COLORS = [
  'var(--gld)',
  'var(--gnl)',
  'var(--blu)',
  'var(--gldi)',
  'var(--red)',
  'var(--gldd)',
];

const CHART_MODES: { id: SummaryChartType; label: string; icon: typeof PieChart }[] = [
  { id: 'pie', label: 'Pie', icon: PieChart },
  { id: 'donut', label: 'Donut', icon: CircleDot },
  { id: 'bar', label: 'Bars', icon: AlignLeft },
  { id: 'column', label: 'Cols', icon: BarChart3 },
];

function polarToCartesian(cx: number, cy: number, r: number, angleDeg: number) {
  const rad = ((angleDeg - 90) * Math.PI) / 180;
  return {
    x: cx + r * Math.cos(rad),
    y: cy + r * Math.sin(rad),
  };
}

function describePieSlice(
  cx: number,
  cy: number,
  r: number,
  startAngle: number,
  endAngle: number
): string {
  const start = polarToCartesian(cx, cy, r, endAngle);
  const end = polarToCartesian(cx, cy, r, startAngle);
  const largeArcFlag = endAngle - startAngle <= 180 ? '0' : '1';
  return `M ${cx} ${cy} L ${start.x} ${start.y} A ${r} ${r} 0 ${largeArcFlag} 0 ${end.x} ${end.y} Z`;
}

export function ReadingSummaryCard({ books, selectedYear }: ReadingSummaryCardProps) {
  const [chartType, setChartType] = useState<SummaryChartType>('pie');
  const [hoveredGenre, setHoveredGenre] = useState<string | null>(null);

  const { totalPages, booksWithPages, avgPages, genreBreakdown, totalWithGenre } = useMemo(() => {
    const pagesSum = books.reduce((sum, b) => sum + (Number(b.pages) || 0), 0);
    const countedForPages = books.filter((b) => (Number(b.pages) || 0) > 0).length;
    const avg = countedForPages > 0 ? Math.round(pagesSum / countedForPages) : 0;

    const genreMap: Record<string, { count: number; pages: number }> = {};
    let genreTotal = 0;

    books.forEach((b) => {
      const g = (b.genre || '').trim();
      if (!g) return;
      genreTotal += 1;
      if (!genreMap[g]) {
        genreMap[g] = { count: 0, pages: 0 };
      }
      genreMap[g].count += 1;
      genreMap[g].pages += Number(b.pages) || 0;
    });

    const sorted = Object.entries(genreMap)
      .map(([genre, stats]) => ({
        genre,
        count: stats.count,
        pages: stats.pages,
        percent: genreTotal > 0 ? Math.round((stats.count / genreTotal) * 100) : 0,
      }))
      .sort((a, b) => b.count - a.count || b.pages - a.pages);

    return {
      totalPages: pagesSum,
      booksWithPages: countedForPages,
      avgPages: avg,
      genreBreakdown: sorted,
      totalWithGenre: genreTotal,
    };
  }, [books]);

  const chartItems = useMemo(() => {
    if (genreBreakdown.length <= 6) {
      return genreBreakdown.map((item, idx) => ({
        ...item,
        color: CHART_COLORS[idx % CHART_COLORS.length],
      }));
    }
    const topFive = genreBreakdown.slice(0, 5);
    const rest = genreBreakdown.slice(5);
    const restCount = rest.reduce((s, r) => s + r.count, 0);
    const restPages = rest.reduce((s, r) => s + r.pages, 0);
    return [
      ...topFive,
      {
        genre: 'Other',
        count: restCount,
        pages: restPages,
        percent: totalWithGenre > 0 ? Math.round((restCount / totalWithGenre) * 100) : 0,
      },
    ].map((item, idx) => ({
      ...item,
      color: CHART_COLORS[idx % CHART_COLORS.length],
    }));
  }, [genreBreakdown, totalWithGenre]);

  const pieSlices = useMemo(() => {
    if (!totalWithGenre) return [];
    let currentAngle = 0;
    return chartItems.map((item) => {
      const angle = (item.count / totalWithGenre) * 360;
      const slice = {
        ...item,
        startAngle: currentAngle,
        endAngle: currentAngle + angle,
      };
      currentAngle += angle;
      return slice;
    });
  }, [chartItems, totalWithGenre]);

  const donutSegments = useMemo(() => {
    if (!totalWithGenre) return [];
    const radius = 34;
    const circumference = 2 * Math.PI * radius;
    let offset = 0;
    return chartItems.map((item) => {
      const length = (item.count / totalWithGenre) * circumference;
      const seg = {
        ...item,
        dashArray: `${length} ${circumference - length}`,
        dashOffset: -offset,
      };
      offset += length;
      return seg;
    });
  }, [chartItems, totalWithGenre]);

  const maxGenreCount = chartItems.length > 0 ? Math.max(...chartItems.map((i) => i.count), 1) : 1;
  const activeItem =
    chartItems.find((i) => i.genre === hoveredGenre) || (chartItems.length > 0 ? chartItems[0] : null);
  const scopeLabel = selectedYear === 'all' ? 'All Years' : selectedYear;

  return (
    <section
      aria-label="Reading summary"
      className="bg-[var(--card)] border border-[var(--brd)] rounded-[24px] p-4 h-full flex flex-col justify-between"
    >
      {/* Header + Compact Chart Switcher */}
      <div className="flex flex-wrap items-center justify-between gap-2 pb-2.5 border-b border-[var(--brdd)]">
        <h2 className="text-xs text-[var(--txtd)] tracking-wide font-medium whitespace-nowrap">
          Reading Summary · {scopeLabel}
        </h2>
        <div
          role="group"
          aria-label="Chart type"
          className="inline-flex items-center gap-0.5 p-0.5 rounded-lg bg-[var(--bg)] border border-[var(--brdd)]"
        >
          {CHART_MODES.map((mode) => {
            const Icon = mode.icon;
            const active = chartType === mode.id;
            return (
              <button
                key={mode.id}
                type="button"
                onClick={() => setChartType(mode.id)}
                title={`${mode.label} chart`}
                aria-pressed={active}
                className={`px-2 py-1 rounded-md text-[10px] inline-flex items-center gap-1 whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                  active
                    ? 'bg-[var(--card2)] text-[var(--gldi)] font-medium shadow-xs'
                    : 'text-[var(--txtd)] hover:text-[var(--crm)]'
                }`}
              >
                <Icon size={11} />
                <span>{mode.label}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Compact Metric Strip */}
      <div className="flex items-baseline justify-between gap-3 py-2.5 border-b border-[var(--brdd)]">
        <div>
          <span className="font-display text-2xl font-semibold text-[var(--gldi)] tabular-nums leading-none">
            {totalPages.toLocaleString()}
          </span>
          <span className="text-[11px] text-[var(--txtd)] ml-1.5">pages</span>
        </div>
        <div className="text-[11px] text-[var(--crmd)] tabular-nums text-right truncate">
          {avgPages > 0 ? `${avgPages.toLocaleString()} avg/book` : `${books.length} tracked`}
          <span className="text-[var(--txtd)]"> · {booksWithPages || books.length} books</span>
        </div>
      </div>

      {/* Genre Visualization */}
      <div className="pt-3 flex-1 flex flex-col justify-center">
        {chartItems.length === 0 ? (
          <div className="text-xs text-[var(--txtd)] italic py-4 text-center">
            Add books with genres to see your chart.
          </div>
        ) : chartType === 'pie' ? (
          <div className="flex items-center gap-4">
            <div className="relative w-[108px] h-[108px] shrink-0">
              <svg viewBox="0 0 100 100" className="w-full h-full overflow-visible" aria-label="Genres pie chart">
                {pieSlices.length === 1 ? (
                  <circle
                    cx="50"
                    cy="50"
                    r="44"
                    fill={pieSlices[0].color}
                    stroke="var(--card)"
                    strokeWidth="1.5"
                  />
                ) : (
                  pieSlices.map((slice) => {
                    const isHovered = hoveredGenre === slice.genre;
                    return (
                      <path
                        key={slice.genre}
                        d={describePieSlice(50, 50, isHovered ? 46 : 43, slice.startAngle, slice.endAngle)}
                        fill={slice.color}
                        stroke="var(--card)"
                        strokeWidth="1.5"
                        className="transition-all duration-150 cursor-pointer"
                        opacity={hoveredGenre && !isHovered ? 0.55 : 1}
                        onMouseEnter={() => setHoveredGenre(slice.genre)}
                        onMouseLeave={() => setHoveredGenre(null)}
                      />
                    );
                  })
                )}
              </svg>
            </div>
            <div className="min-w-0 flex-1 space-y-1.5">
              {chartItems.map((item) => {
                const isHovered = hoveredGenre === item.genre;
                return (
                  <div
                    key={item.genre}
                    onMouseEnter={() => setHoveredGenre(item.genre)}
                    onMouseLeave={() => setHoveredGenre(null)}
                    className={`flex items-center justify-between gap-2 text-[11px] rounded px-1 py-0.5 transition-colors cursor-default ${
                      isHovered ? 'bg-[var(--row-hov)] text-[var(--crm)]' : 'text-[var(--crmd)]'
                    }`}
                  >
                    <div className="flex items-center gap-1.5 min-w-0">
                      <span
                        className="w-2 h-2 rounded-[2px] shrink-0"
                        style={{ backgroundColor: item.color }}
                      />
                      <span className="truncate">{item.genre}</span>
                    </div>
                    <span className="text-[10px] text-[var(--txtd)] tabular-nums shrink-0">
                      {item.count} ({item.percent}%)
                    </span>
                  </div>
                );
              })}
            </div>
          </div>
        ) : chartType === 'donut' ? (
          <div className="flex items-center gap-4">
            <div className="relative w-[108px] h-[108px] shrink-0">
              <svg viewBox="0 0 100 100" className="w-full h-full -rotate-90" aria-label="Genres donut chart">
                <circle
                  cx="50"
                  cy="50"
                  r="34"
                  fill="none"
                  stroke="var(--brdd)"
                  strokeWidth="14"
                />
                {donutSegments.map((seg) => {
                  const isHovered = hoveredGenre === seg.genre;
                  return (
                    <circle
                      key={seg.genre}
                      cx="50"
                      cy="50"
                      r="34"
                      fill="none"
                      stroke={seg.color}
                      strokeWidth={isHovered ? '17' : '14'}
                      strokeDasharray={seg.dashArray}
                      strokeDashoffset={seg.dashOffset}
                      className="transition-all duration-150 cursor-pointer"
                      opacity={hoveredGenre && !isHovered ? 0.5 : 1}
                      onMouseEnter={() => setHoveredGenre(seg.genre)}
                      onMouseLeave={() => setHoveredGenre(null)}
                    />
                  );
                })}
              </svg>
              <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none px-3 text-center">
                <span className="font-display text-base font-semibold text-[var(--gldi)] tabular-nums leading-none">
                  {activeItem ? `${activeItem.percent}%` : totalWithGenre}
                </span>
                <span className="text-[9px] text-[var(--txtd)] truncate max-w-[54px] mt-0.5">
                  {activeItem ? activeItem.genre : 'genres'}
                </span>
              </div>
            </div>
            <div className="min-w-0 flex-1 space-y-1.5">
              {chartItems.map((item) => {
                const isHovered = hoveredGenre === item.genre;
                return (
                  <div
                    key={item.genre}
                    onMouseEnter={() => setHoveredGenre(item.genre)}
                    onMouseLeave={() => setHoveredGenre(null)}
                    className={`flex items-center justify-between gap-2 text-[11px] rounded px-1 py-0.5 transition-colors cursor-default ${
                      isHovered ? 'bg-[var(--row-hov)] text-[var(--crm)]' : 'text-[var(--crmd)]'
                    }`}
                  >
                    <div className="flex items-center gap-1.5 min-w-0">
                      <span
                        className="w-2 h-2 rounded-[2px] shrink-0"
                        style={{ backgroundColor: item.color }}
                      />
                      <span className="truncate">{item.genre}</span>
                    </div>
                    <span className="text-[10px] text-[var(--txtd)] tabular-nums shrink-0">
                      {item.count} ({item.percent}%)
                    </span>
                  </div>
                );
              })}
            </div>
          </div>
        ) : chartType === 'column' ? (
          <div>
            <div className="flex items-end gap-2.5 h-[88px] pt-2">
              {chartItems.map((item) => {
                const barH = Math.max(Math.round((item.count / maxGenreCount) * 64), 6);
                const isHovered = hoveredGenre === item.genre;
                return (
                  <div
                    key={item.genre}
                    onMouseEnter={() => setHoveredGenre(item.genre)}
                    onMouseLeave={() => setHoveredGenre(null)}
                    className="flex-1 min-w-0 flex flex-col items-center justify-end gap-1 h-full"
                    title={`${item.genre}: ${item.count} (${item.percent}%)`}
                  >
                    <span className="text-[10px] text-[var(--txtd)] tabular-nums leading-none">
                      {item.count}
                    </span>
                    <div
                      className="w-full max-w-[28px] rounded-t-md transition-all duration-150"
                      style={{
                        height: `${barH}px`,
                        backgroundColor: item.color,
                        opacity: hoveredGenre && !isHovered ? 0.5 : 1,
                      }}
                    />
                  </div>
                );
              })}
            </div>
            <div className="flex gap-2.5 mt-1.5 border-t border-[var(--brdd)] pt-1.5">
              {chartItems.map((item) => (
                <div
                  key={item.genre}
                  className="flex-1 min-w-0 text-center text-[9px] text-[var(--txtd)] truncate"
                  title={item.genre}
                >
                  {item.genre}
                </div>
              ))}
            </div>
          </div>
        ) : (
          <div className="space-y-2" role="list" aria-label="Books by genre">
            {chartItems.map((item) => {
              const widthPct = Math.max(Math.round((item.count / maxGenreCount) * 100), 5);
              return (
                <div
                  key={item.genre}
                  role="listitem"
                  className="grid grid-cols-[minmax(76px,110px)_1fr_auto] items-center gap-2.5 text-[11px]"
                >
                  <span className="truncate text-[var(--crm)]" title={item.genre}>
                    {item.genre}
                  </span>
                  <div className="h-2 rounded-full bg-[var(--bg)] overflow-hidden">
                    <div
                      className="h-full rounded-full transition-all duration-200"
                      style={{
                        width: `${widthPct}%`,
                        backgroundColor: item.color,
                      }}
                    />
                  </div>
                  <span className="text-[10px] text-[var(--txtd)] tabular-nums whitespace-nowrap text-right min-w-[52px]">
                    {item.count} ({item.percent}%)
                  </span>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </section>
  );
}
