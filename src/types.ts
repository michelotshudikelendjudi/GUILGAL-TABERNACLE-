export type Testament = 'OT' | 'NT';

export interface BibleBook {
  id: string;
  number: number;
  name: string;
  abbreviation: string;
  testament: Testament;
  chaptersCount: number;
  category:
    | 'Pentateuque'
    | 'Historique'
    | 'Poétique'
    | 'Prophètes'
    | 'Évangiles'
    | 'Actes'
    | 'Épîtres'
    | 'Apocalypse';
}

export interface Verse {
  bookId: string;
  bookName: string;
  bookAbbr: string;
  chapter: number;
  verse: number;
  text: string;
}

export interface ReadingPosition {
  bookId: string;
  bookName: string;
  chapter: number;
  verse: number;
  timestamp: number;
}

export interface BibleNavigationTarget {
  bookId: string;
  chapter: number;
  verse?: number;
  nonce: number;
}

export interface SongSection {
  kind: 'verse' | 'chorus' | 'note';
  label?: string;
  text: string;
}

export interface Song {
  id: string;
  songbookId: string;
  number: number;
  title: string;
  category?: string;
  author?: string;
  key?: string;
  chorus?: string;
  verses: string[];
  sections?: SongSection[];
  isCustom?: boolean;
}

export interface Songbook {
  id: string;
  name: string;
  shortName: string;
  description: string;
  count: number;
  isCustom?: boolean;
}

export interface SongNavigationTarget {
  song: Song;
  nonce: number;
}

export interface Brochure {
  id: string;
  title: string;
  author: string;
  date?: string;
  location?: string;
  duration?: string;
  category?: string;
  sourceUrl?: string;
  pdfUrl?: string;
  paragraphs: string[];
  addedAt: number;
  isCustom?: boolean;
}

export interface BrochureCatalogItem {
  id: string;
  code: string;
  year: string;
  title: string;
  author: string;
  location?: string;
  duration?: string;
  pdfUrl: string;
  fallbackUrl?: string;
}

export type FavoriteType = 'verse' | 'song' | 'brochure';

export interface FavoriteItem {
  id: string;
  type: FavoriteType;
  title: string;
  subtitle: string;
  content: string;
  referenceData: any;
  addedAt: number;
}

export interface HistoryItem {
  id: string;
  type: 'verse' | 'song' | 'brochure';
  title: string;
  subtitle: string;
  path: string;
  data: any;
  timestamp: number;
}

export type AppTab =
  | 'home'
  | 'bible'
  | 'hymns'
  | 'brochures'
  | 'favorites'
  | 'search'
  | 'history'
  | 'about'
  | 'settings';

export type ThemeMode = 'dark-gold' | 'dark' | 'light';

export type FontSize = 'xs' | 'sm' | 'base' | 'lg' | 'xl' | '2xl';

export type FontFamily = 'serif' | 'sans' | 'cinzel' | 'times' | 'mono';

export type LineSpacing = 'compact' | 'normal' | 'relaxed';

export type TextAlign = 'left' | 'center' | 'justify';

export interface AppSettings {
  theme: ThemeMode;
  fontSize: FontSize;
  fontFamily: FontFamily;
  lineSpacing: LineSpacing;
  textAlign: TextAlign;
  showVerseNumbers: boolean;
  autoSaveReadingState: boolean;
}

export interface ReadMarksState {
  verses: string[];
  hymnSections: string[];
  hymnsCompleted: string[];
  brochureParagraphs: string[];
  brochuresCompleted: string[];
}

export interface SearchResult {
  id: string;
  type: 'book' | 'verse' | 'song' | 'brochure';
  title: string;
  subtitle: string;
  snippet: string;
  data: any;
}
