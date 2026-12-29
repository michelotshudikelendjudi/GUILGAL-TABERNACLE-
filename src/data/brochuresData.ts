import { Brochure, BrochureCatalogItem } from '../types';
import { idbGet, idbGetAll, idbPutMany, STORES } from '../utils/offlineDb';
import { normalizeText } from './bibleData';
import { gunzipSync, strFromU8 } from 'fflate';

export const DEFAULT_BROCHURES: Brochure[] = [
  {
    id: 'brochure_hebreux_13_8',
    title: "Jésus-Christ est le Même Hier, Aujourd'hui et Éternellement",
    author: 'Étude Biblique — Guilgal Tabernacle',
    date: 'Texte de Référence',
    location: 'Lubumbashi, RDC',
    category: 'Fondements Bibliques',
    addedAt: 1700000000000,
    paragraphs: [
      "« Jésus Christ est le même hier, aujourd'hui, et éternellement. » (Hébreux 13:8). Cette parole apostolique demeure le pilier central de la foi chrétienne véritable. Ce que le Seigneur Jésus-Christ a été au commencement de l'Église, dans sa compassion, sa puissance de guérison et son salut parfait, Il l'est encore aujourd'hui sans aucune variation.",
      "Dans Malachie 3:6, l'Éternel déclare : « Car je suis l'Éternel, je ne change pas. » Sa nature divine, ses promesses et sa Parole restent immuables à travers toutes les générations.",
      "De la même manière, Ésaïe 40:8 rappelle : « L'herbe sèche, la fleur tombe ; mais la parole de notre Dieu subsiste éternellement. » Tout croyant est appelé à bâtir sa vie non sur les traditions passagères des hommes, mais sur l'Écriture Sainte inspirée de Dieu.",
      "En chaque temps de prière et d'adoration à Guilgal Tabernacle, nous nous appuyons sur cette certitude : Celui qui a appelé, pardonné, délivré et rempli du Saint-Esprit au jour de la Pentecôte agit avec la même fidélité aujourd'hui."
    ]
  },
  {
    id: 'brochure_malachie_4',
    title: 'La Promesse du Temps du Soir (Malachie 4 & Apocalypse 10:7)',
    author: 'Étude Biblique — Guilgal Tabernacle',
    date: 'Texte de Référence',
    location: 'Lubumbashi, RDC',
    category: 'Prophétie & Message',
    addedAt: 1700000000001,
    paragraphs: [
      "« Voici, je vous enverrai Élie, le prophète, avant que le jour de l'Éternel arrive, ce jour grand et redoutable. Il ramènera le cœur des pères à leurs enfants, et le cœur des enfants à leurs pères... » (Malachie 4:5-6).",
      "Le prophète Zacharie annonce également cette lumière promise au temps final : « Ce sera un jour unique, connu de l'Éternel, et qui ne sera ni jour ni nuit ; mais vers le soir la lumière paraîtra. » (Zacharie 14:7).",
      "Dans le livre de l'Apocalypse, chapitre 10, verset 7, l'Écriture confirme l'accomplissement complet du plan divin : « mais qu'aux jours de la voix du septième ange, quand il sonnerait de la trompette, le mystère de Dieu s'accomplirait, comme il l'a annoncé à ses prophètes. »",
      "Ces passages précieux sont inscrits au cœur de l'emblème de Guilgal Tabernacle afin de rappeler à chaque fidèle de demeurer vigilant, consacré et attaché à la Parole de Dieu dans l'attente du retour du Seigneur Jésus-Christ."
    ]
  }
];

let catalogCache: BrochureCatalogItem[] | null = null;
const yearDataCache = new Map<string, Record<string, string[]>>();
let preloadPromise: Promise<void> | null = null;

function buildBrochureFromCatalog(
  item: BrochureCatalogItem,
  paragraphs: string[],
  sourceUrl?: string
): Brochure {
  return {
    id: item.id,
    title: item.title,
    author: item.author || 'William Marrion Branham',
    date: item.code,
    location: item.location,
    duration: item.duration,
    category: `Brochure ${item.year}`,
    sourceUrl: sourceUrl || item.fallbackUrl || item.pdfUrl,
    paragraphs,
    addedAt: Date.now(),
    isCustom: false
  };
}

