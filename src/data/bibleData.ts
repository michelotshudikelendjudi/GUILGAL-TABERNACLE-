import { BibleBook, Testament, Verse } from '../types';
import { idbGet, idbSet, STORES } from '../utils/offlineDb';

export const BIBLE_BOOKS: BibleBook[] = [
  // Ancien Testament (39 livres)
  { id: 'gen', number: 1, name: 'Genèse', abbreviation: 'Gn', testament: 'OT', chaptersCount: 50, category: 'Pentateuque' },
  { id: 'exo', number: 2, name: 'Exode', abbreviation: 'Ex', testament: 'OT', chaptersCount: 40, category: 'Pentateuque' },
  { id: 'lev', number: 3, name: 'Lévitique', abbreviation: 'Lv', testament: 'OT', chaptersCount: 27, category: 'Pentateuque' },
  { id: 'num', number: 4, name: 'Nombres', abbreviation: 'Nb', testament: 'OT', chaptersCount: 36, category: 'Pentateuque' },
  { id: 'deu', number: 5, name: 'Deutéronome', abbreviation: 'Dt', testament: 'OT', chaptersCount: 34, category: 'Pentateuque' },
  { id: 'jos', number: 6, name: 'Josué', abbreviation: 'Jos', testament: 'OT', chaptersCount: 24, category: 'Historique' },
  { id: 'jdg', number: 7, name: 'Juges', abbreviation: 'Jg', testament: 'OT', chaptersCount: 21, category: 'Historique' },
  { id: 'rut', number: 8, name: 'Ruth', abbreviation: 'Rt', testament: 'OT', chaptersCount: 4, category: 'Historique' },
  { id: '1sa', number: 9, name: '1 Samuel', abbreviation: '1 S', testament: 'OT', chaptersCount: 31, category: 'Historique' },
  { id: '2sa', number: 10, name: '2 Samuel', abbreviation: '2 S', testament: 'OT', chaptersCount: 24, category: 'Historique' },
  { id: '1ki', number: 11, name: '1 Rois', abbreviation: '1 R', testament: 'OT', chaptersCount: 22, category: 'Historique' },
  { id: '2ki', number: 12, name: '2 Rois', abbreviation: '2 R', testament: 'OT', chaptersCount: 25, category: 'Historique' },
  { id: '1ch', number: 13, name: '1 Chroniques', abbreviation: '1 Ch', testament: 'OT', chaptersCount: 29, category: 'Historique' },
  { id: '2ch', number: 14, name: '2 Chroniques', abbreviation: '2 Ch', testament: 'OT', chaptersCount: 36, category: 'Historique' },
  { id: 'ezr', number: 15, name: 'Esdras', abbreviation: 'Esd', testament: 'OT', chaptersCount: 10, category: 'Historique' },
  { id: 'neh', number: 16, name: 'Néhémie', abbreviation: 'Ne', testament: 'OT', chaptersCount: 13, category: 'Historique' },
  { id: 'est', number: 17, name: 'Esther', abbreviation: 'Est', testament: 'OT', chaptersCount: 10, category: 'Historique' },
  { id: 'job', number: 18, name: 'Job', abbreviation: 'Jb', testament: 'OT', chaptersCount: 42, category: 'Poétique' },
  { id: 'psa', number: 19, name: 'Psaumes', abbreviation: 'Ps', testament: 'OT', chaptersCount: 150, category: 'Poétique' },
  { id: 'pro', number: 20, name: 'Proverbes', abbreviation: 'Pr', testament: 'OT', chaptersCount: 31, category: 'Poétique' },
  { id: 'ecc', number: 21, name: 'Ecclésiaste', abbreviation: 'Ec', testament: 'OT', chaptersCount: 12, category: 'Poétique' },
  { id: 'sng', number: 22, name: 'Cantique des Cantiques', abbreviation: 'Ct', testament: 'OT', chaptersCount: 8, category: 'Poétique' },
  { id: 'isa', number: 23, name: 'Ésaïe', abbreviation: 'És', testament: 'OT', chaptersCount: 66, category: 'Prophètes' },
  { id: 'jer', number: 24, name: 'Jérémie', abbreviation: 'Jr', testament: 'OT', chaptersCount: 52, category: 'Prophètes' },
  { id: 'lam', number: 25, name: 'Lamentations', abbreviation: 'La', testament: 'OT', chaptersCount: 5, category: 'Prophètes' },
  { id: 'ezk', number: 26, name: 'Ézéchiel', abbreviation: 'Éz', testament: 'OT', chaptersCount: 48, category: 'Prophètes' },
  { id: 'dan', number: 27, name: 'Daniel', abbreviation: 'Dn', testament: 'OT', chaptersCount: 12, category: 'Prophètes' },
  { id: 'hos', number: 28, name: 'Osée', abbreviation: 'Os', testament: 'OT', chaptersCount: 14, category: 'Prophètes' },
  { id: 'jol', number: 29, name: 'Joël', abbreviation: 'Jl', testament: 'OT', chaptersCount: 3, category: 'Prophètes' },
  { id: 'amo', number: 30, name: 'Amos', abbreviation: 'Am', testament: 'OT', chaptersCount: 9, category: 'Prophètes' },
  { id: 'oba', number: 31, name: 'Abdias', abbreviation: 'Abd', testament: 'OT', chaptersCount: 1, category: 'Prophètes' },
  { id: 'jon', number: 32, name: 'Jonas', abbreviation: 'Jon', testament: 'OT', chaptersCount: 4, category: 'Prophètes' },
  { id: 'mic', number: 33, name: 'Michée', abbreviation: 'Mi', testament: 'OT', chaptersCount: 7, category: 'Prophètes' },
  { id: 'nam', number: 34, name: 'Nahum', abbreviation: 'Na', testament: 'OT', chaptersCount: 3, category: 'Prophètes' },
  { id: 'hab', number: 35, name: 'Habacuc', abbreviation: 'Ha', testament: 'OT', chaptersCount: 3, category: 'Prophètes' },
  { id: 'zep', number: 36, name: 'Sophonie', abbreviation: 'So', testament: 'OT', chaptersCount: 3, category: 'Prophètes' },
  { id: 'hag', number: 37, name: 'Aggée', abbreviation: 'Ag', testament: 'OT', chaptersCount: 2, category: 'Prophètes' },
  { id: 'zec', number: 38, name: 'Zacharie', abbreviation: 'Za', testament: 'OT', chaptersCount: 14, category: 'Prophètes' },
  { id: 'mal', number: 39, name: 'Malachie', abbreviation: 'Ma', testament: 'OT', chaptersCount: 4, category: 'Prophètes' },

  // Nouveau Testament (27 livres)
  { id: 'mat', number: 40, name: 'Matthieu', abbreviation: 'Mt', testament: 'NT', chaptersCount: 28, category: 'Évangiles' },
  { id: 'mrk', number: 41, name: 'Marc', abbreviation: 'Mc', testament: 'NT', chaptersCount: 16, category: 'Évangiles' },
  { id: 'luk', number: 42, name: 'Luc', abbreviation: 'Lc', testament: 'NT', chaptersCount: 24, category: 'Évangiles' },
  { id: 'jhn', number: 43, name: 'Jean', abbreviation: 'Jn', testament: 'NT', chaptersCount: 21, category: 'Évangiles' },
  { id: 'act', number: 44, name: 'Actes des Apôtres', abbreviation: 'Ac', testament: 'NT', chaptersCount: 28, category: 'Actes' },
  { id: 'rom', number: 45, name: 'Romains', abbreviation: 'Rm', testament: 'NT', chaptersCount: 16, category: 'Épîtres' },
  { id: '1co', number: 46, name: '1 Corinthiens', abbreviation: '1 Co', testament: 'NT', chaptersCount: 16, category: 'Épîtres' },
  { id: '2co', number: 47, name: '2 Corinthiens', abbreviation: '2 Co', testament: 'NT', chaptersCount: 13, category: 'Épîtres' },
  { id: 'gal', number: 48, name: 'Galates', abbreviation: 'Ga', testament: 'NT', chaptersCount: 6, category: 'Épîtres' },
  { id: 'eph', number: 49, name: 'Éphésiens', abbreviation: 'Ép', testament: 'NT', chaptersCount: 6, category: 'Épîtres' },
  { id: 'php', number: 50, name: 'Philippiens', abbreviation: 'Ph', testament: 'NT', chaptersCount: 4, category: 'Épîtres' },
  { id: 'col', number: 51, name: 'Colossiens', abbreviation: 'Col', testament: 'NT', chaptersCount: 4, category: 'Épîtres' },
  { id: '1th', number: 52, name: '1 Thessaloniciens', abbreviation: '1 Th', testament: 'NT', chaptersCount: 5, category: 'Épîtres' },
  { id: '2th', number: 53, name: '2 Thessaloniciens', abbreviation: '2 Th', testament: 'NT', chaptersCount: 3, category: 'Épîtres' },
  { id: '1ti', number: 54, name: '1 Timothée', abbreviation: '1 Tm', testament: 'NT', chaptersCount: 6, category: 'Épîtres' },
  { id: '2ti', number: 55, name: '2 Timothée', abbreviation: '2 Tm', testament: 'NT', chaptersCount: 4, category: 'Épîtres' },
  { id: 'tit', number: 56, name: 'Tite', abbreviation: 'Tt', testament: 'NT', chaptersCount: 3, category: 'Épîtres' },
  { id: 'phm', number: 57, name: 'Philémon', abbreviation: 'Phm', testament: 'NT', chaptersCount: 1, category: 'Épîtres' },
  { id: 'heb', number: 58, name: 'Hébreux', abbreviation: 'Hb', testament: 'NT', chaptersCount: 13, category: 'Épîtres' },
  { id: 'jas', number: 59, name: 'Jacques', abbreviation: 'Jc', testament: 'NT', chaptersCount: 5, category: 'Épîtres' },
  { id: '1pe', number: 60, name: '1 Pierre', abbreviation: '1 P', testament: 'NT', chaptersCount: 5, category: 'Épîtres' },
  { id: '2pe', number: 61, name: '2 Pierre', abbreviation: '2 P', testament: 'NT', chaptersCount: 3, category: 'Épîtres' },
  { id: '1jn', number: 62, name: '1 Jean', abbreviation: '1 Jn', testament: 'NT', chaptersCount: 5, category: 'Épîtres' },
  { id: '2jn', number: 63, name: '2 Jean', abbreviation: '2 Jn', testament: 'NT', chaptersCount: 1, category: 'Épîtres' },
  { id: '3jn', number: 64, name: '3 Jean', abbreviation: '3 Jn', testament: 'NT', chaptersCount: 1, category: 'Épîtres' },
  { id: 'jud', number: 65, name: 'Jude', abbreviation: 'Jd', testament: 'NT', chaptersCount: 1, category: 'Épîtres' },
  { id: 'rev', number: 66, name: 'Apocalypse', abbreviation: 'Ap', testament: 'NT', chaptersCount: 22, category: 'Apocalypse' },
];

