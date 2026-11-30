import { ChangeEvent, FormEvent, useState } from 'react';
import { AppSettings, FONTS, FontId, SHELF_STYLES, ShelfStyleId, THEMES, ThemeId } from '../types';

interface SettingsViewProps {
  settings: AppSettings;
  onSelectTheme: (theme: ThemeId) => void;
  onSelectFont: (font: FontId) => void;
  onSelectShelfStyle: (shelfStyle: ShelfStyleId) => void;
  onAddTag: (type: 'genres' | 'formats' | 'statuses', value: string) => void;
  onRemoveTag: (type: 'genres' | 'formats' | 'statuses', idx: number) => void;
  onExport: () => void;
  onImport: (file: File) => void;
  onClearAll: () => void;
}

function TagSection({
  title,
  placeholder,
  items,
  onAdd,
  onRemove,
}: {
  title: string;
  placeholder: string;
  items: string[];
  onAdd: (val: string) => void;
  onRemove: (idx: number) => void;
}) {
  const [input, setInput] = useState('');

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    const val = input.trim();
    if (!val) return;
    onAdd(val);
    setInput('');
  };

  return (
    <div className="bg-[var(--card)] border border-[var(--brd)] rounded-[10px] p-4 flex flex-col justify-between">
      <div>
        <h2 className="text-sm text-[var(--gldi)] mb-3 font-medium">{title}</h2>
        <div className="flex flex-wrap gap-1.5 mb-3">
          {items.map((val, i) => (
            <span
              key={`${val}-${i}`}
              className="inline-flex items-center gap-1.5 bg-[var(--bg)] border border-[var(--brd)] rounded-md px-2.5 py-1 text-[11px] text-[var(--txt)]"
            >
              <span>{val}</span>
              <button
                type="button"
                onClick={() => onRemove(i)}
                aria-label={`Remove ${val}`}
                className="text-[var(--txtd)] hover:text-[var(--red)] leading-none cursor-pointer transition-colors"
              >
                ×
              </button>
            </span>
          ))}
        </div>
      </div>

      <form onSubmit={handleSubmit} className="flex gap-2">
        <input
          type="text"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder={placeholder}
          className="flex-1 bg-[var(--bg)] border border-[var(--brd)] text-[var(--txt)] text-xs px-2.5 py-1.5 rounded-md outline-none focus:border-[var(--gldd)]"
        />
        <button
          type="submit"
          className="px-3 py-1.5 text-[11px] rounded-md border border-[var(--gldd)] text-[var(--gldi)] hover:bg-[var(--gldd)] hover:text-[var(--bg)] transition-colors cursor-pointer"
        >
          Add
        </button>
      </form>
    </div>
  );
}

