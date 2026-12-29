import {
  FavoriteItem,
  HistoryItem,
  ReadingPosition,
  AppSettings,
  ReadMarksState,
  ThemeMode,
  FontSize,
  FontFamily,
  LineSpacing,
  TextAlign
} from '../types';

const STORAGE_KEYS = {
  FAVORITES: 'guilgal_favorites_v1',
  HISTORY: 'guilgal_history_v1',
  READING_POS: 'guilgal_reading_position_v1',
  SETTINGS: 'guilgal_settings_v1',
  READ_MARKS: 'guilgal_read_marks_v1'
};

export const DEFAULT_SETTINGS: AppSettings = {
  theme: 'dark-gold',
  fontSize: 'base',
  fontFamily: 'serif',
  lineSpacing: 'normal',
  textAlign: 'justify',
  showVerseNumbers: true,
  autoSaveReadingState: true
};

const TEXT_ALIGN_MIGRATION_KEY = 'guilgal_text_align_justify_v1';

const VALID_THEMES = new Set<ThemeMode>(['dark-gold', 'dark', 'light']);
const VALID_FONT_SIZES = new Set<FontSize>(['xs', 'sm', 'base', 'lg', 'xl', '2xl']);
const VALID_FONT_FAMILIES = new Set<FontFamily>(['serif', 'sans', 'cinzel', 'times', 'mono']);
const VALID_LINE_SPACINGS = new Set<LineSpacing>(['compact', 'normal', 'relaxed']);
const VALID_TEXT_ALIGNS = new Set<TextAlign>(['left', 'center', 'justify']);

const EMPTY_READ_MARKS: ReadMarksState = {
  verses: [],
  hymnSections: [],
  hymnsCompleted: [],
  brochureParagraphs: [],
  brochuresCompleted: []
};

// FAVORITES
export function getFavorites(): FavoriteItem[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.FAVORITES);
    if (!raw) return [];
    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed.filter(
      (item): item is FavoriteItem =>
        Boolean(item) &&
        typeof item === 'object' &&
        typeof item.id === 'string' &&
        typeof item.title === 'string' &&
        typeof item.subtitle === 'string' &&
        typeof item.content === 'string'
    );
  } catch {
    return [];
  }
}

export function saveFavorite(item: Omit<FavoriteItem, 'id' | 'addedAt'>): FavoriteItem {
  const favorites = getFavorites();
  const ref = item.referenceData || {};
  const id = `${item.type}_${ref.bookId || ref.id || ''}_${ref.chapter || ''}_${ref.verse || ''}_${Date.now()}`;

  const existingIdx = favorites.findIndex(
    (f) => f.type === item.type && f.title === item.title && f.subtitle === item.subtitle
  );

  if (existingIdx !== -1) {
    return favorites[existingIdx];
  }

  const newItem: FavoriteItem = {
    ...item,
    id,
    addedAt: Date.now()
  };

  favorites.unshift(newItem);
  try {
    localStorage.setItem(STORAGE_KEYS.FAVORITES, JSON.stringify(favorites));
  } catch {
    // Storage quota full
  }
  return newItem;
}

export function removeFavorite(id: string): FavoriteItem[] {
  const favorites = getFavorites().filter((f) => f.id !== id);
  try {
    localStorage.setItem(STORAGE_KEYS.FAVORITES, JSON.stringify(favorites));
  } catch {
    // Ignore storage error
  }
  return favorites;
}

export function removeFavoriteByRef(title: string, subtitle: string): FavoriteItem[] {
  const favorites = getFavorites().filter((f) => !(f.title === title && f.subtitle === subtitle));
  try {
    localStorage.setItem(STORAGE_KEYS.FAVORITES, JSON.stringify(favorites));
  } catch {
    // Ignore storage error
  }
  return favorites;
}

export function isFavorite(title: string, subtitle: string): boolean {
  const favorites = getFavorites();
  return favorites.some((f) => f.title === title && f.subtitle === subtitle);
}

// HISTORY
export function getHistory(): HistoryItem[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.HISTORY);
    if (!raw) return [];
    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed.filter(
      (item): item is HistoryItem =>
        Boolean(item) &&
        typeof item === 'object' &&
        typeof item.id === 'string' &&
        typeof item.title === 'string' &&
        typeof item.subtitle === 'string'
    );
  } catch {
    return [];
  }
}

export function addToHistory(item: Omit<HistoryItem, 'id' | 'timestamp'>): void {
  let history = getHistory();
  history = history.filter((h) => h.title !== item.title || h.subtitle !== item.subtitle);

  const newItem: HistoryItem = {
    ...item,
    id: `hist_${Date.now()}_${Math.random().toString(36).substring(2, 6)}`,
    timestamp: Date.now()
  };

  history.unshift(newItem);
  if (history.length > 50) {
    history = history.slice(0, 50);
  }

  try {
    localStorage.setItem(STORAGE_KEYS.HISTORY, JSON.stringify(history));
  } catch {
    // Ignore storage error
  }
}

