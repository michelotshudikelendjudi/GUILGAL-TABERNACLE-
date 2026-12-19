import React, { useState, useEffect } from 'react';
import {
  AppTab,
  AppSettings,
  ThemeMode,
  BibleNavigationTarget,
  SongNavigationTarget,
  Brochure,
  BrochureCatalogItem,
  Song
} from './types';
import { getAppSettings, saveAppSettings } from './utils/storage';
import { loadFullBible } from './data/bibleData';
import { preloadAllBrochuresDatabase } from './data/brochuresData';
import { SplashScreen } from './components/SplashScreen';
import { Header } from './components/Header';
import { NavigationDrawer, BottomNavBar } from './components/NavigationDrawer';
import { HomeView } from './components/HomeView';
import { BibleView } from './components/BibleView';
import { HymnsView } from './components/HymnsView';
import { BrochuresView } from './components/BrochuresView';
import { FavoritesView } from './components/FavoritesView';
import { SearchView } from './components/SearchView';
import { HistoryView } from './components/HistoryView';
import { AboutView } from './components/AboutView';
import { SettingsView } from './components/SettingsView';
import { VerseShareModal } from './components/VerseShareModal';

export default function App() {
  const [showSplash, setShowSplash] = useState(true);
  const [currentTab, setCurrentTab] = useState<AppTab>('home');
  const [isDrawerOpen, setIsDrawerOpen] = useState(false);
  const [settings, setSettings] = useState<AppSettings>(getAppSettings());
  const [shareData, setShareData] = useState<any | null>(null);

  const [bibleNavTarget, setBibleNavTarget] = useState<BibleNavigationTarget | null>(null);
  const [songNavTarget, setSongNavTarget] = useState<SongNavigationTarget | null>(null);
  const [brochureTarget, setBrochureTarget] = useState<Brochure | null>(null);
  const [brochureCatalogTarget, setBrochureCatalogTarget] = useState<{
    item: BrochureCatalogItem;
    nonce: number;
  } | null>(null);

  // Preload full Louis Segond 1910 Bible & internal brochures database into IndexedDB on startup
  useEffect(() => {
    loadFullBible().catch((err) => {
      console.warn('Preload full Bible deferred:', err);
    });
    preloadAllBrochuresDatabase().catch((err) => {
      console.warn('Preload brochures database deferred:', err);
    });
  }, []);

  const getThemeBgClass = () => {
    switch (settings.theme) {
      case 'light':
        return 'bg-amber-50 text-slate-900';
      case 'dark':
        return 'bg-[#0A0A0A] text-slate-100';
      case 'dark-gold':
      default:
        return 'bg-gradient-to-b from-[#120B0F] via-[#0A0608] to-[#120B0F] text-amber-50';
    }
  };

  const handleSelectTab = (tab: AppTab) => {
    setBibleNavTarget(null);
    setSongNavTarget(null);
    setBrochureTarget(null);
    setBrochureCatalogTarget(null);
    setCurrentTab(tab);
  };

  const handleToggleTheme = () => {
    const nextTheme: ThemeMode = settings.theme === 'light' ? 'dark-gold' : 'light';
    const updated = saveAppSettings({ theme: nextTheme });
    setSettings(updated);
  };

  const handleNavigateToVerse = (bookId: string, chapter: number, verse?: number) => {
    setBibleNavTarget({
      bookId,
      chapter: chapter || 1,
      verse,
      nonce: Date.now()
    });
    setCurrentTab('bible');
  };

  const handleNavigateToSong = (song: Song) => {
    setSongNavTarget({
      song,
      nonce: Date.now()
    });
    setCurrentTab('hymns');
  };

  const handleNavigateToBrochure = (brochure: Brochure) => {
    setBrochureCatalogTarget(null);
    setBrochureTarget(brochure);
    setCurrentTab('brochures');
  };

  const handleSearchOrHistoryClick = (type: 'verse' | 'song' | 'brochure', data: any) => {
    if (type === 'verse') {
      handleNavigateToVerse(data.bookId, data.chapter || 1, data.verse);
    } else if (type === 'song') {
      handleNavigateToSong(data);
    } else if (type === 'brochure') {
      if (data?.catalogItem) {
        setBrochureTarget(null);
        setBrochureCatalogTarget({ item: data.catalogItem, nonce: Date.now() });
        setCurrentTab('brochures');
      } else {
        handleNavigateToBrochure(data);
      }
    }
  };

  if (showSplash) {
    return <SplashScreen onComplete={() => setShowSplash(false)} />;
  }

  return (
    <div className={`min-h-screen flex flex-col font-sans transition-colors duration-300 ${getThemeBgClass()}`}>
      <Header
        currentTab={currentTab}
        onOpenMenu={() => setIsDrawerOpen(true)}
        onSelectTab={handleSelectTab}
        theme={settings.theme}
        onToggleTheme={handleToggleTheme}
      />

      <NavigationDrawer
        isOpen={isDrawerOpen}
        onClose={() => setIsDrawerOpen(false)}
        currentTab={currentTab}
        onSelectTab={handleSelectTab}
      />

      <main className="flex-1 pb-20 sm:pb-8">
        {currentTab === 'home' && (
          <HomeView
            onSelectTab={handleSelectTab}
            onNavigateToVerse={handleNavigateToVerse}
            theme={settings.theme}
          />
        )}

        {currentTab === 'bible' && (
          <BibleView
            onShareItem={(data) => setShareData(data)}
            settings={settings}
            onUpdateSettings={(newSettings) => setSettings(newSettings)}
            navigationTarget={bibleNavTarget}
          />
        )}

        {currentTab === 'hymns' && (
          <HymnsView
            onShareItem={(data) => setShareData(data)}
            settings={settings}
            onUpdateSettings={(newSettings) => setSettings(newSettings)}
            navigationTarget={songNavTarget}
          />
        )}

        {currentTab === 'brochures' && (
          <BrochuresView
            onShareItem={(data) => setShareData(data)}
            settings={settings}
            onUpdateSettings={(newSettings) => setSettings(newSettings)}
            selectedBrochureTarget={brochureTarget}
            selectedCatalogTarget={brochureCatalogTarget}
          />
        )}

        {currentTab === 'favorites' && (
          <FavoritesView
            onShareItem={(data) => setShareData(data)}
            onNavigateToVerse={handleNavigateToVerse}
            onNavigateToSong={handleNavigateToSong}
            onNavigateToBrochure={handleNavigateToBrochure}
          />
        )}

        {currentTab === 'search' && (
          <SearchView onSelectResult={handleSearchOrHistoryClick} theme={settings.theme} />
        )}

        {currentTab === 'history' && (
          <HistoryView onSelectItem={handleSearchOrHistoryClick} />
        )}

        {currentTab === 'about' && <AboutView theme={settings.theme} />}

        {currentTab === 'settings' && (
          <SettingsView
            settings={settings}
            onUpdateSettings={(newSettings) => setSettings(newSettings)}
          />
        )}
      </main>

      <BottomNavBar
        currentTab={currentTab}
        onSelectTab={handleSelectTab}
      />

      <VerseShareModal
        isOpen={!!shareData}
        onClose={() => setShareData(null)}
        data={shareData}
      />
    </div>
  );
}