export function SettingsView({
  settings,
  onSelectTheme,
  onSelectFont,
  onSelectShelfStyle,
  onAddTag,
  onRemoveTag,
  onExport,
  onImport,
  onClearAll,
}: SettingsViewProps) {
  const handleFileChange = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) onImport(file);
    e.target.value = '';
  };

  return (
    <div>
      <h1 className="font-display italic text-[26px] text-[var(--gldi)] mb-4">Settings</h1>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 max-w-[1040px]">
        <div className="bg-[var(--card)] border border-[var(--brd)] rounded-[10px] p-4">
          <h2 className="text-sm text-[var(--gldi)] mb-3 font-medium">Theme</h2>
          <div className="grid grid-cols-2 gap-2">
            {THEMES.map((t) => {
              const active = settings.theme === t.id;
              return (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => onSelectTheme(t.id)}
                  className={`flex flex-col items-start gap-1.5 p-2.5 rounded-lg border text-left text-[11px] transition-all cursor-pointer ${
                    active
                      ? 'border-[var(--gldi)] bg-[var(--card2)] ring-1 ring-[var(--gldi)]'
                      : 'border-[var(--brd)] bg-[var(--bg)] hover:border-[var(--gld)]'
                  }`}
                >
                  <span className="flex gap-1">
                    {t.swatches.map((color, i) => (
                      <span
                        key={i}
                        className="w-4 h-4 rounded-full border border-neutral-500/35"
                        style={{ backgroundColor: color }}
                      />
                    ))}
                  </span>
                  <span className="text-[var(--txt)] font-medium">{t.name}</span>
                </button>
              );
            })}
          </div>
        </div>

        <div className="bg-[var(--card)] border border-[var(--brd)] rounded-[10px] p-4">
          <h2 className="text-sm text-[var(--gldi)] mb-3 font-medium">Font</h2>
          <div className="grid grid-cols-2 gap-2">
            {FONTS.map((f) => {
              const active = (settings.font || 'classic') === f.id;
              return (
                <button
                  key={f.id}
                  type="button"
                  onClick={() => onSelectFont(f.id)}
                  className={`flex flex-col items-start gap-0.5 p-2.5 rounded-lg border text-left transition-all cursor-pointer ${
                    active
                      ? 'border-[var(--gldi)] bg-[var(--card2)] ring-1 ring-[var(--gldi)]'
                      : 'border-[var(--brd)] bg-[var(--bg)] hover:border-[var(--gld)]'
                  }`}
                >
                  <span
                    className="text-base leading-tight text-[var(--gldi)] font-semibold"
                    style={{ fontFamily: f.displayFamily }}
                  >
                    Aa Bb
                  </span>
                  <span
                    className="text-[11px] text-[var(--txt)] font-medium truncate w-full"
                    style={{ fontFamily: f.bodyFamily }}
                  >
                    {f.name}
                  </span>
                  <span className="text-[10px] text-[var(--txtd)] truncate w-full">
                    {f.pairLabel}
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        <div className="bg-[var(--card)] border border-[var(--brd)] rounded-[10px] p-4">
          <h2 className="text-sm text-[var(--gldi)] mb-3 font-medium">Bookshelf Style</h2>
          <div className="grid grid-cols-2 gap-2">
            {SHELF_STYLES.map((s) => {
              const active = (settings.shelfStyle || 'wooden') === s.id;
              return (
                <button
                  key={s.id}
                  type="button"
                  onClick={() => onSelectShelfStyle(s.id)}
                  className={`flex flex-col items-start gap-1.5 p-2.5 rounded-lg border text-left transition-all cursor-pointer ${
                    active
                      ? 'border-[var(--gldi)] bg-[var(--card2)] ring-1 ring-[var(--gldi)]'
                      : 'border-[var(--brd)] bg-[var(--bg)] hover:border-[var(--gld)]'
                  }`}
                >
                  {/* Miniature bookcase shelf preview */}
                  <span
                    className="w-full h-7 rounded overflow-hidden border border-black/35 flex flex-col justify-end"
                    style={{ background: s.nicheBg }}
                    aria-hidden="true"
                  >
                    <span className="flex items-end gap-0.5 px-1.5 h-4">
                      <span className="w-1.5 h-3.5 rounded-t-[1px] bg-[#6e2c1c]" />
                      <span className="w-1.5 h-3 rounded-t-[1px] bg-[#26442f]" />
                      <span className="w-1.5 h-4 rounded-t-[1px] bg-[#1e324a]" />
                      <span className="w-1.5 h-3 rounded-t-[1px] bg-[#b8893c]" />
                    </span>
                    <span
                      className="w-full h-1"
                      style={{
                        background: s.plankTopBg,
                        borderTop: `1px solid ${s.plankTopBorder}`,
                      }}
                    />
                    <span
                      className="w-full h-1.5"
                      style={{
                        background: s.plankFrontBg,
                        borderBottom: s.accentTrim ? `1px solid ${s.accentTrim}` : undefined,
                      }}
                    />
                  </span>
                  <span className="text-[11px] text-[var(--txt)] font-medium truncate w-full">
                    {s.name}
                  </span>
                  <span className="text-[10px] text-[var(--txtd)] truncate w-full">
                    {s.subtitle}
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        <TagSection
          title="Genres"
          placeholder="New genre..."
          items={settings.genres}
          onAdd={(val) => onAddTag('genres', val)}
          onRemove={(idx) => onRemoveTag('genres', idx)}
        />

        <TagSection
          title="Formats"
          placeholder="New format..."
          items={settings.formats}
          onAdd={(val) => onAddTag('formats', val)}
          onRemove={(idx) => onRemoveTag('formats', idx)}
        />

        <TagSection
          title="Statuses"
          placeholder="New status..."
          items={settings.statuses}
          onAdd={(val) => onAddTag('statuses', val)}
          onRemove={(idx) => onRemoveTag('statuses', idx)}
        />

        <div className="bg-[var(--card)] border border-[var(--brd)] rounded-[10px] p-4">
          <h2 className="text-sm text-[var(--gldi)] mb-3 font-medium">Data Management</h2>
          <div className="flex flex-col gap-2">
            <button
              type="button"
              onClick={onExport}
              className="w-full px-3.5 py-2 text-xs rounded-md border border-[var(--gldd)] text-[var(--gldi)] hover:bg-[var(--gldd)] hover:text-[var(--bg)] transition-colors cursor-pointer"
            >
              Export All Data (JSON)
            </button>
            <label className="w-full px-3.5 py-2 text-xs text-center rounded-md border border-[var(--gldd)] text-[var(--gldi)] hover:bg-[var(--gldd)] hover:text-[var(--bg)] transition-colors cursor-pointer">
              Import &amp; Merge (JSON)
              <input type="file" accept=".json" onChange={handleFileChange} className="hidden" />
            </label>
            <button
              type="button"
              onClick={onClearAll}
              className="w-full px-3.5 py-2 text-xs rounded-md border border-[var(--red)] text-[var(--red)] hover:bg-[var(--red)] hover:text-white transition-colors cursor-pointer"
            >
              Clear ALL Data
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
