import React, { useState, useEffect, useMemo, useRef } from 'react';
import {
  loadBrochuresCatalog,
  fetchAndCacheCatalogBrochure,
  searchCatalog
} from '../data/brochuresData';
import { Brochure, BrochureCatalogItem, AppSettings, ReadMarksState } from '../types';
import {
  saveFavorite,
  removeFavoriteByRef,
  isFavorite,
  addToHistory,
  saveAppSettings,
  getReadMarks,
  brochureParagraphMarkKey,
  toggleBrochureParagraphReadMark,
  toggleBrochureCompletedMark
} from '../utils/storage';
import { stepFontSize, getReaderParagraphClasses } from '../utils/typography';
import { copyTextToClipboard } from '../utils/clipboard';
import {
  Search,
  ArrowLeft,
  Star,
  Copy,
  Share2,
  Check,
  Loader2,
  AlertCircle,
  CheckCircle2,
  Underline,
  Minus,
  Plus
} from 'lucide-react';

interface BrochuresViewProps {
  onShareItem: (data: any) => void;
  settings: AppSettings;
  onUpdateSettings?: (newSettings: AppSettings) => void;
  selectedBrochureTarget?: Brochure | null;
  selectedCatalogTarget?: { item: BrochureCatalogItem; nonce: number } | null;
}

const EagleEmblem: React.FC<{ className?: string }> = ({ className = 'w-5 h-5' }) => (
  <svg
    viewBox="0 0 32 32"
    fill="currentColor"
    aria-hidden="true"
    className={className}
  >
    <path d="M27.4 6.2c-2.6.5-5.3 1.9-7.4 4.1l-2.3-2.5c1.1-1.3 2.7-2.2 4.5-2.6-.9-.8-2.4-1.2-3.9-.8-1.4.4-2.5 1.4-3 2.7-.8-.3-1.7-.4-2.6-.2-.9-1.2-2.3-2-3.9-2-1.4 0-2.7.6-3.6 1.5 1.7.3 3.2 1.2 4.1 2.5L4.5 13c2.4-.5 5-.2 7.1.8l-1.9 4.5c-2.1-.6-4.4-.2-6.1 1.1 1.4.2 2.7.9 3.6 1.9l-2.7 3.7 4.7-1.6c.4 1.2 1 2.3 1.9 3.2l2.1-3.3c1.1.4 2.4.5 3.6.2l2.5 3.2c.8-1 1.4-2.2 1.7-3.5l4.4 1.1-2.5-3.4c.9-.9 1.6-2 1.9-3.2l3.8-1.8c-1.8-.9-3.9-1.1-5.8-.6l2.4-4.7c2-.9 3.8-2.4 5.1-4.3z" />
  </svg>
);