export const FEATURED_VERSES: Verse[] = [
  {
    bookId: 'heb',
    bookName: 'Hébreux',
    bookAbbr: 'Hb',
    chapter: 13,
    verse: 8,
    text: "Jésus Christ est le même hier, aujourd'hui, et éternellement."
  },
  {
    bookId: 'mal',
    bookName: 'Malachie',
    bookAbbr: 'Ma',
    chapter: 4,
    verse: 5,
    text: "Voici, je vous enverrai Élie, le prophète, Avant que le jour de l'Éternel arrive, Ce jour grand et redoutable."
  },
  {
    bookId: 'mal',
    bookName: 'Malachie',
    bookAbbr: 'Ma',
    chapter: 4,
    verse: 6,
    text: "Il ramènera le cœur des pères à leurs enfants, Et le cœur des enfants à leurs pères, De peur que je ne vienne frapper le pays d'interdit."
  },
  {
    bookId: 'rev',
    bookName: 'Apocalypse',
    bookAbbr: 'Ap',
    chapter: 10,
    verse: 7,
    text: "mais qu'aux jours de la voix du septième ange, quand il sonnerait de la trompette, le mystère de Dieu s'accomplirait, comme il l'a annoncé à ses serviteurs, les prophètes."
  }
];

// Full Bible data structure: { [bookId]: { [chapterNum]: string[] } }
export type FullBibleMap = Record<string, Record<string, string[]>>;

