import React, { useState, useEffect } from 'react';
import {
  DEFAULT_SONGBOOKS,
  DEFAULT_HYMNS,
  loadAllSongbooksAndHymns,
  searchHymns,
  getSongsByBook,
  formatSongLyrics
} from '../data/hymnsData';
import { Song, Songbook, SongNavigationTarget, AppSettings, ReadMarksState } from '../types';
import {
  saveFavorite,
  removeFavoriteByRef,
  isFavorite,
  addToHistory,
  saveAppSettings,
  getReadMarks,
  hymnSectionMarkKey,
  toggleHymnSectionReadMark,
  toggleHymnCompletedMark
} from '../utils/storage';
import { stepFontSize, getReaderParagraphClasses } from '../utils/typography';
import { copyTextToClipboard } from '../utils/clipboard';
import {
  Music,
  Search,
  Star,
  Copy,
  Share2,
  ChevronLeft,
  ChevronRight,
  Check,
  Layers,
  ArrowLeft,
  Maximize2,
  Minimize2,
  Underline,
  CheckCircle2,
  Minus,
  Plus
} from 'lucide-react';

interface HymnsViewProps {
  onShareItem: (data: any) => void;
  settings: AppSettings;
  onUpdateSettings?: (newSettings: AppSettings) => void;
  navigationTarget?: SongNavigationTarget | null;
}

