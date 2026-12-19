import React, { useState, useEffect } from 'react';
import {
  BIBLE_BOOKS,
  normalizeText,
  searchFullBible
} from '../data/bibleData';
import { loadAllSongbooksAndHymns, searchHymns } from '../data/hymnsData';
import { loadAllBrochures, searchBrochures } from '../data/brochuresData';
import { SearchResult, Song, Songbook, ThemeMode } from '../types';
import { Search, BookOpen, Music, FileText, ChevronRight, X, Loader2 } from 'lucide-react';

interface SearchViewProps {
  onSelectResult: (type: 'verse' | 'song' | 'brochure', data: any) => void;
  theme?: ThemeMode;
}

export const SearchView: React.FC<SearchViewProps> = ({ onSelectResult, theme = 'dark-gold' }) => {
  const isLight = theme === 'light';
  const [query, setQuery] = useState('');
  const [filterCategory, setFilterCategory] = useState<'ALL' | 'BIBLE' | 'HYMNS' | 'BROCHURES'>('ALL');
  const [results, setResults] = useState<SearchResult[]>([]);
  const [isSearching, setIsSearching] = useState(false);

  useEffect(() => {
    let cancelled = false;

    async function runSearch() {
      const trimmed = query.trim();
      if (!trimmed || trimmed.length < 2) {
        setResults([]);
        setIsSearching(false);
        return;
      }

      setIsSearching(true);
      const qNorm = normalizeText(trimmed);
      const searchRes: SearchResult[] = [];

      // 1. Matching Bible Books
      BIBLE_BOOKS.forEach((book) => {
        if (
          normalizeText(book.name).includes(qNorm) ||
          normalizeText(book.abbreviation) === qNorm ||
          normalizeText(book.category).includes(qNorm)
        ) {
          searchRes.push({
            id: `book_${book.id}`,
            type: 'book',
            title: book.name,
            subtitle: `Livre (${book.abbreviation}) · ${book.chaptersCount} chapitres`,
            snippet: `Ouvrir ${book.name} (${book.testament === 'OT' ? 'Ancien Testament' : 'Nouveau Testament'})`,
            data: { bookId: book.id, chapter: 1 }
          });
        }
      });

      // 2. Full-Bible 66 Books / 31,102 Verses Search + Direct Reference Parsing
      try {
        const bibleMatches = await searchFullBible(trimmed, { limit: 50 });
        bibleMatches.forEach((v) => {
          searchRes.push({
            id: `verse_${v.bookId}_${v.chapter}_${v.verse}`,
            type: 'verse',
            title: `${v.bookName} ${v.chapter}:${v.verse}`,
            subtitle: `${v.bookAbbr} ${v.chapter}:${v.verse}`,
            snippet: v.text,
            data: v
          });
        });
      } catch (e) {
        console.error('Bible search error:', e);
      }

      // 3. Hymns Search (including imported databases)
      try {
        const { songbooks, songs } = await loadAllSongbooksAndHymns();
        const matchingSongs: Song[] = searchHymns(trimmed, undefined, songs);
        matchingSongs.slice(0, 30).forEach((song) => {
          const book: Songbook | undefined = songbooks.find((b) => b.id === song.songbookId);
          searchRes.push({
            id: `song_${song.id}`,
            type: 'song',
            title: `N° ${song.number} — ${song.title}`,
            subtitle: `Cantique · ${book?.name || song.songbookId}`,
            snippet: song.chorus || song.verses[0] || song.sections?.[0]?.text || '',
            data: song
          });
        });
      } catch (e) {
        console.error('Hymns search error:', e);
      }

      // 4. Brochures Search (downloaded + 421 catalog)
      try {
        const [allBrochures, catalogItems] = await Promise.all([
          loadAllBrochures(),
          import('../data/brochuresData').then((m) => m.loadBrochuresCatalog())
        ]);
        const matchingBrochures = searchBrochures(trimmed, allBrochures);
        const addedIds = new Set<string>();
        matchingBrochures.slice(0, 20).forEach((b) => {
          addedIds.add(b.id);
          const matchingPara =
            b.paragraphs.find((p) => normalizeText(p).includes(qNorm)) || b.paragraphs[0] || '';
          searchRes.push({
            id: `brochure_${b.id}`,
            type: 'brochure',
            title: b.title,
            subtitle: `Brochure · ${b.date || b.author}`,
            snippet: matchingPara,
            data: b
          });
        });

        catalogItems
          .filter(
            (c) =>
              !addedIds.has(c.id) &&
              (normalizeText(c.title).includes(qNorm) ||
                normalizeText(c.code).includes(qNorm) ||
                (c.location && normalizeText(c.location).includes(qNorm)))
          )
          .slice(0, 20)
          .forEach((c) => {
            searchRes.push({
              id: `brochure_cat_${c.id}`,
              type: 'brochure',
              title: c.title,
              subtitle: `Brochure ${c.code}${c.location ? ` · ${c.location}` : ` (${c.year})`}`,
              snippet: `Ouvrir et lire la brochure « ${c.title} »`,
              data: { catalogItem: c }
            });
          });
      } catch (e) {
        console.error('Brochures search error:', e);
      }

      if (!cancelled) {
        setResults(searchRes);
        setIsSearching(false);
      }
    }

    const timer = setTimeout(runSearch, 180);
    return () => {
      cancelled = true;
      clearTimeout(timer);
    };
  }, [query]);

  const filteredResults = results.filter((r) => {
    if (filterCategory === 'BIBLE' && r.type !== 'verse' && r.type !== 'book') return false;
    if (filterCategory === 'HYMNS' && r.type !== 'song') return false;
    if (filterCategory === 'BROCHURES' && r.type !== 'brochure') return false;
    return true;
  });

  return (
    <div className="max-w-5xl mx-auto px-3 sm:px-5 py-4 space-y-4">
      {/* Top Search Input Box */}
      <div className="bg-gradient-to-r from-[#241720] via-[#1C121A] to-[#241720] p-4 rounded-2xl border border-[#D4AF37]/40 shadow-xl space-y-3">
        <div className="flex items-center justify-between text-xs font-bold text-[#F3C649]">
          <div className="flex items-center space-x-2">
            <Search className="w-4 h-4" />
            <span>Recherche Globale (31 102 Versets, Cantiques & Brochures)</span>
          </div>
          {isSearching && <Loader2 className="w-4 h-4 animate-spin text-[#F3C649]" />}
        </div>

        <div className="relative">
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Mot-clé ou référence (ex: Jean 3:16, Jésus, Grâce, #2, Malachie 4)..."
            className="w-full bg-[#120B0F] border border-[#D4AF37]/50 text-amber-100 placeholder-amber-300/40 text-sm sm:text-base rounded-xl pl-10 pr-10 py-3 focus:outline-none focus:border-[#D4AF37] shadow-inner"
            autoFocus
          />
          <Search className="w-5 h-5 absolute left-3 top-3.5 text-amber-400 pointer-events-none" />
          {query && (
            <button
              onClick={() => setQuery('')}
              className="absolute right-3 top-3.5 text-amber-300/70 hover:text-white"
              aria-label="Effacer la recherche"
            >
              <X className="w-5 h-5" />
            </button>
          )}
        </div>

        {/* Quick Filter Tags */}
        <div className="flex flex-wrap items-center gap-2 text-xs">
          {[
            { id: 'ALL', label: 'Tous' },
            { id: 'BIBLE', label: 'Bible' },
            { id: 'HYMNS', label: 'Cantiques' },
            { id: 'BROCHURES', label: 'Brochures' }
          ].map((tab) => (
            <button
              key={tab.id}
              onClick={() => setFilterCategory(tab.id as any)}
              className={`px-3.5 py-1.5 rounded-lg transition-all min-h-[36px] ${
                filterCategory === tab.id
                  ? 'bg-[#D4AF37] text-black font-bold'
                  : 'bg-[#181016] text-amber-200 hover:text-white border border-[#D4AF37]/20'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      {/* Results Count */}
      {query.trim().length >= 2 && !isSearching && (
        <div
          className={`text-xs font-mono px-1 tabular-nums ${
            isLight ? 'text-amber-900' : 'text-amber-200/75'
          }`}
        >
          {filteredResults.length} résultat(s) trouvé(s) pour « {query} »
        </div>
      )}

      {/* Results List */}
      <div className="space-y-2.5">
        {filteredResults.length > 0 ? (
          filteredResults.map((item) => (
            <div
              key={item.id}
              onClick={() => {
                if (item.type === 'song') {
                  onSelectResult('song', item.data);
                } else if (item.type === 'brochure') {
                  onSelectResult('brochure', item.data);
                } else {
                  onSelectResult('verse', item.data);
                }
              }}
              className="p-3.5 rounded-xl bg-[#181016] border border-[#D4AF37]/25 hover:border-[#D4AF37] hover:bg-[#231720] cursor-pointer transition-all flex items-start justify-between group shadow-sm"
            >
              <div className="flex items-start space-x-3 flex-1 min-w-0 pr-2">
                <span className="p-2 rounded-lg bg-[#291B24] border border-[#D4AF37]/30 text-[#F3C649] shrink-0 mt-0.5">
                  {item.type === 'song' ? (
                    <Music className="w-4 h-4" />
                  ) : item.type === 'brochure' ? (
                    <FileText className="w-4 h-4" />
                  ) : (
                    <BookOpen className="w-4 h-4" />
                  )}
                </span>

                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5">
                    <h4 className="text-sm font-bold text-[#FFE89C] font-serif group-hover:text-amber-200">
                      {item.title}
                    </h4>
                    <span className="text-[11px] text-amber-300/75 font-mono">
                      · {item.subtitle}
                    </span>
                  </div>

                  <p className="text-xs text-amber-100/85 font-serif italic line-clamp-2 mt-1">
                    « {item.snippet} »
                  </p>
                </div>
              </div>

              <ChevronRight className="w-4 h-4 text-amber-400/50 group-hover:text-amber-300 group-hover:translate-x-0.5 transition-all shrink-0 mt-2" />
            </div>
          ))
        ) : query.trim().length >= 2 && !isSearching ? (
          <div className="p-10 text-center text-amber-300/60 bg-[#181016] rounded-2xl border border-[#D4AF37]/20 space-y-2">
            <Search className="w-8 h-8 mx-auto text-[#D4AF37]/30" />
            <p className="text-sm font-semibold">Aucun résultat ne correspond à votre recherche.</p>
            <p className="text-xs text-amber-200/50">
              Vérifiez l'orthographe ou essayez une référence biblique (ex: Jn 3:16).
            </p>
          </div>
        ) : (
          <div className="p-8 text-center bg-[#181016] rounded-2xl border border-[#D4AF37]/20 space-y-2">
            <Search className="w-8 h-8 mx-auto text-[#F3C649]" />
            <h3 className="text-sm font-bold text-[#FFE89C]">Moteur de Recherche Intégral</h3>
            <p className="text-xs text-amber-200/75 max-w-md mx-auto">
              Recherchez instantanément dans tous les 66 livres de la Sainte Bible (31 102 versets), tous les cantiques et vos brochures.
            </p>
          </div>
        )}
      </div>
    </div>
  );
};