const BIBLE_CACHE_KEY = 'lsg1910_v1';
let fullBibleMemory: FullBibleMap | null = null;
let loadingPromise: Promise<FullBibleMap> | null = null;

export function isBibleLoaded(): boolean {
  return fullBibleMemory !== null;
}

export async function loadFullBible(): Promise<FullBibleMap> {
  if (fullBibleMemory) return fullBibleMemory;
  if (loadingPromise) return loadingPromise;

  loadingPromise = (async () => {
    try {
      // 1. Try IndexedDB cache first for instant offline boot
      const cached = await idbGet<FullBibleMap>(STORES.BIBLE_CACHE, BIBLE_CACHE_KEY);
      if (cached && cached.gen && cached.rev) {
        fullBibleMemory = cached;
        return cached;
      }

      // 2. Fetch bundled Louis Segond 1910 JSON (cached by Service Worker as well)
      const response = await fetch('/data/bible_lsg1910.json');
      if (!response.ok) {
        throw new Error(`Impossible de charger la Bible (${response.status})`);
      }
      const data: FullBibleMap = await response.json();
      fullBibleMemory = data;

      // Persist in IndexedDB in background so offline access is guaranteed
      idbSet(STORES.BIBLE_CACHE, BIBLE_CACHE_KEY, data).catch(() => {});
      return data;
    } catch (err) {
      loadingPromise = null;
      throw err;
    }
  })();

  return loadingPromise;
}