export function clearHistory(): void {
  try {
    localStorage.removeItem(STORAGE_KEYS.HISTORY);
  } catch {
    // Ignore storage error
  }
}

// READING POSITION
export function getReadingPosition(): ReadingPosition {
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.READING_POS);
    if (raw) {
      const parsed: unknown = JSON.parse(raw);
      if (
        parsed &&
        typeof parsed === 'object' &&
        typeof (parsed as ReadingPosition).bookId === 'string' &&
        typeof (parsed as ReadingPosition).bookName === 'string' &&
        typeof (parsed as ReadingPosition).chapter === 'number'
      ) {
        return {
          ...(parsed as ReadingPosition),
          chapter: Math.max(1, (parsed as ReadingPosition).chapter || 1),
          verse: Math.max(1, (parsed as ReadingPosition).verse || 1)
        };
      }
    }
  } catch {
    // Fallback below
  }
  return {
    bookId: 'gen',
    bookName: 'Genèse',
    chapter: 1,
    verse: 1,
    timestamp: Date.now()
  };
}

export function saveReadingPosition(pos: Omit<ReadingPosition, 'timestamp'>): void {
  const data: ReadingPosition = { ...pos, timestamp: Date.now() };
  try {
    localStorage.setItem(STORAGE_KEYS.READING_POS, JSON.stringify(data));
  } catch {
    // Ignore storage error
  }
}

// SETTINGS
export function getAppSettings(): AppSettings {
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.SETTINGS);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (parsed && typeof parsed === 'object') {
        const shouldMigrateToJustify = !localStorage.getItem(TEXT_ALIGN_MIGRATION_KEY);
        const resolvedAlign: TextAlign = shouldMigrateToJustify
          ? 'justify'
          : VALID_TEXT_ALIGNS.has(parsed.textAlign)
          ? parsed.textAlign
          : DEFAULT_SETTINGS.textAlign;

        const next: AppSettings = {
          theme: VALID_THEMES.has(parsed.theme) ? parsed.theme : DEFAULT_SETTINGS.theme,
          fontSize: VALID_FONT_SIZES.has(parsed.fontSize) ? parsed.fontSize : DEFAULT_SETTINGS.fontSize,
          fontFamily: VALID_FONT_FAMILIES.has(parsed.fontFamily)
            ? parsed.fontFamily
            : DEFAULT_SETTINGS.fontFamily,
          lineSpacing: VALID_LINE_SPACINGS.has(parsed.lineSpacing)
            ? parsed.lineSpacing
            : DEFAULT_SETTINGS.lineSpacing,
          textAlign: resolvedAlign,
          showVerseNumbers:
            typeof parsed.showVerseNumbers === 'boolean'
              ? parsed.showVerseNumbers
              : DEFAULT_SETTINGS.showVerseNumbers,
          autoSaveReadingState:
            typeof parsed.autoSaveReadingState === 'boolean'
              ? parsed.autoSaveReadingState
              : DEFAULT_SETTINGS.autoSaveReadingState
        };

        if (shouldMigrateToJustify) {
          localStorage.setItem(TEXT_ALIGN_MIGRATION_KEY, '1');
          localStorage.setItem(STORAGE_KEYS.SETTINGS, JSON.stringify(next));
        }

        return next;
      }
    }
    localStorage.setItem(TEXT_ALIGN_MIGRATION_KEY, '1');
  } catch {
    // Fallback below
  }
  return DEFAULT_SETTINGS;
}

export function saveAppSettings(settings: Partial<AppSettings>): AppSettings {
  const current = getAppSettings();
  const updated: AppSettings = {
    theme: settings.theme && VALID_THEMES.has(settings.theme) ? settings.theme : current.theme,
    fontSize:
      settings.fontSize && VALID_FONT_SIZES.has(settings.fontSize) ? settings.fontSize : current.fontSize,
    fontFamily:
      settings.fontFamily && VALID_FONT_FAMILIES.has(settings.fontFamily)
        ? settings.fontFamily
        : current.fontFamily,
    lineSpacing:
      settings.lineSpacing && VALID_LINE_SPACINGS.has(settings.lineSpacing)
        ? settings.lineSpacing
        : current.lineSpacing,
    textAlign:
      settings.textAlign && VALID_TEXT_ALIGNS.has(settings.textAlign)
        ? settings.textAlign
        : current.textAlign,
    showVerseNumbers:
      typeof settings.showVerseNumbers === 'boolean'
        ? settings.showVerseNumbers
        : current.showVerseNumbers,
    autoSaveReadingState:
      typeof settings.autoSaveReadingState === 'boolean'
        ? settings.autoSaveReadingState
        : current.autoSaveReadingState
  };
  try {
    localStorage.setItem(STORAGE_KEYS.SETTINGS, JSON.stringify(updated));
  } catch {
    // Ignore storage error
  }
  return updated;
}