export async function loadBrochuresCatalog(): Promise<BrochureCatalogItem[]> {
  if (catalogCache) return catalogCache;
  try {
    const res = await fetch('/data/brochures_catalog.json');
    if (!res.ok) return [];
    const data: unknown = await res.json();
    if (!Array.isArray(data)) return [];
    catalogCache = data as BrochureCatalogItem[];
    return catalogCache;
  } catch {
    return [];
  }
}

function decodeGzipBytes(bytes: Uint8Array): string {
  const decompressed = gunzipSync(bytes);
  return strFromU8(decompressed);
}

async function parseMaybeGzipJson(res: Response): Promise<unknown> {
  const buf = await res.arrayBuffer();
  const bytes = new Uint8Array(buf);
  const isGzip = bytes.length >= 2 && bytes[0] === 0x1f && bytes[1] === 0x8b;

  if (isGzip) {
    if (typeof DecompressionStream !== 'undefined') {
      try {
        const stream = new Blob([bytes]).stream().pipeThrough(new DecompressionStream('gzip'));
        const text = await new Response(stream).text();
        return JSON.parse(text);
      } catch {
        // Fall back to pure-JS fflate decompression on WebViews with partial/buggy DecompressionStream
      }
    }
    return JSON.parse(decodeGzipBytes(bytes));
  }

  return JSON.parse(strFromU8(bytes));
}

export async function loadBrochuresYearData(year: string): Promise<Record<string, string[]>> {
  const cached = yearDataCache.get(year);
  if (cached) return cached;

  const res = await fetch(`/data/brochures/${encodeURIComponent(year)}.json.bin`);
  if (!res.ok) {
    throw new Error(`Base interne ${year} inaccessible (${res.status}).`);
  }
  const data = await parseMaybeGzipJson(res);
  if (!data || typeof data !== 'object' || Array.isArray(data)) {
    throw new Error(`Format invalide pour la base ${year}.`);
  }
  const map = data as Record<string, string[]>;
  yearDataCache.set(year, map);
  return map;
}

const BROCHURES_DATA_REVISION = '2026-12-28-v3';
const BROCHURES_REV_STORAGE_KEY = 'guilgal_brochures_data_revision';

function hasCurrentBrochureRevision(): boolean {
  try {
    return typeof localStorage !== 'undefined' && localStorage.getItem(BROCHURES_REV_STORAGE_KEY) === BROCHURES_DATA_REVISION;
  } catch {
    return false;
  }
}

function markCurrentBrochureRevision(): void {
  try {
    if (typeof localStorage !== 'undefined') {
      localStorage.setItem(BROCHURES_REV_STORAGE_KEY, BROCHURES_DATA_REVISION);
    }
  } catch {
    // Ignore storage errors
  }
}

export async function preloadAllBrochuresDatabase(): Promise<void> {
  if (preloadPromise) return preloadPromise;

  preloadPromise = (async () => {
    try {
      const catalog = await loadBrochuresCatalog();
      if (catalog.length === 0) return;

      const forceRefresh = !hasCurrentBrochureRevision();
      const existing = forceRefresh ? [] : await idbGetAll<Brochure>(STORES.BROCHURES);
      const existingIds = new Set(
        existing
          .filter((b) => b && Array.isArray(b.paragraphs) && b.paragraphs.length > 0)
          .map((b) => b.id)
      );

      if (!forceRefresh && existingIds.size >= catalog.length) return;

      const missingByYear = new Map<string, BrochureCatalogItem[]>();
      for (const item of catalog) {
        if (existingIds.has(item.id)) continue;
        const list = missingByYear.get(item.year) || [];
        list.push(item);
        missingByYear.set(item.year, list);
      }

      let allYearsLoaded = true;
      for (const [year, items] of missingByYear.entries()) {
        try {
          const yearMap = await loadBrochuresYearData(year);
          const toSave: Brochure[] = [];

          for (const item of items) {
            const paras = yearMap[item.id];
            if (Array.isArray(paras) && paras.length > 0) {
              toSave.push(buildBrochureFromCatalog(item, paras));
            } else {
              allYearsLoaded = false;
            }
          }

          if (toSave.length > 0) {
            await idbPutMany(STORES.BROCHURES, toSave);
          }
        } catch {
          allYearsLoaded = false;
        }
      }

      if (allYearsLoaded) {
        markCurrentBrochureRevision();
      } else {
        preloadPromise = null;
      }
    } catch {
      preloadPromise = null;
    }
  })();

  return preloadPromise;
}