export const BrochuresView: React.FC<BrochuresViewProps> = ({
  onShareItem,
  settings,
  onUpdateSettings,
  selectedBrochureTarget,
  selectedCatalogTarget
}) => {
  const [catalog, setCatalog] = useState<BrochureCatalogItem[]>([]);
  const [yearFilter, setYearFilter] = useState<string>('ALL');
  const [activeBrochure, setActiveBrochure] = useState<Brochure | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [inBrochureSearch, setInBrochureSearch] = useState('');
  const [loadingCatalogId, setLoadingCatalogId] = useState<string | null>(null);
  const [loadingTitle, setLoadingTitle] = useState<string>('');
  const [catalogError, setCatalogError] = useState<string>('');
  const [isFav, setIsFav] = useState(false);
  const [copied, setCopied] = useState(false);
  const [readMarks, setReadMarks] = useState<ReadMarksState>(() => getReadMarks());
  const [visibleLimit, setVisibleLimit] = useState<number>(100);
  const [selectedParagraphNum, setSelectedParagraphNum] = useState<number | null>(null);
  const loadMoreRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    loadBrochuresCatalog().then((cat) => setCatalog(cat));
  }, []);

  useEffect(() => {
    if (selectedBrochureTarget) {
      setInBrochureSearch('');
      setActiveBrochure(selectedBrochureTarget);
    }
  }, [selectedBrochureTarget]);

  useEffect(() => {
    if (selectedCatalogTarget?.item) {
      setInBrochureSearch('');
      handleOpenCatalogItem(selectedCatalogTarget.item);
    }
  }, [selectedCatalogTarget]);

  useEffect(() => {
    setSelectedParagraphNum(null);
    if (activeBrochure) {
      window.scrollTo({ top: 0, behavior: 'smooth' });
      const subtitle = `${activeBrochure.author}${activeBrochure.date ? ` · ${activeBrochure.date}` : ''}`;
      setIsFav(isFavorite(activeBrochure.title, subtitle));

      addToHistory({
        type: 'brochure',
        title: activeBrochure.title,
        subtitle,
        path: `brochures/${activeBrochure.id}`,
        data: activeBrochure
      });
    }
  }, [activeBrochure]);

  const availableYears = useMemo(() => {
    const set = new Set(catalog.map((c) => c.year));
    return Array.from(set).sort();
  }, [catalog]);

  const handleOpenCatalogItem = async (item: BrochureCatalogItem) => {
    if (loadingCatalogId) return;
    setCatalogError('');
    setLoadingCatalogId(item.id);
    setLoadingTitle(item.title);
    try {
      const brochure = await fetchAndCacheCatalogBrochure(item);
      setInBrochureSearch('');
      setActiveBrochure(brochure);
    } catch (err: any) {
      setCatalogError(
        `Impossible d'ouvrir « ${item.title} » (${err?.message || 'veuillez réessayer'}).`
      );
    } finally {
      setLoadingCatalogId(null);
      setLoadingTitle('');
    }
  };

  const handleToggleFavorite = () => {
    if (!activeBrochure) return;
    const subtitle = `${activeBrochure.author}${activeBrochure.date ? ` · ${activeBrochure.date}` : ''}`;

    if (isFav) {
      removeFavoriteByRef(activeBrochure.title, subtitle);
      setIsFav(false);
    } else {
      saveFavorite({
        type: 'brochure',
        title: activeBrochure.title,
        subtitle,
        content: activeBrochure.paragraphs.slice(0, 3).join('\n\n'),
        referenceData: activeBrochure
      });
      setIsFav(true);
    }
  };

  const handleCopyBrochure = async () => {
    if (!activeBrochure) return;
    const header = [activeBrochure.title, activeBrochure.date, activeBrochure.location]
      .filter(Boolean)
      .join('\n');
    const body = activeBrochure.paragraphs
      .map((p, idx) => (idx === 0 ? p : `${idx + 1} ${p}`))
      .join('\n\n');
    const formatted = `📖 *${header}*\n${activeBrochure.author}\n\n${body}\n\n— *GUILGAL TABERNACLE*`;
    const ok = await copyTextToClipboard(formatted);
    if (ok) {
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  const readerTextClasses = getReaderParagraphClasses(settings);

  const handleStepFontSize = (delta: -1 | 1) => {
    if (!onUpdateSettings) return;
    onUpdateSettings(saveAppSettings({ fontSize: stepFontSize(settings.fontSize, delta) }));
  };

  const isBrochureCompleted = activeBrochure
    ? readMarks.brochuresCompleted.includes(activeBrochure.id)
    : false;

  const activeBrochureUnderlinedCount = activeBrochure
    ? activeBrochure.paragraphs.filter((_, idx) =>
        readMarks.brochureParagraphs.includes(
          brochureParagraphMarkKey(activeBrochure.id, idx + 1)
        )
      ).length
    : 0;

  const handleToggleBrochureCompleted = () => {
    if (!activeBrochure) return;
    setReadMarks(toggleBrochureCompletedMark(activeBrochure.id));
  };

  const handleToggleParagraphUnderline = (paragraphNum: number) => {
    if (!activeBrochure) return;
    setReadMarks(toggleBrochureParagraphReadMark(activeBrochure.id, paragraphNum));
  };

  const filteredCatalog = useMemo(
    () => searchCatalog(searchQuery, catalog, yearFilter),
    [searchQuery, catalog, yearFilter]
  );

  useEffect(() => {
    setVisibleLimit(100);
  }, [searchQuery, yearFilter]);

  useEffect(() => {
    if (activeBrochure || visibleLimit >= filteredCatalog.length) return;
    const target = loadMoreRef.current;
    if (!target || typeof IntersectionObserver === 'undefined') return;
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0]?.isIntersecting) {
          setVisibleLimit((prev) => Math.min(filteredCatalog.length, prev + 100));
        }
      },
      { rootMargin: '250px' }
    );
    observer.observe(target);
    return () => observer.disconnect();
  }, [activeBrochure, visibleLimit, filteredCatalog.length]);

  const visibleCatalog = useMemo(
    () => filteredCatalog.slice(0, visibleLimit),
    [filteredCatalog, visibleLimit]
  );

  const isLight = settings.theme === 'light';
  const isPureDark = settings.theme === 'dark';

  return (
    <div className="w-full max-w-6xl mx-auto px-1.5 sm:px-5 py-3 sm:py-4 space-y-3 sm:space-y-4">
      {activeBrochure ? (
        /* ================= BROCHURE READER ================= */
        <div className="space-y-4">
          <div className="flex items-center justify-between bg-[#1C121A] p-3 rounded-xl border border-[#D4AF37]/30 text-white shadow-md">
            <button
              onClick={() => {
                setActiveBrochure(null);
                setInBrochureSearch('');
              }}
              className="px-3 py-2 rounded-lg bg-[#271924] hover:bg-[#D4AF37]/20 text-amber-200 hover:text-white text-xs font-semibold flex items-center space-x-1.5 min-h-[40px]"
            >
              <ArrowLeft className="w-4 h-4" />
              <span>Catalogue</span>
            </button>

            <div className="text-center px-3 flex-1 min-w-0">
              <h3 className="text-sm sm:text-base font-extrabold font-serif text-[#FFE89C] truncate">
                {activeBrochure.title}
              </h3>
              <span className="text-[11px] text-amber-200/70 block truncate">
                {activeBrochure.date || activeBrochure.author}
                {activeBrochure.location ? ` · ${activeBrochure.location}` : ''}
              </span>
            </div>

            <span className="text-xs font-mono tabular-nums text-amber-300/80 px-2">
              {activeBrochure.paragraphs.length} §
            </span>
          </div>

          {/* Reader Toolbar */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 bg-[#181016] p-3 rounded-xl border border-[#D4AF37]/20">
            <div className="relative flex-1">
              <Search className="w-3.5 h-3.5 absolute left-3 top-3 text-amber-400 pointer-events-none" />
              <input
                type="text"
                value={inBrochureSearch}
                onChange={(e) => setInBrochureSearch(e.target.value)}
                placeholder="Rechercher un mot dans cette brochure..."
                className="w-full bg-[#120B0F] border border-[#D4AF37]/25 text-amber-100 placeholder-amber-300/40 text-xs rounded-lg pl-8 pr-3 py-2 focus:outline-none focus:border-[#D4AF37]"
              />
            </div>

            <div className="flex flex-wrap items-center gap-2">
              {onUpdateSettings && (
                <div className="flex items-center rounded-lg bg-[#291B24] border border-[#D4AF37]/30 overflow-hidden">
                  <button
                    onClick={() => handleStepFontSize(-1)}
                    disabled={settings.fontSize === 'xs'}
                    className="px-2.5 py-2 text-xs font-bold text-amber-200 hover:bg-[#D4AF37] hover:text-black disabled:opacity-40 flex items-center"
                    title="Diminuer la police"
                  >
                    <Minus className="w-3.5 h-3.5" />
                    <span className="ml-0.5">A</span>
                  </button>
                  <button
                    onClick={() => handleStepFontSize(1)}
                    disabled={settings.fontSize === '2xl'}
                    className="px-2.5 py-2 text-xs font-bold text-amber-200 hover:bg-[#D4AF37] hover:text-black disabled:opacity-40 border-l border-[#D4AF37]/20 flex items-center"
                    title="Agrandir la police"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    <span className="ml-0.5">A</span>
                  </button>
                </div>
              )}

              <button
                onClick={handleToggleBrochureCompleted}
                className={`flex items-center space-x-1.5 px-3 py-2 rounded-lg text-xs font-bold transition-all ${
                  isBrochureCompleted
                    ? 'bg-[#D4AF37] text-black shadow'
                    : 'bg-[#291B24] text-amber-200 hover:bg-[#D4AF37]/20 border border-[#D4AF37]/30'
                }`}
                title="Souligner cette brochure pour marquer déjà lue"
              >
                {isBrochureCompleted ? (
                  <CheckCircle2 className="w-4 h-4" />
                ) : (
                  <Underline className="w-4 h-4" />
                )}
                <span>{isBrochureCompleted ? 'Brochure lue' : 'Marquer lue'}</span>
              </button>

              {activeBrochureUnderlinedCount > 0 && (
                <span className="text-[11px] font-mono text-amber-200/80 px-1.5 tabular-nums">
                  {activeBrochureUnderlinedCount}/{activeBrochure.paragraphs.length} §
                </span>
              )}

              <button
                onClick={handleToggleFavorite}
                className={`flex items-center space-x-1.5 px-3 py-2 rounded-lg text-xs font-bold transition-all ${
                  isFav
                    ? 'bg-[#D4AF37] text-black shadow'
                    : 'bg-[#291B24] text-amber-200 hover:bg-[#D4AF37]/20 border border-[#D4AF37]/30'
                }`}
              >
                <Star className={`w-4 h-4 ${isFav ? 'fill-black' : ''}`} />
                <span>{isFav ? 'Favori' : 'Favoris'}</span>
              </button>

              <button
                onClick={handleCopyBrochure}
                className="flex items-center space-x-1.5 px-3 py-2 rounded-lg bg-[#291B24] text-amber-200 hover:bg-[#D4AF37]/20 text-xs font-bold border border-[#D4AF37]/30"
              >
                {copied ? (
                  <>
                    <Check className="w-4 h-4 text-emerald-400" />
                    <span className="text-emerald-400">Copié</span>
                  </>
                ) : (
                  <>
                    <Copy className="w-4 h-4" />
                    <span>Copier</span>
                  </>
                )}
              </button>

              <button
                onClick={() =>
                  onShareItem({
                    title: activeBrochure.title,
                    subtitle: activeBrochure.author,
                    text: activeBrochure.paragraphs.slice(0, 2).join('\n\n'),
                    reference: activeBrochure.date || 'Brochure Guilgal Tabernacle',
                    type: 'brochure'
                  })
                }
                className="flex items-center space-x-1.5 px-3 py-2 rounded-lg bg-[#291B24] text-amber-200 hover:bg-[#D4AF37]/20 text-xs font-bold border border-[#D4AF37]/30"
              >
                <Share2 className="w-4 h-4" />
                <span>Partager</span>
              </button>
            </div>
          </div>

          {/* Centered Title Header & Edge-to-Edge Paragraph Flow */}
          <div
            className={`-mx-1.5 sm:mx-0 border-y sm:border rounded-none sm:rounded-2xl overflow-hidden ${
              isLight
                ? 'bg-[#FFFDF8] border-slate-200 text-slate-950 shadow-sm'
                : isPureDark
                  ? 'bg-[#09090B] border-zinc-800 text-zinc-100'
                  : 'bg-[#0E080B] border-[#D4AF37]/25 text-[#F4ECE0]'
            }`}
          >
            <div className={`text-center px-3 sm:px-10 pt-6 pb-5 border-b space-y-2 ${
              isLight ? 'border-slate-200' : isPureDark ? 'border-zinc-800' : 'border-[#D4AF37]/20'
            }`}>
              <h1
                className={`text-lg sm:text-2xl font-serif italic uppercase tracking-wider leading-snug ${
                  isLight ? 'text-amber-950' : 'text-[#FFE89C]'
                }`}
              >
                {activeBrochure.title}
              </h1>

              {activeBrochure.date && (
                <div
                  className={`text-xl sm:text-2xl font-serif font-medium tracking-wide ${
                    isLight ? 'text-amber-800' : 'text-[#F3EDE2]'
                  }`}
                >
                  {activeBrochure.date}
                </div>
              )}

              <div
                className={`text-xs sm:text-sm font-serif uppercase tracking-widest ${
                  isLight ? 'text-slate-600' : 'text-[#D6CCBE]'
                }`}
              >
                {activeBrochure.location || activeBrochure.author}
              </div>
            </div>

            <div className={`divide-y ${
              isLight ? 'divide-slate-200' : isPureDark ? 'divide-zinc-800/80' : 'divide-[#D4AF37]/15'
            }`}>
              {activeBrochure.paragraphs
                .map((p, idx) => ({ p, num: idx + 1 }))
                .filter(
                  (item) =>
                    !inBrochureSearch.trim() ||
                    item.p.toLowerCase().includes(inBrochureSearch.trim().toLowerCase())
                )
                .map(({ p, num }) => {
                  const isSelected = selectedParagraphNum === num;
                  const isParaUnderlined =
                    isBrochureCompleted ||
                    readMarks.brochureParagraphs.includes(
                      brochureParagraphMarkKey(activeBrochure.id, num)
                    );

                  return (
                    <div
                      key={num}
                      onClick={() => {
                        if (window.getSelection()?.toString()) return;
                        setSelectedParagraphNum((prev) => (prev === num ? null : num));
                      }}
                      className={`px-3 sm:px-10 py-3.5 sm:py-4 transition-colors cursor-pointer ${
                        isSelected
                          ? isLight
                            ? 'bg-amber-50/90'
                            : isPureDark
                            ? 'bg-zinc-900'
                            : 'bg-[#21151D]'
                          : isParaUnderlined
                          ? isLight
                            ? 'bg-amber-100/50'
                            : 'bg-[#1D1518]'
                          : isLight
                          ? 'hover:bg-slate-50'
                          : isPureDark
                          ? 'hover:bg-zinc-900/60'
                          : 'hover:bg-[#170F14]'
                      }`}
                    >
                      <p
                        className={`w-full flow-root select-text ${readerTextClasses} ${
                          isParaUnderlined
                            ? isLight
                              ? 'underline decoration-amber-600 decoration-2 underline-offset-4'
                              : 'underline decoration-[#D4AF37] decoration-2 underline-offset-4 text-[#FFE89C]'
                            : ''
                        }`}
                      >
                        {settings.showVerseNumbers && (
                          <span
                            className={`float-right ml-2.5 mt-0.5 text-xs sm:text-sm font-sans font-medium tabular-nums select-none ${
                              isParaUnderlined
                                ? isLight
                                  ? 'text-amber-700 font-bold'
                                  : 'text-[#F3C649] font-bold'
                                : isLight
                                ? 'text-slate-400'
                                : 'text-[#A69B8D]/70'
                            }`}
                          >
                            {num}
                          </span>
                        )}
                        {num === 1 && (
                          <EagleEmblem
                            className={`inline-block w-5 h-5 mr-2 -mt-1 align-middle ${
                              isLight ? 'text-amber-800' : 'text-[#FFE89C]'
                            }`}
                          />
                        )}
                        <span>{p}</span>
                      </p>

                      {isSelected && (
                        <div
                          onClick={(e) => e.stopPropagation()}
                          className={`mt-2.5 pt-2 border-t flex items-center justify-end gap-2 ${
                            isLight ? 'border-amber-200' : isPureDark ? 'border-zinc-800' : 'border-[#D4AF37]/20'
                          }`}
                        >
                          <button
                            type="button"
                            onClick={() => handleToggleParagraphUnderline(num)}
                            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition-all ${
                              isParaUnderlined
                                ? 'bg-[#D4AF37] text-black shadow-sm'
                                : isLight
                                ? 'bg-amber-100 text-amber-900 hover:bg-amber-200'
                                : 'bg-[#291B24] text-amber-200 hover:bg-[#D4AF37]/20'
                            }`}
                          >
                            <Underline className="w-3.5 h-3.5" />
                            <span>{isParaUnderlined ? 'Paragraphe lu' : 'Souligner (Lu)'}</span>
                          </button>
                        </div>
                      )}
                    </div>
                  );
                })}
            </div>
          </div>
        </div>
      ) : (
        /* ================= CHRONOLOGICAL BROCHURES CATALOG ================= */
        <div className="space-y-3">
          {/* Search & Year Filter */}
          <div className="flex flex-col sm:flex-row gap-2">
            <div className="relative flex-1">
              <Search className="w-4 h-4 absolute left-3.5 top-3.5 text-amber-400 pointer-events-none" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Rechercher par titre, code, lieu (ex: 47-0412, Jeffersonville, Enlèvement)..."
                className="w-full bg-[#1C121A] border border-[#D4AF37]/30 text-amber-100 placeholder-amber-300/40 text-xs sm:text-sm rounded-xl pl-10 pr-4 py-3 min-h-[44px] focus:outline-none focus:border-[#D4AF37]"
              />
            </div>

            {availableYears.length > 0 && (
              <select
                value={yearFilter}
                onChange={(e) => setYearFilter(e.target.value)}
                aria-label="Filtrer par année"
                className="bg-[#1C121A] border border-[#D4AF37]/30 text-amber-100 text-xs rounded-xl px-3.5 py-2.5 min-h-[44px] font-mono focus:outline-none focus:border-[#D4AF37]"
              >
                <option value="ALL">Toutes les années ({catalog.length})</option>
                {availableYears.map((y) => (
                  <option key={y} value={y}>
                    Année {y}
                  </option>
                ))}
              </select>
            )}
          </div>

          {loadingCatalogId && (
            <div className="p-3.5 rounded-xl bg-[#241720] border border-[#D4AF37]/50 text-[#FFE89C] text-xs flex items-center space-x-2.5 shadow">
              <Loader2 className="w-4 h-4 animate-spin text-[#F3C649] shrink-0" />
              <span>
                Ouverture de « <strong>{loadingTitle}</strong> » en cours...
              </span>
            </div>
          )}

          {catalogError && (
            <div className="p-3.5 rounded-xl bg-rose-950/60 border border-rose-500/40 text-rose-200 text-xs flex items-center space-x-2">
              <AlertCircle className="w-4 h-4 shrink-0" />
              <span>{catalogError}</span>
            </div>
          )}

          <div className="space-y-2.5">
            <div
              className={`text-xs font-mono px-1 tabular-nums ${
                isLight ? 'text-amber-900/80' : 'text-amber-200/70'
              }`}
            >
              {filteredCatalog.length} brochure(s) · Classement chronologique · Touchez pour lire
            </div>

            <div
              className={`rounded-2xl overflow-hidden border divide-y ${
                isLight
                  ? 'bg-white border-amber-300 divide-amber-200 shadow-sm'
                  : isPureDark
                    ? 'bg-[#121215] border-zinc-800 divide-zinc-800'
                    : 'bg-[#160E14] border-[#D4AF37]/25 divide-[#D4AF37]/15'
              }`}
            >
              {visibleCatalog.map((item) => {
                const isReadBrochure =
                  readMarks.brochuresCompleted.includes(item.id) ||
                  readMarks.brochureParagraphs.some((k) => k.startsWith(`${item.id}::`));
                const isLoading = loadingCatalogId === item.id;

                return (
                  <div
                    key={item.id}
                    onClick={() => handleOpenCatalogItem(item)}
                    className={`px-4 py-3.5 cursor-pointer transition-colors flex flex-col gap-1.5 group ${
                      isLoading
                        ? 'bg-[#D4AF37]/15'
                        : isLight
                          ? 'hover:bg-amber-50'
                          : 'hover:bg-[#231620]'
                    }`}
                  >
                    <div className="flex items-start justify-between gap-3">
                      <h4
                        className={`text-base sm:text-lg font-serif font-medium leading-snug ${
                          isReadBrochure
                            ? isLight
                              ? 'underline decoration-amber-600 underline-offset-4 text-amber-950'
                              : 'underline decoration-[#D4AF37] underline-offset-4 text-[#FFE89C]'
                            : isLight
                              ? 'text-slate-900 group-hover:text-amber-900'
                              : 'text-[#F7F1E5] group-hover:text-[#FFE89C]'
                        }`}
                      >
                        {item.title}
                      </h4>

                      <div className="flex items-center space-x-2 shrink-0 pt-0.5">
                        {isReadBrochure && (
                          <span
                            className="text-[10px] font-bold px-1.5 py-0.5 rounded bg-[#D4AF37]/20 text-[#F3C649] border border-[#D4AF37]/40 flex items-center space-x-0.5"
                            title="Brochure soulignée / lue"
                          >
                            <Check className="w-2.5 h-2.5" />
                            <span>Lu</span>
                          </span>
                        )}

                        {item.duration && (
                          <span
                            className={`text-xs sm:text-sm font-serif tabular-nums ${
                              isLight ? 'text-slate-500' : 'text-amber-100/75'
                            }`}
                          >
                            {item.duration}
                          </span>
                        )}

                        {isLoading && (
                          <Loader2 className="w-4 h-4 animate-spin text-[#F3C649]" />
                        )}
                      </div>
                    </div>

                    <div className="flex items-center justify-between gap-3 text-sm sm:text-base font-serif">
                      <span
                        className={`font-semibold tabular-nums tracking-wide ${
                          isLight ? 'text-amber-700' : 'text-[#60A5FA]'
                        }`}
                      >
                        {item.code}
                      </span>

                      <span
                        className={`text-right truncate ${
                          isLight ? 'text-slate-600' : 'text-[#EAE2D6]/90'
                        }`}
                      >
                        {item.location || `Année ${item.year}`}
                      </span>
                    </div>
                  </div>
                );
              })}
            </div>

            {visibleCatalog.length < filteredCatalog.length && (
              <div ref={loadMoreRef} className="py-3 text-center">
                <button
                  onClick={() =>
                    setVisibleLimit((prev) => Math.min(filteredCatalog.length, prev + 150))
                  }
                  className="px-4 py-2 rounded-xl bg-[#241720] hover:bg-[#31202D] text-[#FFE89C] border border-[#D4AF37]/30 text-xs font-semibold"
                >
                  Afficher plus ({visibleCatalog.length} / {filteredCatalog.length})
                </button>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};
