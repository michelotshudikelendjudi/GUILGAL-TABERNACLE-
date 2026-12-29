import React, { useState, useEffect, useRef } from 'react';
import {
  BIBLE_BOOKS,
  getChapterVersesAsync,
  parseBibleReference
} from '../data/bibleData';
import {
  BibleBook,
  BibleNavigationTarget,
  Verse,
  ReadingPosition,
  Testament,
  AppSettings,
  ReadMarksState
} from '../types';
import {
  getReadingPosition,
  saveReadingPosition,
  saveAppSettings,
  saveFavorite,
  removeFavoriteByRef,
  isFavorite,
  addToHistory,
  getReadMarks,
  verseMarkKey,
  toggleVerseReadMark,
  markChapterVersesRead
} from '../utils/storage';
import { stepFontSize, getReaderParagraphClasses, FONT_SIZE_LABELS } from '../utils/typography';
import { copyTextToClipboard } from '../utils/clipboard';
import {
  BookOpen,
  Search,
  Star,
  Copy,
  Share2,
  ChevronLeft,
  ChevronRight,
  RotateCcw,
  Check,
  ArrowRight,
  Loader2,
  AlertCircle,
  Underline,
  Minus,
  Plus,
  CheckCircle2
} from 'lucide-react';

interface BibleViewProps {
  onShareItem: (data: any) => void;
  settings: AppSettings;
  onUpdateSettings?: (newSettings: AppSettings) => void;
  navigationTarget?: BibleNavigationTarget | null;
}