function mapChapterArrayToVerses(book: BibleBook, chapter: number, rawVerses: string[]): Verse[] {
  return rawVerses.map((text, idx) => ({
    bookId: book.id,
    bookName: book.name,
    bookAbbr: book.abbreviation,
    chapter,
    verse: idx + 1,
    text
  }));
}

export async function getChapterVersesAsync(bookId: string, chapter: number): Promise<Verse[]> {
  const book = BIBLE_BOOKS.find((b) => b.id === bookId) || BIBLE_BOOKS[0];
  const bible = await loadFullBible();
  const bookData = bible[book.id];
  const chapterArr = bookData?.[String(chapter)] || [];
  return mapChapterArrayToVerses(book, chapter, chapterArr);
}

export function getChapterVerses(bookId: string, chapter: number): Verse[] {
  if (!fullBibleMemory) return [];
  const book = BIBLE_BOOKS.find((b) => b.id === bookId) || BIBLE_BOOKS[0];
  const chapterArr = fullBibleMemory[book.id]?.[String(chapter)] || [];
  return mapChapterArrayToVerses(book, chapter, chapterArr);
}

export function normalizeText(str: string): string {
  return str
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .trim();
}

const BOOK_ALIASES: Record<string, string> = {
  genese: 'gen', gn: 'gen', ge: 'gen',
  exode: 'exo', ex: 'exo',
  levitique: 'lev', lv: 'lev', le: 'lev',
  nombres: 'num', nb: 'num',
  deuteronome: 'deu', dt: 'deu',
  josue: 'jos', jos: 'jos',
  juges: 'jdg', jg: 'jdg',
  ruth: 'rut', rt: 'rut',
  '1 samuel': '1sa', '1samuel': '1sa', '1 s': '1sa', '1s': '1sa', '1sa': '1sa',
  '2 samuel': '2sa', '2samuel': '2sa', '2 s': '2sa', '2s': '2sa', '2sa': '2sa',
  '1 rois': '1ki', '1rois': '1ki', '1 r': '1ki', '1r': '1ki',
  '2 rois': '2ki', '2rois': '2ki', '2 r': '2ki', '2r': '2ki',
  '1 chroniques': '1ch', '1chroniques': '1ch', '1 ch': '1ch', '1ch': '1ch',
  '2 chroniques': '2ch', '2chroniques': '2ch', '2 ch': '2ch', '2ch': '2ch',
  esdras: 'ezr', esd: 'ezr',
  nehemie: 'neh', ne: 'neh',
  esther: 'est', est: 'est',
  job: 'job', jb: 'job',
  psaumes: 'psa', psaume: 'psa', ps: 'psa',
  proverbes: 'pro', pr: 'pro', prov: 'pro',
  ecclesiaste: 'ecc', ec: 'ecc',
  cantique: 'sng', 'cantique des cantiques': 'sng', ct: 'sng',
  esaie: 'isa', es: 'isa',
  jeremie: 'jer', jr: 'jer',
  lamentations: 'lam', la: 'lam',
  ezechiel: 'ezk', ez: 'ezk',
  daniel: 'dan', dn: 'dan', da: 'dan',
  osee: 'hos', os: 'hos',
  joel: 'jol', jl: 'jol',
  amos: 'amo', am: 'amo',
  abdias: 'oba', abd: 'oba',
  jonas: 'jon', jon: 'jon',
  michee: 'mic', mi: 'mic',
  nahum: 'nam', na: 'nam',
  habacuc: 'hab', ha: 'hab',
  sophonie: 'zep', so: 'zep',
  aggee: 'hag', ag: 'hag',
  zacharie: 'zec', za: 'zec',
  malachie: 'mal', ma: 'mal', mal: 'mal',
  matthieu: 'mat', mt: 'mat', mat: 'mat',
  marc: 'mrk', mc: 'mrk',
  luc: 'luk', lc: 'luk',
  jean: 'jhn', jn: 'jhn',
  actes: 'act', 'actes des apotres': 'act', ac: 'act',
  romains: 'rom', rm: 'rom', ro: 'rom',
  '1 corinthiens': '1co', '1corinthiens': '1co', '1 co': '1co', '1co': '1co', '1 cor': '1co',
  '2 corinthiens': '2co', '2corinthiens': '2co', '2 co': '2co', '2co': '2co', '2 cor': '2co',
  galates: 'gal', ga: 'gal',
  ephesiens: 'eph', ep: 'eph', eph: 'eph',
  philippiens: 'php', ph: 'php', php: 'php',
  colossiens: 'col', col: 'col',
  '1 thessaloniciens': '1th', '1thessaloniciens': '1th', '1 th': '1th', '1th': '1th',
  '2 thessaloniciens': '2th', '2thessaloniciens': '2th', '2 th': '2th', '2th': '2th',
  '1 timothee': '1ti', '1timothee': '1ti', '1 tm': '1ti', '1tm': '1ti',
  '2 timothee': '2ti', '2timothee': '2ti', '2 tm': '2ti', '2tm': '2ti',
  tite: 'tit', tt: 'tit',
  philemon: 'phm', phm: 'phm',
  hebreux: 'heb', hb: 'heb', heb: 'heb',
  jacques: 'jas', jc: 'jas',
  '1 pierre': '1pe', '1pierre': '1pe', '1 p': '1pe', '1p': '1pe',
  '2 pierre': '2pe', '2pierre': '2pe', '2 p': '2pe', '2p': '2pe',
  '1 jean': '1jn', '1jean': '1jn', '1 jn': '1jn', '1jn': '1jn',
  '2 jean': '2jn', '2jean': '2jn', '2 jn': '2jn', '2jn': '2jn',
  '3 jean': '3jn', '3jean': '3jn', '3 jn': '3jn', '3jn': '3jn',
  jude: 'jud', jd: 'jud',
  apocalypse: 'rev', ap: 'rev', apoc: 'rev'
};

