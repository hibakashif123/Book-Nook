import { useCallback, useEffect, useRef, useState } from 'react';
import { BookModal } from './components/BookModal';
import { ConfirmModal } from './components/ConfirmModal';
import { DashboardView } from './components/DashboardView';
import { FrameCropModal } from './components/FrameCropModal';
import { ReviewView } from './components/ReviewView';
import { SettingsView } from './components/SettingsView';
import { TbrModal } from './components/TbrModal';
import { TbrView } from './components/TbrView';
import { TrackerView } from './components/TrackerView';
import { WishlistModal } from './components/WishlistModal';
import { WishlistView } from './components/WishlistView';
import {
  Book,
  BookTrackerDB,
  DEFAULT_DB,
  FONTS,
  FontId,
  PageId,
  SHELF_STYLES,
  STORAGE_KEY,
  ShelfFrameConfig,
  ShelfStyleId,
  THEMES,
  TbrItem,
  ThemeId,
  WishlistItem,
} from './types';
import { generateId, resolveShelfIndex } from './utils/formatters';
import { extractSpinePaletteFromCover, searchBooksOnline } from './utils/spinePalette';

interface PendingConfirm {
  title: string;
  message: string;
  confirmLabel: string;
  danger?: boolean;
  onConfirm: () => void;
}

const NAV_ITEMS: { id: PageId; label: string }[] = [
  { id: 'dashboard', label: 'Dashboard' },
  { id: 'tracker', label: 'Book Tracker' },
  { id: 'review', label: 'Reviews & Gallery' },
  { id: 'wishlist', label: 'Wishlist' },
  { id: 'tbr', label: 'To Be Read' },
  { id: 'settings', label: 'Settings' },
];

function sanitizeFramePhotos(raw: unknown): Record<string, string> {
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return {};
  const result: Record<string, string> = {};
  for (const [key, val] of Object.entries(raw as Record<string, unknown>)) {
    if (typeof key === 'string' && typeof val === 'string' && val.startsWith('data:image/')) {
      result[key] = val;
    }
  }
  return result;
}

function sanitizeLoadedDB(rawParsed: unknown): BookTrackerDB {
  if (!rawParsed || typeof rawParsed !== 'object' || Array.isArray(rawParsed)) {
    return DEFAULT_DB;
  }
  const parsed = rawParsed as Record<string, unknown>;
  const rawSettings =
    parsed.settings && typeof parsed.settings === 'object' && !Array.isArray(parsed.settings)
      ? (parsed.settings as Record<string, unknown>)
      : {};

  return {
    books: Array.isArray(parsed.books) ? (parsed.books as Book[]) : [],
    wishlist: Array.isArray(parsed.wishlist) ? (parsed.wishlist as WishlistItem[]) : [],
    tbr: Array.isArray(parsed.tbr) ? (parsed.tbr as TbrItem[]) : [],
    settings: {
      theme:
        typeof rawSettings.theme === 'string' && THEMES.some((t) => t.id === rawSettings.theme)
          ? (rawSettings.theme as ThemeId)
          : DEFAULT_DB.settings.theme,
      font:
        typeof rawSettings.font === 'string' && FONTS.some((f) => f.id === rawSettings.font)
          ? (rawSettings.font as FontId)
          : DEFAULT_DB.settings.font,
      shelfStyle:
        typeof rawSettings.shelfStyle === 'string' &&
        SHELF_STYLES.some((s) => s.id === rawSettings.shelfStyle)
          ? (rawSettings.shelfStyle as ShelfStyleId)
          : DEFAULT_DB.settings.shelfStyle,
      framePhotos: sanitizeFramePhotos(rawSettings.framePhotos),
      genres: Array.isArray(rawSettings.genres)
        ? (rawSettings.genres as string[])
        : DEFAULT_DB.settings.genres,
      formats: Array.isArray(rawSettings.formats)
        ? (rawSettings.formats as string[])
        : DEFAULT_DB.settings.formats,
      statuses: Array.isArray(rawSettings.statuses)
        ? (rawSettings.statuses as string[])
        : DEFAULT_DB.settings.statuses,
    },
  };
}

function loadInitialDB(): BookTrackerDB {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      return sanitizeLoadedDB(JSON.parse(raw));
    }
    const embedded = (window as Window & { __INITIAL_BOOKTRACKER_DB__?: unknown })
      .__INITIAL_BOOKTRACKER_DB__;
    if (embedded) {
      return sanitizeLoadedDB(embedded);
    }
    return DEFAULT_DB;
  } catch {
    return DEFAULT_DB;
  }
}