export const HymnsView: React.FC<HymnsViewProps> = ({
  onShareItem,
  settings,
  onUpdateSettings,
  navigationTarget
}) => {
  const [songbooks, setSongbooks] = useState<Songbook[]>(DEFAULT_SONGBOOKS);
  const [allSongs, setAllSongs] = useState<Song[]>(DEFAULT_HYMNS);
  const [selectedBookId, setSelectedBookId] = useState<string>('all');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [selectedSong, setSelectedSong] = useState<Song | null>(null);
  const [isFav, setIsFav] = useState<boolean>(false);
  const [copied, setCopied] = useState<boolean>(false);
  const [projectionMode, setProjectionMode] = useState<boolean>(false);
  const [readMarks, setReadMarks] = useState<ReadMarksState>(() => getReadMarks());

  const refreshHymns = async () => {
    const data = await loadAllSongbooksAndHymns();
    setSongbooks(data.songbooks);
    setAllSongs(data.songs);
  };

  useEffect(() => {
    refreshHymns();
  }, []);

  // React to external navigation (Search, Favorites, History)
  useEffect(() => {
    if (!navigationTarget?.song) return;
    setSearchQuery('');
    setProjectionMode(false);
    setSelectedBookId(navigationTarget.song.songbookId);
    setSelectedSong(navigationTarget.song);
  }, [navigationTarget]);

  const filteredHymns = searchHymns(searchQuery, selectedBookId, allSongs);

  useEffect(() => {
    if (selectedSong) {
      window.scrollTo({ top: 0, behavior: 'smooth' });
      const activeBook = songbooks.find((b) => b.id === selectedSong.songbookId);
      const refTitle = `${activeBook?.name || 'Cantique'} N° ${selectedSong.number}: ${selectedSong.title}`;
      const refSub = `Recueil ${activeBook?.name || ''} · N° ${selectedSong.number}`;
      setIsFav(isFavorite(refTitle, refSub));

      addToHistory({
        type: 'song',
        title: `${activeBook?.shortName || ''} #${selectedSong.number} - ${selectedSong.title}`,
        subtitle: `${activeBook?.name || ''}`,
        path: `hymns/${selectedSong.songbookId}/${selectedSong.number}`,
        data: selectedSong
      });
    }
  }, [selectedSong, songbooks]);

  const handleSelectSong = (song: Song) => {
    setSelectedSong(song);
  };

  const handleToggleFavorite = () => {
    if (!selectedSong) return;
    const activeBook = songbooks.find((b) => b.id === selectedSong.songbookId);
    const title = `${activeBook?.name || 'Cantique'} N° ${selectedSong.number}: ${selectedSong.title}`;
    const subtitle = `Recueil ${activeBook?.name || ''} · N° ${selectedSong.number}`;

    if (isFav) {
      removeFavoriteByRef(title, subtitle);
      setIsFav(false);
    } else {
      saveFavorite({
        type: 'song',
        title,
        subtitle,
        content: formatSongLyrics(selectedSong),
        referenceData: selectedSong
      });
      setIsFav(true);
    }
  };

  const handleCopySong = async () => {
    if (!selectedSong) return;
    const activeBook = songbooks.find((b) => b.id === selectedSong.songbookId);
    const formatted = `🎵 *${activeBook?.name || 'Cantique'} N° ${selectedSong.number}: ${selectedSong.title}*\n\n${formatSongLyrics(
      selectedSong
    )}\n\n— *GUILGAL TABERNACLE*`;

    const ok = await copyTextToClipboard(formatted);
    if (ok) {
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  const currentCollection = getSongsByBook(selectedBookId, allSongs);
  const currentIndex = selectedSong
    ? currentCollection.findIndex((s) => s.id === selectedSong.id)
    : -1;

  const handlePrevSong = () => {
    if (currentIndex > 0) {
      setSelectedSong(currentCollection[currentIndex - 1]);
    }
  };

  const handleNextSong = () => {
    if (currentIndex !== -1 && currentIndex < currentCollection.length - 1) {
      setSelectedSong(currentCollection[currentIndex + 1]);
    }
  };

  const readerTextClasses = getReaderParagraphClasses(settings, projectionMode);

  const handleStepFontSize = (delta: -1 | 1) => {
    if (!onUpdateSettings) return;
    onUpdateSettings(saveAppSettings({ fontSize: stepFontSize(settings.fontSize, delta) }));
  };

  const getSongSectionCount = (song: Song): number => {
    if (song.sections && song.sections.length > 0) return song.sections.length;
    return (song.chorus ? 1 : 0) + song.verses.length;
  };

  const isSongCompleted = selectedSong
    ? readMarks.hymnsCompleted.includes(selectedSong.id)
    : false;

  const handleToggleSongCompleted = () => {
    if (!selectedSong) return;
    setReadMarks(toggleHymnCompletedMark(selectedSong.id, getSongSectionCount(selectedSong)));
  };

  const handleToggleSectionUnderline = (sectionIdx: number) => {
    if (!selectedSong) return;
    setReadMarks(toggleHymnSectionReadMark(selectedSong.id, sectionIdx));
  };

  const isLight = settings.theme === 'light' && !projectionMode;

  return (
    <div className="w-full max-w-6xl mx-auto px-1.5 sm:px-5 py-3 sm:py-4 space-y-3 sm:space-y-4">
      {/* Top Banner & Songbook Switcher */}
      <div className="bg-gradient-to-r from-[#241720] via-[#1C121A] to-[#241720] p-4 rounded-2xl border border-[#D4AF37]/30 shadow-lg text-white space-y-3">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-center space-x-3">
            <div className="p-2.5 rounded-xl bg-[#D4AF37]/20 border border-[#D4AF37]/40 text-[#F3C649]">
              <Music className="w-6 h-6" />
            </div>
            <div>
              <h2 className="text-lg font-bold font-serif text-[#FFE89C]">
                Recueils de Cantiques & Hymnes
              </h2>
              <p className="text-xs text-amber-200/75">
                {allSongs.length} cantiques disponibles · {songbooks.length} recueils
              </p>
            </div>
          </div>
        </div>

        {/* Collection Selector Tabs */}
        <div className="flex flex-wrap gap-2 pt-1">
          <button
            onClick={() => {
              setSelectedBookId('all');
              setSelectedSong(null);
            }}
            className={`px-3.5 py-2 rounded-xl text-xs font-bold transition-all flex items-center space-x-2 min-h-[40px] ${
              selectedBookId === 'all'
                ? 'bg-gradient-to-r from-[#D4AF37] to-[#C59B27] text-black shadow-md'
                : 'bg-[#181016] text-amber-200 border border-[#D4AF37]/20 hover:border-[#D4AF37]/50'
            }`}
          >
            <Layers className="w-3.5 h-3.5 shrink-0" />
            <span>Tous</span>
            <span
              className={`text-[11px] font-mono tabular-nums ${
                selectedBookId === 'all' ? 'text-black/80' : 'text-amber-300/80'
              }`}
            >
              ({allSongs.length})
            </span>
          </button>

          {songbooks.map((book) => {
            const isSelected = selectedBookId === book.id;
            return (
              <button
                key={book.id}
                onClick={() => {
                  setSelectedBookId(book.id);
                  setSelectedSong(null);
                }}
                className={`px-3.5 py-2 rounded-xl text-xs font-bold transition-all flex items-center space-x-2 min-h-[40px] ${
                  isSelected
                    ? 'bg-gradient-to-r from-[#D4AF37] to-[#C59B27] text-black shadow-md'
                    : 'bg-[#181016] text-amber-200 border border-[#D4AF37]/20 hover:border-[#D4AF37]/50'
                }`}
              >
                <Layers className="w-3.5 h-3.5 shrink-0" />
                <span>{book.name}</span>
                <span
                  className={`text-[11px] font-mono tabular-nums ${
                    isSelected ? 'text-black/80' : 'text-amber-300/80'
                  }`}
                >
                  ({book.count})
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Main Container: Song Reader or Song List */}
      {selectedSong ? (
        <div
          className={
            projectionMode
              ? 'fixed inset-0 z-50 bg-[#0A0608] overflow-y-auto p-4 sm:p-8 space-y-4'
              : 'space-y-4'
          }
        >
          {/* Back + Navigation Bar */}
          <div className="flex items-center justify-between bg-[#1C121A] p-3 rounded-xl border border-[#D4AF37]/30 text-white shadow-md">
            <button
              onClick={() => {
                if (projectionMode) {
                  setProjectionMode(false);
                } else {
                  setSelectedSong(null);
                }
              }}
              className="px-3 py-2 rounded-lg bg-[#271924] hover:bg-[#D4AF37]/20 text-amber-200 hover:text-white text-xs font-semibold flex items-center space-x-1.5 transition-all min-h-[40px]"
            >
              <ArrowLeft className="w-4 h-4" />
              <span>{projectionMode ? 'Quitter projection' : 'Retour à la liste'}</span>
            </button>

            <div className="text-center px-2 flex-1 min-w-0">
              <span className="text-[11px] text-[#F3C649] font-mono font-bold uppercase tracking-wider block">
                N° {selectedSong.number}
              </span>
              <h3 className="text-sm sm:text-base font-extrabold font-serif text-[#FFE89C] truncate">
                {selectedSong.title}
              </h3>
            </div>

            <div className="flex items-center space-x-1">
              <button
                onClick={handlePrevSong}
                disabled={currentIndex <= 0}
                className="min-w-[40px] min-h-[40px] flex items-center justify-center rounded-lg bg-[#271924] text-amber-200 hover:text-white disabled:opacity-40"
                title="Cantique précédent"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>
              <button
                onClick={handleNextSong}
                disabled={currentIndex === -1 || currentIndex >= currentCollection.length - 1}
                className="min-w-[40px] min-h-[40px] flex items-center justify-center rounded-lg bg-[#271924] text-amber-200 hover:text-white disabled:opacity-40"
                title="Cantique suivant"
              >
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* Action Toolbar */}
          <div className="flex flex-wrap items-center justify-between gap-2 bg-[#181016] p-3 rounded-xl border border-[#D4AF37]/20">
            <div className="text-xs text-amber-300/85 font-medium flex items-center space-x-2">
              {selectedSong.category && <span>{selectedSong.category}</span>}
              {selectedSong.category && selectedSong.key && <span>·</span>}
              {selectedSong.key && <span className="font-mono">{selectedSong.key}</span>}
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
                onClick={handleToggleSongCompleted}
                className={`flex items-center space-x-1.5 px-3 py-2 rounded-lg text-xs font-bold transition-all ${
                  isSongCompleted
                    ? 'bg-[#D4AF37] text-black shadow'
                    : 'bg-[#291B24] text-amber-200 hover:bg-[#D4AF37]/20 hover:text-white border border-[#D4AF37]/30'
                }`}
                title="Souligner ce cantique pour marquer déjà lu"
              >
                {isSongCompleted ? (
                  <CheckCircle2 className="w-4 h-4" />
                ) : (
                  <Underline className="w-4 h-4" />
                )}
                <span>{isSongCompleted ? 'Cantique lu' : 'Souligner (Lu)'}</span>
              </button>

              <button
                onClick={() => setProjectionMode(!projectionMode)}
                className="flex items-center space-x-1.5 px-3 py-2 rounded-lg bg-[#291B24] text-amber-200 hover:bg-[#D4AF37]/20 hover:text-white text-xs font-bold border border-[#D4AF37]/30 transition-all"
              >
                {projectionMode ? (
                  <Minimize2 className="w-4 h-4" />
                ) : (
                  <Maximize2 className="w-4 h-4" />
                )}
                <span>{projectionMode ? 'Normal' : 'Projection'}</span>
              </button>

              <button
                onClick={handleToggleFavorite}
                className={`flex items-center space-x-1.5 px-3 py-2 rounded-lg text-xs font-bold transition-all ${
                  isFav
                    ? 'bg-[#D4AF37] text-black shadow'
                    : 'bg-[#291B24] text-amber-200 hover:bg-[#D4AF37]/20 hover:text-white border border-[#D4AF37]/30'
                }`}
              >
                <Star className={`w-4 h-4 ${isFav ? 'fill-black' : ''}`} />
                <span>{isFav ? 'Favori' : 'Favoris'}</span>
              </button>

              <button
                onClick={handleCopySong}
                className="flex items-center space-x-1.5 px-3 py-2 rounded-lg bg-[#291B24] text-amber-200 hover:bg-[#D4AF37]/20 hover:text-white text-xs font-bold border border-[#D4AF37]/30 transition-all"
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
                onClick={() => {
                  const activeBook = songbooks.find((b) => b.id === selectedSong.songbookId);
                  onShareItem({
                    title: `${activeBook?.name} N° ${selectedSong.number}: ${selectedSong.title}`,
                    subtitle: `N° ${selectedSong.number}`,
                    text: formatSongLyrics(selectedSong),
                    reference: `Recueil ${activeBook?.name}`,
                    type: 'song'
                  });
                }}
                className="flex items-center space-x-1.5 px-3 py-2 rounded-lg bg-[#291B24] text-amber-200 hover:bg-[#D4AF37]/20 hover:text-white text-xs font-bold border border-[#D4AF37]/30 transition-all"
              >
                <Share2 className="w-4 h-4" />
                <span>Partager</span>
              </button>
            </div>
          </div>

          {/* Full Lyrics View — Respecting every couplet & chorus in exact order */}
          <div
            className={`-mx-1.5 sm:mx-0 px-3 py-4 sm:p-8 rounded-none sm:rounded-2xl border-y sm:border space-y-4 sm:space-y-5 select-text ${
              isLight
                ? 'bg-[#FFFDF8] border-slate-200 text-slate-900 shadow-sm'
                : 'bg-[#120B0F] border-[#D4AF37]/25 text-amber-100'
            }`}
          >
            {selectedSong.sections && selectedSong.sections.length > 0 ? (
              selectedSong.sections.map((section, idx) => {
                const isSecUnderlined =
                  isSongCompleted ||
                  readMarks.hymnSections.includes(hymnSectionMarkKey(selectedSong.id, idx));

                if (section.kind === 'chorus') {
                  return (
                    <div
                      key={idx}
                      className={`px-3 py-3 sm:p-5 rounded-xl border space-y-2 transition-colors ${
                        isSecUnderlined
                          ? isLight
                            ? 'bg-amber-100/90 border-amber-500 ring-1 ring-amber-400'
                            : 'bg-[#2C1E23] border-[#D4AF37] ring-1 ring-[#D4AF37]/40'
                          : isLight
                          ? 'bg-amber-50 border-amber-300'
                          : 'bg-[#241720] border-[#D4AF37]/45'
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span
                          className={`text-xs font-bold font-mono uppercase tracking-wider ${
                            isLight ? 'text-amber-800' : 'text-[#F3C649]'
                          }`}
                        >
                          {section.label || 'Chœur / Refrain'}
                        </span>
                        <button
                          onClick={() => handleToggleSectionUnderline(idx)}
                          className={`px-2.5 py-1 rounded-md text-[11px] font-bold flex items-center space-x-1 transition-all ${
                            isSecUnderlined
                              ? 'bg-[#D4AF37] text-black'
                              : isLight
                              ? 'bg-white text-amber-800 hover:bg-amber-100 border border-amber-300'
                              : 'bg-[#181016] text-amber-200/80 hover:text-white border border-[#D4AF37]/25'
                          }`}
                          title="Souligner ce refrain pour marquer déjà lu"
                        >
                          <Underline className="w-3 h-3" />
                          <span>{isSecUnderlined ? 'Lu' : 'Souligner'}</span>
                        </button>
                      </div>
                      <p
                        className={`${readerTextClasses} italic font-medium whitespace-pre-line ${
                          isLight ? 'text-amber-950' : 'text-[#FFE89C]'
                        } ${
                          isSecUnderlined
                            ? isLight
                              ? 'underline decoration-amber-600 decoration-2 underline-offset-4'
                              : 'underline decoration-[#D4AF37] decoration-2 underline-offset-4'
                            : ''
                        }`}
                      >
                        {section.text}
                      </p>
                    </div>
                  );
                }

                if (section.kind === 'note') {
                  return (
                    <div
                      key={idx}
                      className={`px-4 py-2.5 text-center border-y text-xs sm:text-sm font-serif italic whitespace-pre-line ${
                        isLight
                          ? 'border-amber-200 text-amber-800'
                          : 'border-[#D4AF37]/20 text-[#F3C649]/90'
                      }`}
                    >
                      {section.text}
                    </div>
                  );
                }

                return (
                  <div
                    key={idx}
                    className={`px-3 py-3 sm:p-5 rounded-xl border space-y-2 transition-colors ${
                      isSecUnderlined
                        ? isLight
                          ? 'bg-amber-100/70 border-amber-400'
                          : 'bg-[#241B18] border-[#D4AF37]/70'
                        : isLight
                        ? 'bg-white border-amber-200'
                        : 'bg-[#1A1118]/85 border-[#D4AF37]/15'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span
                        className={`text-[11px] font-bold font-mono uppercase tracking-wider ${
                          isLight ? 'text-amber-700' : 'text-[#F3C649]/85'
                        }`}
                      >
                        {section.label || `Couplet ${idx + 1}`}
                      </span>
                      <button
                        onClick={() => handleToggleSectionUnderline(idx)}
                        className={`px-2.5 py-1 rounded-md text-[11px] font-bold flex items-center space-x-1 transition-all ${
                          isSecUnderlined
                            ? 'bg-[#D4AF37] text-black'
                            : isLight
                            ? 'bg-amber-50 text-amber-800 hover:bg-amber-100 border border-amber-300'
                            : 'bg-[#120B0F] text-amber-200/75 hover:text-white border border-[#D4AF37]/20'
                        }`}
                        title="Souligner ce couplet pour marquer déjà lu"
                      >
                        <Underline className="w-3 h-3" />
                        <span>{isSecUnderlined ? 'Lu' : 'Souligner'}</span>
                      </button>
                    </div>
                    <p
                      className={`${readerTextClasses} whitespace-pre-line ${
                        isSecUnderlined
                          ? isLight
                            ? 'underline decoration-amber-600 decoration-2 underline-offset-4 text-slate-900'
                            : 'underline decoration-[#D4AF37] decoration-2 underline-offset-4 text-[#FFE89C]'
                          : isLight
                          ? 'text-slate-900'
                          : 'text-amber-100'
                      }`}
                    >
                      {section.text}
                    </p>
                  </div>
                );
              })
            ) : (
              <>
                {selectedSong.chorus && (() => {
                  const isChorusRead =
                    isSongCompleted ||
                    readMarks.hymnSections.includes(hymnSectionMarkKey(selectedSong.id, 0));
                  return (
                    <div
                      className={`px-3 py-3 sm:p-5 rounded-xl border space-y-2 ${
                        isChorusRead
                          ? isLight
                            ? 'bg-amber-100/90 border-amber-500'
                            : 'bg-[#2C1E23] border-[#D4AF37]'
                          : isLight
                          ? 'bg-amber-50 border-amber-300'
                          : 'bg-[#241720] border-[#D4AF37]/40'
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span
                          className={`text-xs font-bold font-mono uppercase tracking-wider ${
                            isLight ? 'text-amber-800' : 'text-[#F3C649]'
                          }`}
                        >
                          Refrain
                        </span>
                        <button
                          onClick={() => handleToggleSectionUnderline(0)}
                          className={`px-2.5 py-1 rounded-md text-[11px] font-bold flex items-center space-x-1 ${
                            isChorusRead
                              ? 'bg-[#D4AF37] text-black'
                              : isLight
                              ? 'bg-white text-amber-800 hover:bg-amber-100 border border-amber-300'
                              : 'bg-[#181016] text-amber-200/80 hover:text-white border border-[#D4AF37]/25'
                          }`}
                        >
                          <Underline className="w-3 h-3" />
                          <span>{isChorusRead ? 'Lu' : 'Souligner'}</span>
                        </button>
                      </div>
                      <p
                        className={`${readerTextClasses} italic font-medium whitespace-pre-line ${
                          isLight ? 'text-amber-950' : 'text-[#FFE89C]'
                        } ${
                          isChorusRead
                            ? isLight
                              ? 'underline decoration-amber-600 decoration-2 underline-offset-4'
                              : 'underline decoration-[#D4AF37] decoration-2 underline-offset-4'
                            : ''
                        }`}
                      >
                        {selectedSong.chorus}
                      </p>
                    </div>
                  );
                })()}

                {selectedSong.verses.map((strophe, idx) => {
                  const secIndex = (selectedSong.chorus ? 1 : 0) + idx;
                  const isVerseRead =
                    isSongCompleted ||
                    readMarks.hymnSections.includes(hymnSectionMarkKey(selectedSong.id, secIndex));
                  return (
                    <div
                      key={idx}
                      className={`px-3 py-3 sm:p-4 rounded-xl border space-y-2 ${
                        isVerseRead
                          ? isLight
                            ? 'bg-amber-100/70 border-amber-400'
                            : 'bg-[#241B18] border-[#D4AF37]/70'
                          : isLight
                          ? 'bg-white border-amber-200'
                          : 'bg-[#1A1118]/80 border-[#D4AF37]/15'
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span
                          className={`text-[11px] font-bold font-mono uppercase ${
                            isLight ? 'text-amber-700' : 'text-[#F3C649]/80'
                          }`}
                        >
                          Couplet {idx + 1}
                        </span>
                        <button
                          onClick={() => handleToggleSectionUnderline(secIndex)}
                          className={`px-2.5 py-1 rounded-md text-[11px] font-bold flex items-center space-x-1 ${
                            isVerseRead
                              ? 'bg-[#D4AF37] text-black'
                              : isLight
                              ? 'bg-amber-50 text-amber-800 hover:bg-amber-100 border border-amber-300'
                              : 'bg-[#120B0F] text-amber-200/75 hover:text-white border border-[#D4AF37]/20'
                          }`}
                        >
                          <Underline className="w-3 h-3" />
                          <span>{isVerseRead ? 'Lu' : 'Souligner'}</span>
                        </button>
                      </div>
                      <p
                        className={`${readerTextClasses} whitespace-pre-line ${
                          isVerseRead
                            ? isLight
                              ? 'underline decoration-amber-600 decoration-2 underline-offset-4 text-slate-900'
                              : 'underline decoration-[#D4AF37] decoration-2 underline-offset-4 text-[#FFE89C]'
                            : isLight
                            ? 'text-slate-900'
                            : 'text-amber-100'
                        }`}
                      >
                        {strophe}
                      </p>
                    </div>
                  );
                })}
              </>
            )}
          </div>
        </div>
      ) : (
        <div className="space-y-4">
          {/* Search Bar for Songs */}
          <div className="relative">
            <Search className="w-4 h-4 absolute left-3.5 top-3.5 text-amber-400 pointer-events-none" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Rechercher par numéro (ex: 1, #2) ou par titre / paroles..."
              className="w-full bg-[#1C121A] border border-[#D4AF37]/30 text-amber-100 placeholder-amber-300/40 text-xs sm:text-sm rounded-xl pl-10 pr-4 py-3 min-h-[44px] focus:outline-none focus:border-[#D4AF37]"
            />
          </div>

          {/* Songs List */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5">
            {filteredHymns.length > 0 ? (
              filteredHymns.map((song) => {
                const book = songbooks.find((b) => b.id === song.songbookId);
                const isSongRead =
                  readMarks.hymnsCompleted.includes(song.id) ||
                  readMarks.hymnSections.some((k) => k.startsWith(`${song.id}::`));

                return (
                  <div
                    key={song.id}
                    onClick={() => handleSelectSong(song)}
                    className={`p-3.5 rounded-xl border cursor-pointer transition-all flex items-center justify-between group shadow-sm ${
                      isSongRead
                        ? 'bg-[#21171D] border-[#D4AF37]/50 hover:border-[#D4AF37]'
                        : 'bg-[#181016] border-[#D4AF37]/20 hover:border-[#D4AF37] hover:bg-[#221620]'
                    }`}
                  >
                    <div className="flex items-center space-x-3.5 flex-1 min-w-0 pr-2">
                      <span className="w-11 h-11 rounded-xl bg-[#291B24] border border-[#D4AF37]/40 text-[#F3C649] font-mono tabular-nums font-extrabold text-sm flex items-center justify-center shrink-0">
                        #{song.number}
                      </span>
                      <div className="min-w-0 flex-1">
                        <h4
                          className={`text-sm font-bold font-serif group-hover:text-[#FFE89C] truncate ${
                            isSongRead
                              ? 'underline decoration-[#D4AF37] underline-offset-4 text-[#FFE89C]'
                              : 'text-amber-100'
                          }`}
                        >
                          {song.title}
                        </h4>
                        <p className="text-[11px] text-amber-300/65 truncate font-serif italic mt-0.5">
                          {song.chorus || song.verses[0] || song.sections?.[0]?.text || ''}
                        </p>
                      </div>
                    </div>

                    <div className="flex items-center space-x-2 shrink-0">
                      {isSongRead && (
                        <span
                          className="text-[10px] font-bold px-1.5 py-0.5 rounded bg-[#D4AF37]/20 text-[#F3C649] border border-[#D4AF37]/40 flex items-center space-x-0.5"
                          title="Cantique souligné / lu"
                        >
                          <Check className="w-2.5 h-2.5" />
                          <span>Lu</span>
                        </span>
                      )}
                      <span className="text-[11px] text-amber-300/75 font-mono">
                        {book?.shortName}
                      </span>
                      <ChevronRight className="w-4 h-4 text-amber-400/50 group-hover:text-amber-300 group-hover:translate-x-0.5 transition-all" />
                    </div>
                  </div>
                );
              })
            ) : (
              <div className="col-span-full p-8 text-center text-amber-300/60 bg-[#181016] rounded-2xl border border-[#D4AF37]/20 space-y-2">
                <Music className="w-8 h-8 mx-auto text-[#D4AF37]/40" />
                <p className="text-sm font-medium">Aucun cantique trouvé pour cette recherche.</p>
                <p className="text-xs text-amber-200/50">
                  Essayez un autre numéro, titre ou mot des paroles.
                </p>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};
