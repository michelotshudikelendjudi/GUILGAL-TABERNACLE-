import React, { useState, useEffect } from 'react';
import { FavoriteItem, FavoriteType } from '../types';
import { getFavorites, removeFavorite } from '../utils/storage';
import { copyTextToClipboard } from '../utils/clipboard';
import {
  Star,
  BookOpen,
  Music,
  FileText,
  Trash2,
  Share2,
  Copy,
  Check,
  Search
} from 'lucide-react';

interface FavoritesViewProps {
  onShareItem: (data: any) => void;
  onNavigateToVerse?: (bookId: string, chapter: number, verse?: number) => void;
  onNavigateToSong?: (songData: any) => void;
  onNavigateToBrochure?: (brochureData: any) => void;
}

export const FavoritesView: React.FC<FavoritesViewProps> = ({
  onShareItem,
  onNavigateToVerse,
  onNavigateToSong,
  onNavigateToBrochure
}) => {
  const [favorites, setFavorites] = useState<FavoriteItem[]>([]);
  const [filterType, setFilterType] = useState<FavoriteType | 'ALL'>('ALL');
  const [searchQuery, setSearchQuery] = useState('');
  const [copiedId, setCopiedId] = useState<string | null>(null);

  useEffect(() => {
    setFavorites(getFavorites());
  }, []);

  const handleRemove = (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    const updated = removeFavorite(id);
    setFavorites(updated);
  };

  const handleCopy = async (item: FavoriteItem, e: React.MouseEvent) => {
    e.stopPropagation();
    const textToCopy = `« ${item.content} » — ${item.title}`;
    const ok = await copyTextToClipboard(textToCopy);
    if (ok) {
      setCopiedId(item.id);
      setTimeout(() => setCopiedId(null), 1800);
    }
  };

  const handleShare = (item: FavoriteItem, e: React.MouseEvent) => {
    e.stopPropagation();
    onShareItem({
      title: item.title,
      subtitle: item.subtitle,
      text: item.content,
      reference: item.title,
      type: item.type
    });
  };

  const handleOpenFavorite = (item: FavoriteItem) => {
    if (item.type === 'verse' && item.referenceData?.bookId && onNavigateToVerse) {
      onNavigateToVerse(
        item.referenceData.bookId,
        item.referenceData.chapter || 1,
        item.referenceData.verse
      );
    } else if (item.type === 'song' && item.referenceData && onNavigateToSong) {
      onNavigateToSong(item.referenceData);
    } else if (item.type === 'brochure' && item.referenceData && onNavigateToBrochure) {
      onNavigateToBrochure(item.referenceData);
    }
  };

  const filteredFavorites = favorites.filter((item) => {
    if (filterType !== 'ALL' && item.type !== filterType) return false;
    if (!searchQuery.trim()) return true;

    const q = searchQuery.toLowerCase();
    return (
      item.title.toLowerCase().includes(q) ||
      item.subtitle.toLowerCase().includes(q) ||
      item.content.toLowerCase().includes(q)
    );
  });

  const versesCount = favorites.filter((f) => f.type === 'verse').length;
  const songsCount = favorites.filter((f) => f.type === 'song').length;
  const brochuresCount = favorites.filter((f) => f.type === 'brochure').length;

  return (
    <div className="max-w-5xl mx-auto px-3 sm:px-5 py-4 space-y-4">
      <div className="bg-gradient-to-r from-[#241720] via-[#1C121A] to-[#241720] p-4 rounded-2xl border border-[#D4AF37]/30 shadow-lg text-white space-y-3">
        <div className="flex items-center space-x-3">
          <div className="p-2.5 rounded-xl bg-[#D4AF37]/20 border border-[#D4AF37]/40 text-[#F3C649]">
            <Star className="w-6 h-6 fill-[#F3C649]" />
          </div>
          <div>
            <h2 className="text-lg font-bold font-serif text-[#FFE89C]">
              Mes Favoris Enregistrés
            </h2>
            <p className="text-xs text-amber-200/75 tabular-nums">
              {favorites.length} élément(s) enregistré(s)
            </p>
          </div>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 rounded-xl bg-[#181016] p-1 border border-[#D4AF37]/20 text-xs font-medium gap-1">
          <button
            onClick={() => setFilterType('ALL')}
            className={`py-2 px-3 rounded-lg transition-all ${
              filterType === 'ALL'
                ? 'bg-[#D4AF37] text-black font-bold shadow'
                : 'text-amber-200 hover:text-white'
            }`}
          >
            Tous ({favorites.length})
          </button>
          <button
            onClick={() => setFilterType('verse')}
            className={`py-2 px-3 rounded-lg transition-all flex items-center justify-center space-x-1 ${
              filterType === 'verse'
                ? 'bg-[#D4AF37] text-black font-bold shadow'
                : 'text-amber-200 hover:text-white'
            }`}
          >
            <BookOpen className="w-3.5 h-3.5" />
            <span>Versets ({versesCount})</span>
          </button>
          <button
            onClick={() => setFilterType('song')}
            className={`py-2 px-3 rounded-lg transition-all flex items-center justify-center space-x-1 ${
              filterType === 'song'
                ? 'bg-[#D4AF37] text-black font-bold shadow'
                : 'text-amber-200 hover:text-white'
            }`}
          >
            <Music className="w-3.5 h-3.5" />
            <span>Cantiques ({songsCount})</span>
          </button>
          <button
            onClick={() => setFilterType('brochure')}
            className={`py-2 px-3 rounded-lg transition-all flex items-center justify-center space-x-1 ${
              filterType === 'brochure'
                ? 'bg-[#D4AF37] text-black font-bold shadow'
                : 'text-amber-200 hover:text-white'
            }`}
          >
            <FileText className="w-3.5 h-3.5" />
            <span>Brochures ({brochuresCount})</span>
          </button>
        </div>
      </div>

      {favorites.length > 0 && (
        <div className="relative">
          <Search className="w-4 h-4 absolute left-3.5 top-3.5 text-amber-400 pointer-events-none" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Rechercher parmi vos favoris..."
            className="w-full bg-[#1C121A] border border-[#D4AF37]/30 text-amber-100 placeholder-amber-300/40 text-xs sm:text-sm rounded-xl pl-10 pr-4 py-3 focus:outline-none focus:border-[#D4AF37]"
          />
        </div>
      )}

      <div className="space-y-3">
        {filteredFavorites.length > 0 ? (
          filteredFavorites.map((item) => (
            <div
              key={item.id}
              onClick={() => handleOpenFavorite(item)}
              className="p-4 rounded-2xl bg-[#181016] border border-[#D4AF37]/30 hover:border-[#D4AF37] cursor-pointer transition-all text-amber-100 space-y-3 shadow-md"
            >
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center space-x-2.5 min-w-0">
                  <span className="p-2 rounded-lg bg-[#291B24] text-[#F3C649] shrink-0">
                    {item.type === 'verse' ? (
                      <BookOpen className="w-4 h-4" />
                    ) : item.type === 'song' ? (
                      <Music className="w-4 h-4" />
                    ) : (
                      <FileText className="w-4 h-4" />
                    )}
                  </span>
                  <div className="min-w-0">
                    <h4 className="text-sm font-bold font-serif text-[#FFE89C] truncate">
                      {item.title}
                    </h4>
                    <span className="text-[11px] text-amber-300/65 font-mono block truncate">
                      {item.subtitle}
                    </span>
                  </div>
                </div>

                <div className="flex items-center space-x-1 shrink-0">
                  <button
                    onClick={(e) => handleCopy(item, e)}
                    className="p-2 rounded-lg bg-[#291B24] text-amber-300 hover:text-white hover:bg-[#D4AF37]/20 transition-all"
                    title="Copier"
                  >
                    {copiedId === item.id ? (
                      <Check className="w-4 h-4 text-emerald-400" />
                    ) : (
                      <Copy className="w-4 h-4" />
                    )}
                  </button>

                  <button
                    onClick={(e) => handleShare(item, e)}
                    className="p-2 rounded-lg bg-[#291B24] text-amber-300 hover:text-white hover:bg-[#D4AF37]/20 transition-all"
                    title="Partager"
                  >
                    <Share2 className="w-4 h-4" />
                  </button>

                  <button
                    onClick={(e) => handleRemove(item.id, e)}
                    className="p-2 rounded-lg bg-[#291B24] text-rose-400 hover:text-rose-200 hover:bg-rose-900/40 transition-all"
                    title="Supprimer des favoris"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>

              <p className="text-xs sm:text-sm font-serif italic leading-relaxed text-amber-100/90 max-h-32 overflow-y-auto whitespace-pre-line">
                « {item.content} »
              </p>
            </div>
          ))
        ) : (
          <div className="p-10 text-center text-amber-300/60 bg-[#181016] rounded-2xl border border-[#D4AF37]/20 space-y-3">
            <Star className="w-10 h-10 mx-auto text-[#D4AF37]/30" />
            <p className="text-sm font-semibold">
              {favorites.length === 0
                ? "Vous n'avez pas encore d'éléments favoris."
                : 'Aucun résultat trouvé dans vos favoris.'}
            </p>
            <p className="text-xs text-amber-200/50 max-w-xs mx-auto">
              Touchez l'icône d'étoile sur n'importe quel verset, cantique ou brochure pour l'ajouter ici.
            </p>
          </div>
        )}
      </div>
    </div>
  );
};