export default function App() {
  const [db, setDb] = useState<BookTrackerDB>(loadInitialDB);
  const [page, setPage] = useState<PageId>('dashboard');
  const [highlightedId, setHighlightedId] = useState<string | null>(null);

  const [bookModalOpen, setBookModalOpen] = useState(false);
  const [editingBook, setEditingBook] = useState<Book | null>(null);
  const [wishModalOpen, setWishModalOpen] = useState(false);
  const [tbrModalOpen, setTbrModalOpen] = useState(false);
  const [confirmState, setConfirmState] = useState<PendingConfirm | null>(null);
  const [activeFrame, setActiveFrame] = useState<ShelfFrameConfig | null>(null);
  const [matchingSpines, setMatchingSpines] = useState(false);

  const [toastMsg, setToastMsg] = useState('');
  const [toastVisible, setToastVisible] = useState(false);
  const toastTimerRef = useRef<number | null>(null);

  const showToast = useCallback((msg: string) => {
    setToastMsg(msg);
    setToastVisible(true);
    if (toastTimerRef.current) window.clearTimeout(toastTimerRef.current);
    toastTimerRef.current = window.setTimeout(() => {
      setToastVisible(false);
    }, 2200);
  }, []);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(db));
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Storage error';
      showToast(`Could not save: ${msg}`);
    }
  }, [db, showToast]);

  useEffect(() => {
    const theme = db.settings.theme || 'library';
    if (theme === 'library') {
      document.documentElement.removeAttribute('data-theme');
    } else {
      document.documentElement.setAttribute('data-theme', theme);
    }
  }, [db.settings.theme]);

  useEffect(() => {
    const font = db.settings.font || 'classic';
    if (font === 'classic') {
      document.documentElement.removeAttribute('data-font');
    } else {
      document.documentElement.setAttribute('data-font', font);
    }
  }, [db.settings.font]);

  const handleOpenAddBook = () => {
    setEditingBook(null);
    setBookModalOpen(true);
  };

  const handleEditBook = (book: Book) => {
    setEditingBook(book);
    setBookModalOpen(true);
  };

  const handleSaveBook = (book: Book, isEdit: boolean) => {
    setDb((prev) => {
      if (isEdit) {
        return {
          ...prev,
          books: prev.books.map((b) => (b.id === book.id ? book : b)),
        };
      }

      const hasExplicitShelves = prev.books.some((b) => typeof b.shelf === 'number');
      let nextBook = book;
      if (hasExplicitShelves && typeof book.shelf !== 'number') {
        const counts: Record<number, number> = {};
        prev.books.forEach((b, i) => {
          const s = resolveShelfIndex(b, i, prev.books.length);
          counts[s] = (counts[s] || 0) + 1;
        });
        let targetShelf = 0;
        while ((counts[targetShelf] || 0) >= 8) {
          targetShelf += 1;
        }
        nextBook = { ...book, shelf: targetShelf };
      }

      return {
        ...prev,
        books: [...prev.books, nextBook],
      };
    });
    setBookModalOpen(false);
    setEditingBook(null);
    showToast(isEdit ? 'Book updated!' : 'Book added!');
  };

  const handleMatchSpines = async () => {
    if (matchingSpines || db.books.length === 0) return;
    setMatchingSpines(true);
    let updatedCount = 0;

    try {
      const updatedBooks = await Promise.all(
        db.books.map(async (book) => {
          let nextBook = book;

          if (!book.coverUrl || !book.publisher || !book.pages) {
            const q = `${book.title} ${book.author || ''}`.trim();
            const results = await searchBooksOnline(q);
            const best = results.find((r) => Boolean(r.coverUrl)) || results[0];
            if (best) {
              nextBook = {
                ...book,
                coverUrl: book.coverUrl || best.coverUrl || '',
                publisher: book.publisher || best.publisher || '',
                pages: book.pages || best.pages || 0,
              };
              if (
                nextBook.coverUrl !== book.coverUrl ||
                nextBook.publisher !== book.publisher ||
                nextBook.pages !== book.pages
              ) {
                updatedCount += 1;
              }
            }
          }

          if (nextBook.coverUrl) {
            await extractSpinePaletteFromCover(nextBook.coverUrl);
          }

          return nextBook;
        })
      );

      setDb((prev) => ({ ...prev, books: updatedBooks }));
      showToast(
        updatedCount > 0
          ? `Matched ${updatedCount} book ${updatedCount === 1 ? 'spine' : 'spines'}!`
          : 'Spines synced with edition colors!'
      );
    } catch {
      showToast('Could not match some spines right now.');
    } finally {
      setMatchingSpines(false);
    }
  };

  const handleReorderBooks = (
    fromId: string,
    toId: string | null,
    side: 'before' | 'after',
    targetShelf: number
  ) => {
    setDb((prev) => {
      const total = prev.books.length;
      const withResolvedShelves = prev.books.map((b, idx) => ({
        ...b,
        shelf: resolveShelfIndex(b, idx, total),
      }));

      const draggedBook = withResolvedShelves.find((b) => b.id === fromId);
      if (!draggedBook) return prev;

      const updatedDragged: Book = { ...draggedBook, shelf: Math.max(0, targetShelf) };
      const remaining = withResolvedShelves.filter((b) => b.id !== fromId);

      if (!toId) {
        return { ...prev, books: [...remaining, updatedDragged] };
      }

      const targetIdx = remaining.findIndex((b) => b.id === toId);
      if (targetIdx === -1) {
        return { ...prev, books: [...remaining, updatedDragged] };
      }

      const insertIdx = side === 'before' ? targetIdx : targetIdx + 1;
      const reordered = [
        ...remaining.slice(0, insertIdx),
        updatedDragged,
        ...remaining.slice(insertIdx),
      ];
      return { ...prev, books: reordered };
    });
  };

  const handleUpdateBookProgress = (bookId: string, currentPage: number) => {
    setDb((prev) => ({
      ...prev,
      books: prev.books.map((b) => {
        if (b.id !== bookId) return b;
        const maxPages = Number(b.pages) || 0;
        const clamped = maxPages > 0 ? Math.max(0, Math.min(maxPages, currentPage)) : Math.max(0, currentPage);
        return { ...b, currentPage: clamped };
      }),
    }));
  };

  const handleDeleteBook = (book: Book) => {
    setConfirmState({
      title: 'Delete Book',
      message: `Remove "${book.title}" from your tracker?`,
      confirmLabel: 'Delete',
      danger: true,
      onConfirm: () => {
        setDb((prev) => ({
          ...prev,
          books: prev.books.filter((b) => b.id !== book.id),
        }));
        setConfirmState(null);
        showToast('Book deleted.');
      },
    });
  };

  const handleJumpToBook = (id: string) => {
    setPage('tracker');
    setHighlightedId(id);
    window.setTimeout(() => {
      const row = document.querySelector(`[data-book-id="${CSS.escape(id)}"]`);
      if (row) {
        row.scrollIntoView({ behavior: 'smooth', block: 'center' });
      }
      window.setTimeout(() => {
        setHighlightedId((cur) => (cur === id ? null : cur));
      }, 1500);
    }, 100);
  };

  const handleSaveWish = (item: WishlistItem) => {
    setDb((prev) => ({ ...prev, wishlist: [...prev.wishlist, item] }));
    setWishModalOpen(false);
    showToast('Added to wishlist!');
  };

  const handleDeleteWish = (item: WishlistItem) => {
    setConfirmState({
      title: 'Remove from Wishlist',
      message: `Remove "${item.title}" from your wishlist?`,
      confirmLabel: 'Remove',
      danger: true,
      onConfirm: () => {
        setDb((prev) => ({
          ...prev,
          wishlist: prev.wishlist.filter((w) => w.id !== item.id),
        }));
        setConfirmState(null);
        showToast('Removed.');
      },
    });
  };

  const handleSaveTbr = (item: TbrItem) => {
    setDb((prev) => ({ ...prev, tbr: [...prev.tbr, item] }));
    setTbrModalOpen(false);
    showToast('Added to TBR!');
  };

  const handleDeleteTbr = (item: TbrItem) => {
    setConfirmState({
      title: 'Remove from TBR',
      message: `Remove "${item.title}" from your To Be Read list?`,
      confirmLabel: 'Remove',
      danger: true,
      onConfirm: () => {
        setDb((prev) => ({
          ...prev,
          tbr: prev.tbr.filter((t) => t.id !== item.id),
        }));
        setConfirmState(null);
        showToast('Removed.');
      },
    });
  };

  const handleStartReadingFromTbr = (item: TbrItem) => {
    const newBook: Book = {
      id: generateId(),
      title: item.title,
      author: item.author,
      genre: item.genre,
      format: item.format,
      status: 'Started',
      rating: 0,
      spice: 0,
      dnf: 'no',
      fav: 'no',
      startDate: new Date().toISOString().split('T')[0],
      finishDate: '',
      pages: 0,
      cost: item.price || 0,
      series: '',
      seriesNum: '',
      audioHours: 0,
      coverUrl: item.coverUrl,
      summary: '',
      quote: '',
      moment: '',
      dateAdded: new Date().toISOString(),
    };
    setDb((prev) => ({
      ...prev,
      books: [...prev.books, newBook],
      tbr: prev.tbr.filter((t) => t.id !== item.id),
    }));
    showToast(`"${item.title}" moved to tracker!`);
  };

  const handleSelectTheme = (theme: ThemeId) => {
    setDb((prev) => ({
      ...prev,
      settings: { ...prev.settings, theme },
    }));
    const found = THEMES.find((t) => t.id === theme);
    showToast(`Theme: ${found ? found.name : theme}`);
  };

  const handleSelectFont = (font: FontId) => {
    setDb((prev) => ({
      ...prev,
      settings: { ...prev.settings, font },
    }));
    const found = FONTS.find((f) => f.id === font);
    showToast(`Font: ${found ? found.name : font}`);
  };

  const handleSelectShelfStyle = (shelfStyle: ShelfStyleId) => {
    setDb((prev) => ({
      ...prev,
      settings: { ...prev.settings, shelfStyle },
    }));
    const found = SHELF_STYLES.find((s) => s.id === shelfStyle);
    showToast(`Shelf style: ${found ? found.name : shelfStyle}`);
  };

  const handleSaveFramePhoto = (frameId: string, croppedDataUrl: string) => {
    setDb((prev) => ({
      ...prev,
      settings: {
        ...prev.settings,
        framePhotos: {
          ...(prev.settings.framePhotos || {}),
          [frameId]: croppedDataUrl,
        },
      },
    }));
    setActiveFrame(null);
    showToast('Frame photo updated!');
  };

  const handleRemoveFramePhoto = (frameId: string) => {
    setDb((prev) => {
      const nextPhotos = { ...(prev.settings.framePhotos || {}) };
      delete nextPhotos[frameId];
      return {
        ...prev,
        settings: {
          ...prev.settings,
          framePhotos: nextPhotos,
        },
      };
    });
    setActiveFrame(null);
    showToast('Frame art restored.');
  };

  const handleAddTag = (type: 'genres' | 'formats' | 'statuses', value: string) => {
    if (db.settings[type].includes(value)) {
      showToast('Already exists!');
      return;
    }
    setDb((prev) => ({
      ...prev,
      settings: {
        ...prev.settings,
        [type]: [...prev.settings[type], value],
      },
    }));
  };

  const handleRemoveTag = (type: 'genres' | 'formats' | 'statuses', idx: number) => {
    setDb((prev) => ({
      ...prev,
      settings: {
        ...prev.settings,
        [type]: prev.settings[type].filter((_, i) => i !== idx),
      },
    }));
  };

  const handleExport = () => {
    try {
      const json = JSON.stringify(db, null, 2);
      const blob = new Blob([json], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `booktracker_${new Date().toISOString().split('T')[0]}.json`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      window.setTimeout(() => URL.revokeObjectURL(url), 1000);
      showToast('Exported!');
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Unknown error';
      showToast(`Export failed: ${msg}`);
    }
  };

  const handleImport = (file: File) => {
    const reader = new FileReader();
    reader.onload = (ev) => {
      try {
        const parsed = JSON.parse(String(ev.target?.result || '{}'));
        const bookCount = Array.isArray(parsed.books) ? parsed.books.length : 0;
        setConfirmState({
          title: 'Import & Merge Data',
          message: `Import ${bookCount} books? This will merge with existing data without overwriting duplicate IDs.`,
          confirmLabel: 'Import & Merge',
          onConfirm: () => {
            setDb((prev) => {
              const existingBookIds = new Set(prev.books.map((b) => b.id));
              const newBooks = (Array.isArray(parsed.books) ? parsed.books : []).filter(
                (b: Book) => !existingBookIds.has(b.id)
              );

              const existingWishIds = new Set(prev.wishlist.map((w) => w.id));
              const newWish = (Array.isArray(parsed.wishlist) ? parsed.wishlist : []).filter(
                (w: WishlistItem) => !existingWishIds.has(w.id)
              );

              const existingTbrIds = new Set(prev.tbr.map((t) => t.id));
              const newTbr = (Array.isArray(parsed.tbr) ? parsed.tbr : []).filter(
                (t: TbrItem) => !existingTbrIds.has(t.id)
              );

              const mergedGenres = [...prev.settings.genres];
              if (Array.isArray(parsed.settings?.genres)) {
                parsed.settings.genres.forEach((g: string) => {
                  if (!mergedGenres.includes(g)) mergedGenres.push(g);
                });
              }

              const mergedFormats = [...prev.settings.formats];
              if (Array.isArray(parsed.settings?.formats)) {
                parsed.settings.formats.forEach((f: string) => {
                  if (!mergedFormats.includes(f)) mergedFormats.push(f);
                });
              }

              const mergedStatuses = [...prev.settings.statuses];
              if (Array.isArray(parsed.settings?.statuses)) {
                parsed.settings.statuses.forEach((s: string) => {
                  if (!mergedStatuses.includes(s)) mergedStatuses.push(s);
                });
              }

              const importedTheme =
                typeof parsed.settings?.theme === 'string' &&
                THEMES.some((t) => t.id === parsed.settings.theme)
                  ? (parsed.settings.theme as ThemeId)
                  : prev.settings.theme;

              const importedFont =
                typeof parsed.settings?.font === 'string' &&
                FONTS.some((f) => f.id === parsed.settings.font)
                  ? (parsed.settings.font as FontId)
                  : prev.settings.font;

              const importedShelfStyle =
                typeof parsed.settings?.shelfStyle === 'string' &&
                SHELF_STYLES.some((s) => s.id === parsed.settings.shelfStyle)
                  ? (parsed.settings.shelfStyle as ShelfStyleId)
                  : prev.settings.shelfStyle;

              const importedFramePhotos = {
                ...(prev.settings.framePhotos || {}),
                ...sanitizeFramePhotos(parsed.settings?.framePhotos),
              };

              const totalBooks = prev.books.length + newBooks.length;
              showToast(`Imported! Total: ${totalBooks} books`);

              return {
                books: [...prev.books, ...newBooks],
                wishlist: [...prev.wishlist, ...newWish],
                tbr: [...prev.tbr, ...newTbr],
                settings: {
                  theme: importedTheme,
                  font: importedFont,
                  shelfStyle: importedShelfStyle,
                  framePhotos: importedFramePhotos,
                  genres: mergedGenres,
                  formats: mergedFormats,
                  statuses: mergedStatuses,
                },
              };
            });
            setConfirmState(null);
          },
        });
      } catch (err) {
        const msg = err instanceof Error ? err.message : 'Invalid JSON';
        showToast(`Invalid JSON file: ${msg}`);
      }
    };
    reader.readAsText(file);
  };

  const handleClearAll = () => {
    setConfirmState({
      title: 'Delete All Data?',
      message: 'This will remove all books, wishlist items, and TBR entries. This cannot be undone.',
      confirmLabel: 'Continue',
      danger: true,
      onConfirm: () => {
        setConfirmState({
          title: 'Final Confirmation',
          message: 'Are you absolutely sure? Everything in your library will be permanently cleared.',
          confirmLabel: 'Delete Everything',
          danger: true,
          onConfirm: () => {
            setDb((prev) => ({
              ...prev,
              books: [],
              wishlist: [],
              tbr: [],
            }));
            setConfirmState(null);
            showToast('All data cleared.');
          },
        });
      },
    });
  };

  return (
    <div className="min-h-screen flex flex-col">
      <header
        className="sticky top-0 z-40 border-b border-[var(--gldd)] px-4"
        style={{ background: 'var(--nav-bg)' }}
      >
        <div className="max-w-[1400px] mx-auto flex items-center justify-between gap-4 flex-wrap">
          <div className="flex items-center gap-1 overflow-x-auto">
            <span className="font-display italic text-[17px] text-[var(--gldi)] py-3 pr-3.5 mr-1.5 border-r border-[var(--brd)] whitespace-nowrap shrink-0">
              ✦ Your Book Tracker
            </span>
            <nav className="flex items-center gap-0.5" aria-label="Main navigation">
              {NAV_ITEMS.map((item) => {
                const active = page === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => setPage(item.id)}
                    className={`px-3 py-3 text-xs whitespace-nowrap shrink-0 border-b-2 transition-colors cursor-pointer ${
                      active
                        ? 'text-[var(--gldi)] border-[var(--gld)] font-medium'
                        : 'text-[var(--crmd)] border-transparent hover:text-[var(--gldi)]'
                    }`}
                  >
                    {item.label}
                  </button>
                );
              })}
            </nav>
          </div>
          <button
            type="button"
            onClick={handleOpenAddBook}
            className="hidden sm:inline-block px-3.5 py-1.5 text-xs rounded-md bg-[var(--gnd)] border border-[var(--gn)] text-[var(--crm)] hover:bg-[var(--gn)] hover:text-white transition-colors cursor-pointer whitespace-nowrap shrink-0"
          >
            + Add Book
          </button>
        </div>
      </header>

      <main className="flex-1 w-full max-w-[1400px] mx-auto p-4 sm:p-5">
        {page === 'dashboard' && (
          <DashboardView
            books={db.books}
            shelfStyle={db.settings.shelfStyle || 'wooden'}
            framePhotos={db.settings.framePhotos || {}}
            matchingSpines={matchingSpines}
            onMatchSpines={handleMatchSpines}
            onReorderBooks={handleReorderBooks}
            onUpdateBookProgress={handleUpdateBookProgress}
            onEditFrame={setActiveFrame}
            onSelectBook={handleJumpToBook}
            onAddBook={handleOpenAddBook}
          />
        )}
        {page === 'tracker' && (
          <TrackerView
            books={db.books}
            settings={db.settings}
            highlightedId={highlightedId}
            onAddBook={handleOpenAddBook}
            onEditBook={handleEditBook}
            onDeleteBook={handleDeleteBook}
            onExport={handleExport}
            onImport={handleImport}
          />
        )}
        {page === 'review' && (
          <ReviewView books={db.books} settings={db.settings} onEditBook={handleEditBook} />
        )}
        {page === 'wishlist' && (
          <WishlistView
            items={db.wishlist}
            settings={db.settings}
            onAddWish={() => setWishModalOpen(true)}
            onDeleteWish={handleDeleteWish}
          />
        )}
        {page === 'tbr' && (
          <TbrView
            items={db.tbr}
            settings={db.settings}
            onAddTbr={() => setTbrModalOpen(true)}
            onStartReading={handleStartReadingFromTbr}
            onDeleteTbr={handleDeleteTbr}
          />
        )}
        {page === 'settings' && (
          <SettingsView
            settings={db.settings}
            onSelectTheme={handleSelectTheme}
            onSelectFont={handleSelectFont}
            onSelectShelfStyle={handleSelectShelfStyle}
            onAddTag={handleAddTag}
            onRemoveTag={handleRemoveTag}
            onExport={handleExport}
            onImport={handleImport}
            onClearAll={handleClearAll}
          />
        )}
      </main>

      <BookModal
        open={bookModalOpen}
        editingBook={editingBook}
        settings={db.settings}
        onClose={() => {
          setBookModalOpen(false);
          setEditingBook(null);
        }}
        onSave={handleSaveBook}
      />

      <WishlistModal
        open={wishModalOpen}
        settings={db.settings}
        onClose={() => setWishModalOpen(false)}
        onSave={handleSaveWish}
      />

      <TbrModal
        open={tbrModalOpen}
        settings={db.settings}
        onClose={() => setTbrModalOpen(false)}
        onSave={handleSaveTbr}
      />

      <ConfirmModal
        open={Boolean(confirmState)}
        title={confirmState?.title || ''}
        message={confirmState?.message || ''}
        confirmLabel={confirmState?.confirmLabel}
        danger={confirmState?.danger}
        onConfirm={() => confirmState?.onConfirm()}
        onCancel={() => setConfirmState(null)}
      />

      <FrameCropModal
        open={Boolean(activeFrame)}
        frame={activeFrame}
        currentPhoto={activeFrame ? db.settings.framePhotos?.[activeFrame.id] : undefined}
        onClose={() => setActiveFrame(null)}
        onSave={handleSaveFramePhoto}
        onRemove={handleRemoveFramePhoto}
      />

      <div
        role="status"
        aria-live="polite"
        className={`fixed bottom-5 right-5 z-50 bg-[var(--pan)] border border-[var(--gn)] text-[var(--crm)] px-4 py-2 rounded-lg text-xs shadow-lg pointer-events-none transition-all duration-200 ${
          toastVisible ? 'translate-y-0 opacity-100' : 'translate-y-8 opacity-0'
        }`}
      >
        {toastMsg}
      </div>
    </div>
  );
}