export function findBookByQuery(query: string): BibleBook | undefined {
  const nq = normalizeText(query);
  if (!nq) return undefined;
  const aliasId = BOOK_ALIASES[nq];
  if (aliasId) {
    return BIBLE_BOOKS.find((b) => b.id === aliasId);
  }
  return BIBLE_BOOKS.find(
    (b) =>
      normalizeText(b.abbreviation) === nq ||
      normalizeText(b.name) === nq ||
      b.id === nq ||
      normalizeText(b.name).startsWith(nq)
  );
}

export interface ParsedBibleRef {
  book: BibleBook;
  chapter: number;
  verse?: number;
}

// Parses strings like "Jean 3:16", "Jn 3.16", "1 Co 13:4", "Ps 23", "Malachie 4:5"
export function parseBibleReference(query: string): ParsedBibleRef | null {
  const cleaned = query.trim().replace(/\s+/g, ' ');
  const match = cleaned.match(/^(.+?)\s+(\d+)(?:[:.,\s]+(\d+))?(?:-\d+)?$/);
  if (!match) return null;

  const bookPart = match[1].trim();
  const chapter = Number(match[2]);
  const verse = match[3] ? Number(match[3]) : undefined;

  const book = findBookByQuery(bookPart);
  if (!book) return null;
  if (chapter < 1 || chapter > book.chaptersCount) return null;

  return { book, chapter, verse };
}