export const BibleView: React.FC<BibleViewProps> = ({
  onShareItem,
  settings,
  onUpdateSettings,
  navigationTarget
}) => {
  const initialPos = getReadingPosition();
  const initialBook = BIBLE_BOOKS.find((b) => b.id === initialPos.bookId) || BIBLE_BOOKS[0];

  const [selectedTestament, setSelectedTestament] = useState<Testament | 'ALL'>('ALL');
  const [selectedBook, setSelectedBook] = useState<BibleBook>(initialBook);
  const [selectedChapter, setSelectedChapter] = useState<number>(
    Math.max(1, Math.min(initialBook.chaptersCount, initialPos.chapter || 1))
  );
  const [highlightedVerse, setHighlightedVerse] = useState<number | null>(null);
  const [bookSearchQuery, setBookSearchQuery] = useState('');
  const [quickRefQuery, setQuickRefQuery] = useState('');
  const [quickRefError, setQuickRefError] = useState('');
  const [activeTab, setActiveTab] = useState<'books' | 'reader' | 'abbreviation_guide'>('books');
  const [verses, setVerses] = useState<Verse[]>([]);
  const [loadingVerses, setLoadingVerses] = useState<boolean>(false);
  const [loadError, setLoadError] = useState<string>('');
  const [lastRead, setLastRead] = useState<ReadingPosition>(initialPos);
  const [favMap, setFavMap] = useState<Record<number, boolean>>({});
  const [readMarks, setReadMarks] = useState<ReadMarksState>(() => getReadMarks());
  const [copiedVerseNum, setCopiedVerseNum] = useState<number | null>(null);
  const [selectedVerseNum, setSelectedVerseNum] = useState<number | null>(null);
  const readerTopRef = useRef<HTMLDivElement>(null);

  // React to external navigation (from Home, Search, Favorites, History)
  useEffect(() => {
    if (!navigationTarget) return;
    const book = BIBLE_BOOKS.find((b) => b.id === navigationTarget.bookId);
    if (book) {
      const ch = Math.max(1, Math.min(book.chaptersCount, navigationTarget.chapter || 1));
      setSelectedBook(book);
      setSelectedChapter(ch);
      setHighlightedVerse(navigationTarget.verse ?? null);
      setActiveTab('reader');
    }
  }, [navigationTarget]);

  // Load verses when book or chapter changes
  useEffect(() => {
    let cancelled = false;

    async function fetchChapter() {
      if (!selectedBook || !selectedChapter) return;
      setSelectedVerseNum(null);
      setLoadingVerses(true);
      setLoadError('');

      try {
        const vList = await getChapterVersesAsync(selectedBook.id, selectedChapter);
        if (cancelled) return;
        setVerses(vList);

        if (settings.autoSaveReadingState) {
          const pos = {
            bookId: selectedBook.id,
            bookName: selectedBook.name,
            chapter: selectedChapter,
            verse: highlightedVerse || 1
          };
          saveReadingPosition(pos);
          setLastRead({ ...pos, timestamp: Date.now() });
        }

        addToHistory({
          type: 'verse',
          title: `${selectedBook.name} ${selectedChapter}${highlightedVerse ? `:${highlightedVerse}` : ''}`,
          subtitle: `${selectedBook.abbreviation} ${selectedChapter}`,
          path: `bible/${selectedBook.id}/${selectedChapter}`,
          data: {
            bookId: selectedBook.id,
            chapter: selectedChapter,
            verse: highlightedVerse || undefined
          }
        });
      } catch (err: any) {
        if (!cancelled) {
          setLoadError(err?.message || 'Erreur lors du chargement du chapitre.');
        }
      } finally {
        if (!cancelled) {
          setLoadingVerses(false);
        }
      }
    }

    fetchChapter();
    return () => {
      cancelled = true;
    };
  }, [selectedBook, selectedChapter]);

  // Keep reading position synced when jumping to a verse in the same chapter
  useEffect(() => {
    if (activeTab !== 'reader' || !settings.autoSaveReadingState) return;
    const pos = {
      bookId: selectedBook.id,
      bookName: selectedBook.name,
      chapter: selectedChapter,
      verse: highlightedVerse || 1
    };
    saveReadingPosition(pos);
    setLastRead({ ...pos, timestamp: Date.now() });
  }, [activeTab, selectedBook, selectedChapter, highlightedVerse, settings.autoSaveReadingState]);

  // Scroll to highlighted verse after verses render
  useEffect(() => {
    if (activeTab === 'reader' && !loadingVerses && verses.length > 0) {
      if (highlightedVerse) {
        const timer = setTimeout(() => {
          const el = document.getElementById(`verse_${highlightedVerse}`);
          if (el) {
            el.scrollIntoView({ behavior: 'smooth', block: 'center' });
          }
        }, 80);
        return () => clearTimeout(timer);
      } else {
        readerTopRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
    }
  }, [activeTab, loadingVerses, verses, highlightedVerse]);

  // Sync favorites map
  useEffect(() => {
    const map: Record<number, boolean> = {};
    verses.forEach((v) => {
      const ref = `${selectedBook.name} ${selectedChapter}:${v.verse}`;
      map[v.verse] = isFavorite(ref, `${selectedBook.abbreviation} ${selectedChapter}:${v.verse}`);
    });
    setFavMap(map);
  }, [verses, selectedBook, selectedChapter]);

  const handleSelectBook = (book: BibleBook, chapterNum = 1, verseNum?: number) => {
    setSelectedBook(book);
    setSelectedChapter(chapterNum);
    setHighlightedVerse(verseNum ?? null);
    setActiveTab('reader');
  };

  const handleResumeReading = () => {
    const pos = getReadingPosition();
    const book = BIBLE_BOOKS.find((b) => b.id === pos.bookId) || BIBLE_BOOKS[0];
    const clampedChapter = Math.max(1, Math.min(book.chaptersCount, pos.chapter || 1));
    setSelectedBook(book);
    setSelectedChapter(clampedChapter);
    setHighlightedVerse(pos.verse > 1 ? pos.verse : null);
    setActiveTab('reader');
  };

  const handleQuickRefSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setQuickRefError('');
    if (!quickRefQuery.trim()) return;

    const parsed = parseBibleReference(quickRefQuery);
    if (parsed) {
      handleSelectBook(parsed.book, parsed.chapter, parsed.verse);
      setQuickRefQuery('');
      return;
    }

    // Fallback: try matching book name alone
    const matchingBook = BIBLE_BOOKS.find(
      (b) =>
        b.name.toLowerCase().includes(quickRefQuery.trim().toLowerCase()) ||
        b.abbreviation.toLowerCase() === quickRefQuery.trim().toLowerCase()
    );
    if (matchingBook) {
      handleSelectBook(matchingBook, 1);
      setQuickRefQuery('');
      return;
    }

    setQuickRefError('Référence introuvable (ex: Jean 3:16, Hb 13:8, Ps 23)');
  };

  const handleToggleFavorite = (verse: Verse) => {
    const title = `${selectedBook.name} ${selectedChapter}:${verse.verse}`;
    const subtitle = `${selectedBook.abbreviation} ${selectedChapter}:${verse.verse}`;

    if (favMap[verse.verse]) {
      removeFavoriteByRef(title, subtitle);
      setFavMap((prev) => ({ ...prev, [verse.verse]: false }));
    } else {
      saveFavorite({
        type: 'verse',
        title,
        subtitle,
        content: verse.text,
        referenceData: {
          bookId: selectedBook.id,
          bookName: selectedBook.name,
          bookAbbr: selectedBook.abbreviation,
          chapter: selectedChapter,
          verse: verse.verse
        }
      });
      setFavMap((prev) => ({ ...prev, [verse.verse]: true }));
    }
  };

  const handleCopyVerse = async (verse: Verse) => {
    const formatted = `« ${verse.text} » — ${selectedBook.name} ${selectedChapter}:${verse.verse} (LSG 1910)`;
    const ok = await copyTextToClipboard(formatted);
    if (ok) {
      setCopiedVerseNum(verse.verse);
      setTimeout(() => setCopiedVerseNum(null), 1800);
    }
  };

  const handleToggleVerseUnderline = (verseNum: number) => {
    setReadMarks(toggleVerseReadMark(selectedBook.id, selectedChapter, verseNum));
  };

  const chapterUnderlinedCount = verses.filter((v) =>
    readMarks.verses.includes(verseMarkKey(selectedBook.id, selectedChapter, v.verse))
  ).length;
  const allChapterUnderlined = verses.length > 0 && chapterUnderlinedCount === verses.length;

  const handleToggleWholeChapterUnderline = () => {
    if (verses.length === 0) return;
    setReadMarks(
      markChapterVersesRead(
        selectedBook.id,
        selectedChapter,
        verses.map((v) => v.verse),
        !allChapterUnderlined
      )
    );
  };

  const handleStepFontSize = (delta: -1 | 1) => {
    if (!onUpdateSettings) return;
    const nextSize = stepFontSize(settings.fontSize, delta);
    onUpdateSettings(saveAppSettings({ fontSize: nextSize }));
  };

  const filteredBooks = BIBLE_BOOKS.filter((book) => {
    if (selectedTestament !== 'ALL' && book.testament !== selectedTestament) return false;
    if (!bookSearchQuery.trim()) return true;

    const q = bookSearchQuery.toLowerCase().trim();
    return (
      book.name.toLowerCase().includes(q) ||
      book.abbreviation.toLowerCase().includes(q) ||
      book.category.toLowerCase().includes(q)
    );
  });

  const handlePrevChapter = () => {
    setHighlightedVerse(null);
    if (selectedChapter > 1) {
      setSelectedChapter(selectedChapter - 1);
    } else {
      const currentIdx = BIBLE_BOOKS.findIndex((b) => b.id === selectedBook.id);
      if (currentIdx > 0) {
        const prevBook = BIBLE_BOOKS[currentIdx - 1];
        setSelectedBook(prevBook);
        setSelectedChapter(prevBook.chaptersCount);
      }
    }
  };

  const handleNextChapter = () => {
    setHighlightedVerse(null);
    if (selectedChapter < selectedBook.chaptersCount) {
      setSelectedChapter(selectedChapter + 1);
    } else {
      const currentIdx = BIBLE_BOOKS.findIndex((b) => b.id === selectedBook.id);
      if (currentIdx < BIBLE_BOOKS.length - 1) {
        const nextBook = BIBLE_BOOKS[currentIdx + 1];
        setSelectedBook(nextBook);
        setSelectedChapter(1);
      }
    }
  };

  const readerTextClasses = getReaderParagraphClasses(settings);
  const isLight = settings.theme === 'light';

  return (
    <div ref={readerTopRef} className="w-full max-w-6xl mx-auto px-1.5 sm:px-5 py-3 sm:py-4 space-y-3 sm:space-y-4">
      {/* Top Banner & Quick Controls */}
      <div className="bg-gradient-to-r from-[#241720] via-[#1C121A] to-[#241720] p-4 rounded-2xl border border-[#D4AF37]/30 shadow-lg text-white flex flex-col md:flex-row md:items-center justify-between gap-3">
        <div className="flex items-center space-x-3">
          <div className="p-2.5 rounded-xl bg-[#D4AF37]/20 border border-[#D4AF37]/40 text-[#F3C649]">
            <BookOpen className="w-6 h-6" />
          </div>
          <div>
            <h2 className="text-lg font-bold font-serif text-[#FFE89C]">
              Sainte Bible — Louis Segond 1910
            </h2>
            <p className="text-xs text-amber-200/75">
              66 Livres · 1 189 Chapitres · 31 102 Versets complets
            </p>
          </div>
        </div>

        <button
          onClick={handleResumeReading}
          className="flex items-center justify-between space-x-3 px-4 py-2.5 rounded-xl bg-gradient-to-r from-[#D4AF37] to-[#C59B27] hover:from-[#E5C158] hover:to-[#D4AF37] text-black font-extrabold text-xs shadow-md active:scale-95 transition-all min-h-[44px]"
        >
          <div className="flex items-center space-x-2">
            <RotateCcw className="w-4 h-4" />
            <span>Reprendre :</span>
            <span className="bg-black/20 px-2 py-0.5 rounded font-mono tabular-nums">
              {lastRead.bookName} {lastRead.chapter}
            </span>
          </div>
          <ArrowRight className="w-4 h-4" />
        </button>
      </div>

      {/* Quick Reference Direct Jump */}
      <form onSubmit={handleQuickRefSubmit} className="space-y-1.5">
        <div className="flex gap-2">
          <div className="relative flex-1">
            <Search className="w-4 h-4 absolute left-3.5 top-3.5 text-amber-400 pointer-events-none" />
            <input
              type="text"
              value={quickRefQuery}
              onChange={(e) => {
                setQuickRefQuery(e.target.value);
                if (quickRefError) setQuickRefError('');
              }}
              placeholder="Accès direct par référence (ex: Jean 3:16, Hb 13:8, Ps 23, Ap 10:7)..."
              className="w-full bg-[#1B1118] border border-[#D4AF37]/30 text-amber-100 placeholder-amber-300/40 text-xs sm:text-sm rounded-xl pl-10 pr-3 py-2.5 min-h-[44px] focus:outline-none focus:border-[#D4AF37]"
            />
          </div>
          <button
            type="submit"
            className="px-4 py-2 rounded-xl bg-[#D4AF37] hover:bg-[#E5C158] text-black font-bold text-xs sm:text-sm min-h-[44px] whitespace-nowrap shrink-0 transition-all active:scale-95"
          >
            Ouvrir
          </button>
        </div>
        {quickRefError && (
          <p className="text-xs text-rose-400 pl-1 flex items-center space-x-1.5">
            <AlertCircle className="w-3.5 h-3.5 shrink-0" />
            <span>{quickRefError}</span>
          </p>
        )}
      </form>

      {/* Sub-Header Navigation Tabs */}
      <div className="flex rounded-xl bg-[#1B1118] p-1 border border-[#D4AF37]/30 text-xs font-semibold text-amber-200">
        <button
          onClick={() => setActiveTab('books')}
          className={`flex-1 py-2.5 px-3 rounded-lg transition-all whitespace-nowrap ${
            activeTab === 'books' ? 'bg-[#D4AF37] text-black font-bold shadow' : 'hover:text-white'
          }`}
        >
          Livres & Chapitres
        </button>
        <button
          onClick={() => setActiveTab('reader')}
          className={`flex-1 py-2.5 px-3 rounded-lg transition-all whitespace-nowrap ${
            activeTab === 'reader' ? 'bg-[#D4AF37] text-black font-bold shadow' : 'hover:text-white'
          }`}
        >
          Lecture ({selectedBook.abbreviation} {selectedChapter})
        </button>
        <button
          onClick={() => setActiveTab('abbreviation_guide')}
          className={`flex-1 py-2.5 px-3 rounded-lg transition-all whitespace-nowrap ${
            activeTab === 'abbreviation_guide'
              ? 'bg-[#D4AF37] text-black font-bold shadow'
              : 'hover:text-white'
          }`}
        >
          Abréviations
        </button>
      </div>

      {/* ================= TAB 1: BOOKS & CHAPTER SELECTOR ================= */}
      {activeTab === 'books' && (
        <div className="space-y-4">
          <div className="flex flex-col sm:flex-row gap-2">
            <div className="flex rounded-xl bg-[#241720] p-1 border border-[#D4AF37]/20 text-xs">
              <button
                onClick={() => setSelectedTestament('ALL')}
                className={`px-3 py-2 rounded-lg font-medium transition-all ${
                  selectedTestament === 'ALL'
                    ? 'bg-[#D4AF37] text-black font-bold'
                    : 'text-amber-200 hover:text-white'
                }`}
              >
                Tous (66)
              </button>
              <button
                onClick={() => setSelectedTestament('OT')}
                className={`px-3 py-2 rounded-lg font-medium transition-all ${
                  selectedTestament === 'OT'
                    ? 'bg-[#D4AF37] text-black font-bold'
                    : 'text-amber-200 hover:text-white'
                }`}
              >
                Ancien T. (39)
              </button>
              <button
                onClick={() => setSelectedTestament('NT')}
                className={`px-3 py-2 rounded-lg font-medium transition-all ${
                  selectedTestament === 'NT'
                    ? 'bg-[#D4AF37] text-black font-bold'
                    : 'text-amber-200 hover:text-white'
                }`}
              >
                Nouveau T. (27)
              </button>
            </div>

            <div className="relative flex-1">
              <Search className="w-4 h-4 absolute left-3 top-3 text-amber-400 pointer-events-none" />
              <input
                type="text"
                value={bookSearchQuery}
                onChange={(e) => setBookSearchQuery(e.target.value)}
                placeholder="Filtrer les livres (ex: Genèse, Psaumes, Romains, Jn, Hb)..."
                className="w-full bg-[#1B1118] border border-[#D4AF37]/30 text-amber-100 placeholder-amber-300/40 text-xs rounded-xl pl-9 pr-3 py-2.5 min-h-[42px] focus:outline-none focus:border-[#D4AF37]"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
            {filteredBooks.map((book) => {
              const isCurrent = selectedBook.id === book.id;

              return (
                <div
                  key={book.id}
                  className={`p-3.5 rounded-xl border transition-all ${
                    isCurrent
                      ? 'bg-gradient-to-r from-[#31202D] to-[#251822] border-[#D4AF37] shadow-lg ring-1 ring-[#D4AF37]'
                      : 'bg-[#181016] border-[#D4AF37]/20 hover:border-[#D4AF37]/50 hover:bg-[#21161E]'
                  }`}
                >
                  <div className="flex items-center space-x-2.5 mb-2.5">
                    <span className="w-8 h-8 rounded-lg bg-[#D4AF37]/20 border border-[#D4AF37]/40 text-[#F3C649] font-bold text-xs flex items-center justify-center font-mono shrink-0">
                      {book.abbreviation}
                    </span>
                    <div className="min-w-0">
                      <h3 className="text-sm font-bold text-amber-100 font-serif truncate">
                        {book.number}. {book.name}
                      </h3>
                      <span className="text-[11px] text-amber-300/65">
                        {book.category} · {book.chaptersCount}{' '}
                        {book.chaptersCount > 1 ? 'chapitres' : 'chapitre'}
                      </span>
                    </div>
                  </div>

                  <div className="flex flex-wrap gap-1.5 mt-2 max-h-28 overflow-y-auto pr-1">
                    {Array.from({ length: book.chaptersCount }, (_, i) => i + 1).map((ch) => (
                      <button
                        key={ch}
                        onClick={() => handleSelectBook(book, ch)}
                        className={`min-w-[30px] h-[30px] px-1.5 text-xs rounded font-mono tabular-nums font-medium transition-all ${
                          isCurrent && selectedChapter === ch
                            ? 'bg-[#D4AF37] text-black font-extrabold shadow'
                            : 'bg-[#291B24] text-amber-200 hover:bg-[#D4AF37]/30 hover:text-white'
                        }`}
                      >
                        {ch}
                      </button>
                    ))}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* ================= TAB 2: READER VIEW ================= */}
      {activeTab === 'reader' && (
        <div className="space-y-4">
          {/* Chapter Bar Header */}
          <div className="sticky top-14 z-20 bg-[#191016]/95 backdrop-blur-md p-3 rounded-xl border border-[#D4AF37]/40 flex items-center justify-between text-white shadow-md">
            <button
              onClick={handlePrevChapter}
              className="min-w-[44px] min-h-[44px] flex items-center justify-center rounded-lg bg-[#271924] hover:bg-[#D4AF37]/20 text-amber-200 hover:text-white transition-all active:scale-95"
              title="Chapitre précédent"
            >
              <ChevronLeft className="w-5 h-5" />
            </button>

            <div className="text-center px-2">
              <h2 className="text-base font-extrabold font-serif text-[#FFE89C]">
                {selectedBook.name} {selectedChapter}
              </h2>
              <div className="flex items-center justify-center space-x-2 text-[11px] text-amber-200/75">
                <span>
                  {selectedBook.testament === 'OT' ? 'Ancien Testament' : 'Nouveau Testament'}
                </span>
                <span>·</span>
                <span className="tabular-nums">{verses.length} versets</span>
              </div>
            </div>

            <button
              onClick={handleNextChapter}
              className="min-w-[44px] min-h-[44px] flex items-center justify-center rounded-lg bg-[#271924] hover:bg-[#D4AF37]/20 text-amber-200 hover:text-white transition-all active:scale-95"
              title="Chapitre suivant"
            >
              <ChevronRight className="w-5 h-5" />
            </button>
          </div>

          {/* Quick Book & Chapter Dropdown + Jump to Verse */}
          <div className="flex flex-col sm:flex-row gap-2 bg-[#1B1118] p-2.5 rounded-xl border border-[#D4AF37]/20">
            <div className="flex gap-2">
              <select
                value={selectedBook.id}
                onChange={(e) => {
                  const b = BIBLE_BOOKS.find((item) => item.id === e.target.value);
                  if (b) handleSelectBook(b, 1);
                }}
                aria-label="Choisir un livre"
                className="bg-[#2A1C25] border border-[#D4AF37]/30 text-amber-100 text-xs rounded-lg px-2.5 py-2 focus:outline-none focus:border-[#D4AF37]"
              >
                {BIBLE_BOOKS.map((b) => (
                  <option key={b.id} value={b.id}>
                    {b.number}. {b.name}
                  </option>
                ))}
              </select>

              <select
                value={selectedChapter}
                onChange={(e) => {
                  setHighlightedVerse(null);
                  setSelectedChapter(Number(e.target.value));
                }}
                aria-label="Choisir un chapitre"
                className="bg-[#2A1C25] border border-[#D4AF37]/30 text-amber-100 text-xs rounded-lg px-2.5 py-2 font-mono focus:outline-none focus:border-[#D4AF37]"
              >
                {Array.from({ length: selectedBook.chaptersCount }, (_, i) => i + 1).map((ch) => (
                  <option key={ch} value={ch}>
                    Chap. {ch}
                  </option>
                ))}
              </select>
            </div>

            <div className="flex-1 overflow-x-auto flex items-center space-x-1 py-0.5">
              <span className="text-[11px] text-amber-300/80 whitespace-nowrap pr-1">Verset :</span>
              {verses.map((v) => (
                <button
                  key={v.verse}
                  onClick={() => {
                    setHighlightedVerse(v.verse);
                    document.getElementById(`verse_${v.verse}`)?.scrollIntoView({
                      behavior: 'smooth',
                      block: 'center'
                    });
                  }}
                  className={`px-2 py-1 text-xs rounded font-mono tabular-nums shrink-0 transition-colors ${
                    highlightedVerse === v.verse
                      ? 'bg-[#D4AF37] text-black font-bold'
                      : 'bg-[#2A1C25] text-amber-200 hover:bg-[#D4AF37]/40 hover:text-white'
                  }`}
                >
                  {v.verse}
                </button>
              ))}
            </div>
          </div>

          {/* Loading or Error state */}
          {loadingVerses && (
            <div className="p-10 text-center bg-[#130B10] rounded-2xl border border-[#D4AF37]/30 text-amber-200 space-y-2">
              <Loader2 className="w-7 h-7 animate-spin mx-auto text-[#F3C649]" />
              <p className="text-sm font-serif">
                Chargement de {selectedBook.name} {selectedChapter}...
              </p>
            </div>
          )}

          {loadError && !loadingVerses && (
            <div className="p-6 text-center bg-rose-950/40 rounded-2xl border border-rose-500/40 text-rose-200 space-y-2">
              <AlertCircle className="w-7 h-7 mx-auto text-rose-400" />
              <p className="text-sm">{loadError}</p>
            </div>
          )}

          {/* Reader Reading Controls: Font Step & Underline Whole Chapter */}
          <div className="flex flex-wrap items-center justify-between gap-2 bg-[#181016] px-3 py-2.5 rounded-xl border border-[#D4AF37]/25 text-xs">
            <div className="flex items-center space-x-2">
              <button
                onClick={handleToggleWholeChapterUnderline}
                disabled={verses.length === 0}
                className={`flex items-center space-x-1.5 px-3 py-1.5 rounded-lg font-bold transition-all ${
                  allChapterUnderlined
                    ? 'bg-[#D4AF37] text-black shadow'
                    : 'bg-[#291B24] text-amber-200 hover:bg-[#D4AF37]/20 border border-[#D4AF37]/30'
                }`}
                title="Souligner tout le chapitre pour marquer déjà lu"
              >
                {allChapterUnderlined ? (
                  <CheckCircle2 className="w-3.5 h-3.5" />
                ) : (
                  <Underline className="w-3.5 h-3.5" />
                )}
                <span>{allChapterUnderlined ? 'Chapitre lu' : 'Tout souligner'}</span>
              </button>

              {verses.length > 0 && (
                <span className="text-[11px] text-amber-200/75 font-mono tabular-nums">
                  {chapterUnderlinedCount}/{verses.length} lu(s)
                </span>
              )}
            </div>

            {onUpdateSettings && (
              <div className="flex items-center space-x-1.5">
                <button
                  onClick={() => handleStepFontSize(-1)}
                  disabled={settings.fontSize === 'xs'}
                  className="px-2.5 py-1.5 rounded-lg bg-[#291B24] hover:bg-[#D4AF37] hover:text-black disabled:opacity-40 text-amber-200 font-bold flex items-center space-x-1"
                  title="Diminuer la police"
                >
                  <Minus className="w-3 h-3" />
                  <span>A-</span>
                </button>
                <span className="text-[10px] font-mono text-amber-300/80 px-1">
                  {FONT_SIZE_LABELS[settings.fontSize]?.px || '17px'}
                </span>
                <button
                  onClick={() => handleStepFontSize(1)}
                  disabled={settings.fontSize === '2xl'}
                  className="px-2.5 py-1.5 rounded-lg bg-[#291B24] hover:bg-[#D4AF37] hover:text-black disabled:opacity-40 text-amber-200 font-bold flex items-center space-x-1"
                  title="Agrandir la police"
                >
                  <Plus className="w-3 h-3" />
                  <span>A+</span>
                </button>
              </div>
            )}
          </div>

          {/* Verses Reading List — Edge-to-edge flat divider layout */}
          {!loadingVerses && !loadError && (
            <div
              className={`-mx-1.5 sm:mx-0 border-y sm:border rounded-none sm:rounded-2xl divide-y ${
                isLight
                  ? 'bg-white border-slate-200 divide-slate-200 text-slate-900 shadow-sm'
                  : 'bg-[#120B0F] border-[#D4AF37]/25 divide-[#D4AF37]/15 text-amber-50'
              }`}
            >
              {verses.map((v) => {
                const isFav = favMap[v.verse];
                const isHighlighted = highlightedVerse === v.verse;
                const isSelected = selectedVerseNum === v.verse;
                const isUnderlined = readMarks.verses.includes(
                  verseMarkKey(selectedBook.id, selectedChapter, v.verse)
                );

                return (
                  <div
                    key={v.verse}
                    id={`verse_${v.verse}`}
                    onClick={() => {
                      if (window.getSelection()?.toString()) return;
                      setSelectedVerseNum((prev) => (prev === v.verse ? null : v.verse));
                    }}
                    className={`px-3 sm:px-6 py-3 sm:py-3.5 transition-colors cursor-pointer ${
                      isHighlighted
                        ? isLight
                          ? 'bg-amber-100/90'
                          : 'bg-[#2E1E28]'
                        : isSelected
                        ? isLight
                          ? 'bg-amber-50/90'
                          : 'bg-[#21151D]'
                        : isUnderlined
                        ? isLight
                          ? 'bg-amber-50/60'
                          : 'bg-[#1C1414]'
                        : isLight
                        ? 'hover:bg-slate-50'
                        : 'hover:bg-[#191016]'
                    }`}
                  >
                    <p
                      className={`w-full flow-root select-text ${readerTextClasses} ${
                        isUnderlined
                          ? isLight
                            ? 'underline decoration-amber-600 decoration-2 underline-offset-4 text-slate-900'
                            : 'underline decoration-[#D4AF37] decoration-2 underline-offset-4 text-[#FFE89C]'
                          : isLight
                          ? 'text-slate-950'
                          : 'text-amber-50/95'
                      }`}
                    >
                      {settings.showVerseNumbers && (
                        <span
                          className={`float-right ml-2.5 mt-0.5 text-xs sm:text-sm font-sans font-medium tabular-nums select-none ${
                            isUnderlined
                              ? isLight
                                ? 'text-amber-700 font-bold'
                                : 'text-[#F3C649] font-bold'
                              : isFav
                              ? isLight
                                ? 'text-amber-600 font-bold'
                                : 'text-[#D4AF37] font-bold'
                              : isLight
                              ? 'text-slate-400'
                              : 'text-amber-200/45'
                          }`}
                        >
                          {v.verse}
                        </span>
                      )}
                      {v.text}
                    </p>

                    {isSelected && (
                      <div
                        onClick={(e) => e.stopPropagation()}
                        className={`mt-2.5 pt-2 border-t flex flex-wrap items-center justify-end gap-1.5 ${
                          isLight ? 'border-amber-200' : 'border-[#D4AF37]/20'
                        }`}
                      >
                        <button
                          onClick={() => handleToggleVerseUnderline(v.verse)}
                          className={`flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-semibold transition-all ${
                            isUnderlined
                              ? 'bg-[#D4AF37] text-black shadow-sm'
                              : isLight
                              ? 'bg-amber-100 text-amber-900 hover:bg-amber-200'
                              : 'bg-[#291B24] text-amber-200 hover:bg-[#D4AF37]/20'
                          }`}
                          title={isUnderlined ? 'Déjà lu (retirer soulignement)' : 'Souligner comme déjà lu'}
                        >
                          <Underline className="w-3.5 h-3.5" />
                          <span>{isUnderlined ? 'Lu' : 'Souligner'}</span>
                        </button>

                        <button
                          onClick={() => handleToggleFavorite(v)}
                          className={`flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-semibold transition-all ${
                            isFav
                              ? 'bg-[#D4AF37] text-black shadow-sm'
                              : isLight
                              ? 'bg-amber-100 text-amber-900 hover:bg-amber-200'
                              : 'bg-[#291B24] text-amber-200 hover:bg-[#D4AF37]/20'
                          }`}
                          title={isFav ? 'Retirer des favoris' : 'Ajouter aux favoris'}
                        >
                          <Star className={`w-3.5 h-3.5 ${isFav ? 'fill-black' : ''}`} />
                          <span>{isFav ? 'Favori' : 'Favoris'}</span>
                        </button>

                        <button
                          onClick={() => handleCopyVerse(v)}
                          className={`flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-semibold transition-all ${
                            isLight
                              ? 'bg-amber-100 text-amber-900 hover:bg-amber-200'
                              : 'bg-[#291B24] text-amber-200 hover:bg-[#D4AF37]/20'
                          }`}
                          title="Copier le verset"
                        >
                          {copiedVerseNum === v.verse ? (
                            <>
                              <Check className="w-3.5 h-3.5 text-emerald-500" />
                              <span>Copié</span>
                            </>
                          ) : (
                            <>
                              <Copy className="w-3.5 h-3.5" />
                              <span>Copier</span>
                            </>
                          )}
                        </button>

                        <button
                          onClick={() =>
                            onShareItem({
                              title: `${selectedBook.name} ${selectedChapter}:${v.verse}`,
                              subtitle: `${selectedBook.abbreviation} ${selectedChapter}:${v.verse}`,
                              text: v.text,
                              reference: `${selectedBook.name} ${selectedChapter}:${v.verse}`,
                              type: 'verse'
                            })
                          }
                          className={`flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-semibold transition-all ${
                            isLight
                              ? 'bg-amber-100 text-amber-900 hover:bg-amber-200'
                              : 'bg-[#291B24] text-amber-200 hover:bg-[#D4AF37]/20'
                          }`}
                          title="Partager"
                        >
                          <Share2 className="w-3.5 h-3.5" />
                          <span>Partager</span>
                        </button>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          )}

          {/* Bottom Chapter Navigator */}
          <div className="flex justify-between items-center p-3 bg-[#1B1118] rounded-xl border border-[#D4AF37]/30 text-xs">
            <button
              onClick={handlePrevChapter}
              className="px-3.5 py-2.5 rounded-lg bg-[#281A24] hover:bg-[#D4AF37]/20 text-amber-200 font-semibold flex items-center space-x-1 min-h-[44px]"
            >
              <ChevronLeft className="w-4 h-4" />
              <span>Précédent</span>
            </button>

            <span className="font-serif font-bold text-[#FFE89C] tabular-nums">
              {selectedBook.name} {selectedChapter} / {selectedBook.chaptersCount}
            </span>

            <button
              onClick={handleNextChapter}
              className="px-3.5 py-2.5 rounded-lg bg-[#281A24] hover:bg-[#D4AF37]/20 text-amber-200 font-semibold flex items-center space-x-1 min-h-[44px]"
            >
              <span>Suivant</span>
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      )}

      {/* ================= TAB 3: ABBREVIATIONS GUIDE ================= */}
      {activeTab === 'abbreviation_guide' && (
        <div className="space-y-4">
          <div className="bg-[#1C121A] p-4 rounded-xl border border-[#D4AF37]/30 text-amber-100 space-y-1.5">
            <h3 className="text-sm font-bold font-serif text-[#FFE89C]">
              Guide des Abréviations Bibliques (66 Livres)
            </h3>
            <p className="text-xs text-amber-200/80">
              Utilisez ces abréviations dans la barre d'accès rapide ou la recherche globale (ex : Jn 3:16, Hb 13:8, Ap 10:7).
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-2.5">
            {BIBLE_BOOKS.map((book) => (
              <div
                key={book.id}
                onClick={() => handleSelectBook(book, 1)}
                className="p-3 rounded-xl bg-[#181016] border border-[#D4AF37]/20 hover:border-[#D4AF37] hover:bg-[#231720] cursor-pointer transition-all flex items-center justify-between"
              >
                <div className="flex items-center space-x-3">
                  <span className="w-10 h-10 rounded-lg bg-[#D4AF37]/20 border border-[#D4AF37]/40 text-[#F3C649] font-mono font-bold text-xs flex items-center justify-center shrink-0">
                    {book.abbreviation}
                  </span>
                  <div>
                    <h4 className="text-sm font-bold text-amber-100 font-serif">{book.name}</h4>
                    <span className="text-[11px] text-amber-300/65">
                      {book.testament === 'OT' ? 'Ancien T.' : 'Nouveau T.'} · {book.chaptersCount}{' '}
                      chap.
                    </span>
                  </div>
                </div>
                <ChevronRight className="w-4 h-4 text-amber-400/60" />
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};
