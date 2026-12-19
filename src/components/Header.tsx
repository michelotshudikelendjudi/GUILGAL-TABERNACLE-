import React from 'react';
import { Menu, Search, Moon, Sun, Star } from 'lucide-react';
import { AppTab, ThemeMode } from '../types';
import { GuilgalLogo } from './GuilgalLogo';

interface HeaderProps {
  currentTab: AppTab;
  onOpenMenu: () => void;
  onSelectTab: (tab: AppTab) => void;
  theme: ThemeMode;
  onToggleTheme: () => void;
  subtitle?: string;
}

export const Header: React.FC<HeaderProps> = ({
  currentTab,
  onOpenMenu,
  onSelectTab,
  theme,
  onToggleTheme,
  subtitle
}) => {
  const getTabTitle = () => {
    switch (currentTab) {
      case 'home':
        return 'GUILGAL TABERNACLE';
      case 'bible':
        return 'Sainte Bible';
      case 'hymns':
        return 'Recueil de Cantiques';
      case 'brochures':
        return 'Brochures & Sermons';
      case 'favorites':
        return 'Mes Favoris';
      case 'search':
        return 'Recherche Globale';
      case 'history':
        return 'Historique de Lecture';
      case 'about':
        return 'À Propos';
      case 'settings':
        return 'Paramètres';
      default:
        return 'GUILGAL TABERNACLE';
    }
  };

  return (
    <header className="sticky top-0 z-40 bg-gradient-to-r from-[#170F14] via-[#21151D] to-[#170F14] text-white border-b border-[#D4AF37]/30 shadow-lg backdrop-blur-md">
      <div className="max-w-6xl mx-auto px-3 py-2 flex items-center justify-between">
        <div className="flex items-center space-x-2 sm:space-x-3">
          <button
            onClick={onOpenMenu}
            className="min-w-[44px] min-h-[44px] flex items-center justify-center rounded-xl text-amber-200 hover:text-white hover:bg-[#D4AF37]/20 active:scale-95 transition-all focus:outline-none focus:ring-2 focus:ring-[#D4AF37]"
            title="Ouvrir le menu principal"
            aria-label="Ouvrir le menu"
          >
            <Menu className="w-6 h-6" />
          </button>

          <button
            onClick={() => onSelectTab('home')}
            className="flex items-center space-x-2 text-left group focus:outline-none"
          >
            <div className="relative group-hover:scale-105 transition-transform">
              <GuilgalLogo size={36} showShimmer={false} />
            </div>
            <div className="hidden xs:block">
              <h1 className="text-sm font-bold tracking-wide font-serif text-transparent bg-clip-text bg-gradient-to-r from-[#FFE89C] to-[#F3C649] whitespace-nowrap">
                {getTabTitle()}
              </h1>
              <p className="text-[10px] text-amber-200/70 truncate max-w-[150px] sm:max-w-xs">
                {subtitle || 'RDC - Lubumbashi'}
              </p>
            </div>
          </button>
        </div>

        <div className="block xs:hidden text-center flex-1 mx-2 truncate">
          <span className="text-xs font-bold font-serif text-[#FFE89C] truncate block">
            {getTabTitle()}
          </span>
        </div>

        <div className="flex items-center space-x-1 sm:space-x-2">
          <button
            onClick={() => onSelectTab('search')}
            className={`min-w-[40px] min-h-[40px] flex items-center justify-center rounded-xl transition-all ${
              currentTab === 'search'
                ? 'bg-[#D4AF37] text-black font-bold shadow'
                : 'text-amber-200 hover:bg-[#D4AF37]/20 hover:text-white'
            }`}
            title="Recherche instantanée"
            aria-label="Recherche"
          >
            <Search className="w-5 h-5" />
          </button>

          <button
            onClick={() => onSelectTab('favorites')}
            className={`min-w-[40px] min-h-[40px] flex items-center justify-center rounded-xl transition-all ${
              currentTab === 'favorites'
                ? 'bg-[#D4AF37] text-black font-bold shadow'
                : 'text-amber-200 hover:bg-[#D4AF37]/20 hover:text-white'
            }`}
            title="Voir les favoris"
            aria-label="Favoris"
          >
            <Star className="w-5 h-5" />
          </button>

          <button
            onClick={onToggleTheme}
            className="min-w-[40px] min-h-[40px] flex items-center justify-center rounded-xl text-amber-200 hover:bg-[#D4AF37]/20 hover:text-white transition-all"
            title="Changer de thème"
            aria-label="Changer de thème"
          >
            {theme === 'light' ? (
              <Moon className="w-5 h-5 text-amber-400" />
            ) : (
              <Sun className="w-5 h-5 text-amber-300" />
            )}
          </button>
        </div>
      </div>
    </header>
  );
};
