import React from 'react';
import { AppTab, ThemeMode } from '../types';
import { GuilgalLogo } from './GuilgalLogo';
import { getReadingPosition } from '../utils/storage';
import { FEATURED_VERSES } from '../data/bibleData';
import {
  BookOpen,
  Music,
  FileText,
  Star,
  Search,
  History,
  Info,
  Settings,
  RotateCcw,
  ChevronRight
} from 'lucide-react';

interface HomeViewProps {
  onSelectTab: (tab: AppTab) => void;
  onNavigateToVerse: (bookId: string, chapter: number, verse?: number) => void;
  theme?: ThemeMode;
}

export const HomeView: React.FC<HomeViewProps> = ({
  onSelectTab,
  onNavigateToVerse,
  theme = 'dark-gold'
}) => {
  const lastRead = getReadingPosition();
  const isLight = theme === 'light';

  const mainModules = [
    {
      id: 'bible' as AppTab,
      title: 'Sainte Bible',
      subtitle: '66 Livres · 31 102 Versets',
      desc: 'Louis Segond 1910 complète, navigation rapide par livres et abréviations.',
      icon: BookOpen
    },
    {
      id: 'hymns' as AppTab,
      title: 'Recueil de Cantiques',
      subtitle: 'Crois Seulement 1 & 2 · Hosanna · Chants & Cantiques',
      desc: 'Plus de 870 cantiques avec tous leurs couplets et mode projection.',
      icon: Music
    },
    {
      id: 'brochures' as AppTab,
      title: 'Brochures & Sermons',
      subtitle: '1 240 Brochures en français',
      desc: 'Classement chronologique complet et lecture intégrale.',
      icon: FileText
    },
    {
      id: 'favorites' as AppTab,
      title: 'Favoris & Recherche',
      subtitle: 'Versets, Cantiques & Brochures',
      desc: 'Retrouvez rapidement vos passages préférés sauvegardés sur votre appareil.',
      icon: Star
    }
  ];

  const secondaryModules = [
    { id: 'search' as AppTab, title: 'Recherche', icon: Search },
    { id: 'history' as AppTab, title: 'Historique', icon: History },
    { id: 'about' as AppTab, title: 'À propos', icon: Info },
    { id: 'settings' as AppTab, title: 'Paramètres', icon: Settings }
  ];

  return (
    <div className="max-w-5xl mx-auto px-3 sm:px-5 py-4 space-y-6">
      {/* Hero Header Card */}
      <div className="bg-gradient-to-b from-[#281A24] via-[#1C121A] to-[#120B0F] p-6 rounded-3xl border border-[#D4AF37]/40 shadow-2xl relative overflow-hidden text-center space-y-4">
        <div className="flex justify-center">
          <GuilgalLogo size={140} animated showShimmer />
        </div>

        <div className="space-y-1">
          <h1 className="text-2xl sm:text-3xl font-extrabold font-serif tracking-widest text-transparent bg-clip-text bg-gradient-to-r from-[#FFE89C] via-[#F3C649] to-[#C59B27] uppercase">
            GUILGAL TABERNACLE
          </h1>
          <p className="text-xs sm:text-sm text-amber-200/80 font-medium tracking-wide">
            RDC - LUBUMBASHI INTERDÉNOMINATIONNEL
          </p>
        </div>

        {/* Featured Scripture Banner */}
        <button
          onClick={() => onNavigateToVerse('heb', 13, 8)}
          className="mt-2 p-3.5 rounded-2xl bg-[#181016] border border-[#D4AF37]/30 hover:border-[#D4AF37] text-amber-100 max-w-lg mx-auto shadow-inner block w-full transition-colors text-left sm:text-center"
        >
          <p className="font-serif italic text-xs sm:text-sm text-amber-100/95">
            « Jésus Christ est le même hier, aujourd'hui, et éternellement. »
          </p>
          <span className="text-[11px] text-[#F3C649] font-bold block text-right mt-1 font-mono">
            — Hébreux 13:8
          </span>
        </button>
      </div>

      {/* Resume Reading Button */}
      {lastRead && (
        <div
          onClick={() => onNavigateToVerse(lastRead.bookId, lastRead.chapter, lastRead.verse)}
          className="p-4 rounded-2xl bg-gradient-to-r from-[#291B24] via-[#21151E] to-[#291B24] border border-[#D4AF37]/50 hover:border-[#D4AF37] cursor-pointer transition-all shadow-lg flex items-center justify-between group"
        >
          <div className="flex items-center space-x-3.5">
            <div className="p-3 rounded-xl bg-[#D4AF37] text-black shadow-md group-hover:scale-105 transition-transform">
              <RotateCcw className="w-5 h-5" />
            </div>
            <div>
              <span className="text-[11px] uppercase tracking-wider text-[#F3C649] font-bold block">
                Reprendre la lecture
              </span>
              <h3 className="text-sm sm:text-base font-bold font-serif text-[#FFE89C]">
                {lastRead.bookName} — Chapitre {lastRead.chapter}
              </h3>
            </div>
          </div>

          <div className="flex items-center space-x-1 text-xs text-[#F3C649] font-bold">
            <span className="hidden sm:inline">Continuer</span>
            <ChevronRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
          </div>
        </div>
      )}

      {/* Main Feature Cards Grid */}
      <div className="space-y-3">
        <h2
          className={`text-sm font-bold font-serif ${
            isLight ? 'text-amber-900' : 'text-[#FFE89C]'
          }`}
        >
          Modules Principaux
        </h2>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
          {mainModules.map((mod) => {
            const Icon = mod.icon;

            return (
              <div
                key={mod.id}
                onClick={() => onSelectTab(mod.id)}
                className="p-4 rounded-2xl bg-[#181016] border border-[#D4AF37]/30 hover:border-[#D4AF37] hover:bg-[#221620] cursor-pointer transition-all group shadow-md space-y-2.5 flex flex-col justify-between"
              >
                <div className="space-y-2.5">
                  <div className="p-2.5 rounded-xl bg-[#291B24] border border-[#D4AF37]/30 text-[#F3C649] w-fit group-hover:scale-105 transition-transform">
                    <Icon className="w-5 h-5" />
                  </div>

                  <div>
                    <h3 className="text-base font-extrabold font-serif text-[#FFE89C] group-hover:text-white">
                      {mod.title}
                    </h3>
                    <p className="text-xs text-amber-200/80 font-medium">{mod.subtitle}</p>
                    <p className="text-xs text-amber-300/60 mt-1 line-clamp-2">{mod.desc}</p>
                  </div>
                </div>

                <div className="flex items-center justify-end text-xs text-[#F3C649] font-bold pt-1">
                  <span>Ouvrir</span>
                  <ChevronRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Secondary Shortcut Grid */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
        {secondaryModules.map((sec) => {
          const Icon = sec.icon;

          return (
            <button
              key={sec.id}
              onClick={() => onSelectTab(sec.id)}
              className="p-3.5 rounded-xl bg-[#181016] border border-[#D4AF37]/20 hover:border-[#D4AF37] hover:bg-[#221620] transition-all text-center space-y-1.5 group min-h-[68px]"
            >
              <Icon className="w-5 h-5 mx-auto text-[#F3C649] group-hover:scale-110 transition-transform" />
              <div className="text-xs font-bold text-amber-100 font-serif truncate">{sec.title}</div>
            </button>
          );
        })}
      </div>

      {/* Scripture Pillars on Logo */}
      <div className="bg-[#181016] p-5 rounded-2xl border border-[#D4AF37]/30 space-y-3">
        <h3 className="text-xs font-bold font-serif text-[#FFE89C] uppercase tracking-wider">
          Écritures Clés de l'Écusson Guilgal
        </h3>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
          {FEATURED_VERSES.slice(0, 3).map((v, i) => (
            <button
              key={i}
              onClick={() => onNavigateToVerse(v.bookId, v.chapter, v.verse)}
              className="p-3 rounded-xl bg-[#120B0F] border border-[#D4AF37]/20 hover:border-[#D4AF37]/60 space-y-1 text-left transition-colors"
            >
              <span className="text-[11px] font-bold font-mono text-[#F3C649] block">
                {v.bookName} {v.chapter}:{v.verse}
              </span>
              <p className="text-xs font-serif italic text-amber-200/90 leading-snug line-clamp-3">
                « {v.text} »
              </p>
            </button>
          ))}
        </div>
      </div>
    </div>
  );
};