export async function searchFullBible(
  query: string,
  options?: { testament?: Testament | 'ALL'; bookId?: string; limit?: number }
): Promise<Verse[]> {
  const rawQ = query.trim();
  if (!rawQ) return [];

  const bible = await loadFullBible();
  const limit = options?.limit ?? 80;

  // 1. Check direct scripture reference first (e.g. "Jean 3:16", "Hb 13:8", "Ps 23")
  const parsedRef = parseBibleReference(rawQ);
  if (parsedRef) {
    const chVerses = bible[parsedRef.book.id]?.[String(parsedRef.chapter)] || [];
    if (parsedRef.verse && parsedRef.verse >= 1 && parsedRef.verse <= chVerses.length) {
      return [
        {
          bookId: parsedRef.book.id,
          bookName: parsedRef.book.name,
          bookAbbr: parsedRef.book.abbreviation,
          chapter: parsedRef.chapter,
          verse: parsedRef.verse,
          text: chVerses[parsedRef.verse - 1]
        }
      ];
    }
    return mapChapterArrayToVerses(parsedRef.book, parsedRef.chapter, chVerses).slice(0, limit);
  }

  // 2. Full-text accent-insensitive search across all 31,102 verses
  const nq = normalizeText(rawQ);
  if (nq.length < 2) return [];

  const results: Verse[] = [];
  for (const book of BIBLE_BOOKS) {
    if (options?.testament && options.testament !== 'ALL' && book.testament !== options.testament) {
      continue;
    }
    if (options?.bookId && book.id !== options.bookId) {
      continue;
    }
    const chapters = bible[book.id];
    if (!chapters) continue;

    for (let ch = 1; ch <= book.chaptersCount; ch++) {
      const versesArr = chapters[String(ch)];
      if (!versesArr) continue;
      for (let idx = 0; idx < versesArr.length; idx++) {
        const text = versesArr[idx];
        if (normalizeText(text).includes(nq)) {
          results.push({
            bookId: book.id,
            bookName: book.name,
            bookAbbr: book.abbreviation,
            chapter: ch,
            verse: idx + 1,
            text
          });
          if (results.length >= limit) {
            return results;
          }
        }
      }
    }
  }

  return results;
}