export async function loadAllBrochures(): Promise<Brochure[]> {
  const cached = await idbGetAll<Brochure>(STORES.BROCHURES);
  const map = new Map<string, Brochure>();
  for (const b of DEFAULT_BROCHURES) {
    map.set(b.id, b);
  }
  for (const b of cached) {
    if (!b || typeof b.id !== 'string' || !Array.isArray(b.paragraphs)) continue;
    if (
      b.id.startsWith('brochure_url_') ||
      b.id.startsWith('brochure_file_') ||
      b.id.startsWith('brochure_manual_')
    ) {
      continue;
    }
    map.set(b.id, b);
  }
  return Array.from(map.values()).sort((a, b) => b.addedAt - a.addedAt);
}

export async function fetchAndCacheCatalogBrochure(item: BrochureCatalogItem): Promise<Brochure> {
  // 1. Check local IndexedDB first when on current data revision
  if (hasCurrentBrochureRevision()) {
    const cachedById = await idbGet<Brochure>(STORES.BROCHURES, item.id);
    if (cachedById && Array.isArray(cachedById.paragraphs) && cachedById.paragraphs.length > 0) {
      return cachedById;
    }
  }

  // 2. Load from internal static yearly database (works with zero internet connection)
  let localLoadError = '';
  try {
    const yearMap = await loadBrochuresYearData(item.year);
    const localParagraphs = yearMap[item.id];
    if (Array.isArray(localParagraphs) && localParagraphs.length > 0) {
      const brochure = buildBrochureFromCatalog(item, localParagraphs);
      idbPutMany(STORES.BROCHURES, [brochure]).catch(() => {});
      return brochure;
    }
  } catch (err: any) {
    localLoadError = err?.message || 'Erreur lors de la lecture de la base interne.';
  }

  // 3. Fallback to server extraction only on web if unavailable in local bundle
  const isNative =
    typeof window !== 'undefined' &&
    Boolean((window as any).Capacitor?.isNativePlatform?.());
  if (isNative) {
    throw new Error(localLoadError || 'Brochure introuvable dans la base interne.');
  }

  const params = new URLSearchParams({
    url: item.pdfUrl,
    code: item.code
  });
  if (item.fallbackUrl) {
    params.set('fallbackUrl', item.fallbackUrl);
  }

  const res = await fetch(`/api/brochures/extract?${params.toString()}`);
  if (!res.ok) {
    const errBody = await res.json().catch(() => ({}));
    throw new Error(errBody.error || `Erreur serveur (${res.status})`);
  }
  const data = await res.json();
  if (!Array.isArray(data.paragraphs) || data.paragraphs.length === 0) {
    throw new Error('Aucun texte disponible pour cette brochure.');
  }

  const brochure = buildBrochureFromCatalog(item, data.paragraphs, data.sourceUrl);
  await idbPutMany(STORES.BROCHURES, [brochure]);
  return brochure;
}

export function searchBrochures(query: string, brochures: Brochure[]): Brochure[] {
  const q = normalizeText(query);
  if (!q) return brochures;

  return brochures.filter((b) => {
    return (
      normalizeText(b.title).includes(q) ||
      normalizeText(b.author).includes(q) ||
      (b.category && normalizeText(b.category).includes(q)) ||
      (b.location && normalizeText(b.location).includes(q)) ||
      (b.date && normalizeText(b.date).includes(q)) ||
      b.paragraphs.some((p) => normalizeText(p).includes(q))
    );
  });
}

export function searchCatalog(
  query: string,
  catalog: BrochureCatalogItem[],
  yearFilter = 'ALL'
): BrochureCatalogItem[] {
  const q = normalizeText(query);
  return catalog.filter((item) => {
    if (yearFilter !== 'ALL' && item.year !== yearFilter) return false;
    if (!q) return true;
    return (
      normalizeText(item.title).includes(q) ||
      normalizeText(item.code).includes(q) ||
      (item.location && normalizeText(item.location).includes(q)) ||
      item.year.includes(q)
    );
  });
}
