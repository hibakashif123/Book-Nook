import { FormEvent, useEffect, useState } from 'react';
import { AppSettings, PriorityLevel, WishlistItem } from '../types';
import { generateId } from '../utils/formatters';

interface WishlistModalProps {
  open: boolean;
  settings: AppSettings;
  onClose: () => void;
  onSave: (item: WishlistItem) => void;
}

const inputCls =
  'bg-[var(--bg)] border border-[var(--brd)] text-[var(--txt)] text-xs px-2.5 py-1.5 rounded-md outline-none focus:border-[var(--gldd)] transition-colors w-full';
const labelCls = 'text-[11px] text-[var(--txtd)] tracking-wide';

export function WishlistModal({ open, settings, onClose, onSave }: WishlistModalProps) {
  const [title, setTitle] = useState('');
  const [author, setAuthor] = useState('');
  const [genre, setGenre] = useState('');
  const [format, setFormat] = useState('');
  const [priority, setPriority] = useState<PriorityLevel>('High');
  const [price, setPrice] = useState('');
  const [release, setRelease] = useState('');
  const [link, setLink] = useState('');
  const [coverUrl, setCoverUrl] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    if (!open) return;
    setTitle('');
    setAuthor('');
    setGenre(settings.genres[0] || '');
    setFormat(settings.formats[0] || '');
    setPriority('High');
    setPrice('');
    setRelease('');
    setLink('');
    setCoverUrl('');
    setError('');
  }, [open, settings]);

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open, onClose]);

  if (!open) return null;

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    const trimmed = title.trim();
    if (!trimmed) {
      setError('Title is required.');
      return;
    }

    onSave({
      id: generateId(),
      title: trimmed,
      author: author.trim(),
      genre,
      format,
      priority,
      price: parseFloat(price) || 0,
      release,
      link: link.trim(),
      coverUrl: coverUrl.trim(),
      dateAdded: new Date().toISOString(),
    });
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-start justify-center p-5 overflow-y-auto"
      style={{ backgroundColor: 'var(--modal-ov)' }}
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
      role="dialog"
      aria-modal="true"
      aria-labelledby="wish-modal-title"
    >
      <form
        onSubmit={handleSubmit}
        className="bg-[var(--pan)] border border-[var(--gldd)] rounded-xl p-6 w-full max-w-[680px] my-auto shadow-2xl"
      >
        <h2 id="wish-modal-title" className="font-display italic text-lg text-[var(--gldi)] mb-4">
          Add to Wishlist
        </h2>

        {error && (
          <div className="mb-3 px-3 py-2 rounded-md border border-[var(--red)] text-[var(--red)] text-xs bg-[var(--bg)]">
            {error}
          </div>
        )}

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 mb-3">
          <div className="sm:col-span-2 flex flex-col gap-1">
            <label className={labelCls}>Title *</label>
            <input
              type="text"
              value={title}
              onChange={(e) => {
                setTitle(e.target.value);
                if (error) setError('');
              }}
              className={inputCls}
              autoFocus
            />
          </div>
          <div className="flex flex-col gap-1">
            <label className={labelCls}>Author</label>
            <input
              type="text"
              value={author}
              onChange={(e) => setAuthor(e.target.value)}
              className={inputCls}
            />
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 mb-3">
          <div className="flex flex-col gap-1">
            <label className={labelCls}>Genre</label>
            <select value={genre} onChange={(e) => setGenre(e.target.value)} className={inputCls}>
              {settings.genres.map((g) => (
                <option key={g} value={g} className="bg-[var(--pan)]">
                  {g}
                </option>
              ))}
            </select>
          </div>
          <div className="flex flex-col gap-1">
            <label className={labelCls}>Format</label>
            <select value={format} onChange={(e) => setFormat(e.target.value)} className={inputCls}>
              {settings.formats.map((f) => (
                <option key={f} value={f} className="bg-[var(--pan)]">
                  {f}
                </option>
              ))}
            </select>
          </div>
          <div className="flex flex-col gap-1">
            <label className={labelCls}>Priority</label>
            <select
              value={priority}
              onChange={(e) => setPriority(e.target.value as PriorityLevel)}
              className={inputCls}
            >
              <option value="High" className="bg-[var(--pan)]">High</option>
              <option value="Medium" className="bg-[var(--pan)]">Medium</option>
              <option value="Low" className="bg-[var(--pan)]">Low</option>
            </select>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mb-3">
          <div className="flex flex-col gap-1">
            <label className={labelCls}>Price ($)</label>
            <input
              type="number"
              step="0.01"
              min={0}
              value={price}
              onChange={(e) => setPrice(e.target.value)}
              placeholder="0.00"
              className={inputCls}
            />
          </div>
          <div className="flex flex-col gap-1">
            <label className={labelCls}>Release Date</label>
            <input
              type="date"
              value={release}
              onChange={(e) => setRelease(e.target.value)}
              className={inputCls}
            />
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mb-3">
          <div className="flex flex-col gap-1">
            <label className={labelCls}>Purchase Link</label>
            <input
              type="url"
              value={link}
              onChange={(e) => setLink(e.target.value)}
              placeholder="https://..."
              className={inputCls}
            />
          </div>
          <div className="flex flex-col gap-1">
            <label className={labelCls}>Cover URL</label>
            <input
              type="url"
              value={coverUrl}
              onChange={(e) => setCoverUrl(e.target.value)}
              placeholder="https://..."
              className={inputCls}
            />
          </div>
        </div>

        <div className="flex justify-end gap-2.5 mt-4 pt-3.5 border-t border-[var(--brd)]">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-1.5 text-xs rounded-md border border-[var(--gldd)] text-[var(--gldi)] hover:bg-[var(--gldd)] hover:text-[var(--bg)] transition-colors cursor-pointer"
          >
            Cancel
          </button>
          <button
            type="submit"
            className="px-4 py-1.5 text-xs rounded-md bg-[var(--gnd)] border border-[var(--gn)] text-[var(--crm)] hover:bg-[var(--gn)] hover:text-white transition-colors cursor-pointer"
          >
            Save
          </button>
        </div>
      </form>
    </div>
  );
}
