import React, { useState, useEffect } from 'react';
import { HistoryItem } from '../types';
import { getHistory, clearHistory } from '../utils/storage';
import { History, BookOpen, Music, FileText, Trash2, Clock, ChevronRight } from 'lucide-react';

interface HistoryViewProps {
  onSelectItem: (type: 'verse' | 'song' | 'brochure', data: any) => void;
}

export const HistoryView: React.FC<HistoryViewProps> = ({ onSelectItem }) => {
  const [historyItems, setHistoryItems] = useState<HistoryItem[]>([]);

  useEffect(() => {
    setHistoryItems(getHistory());
  }, []);

  const handleClearAll = () => {
    clearHistory();
    setHistoryItems([]);
  };

  const formatTimestamp = (ts: number) => {
    const date = new Date(ts);
    return date.toLocaleDateString('fr-FR', {
      day: 'numeric',
      month: 'short',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  return (
    <div className="max-w-5xl mx-auto px-3 sm:px-5 py-4 space-y-4">
      <div className="bg-gradient-to-r from-[#241720] via-[#1C121A] to-[#241720] p-4 rounded-2xl border border-[#D4AF37]/30 shadow-lg text-white flex items-center justify-between">
        <div className="flex items-center space-x-3">
          <div className="p-2.5 rounded-xl bg-[#D4AF37]/20 border border-[#D4AF37]/40 text-[#F3C649]">
            <History className="w-6 h-6" />
          </div>
          <div>
            <h2 className="text-lg font-bold font-serif text-[#FFE89C]">Historique de Lecture</h2>
            <p className="text-xs text-amber-200/75">
              Derniers chapitres, cantiques et brochures consultés
            </p>
          </div>
        </div>

        {historyItems.length > 0 && (
          <button
            onClick={handleClearAll}
            className="flex items-center space-x-1.5 px-3 py-2 rounded-xl bg-rose-900/40 hover:bg-rose-900/80 text-rose-200 font-semibold text-xs border border-rose-500/30 transition-all active:scale-95"
            title="Effacer l'historique"
          >
            <Trash2 className="w-3.5 h-3.5" />
            <span>Effacer</span>
          </button>
        )}
      </div>

      <div className="space-y-2.5">
        {historyItems.length > 0 ? (
          historyItems.map((item) => (
            <div
              key={item.id}
              onClick={() => onSelectItem(item.type, item.data)}
              className="p-3.5 rounded-xl bg-[#181016] border border-[#D4AF37]/20 hover:border-[#D4AF37] hover:bg-[#221620] cursor-pointer transition-all flex items-center justify-between group shadow-sm"
            >
              <div className="flex items-center space-x-3.5 flex-1 min-w-0 pr-2">
                <span className="p-2 rounded-lg bg-[#291B24] border border-[#D4AF37]/30 text-[#F3C649] shrink-0">
                  {item.type === 'verse' ? (
                    <BookOpen className="w-4 h-4" />
                  ) : item.type === 'song' ? (
                    <Music className="w-4 h-4" />
                  ) : (
                    <FileText className="w-4 h-4" />
                  )}
                </span>

                <div className="min-w-0 flex-1">
                  <h4 className="text-sm font-bold text-amber-100 font-serif group-hover:text-[#FFE89C] truncate">
                    {item.title}
                  </h4>
                  <div className="flex items-center space-x-2 text-[11px] text-amber-300/65 mt-0.5">
                    <span>{item.subtitle}</span>
                    <span>·</span>
                    <span className="flex items-center space-x-1 font-mono">
                      <Clock className="w-3 h-3 text-amber-400/70" />
                      <span>{formatTimestamp(item.timestamp)}</span>
                    </span>
                  </div>
                </div>
              </div>

              <ChevronRight className="w-4 h-4 text-amber-400/50 group-hover:text-amber-300 group-hover:translate-x-0.5 transition-all shrink-0" />
            </div>
          ))
        ) : (
          <div className="p-10 text-center text-amber-300/60 bg-[#181016] rounded-2xl border border-[#D4AF37]/20 space-y-2">
            <History className="w-8 h-8 mx-auto text-[#D4AF37]/30" />
            <p className="text-sm font-semibold">Aucun historique de lecture enregistré pour le moment.</p>
            <p className="text-xs text-amber-200/50">
              L'application conserve automatiquement vos dernières consultations de la Bible, des cantiques et des brochures.
            </p>
          </div>
        )}
      </div>
    </div>
  );
};
