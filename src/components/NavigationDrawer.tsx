import React from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
  BookOpen,
  Music,
  FileText,
  Star,
  Search,
  History,
  Info,
  Settings,
  X,
  Home,
  ChevronRight,
  ShieldCheck
} from 'lucide-react';
import { AppTab } from '../types';
import { GuilgalLogo } from './GuilgalLogo';

interface NavigationDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  currentTab: AppTab;
  onSelectTab: (tab: AppTab) => void;
}

export const NavigationDrawer: React.FC<NavigationDrawerProps> = ({
  isOpen,
  onClose,
  currentTab,
  onSelectTab
}) => {
  const menuItems = [
    { id: 'home' as AppTab, label: 'Accueil', icon: Home, meta: 'Guilgal' },
    { id: 'bible' as AppTab, label: 'Sainte Bible', icon: BookOpen, meta: '66 Livres' },
    { id: 'hymns' as AppTab, label: 'Recueil de cantiques', icon: Music, meta: 'Cantiques' },
    { id: 'brochures' as AppTab, label: 'Brochures', icon: FileText, meta: 'Bibliothèque' },
    { id: 'favorites' as AppTab, label: 'Favoris', icon: Star, meta: 'Sauvegardés' },
    { id: 'search' as AppTab, label: 'Recherche', icon: Search, meta: 'Globale' },
    { id: 'history' as AppTab, label: 'Historique', icon: History, meta: 'Récents' },
    { id: 'about' as AppTab, label: 'À propos', icon: Info, meta: 'Contact' },
    { id: 'settings' as AppTab, label: 'Paramètres', icon: Settings, meta: 'Affichage' }
  ];

  const handleItemClick = (tab: AppTab) => {
    onSelectTab(tab);
    onClose();
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm"
          />

          <motion.div
            initial={{ x: '-100%' }}
            animate={{ x: 0 }}
            exit={{ x: '-100%' }}
            transition={{ type: 'spring', damping: 25, stiffness: 220 }}
            className="fixed top-0 left-0 bottom-0 z-50 w-full max-w-xs bg-gradient-to-b from-[#191016] via-[#120B0F] to-[#0A0608] text-white border-r border-[#D4AF37]/40 shadow-2xl flex flex-col justify-between overflow-y-auto"
          >
            <div>
              <div className="p-5 border-b border-[#D4AF37]/20 flex items-center justify-between bg-gradient-to-r from-[#241720] to-[#170E14]">
                <div className="flex items-center space-x-3">
                  <GuilgalLogo size={42} />
                  <div>
                    <h2 className="text-base font-extrabold font-serif text-transparent bg-clip-text bg-gradient-to-r from-[#FFE89C] to-[#F3C649]">
                      GUILGAL TABERNACLE
                    </h2>
                    <p className="text-[11px] text-amber-200/70 font-medium">RDC - LUBUMBASHI</p>
                  </div>
                </div>

                <button
                  onClick={onClose}
                  className="p-2 rounded-full text-amber-200/80 hover:text-white hover:bg-white/10 active:scale-95 transition-all"
                  aria-label="Fermer le menu"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              <div className="mx-4 mt-4 px-3 py-2 bg-[#261A22] rounded-xl border border-[#D4AF37]/30 flex items-center space-x-2 text-xs text-amber-200">
                <ShieldCheck className="w-4 h-4 text-[#F3C649] shrink-0" />
                <span>Base Officielle Vérifiée</span>
              </div>

              <nav className="p-3 space-y-1.5 mt-2">
                {menuItems.map((item) => {
                  const Icon = item.icon;
                  const isActive = currentTab === item.id;

                  return (
                    <button
                      key={item.id}
                      onClick={() => handleItemClick(item.id)}
                      className={`w-full flex items-center justify-between px-3.5 py-3 rounded-xl text-sm font-medium transition-all ${
                        isActive
                          ? 'bg-gradient-to-r from-[#D4AF37] to-[#C59B27] text-black font-bold shadow-lg shadow-[#D4AF37]/20'
                          : 'text-amber-100/90 hover:bg-[#2A1C25] hover:text-white'
                      }`}
                    >
                      <div className="flex items-center space-x-3">
                        <Icon className={`w-5 h-5 ${isActive ? 'text-black' : 'text-[#F3C649]'}`} />
                        <span>{item.label}</span>
                      </div>

                      <div className="flex items-center space-x-1.5">
                        <span
                          className={`text-[11px] ${
                            isActive ? 'text-black/75 font-bold' : 'text-amber-300/65'
                          }`}
                        >
                          {item.meta}
                        </span>
                        <ChevronRight
                          className={`w-4 h-4 ${isActive ? 'text-black' : 'text-amber-400/50'}`}
                        />
                      </div>
                    </button>
                  );
                })}
              </nav>
            </div>

            <div className="p-4 border-t border-[#D4AF37]/20 bg-[#120B0F]/90 text-center space-y-1.5">
              <p className="text-xs text-amber-200/80 font-serif italic">
                « Jésus-Christ est le même hier, aujourd'hui, et éternellement. »
              </p>
              <div className="text-[10px] text-amber-300/60 font-mono">
                Développé par Michel OTSHUDIKELE NDJUDI
              </div>
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
};

interface BottomNavProps {
  currentTab: AppTab;
  onSelectTab: (tab: AppTab) => void;
}

export const BottomNavBar: React.FC<BottomNavProps> = ({ currentTab, onSelectTab }) => {
  const tabs = [
    { id: 'home' as AppTab, label: 'Accueil', icon: Home },
    { id: 'bible' as AppTab, label: 'Bible', icon: BookOpen },
    { id: 'hymns' as AppTab, label: 'Cantiques', icon: Music },
    { id: 'brochures' as AppTab, label: 'Brochures', icon: FileText },
    { id: 'search' as AppTab, label: 'Recherche', icon: Search }
  ];

  return (
    <nav className="fixed bottom-0 left-0 right-0 z-40 bg-gradient-to-t from-[#140C11] via-[#1A1017] to-[#140C11] text-white border-t border-[#D4AF37]/30 shadow-2xl backdrop-blur-lg sm:hidden">
      <div className="flex justify-around items-center h-16 px-1">
        {tabs.map((tab) => {
          const Icon = tab.icon;
          const isActive = currentTab === tab.id;

          return (
            <button
              key={tab.id}
              onClick={() => onSelectTab(tab.id)}
              className={`flex flex-col items-center justify-center flex-1 h-full transition-all relative ${
                isActive ? 'text-[#F3C649]' : 'text-amber-200/60 hover:text-amber-100'
              }`}
            >
              {isActive && (
                <div className="absolute top-0 w-8 h-1 bg-[#F3C649] rounded-b-full" />
              )}
              <Icon className={`w-5 h-5 mb-1 transition-transform ${isActive ? 'scale-110' : ''}`} />
              <span
                className={`text-[10px] tracking-tight ${
                  isActive ? 'font-bold text-[#FFE89C]' : 'font-normal'
                }`}
              >
                {tab.label}
              </span>
            </button>
          );
        })}
      </div>
    </nav>
  );
};