// READ MARKS (UNDERLINE TO MARK ALREADY READ)
function sanitizeStringArray(arr: unknown): string[] {
  if (!Array.isArray(arr)) return [];
  return Array.from(new Set(arr.filter((v): v is string => typeof v === 'string' && v.length > 0 && v.length <= 160)));
}

export function getReadMarks(): ReadMarksState {
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.READ_MARKS);
    if (!raw) return { ...EMPTY_READ_MARKS };
    const parsed = JSON.parse(raw);
    if (!parsed || typeof parsed !== 'object') return { ...EMPTY_READ_MARKS };
    return {
      verses: sanitizeStringArray(parsed.verses),
      hymnSections: sanitizeStringArray(parsed.hymnSections),
      hymnsCompleted: sanitizeStringArray(parsed.hymnsCompleted),
      brochureParagraphs: sanitizeStringArray(parsed.brochureParagraphs),
      brochuresCompleted: sanitizeStringArray(parsed.brochuresCompleted)
    };
  } catch {
    return { ...EMPTY_READ_MARKS };
  }
}

function persistReadMarks(next: ReadMarksState): ReadMarksState {
  try {
    localStorage.setItem(STORAGE_KEYS.READ_MARKS, JSON.stringify(next));
  } catch {
    // Ignore storage error
  }
  return next;
}

export function verseMarkKey(bookId: string, chapter: number, verse: number): string {
  return `${bookId}:${chapter}:${verse}`;
}

export function toggleVerseReadMark(bookId: string, chapter: number, verse: number): ReadMarksState {
  const current = getReadMarks();
  const key = verseMarkKey(bookId, chapter, verse);
  const exists = current.verses.includes(key);
  const verses = exists ? current.verses.filter((k) => k !== key) : [...current.verses, key];
  return persistReadMarks({ ...current, verses });
}

export function markChapterVersesRead(
  bookId: string,
  chapter: number,
  verseNums: number[],
  markAsRead: boolean
): ReadMarksState {
  const current = getReadMarks();
  const keys = new Set(verseNums.map((v) => verseMarkKey(bookId, chapter, v)));
  const remaining = current.verses.filter((k) => !keys.has(k));
  const verses = markAsRead ? [...remaining, ...Array.from(keys)] : remaining;
  return persistReadMarks({ ...current, verses });
}

export function hymnSectionMarkKey(songId: string, sectionIdx: number): string {
  return `${songId}::sec_${sectionIdx}`;
}

export function toggleHymnSectionReadMark(songId: string, sectionIdx: number): ReadMarksState {
  const current = getReadMarks();
  const key = hymnSectionMarkKey(songId, sectionIdx);
  const exists = current.hymnSections.includes(key);
  const hymnSections = exists
    ? current.hymnSections.filter((k) => k !== key)
    : [...current.hymnSections, key];
  return persistReadMarks({ ...current, hymnSections });
}

export function toggleHymnCompletedMark(songId: string, totalSections = 0): ReadMarksState {
  const current = getReadMarks();
  const exists = current.hymnsCompleted.includes(songId);
  const hymnsCompleted = exists
    ? current.hymnsCompleted.filter((id) => id !== songId)
    : [...current.hymnsCompleted, songId];

  const sectionKeys = Array.from({ length: totalSections }, (_, idx) => hymnSectionMarkKey(songId, idx));
  const sectionSet = new Set(sectionKeys);
  const filteredSections = current.hymnSections.filter((k) => !sectionSet.has(k));
  const hymnSections = exists ? filteredSections : [...filteredSections, ...sectionKeys];

  return persistReadMarks({ ...current, hymnsCompleted, hymnSections });
}

export function brochureParagraphMarkKey(brochureId: string, paragraphNum: number): string {
  return `${brochureId}::p_${paragraphNum}`;
}

export function toggleBrochureParagraphReadMark(
  brochureId: string,
  paragraphNum: number
): ReadMarksState {
  const current = getReadMarks();
  const key = brochureParagraphMarkKey(brochureId, paragraphNum);
  const exists = current.brochureParagraphs.includes(key);
  const brochureParagraphs = exists
    ? current.brochureParagraphs.filter((k) => k !== key)
    : [...current.brochureParagraphs, key];
  return persistReadMarks({ ...current, brochureParagraphs });
}

export function toggleBrochureCompletedMark(brochureId: string): ReadMarksState {
  const current = getReadMarks();
  const exists = current.brochuresCompleted.includes(brochureId);
  const brochuresCompleted = exists
    ? current.brochuresCompleted.filter((id) => id !== brochureId)
    : [...current.brochuresCompleted, brochureId];
  return persistReadMarks({ ...current, brochuresCompleted });
}

export function clearAllReadMarks(): ReadMarksState {
  return persistReadMarks({ ...EMPTY_READ_MARKS });
}
