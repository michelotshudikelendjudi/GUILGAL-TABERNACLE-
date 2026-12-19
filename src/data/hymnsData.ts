import { Song, Songbook } from '../types';
import { normalizeText } from './bibleData';

export const DEFAULT_SONGBOOKS: Songbook[] = [
  {
    id: 'crois_seulement_1',
    name: 'Crois Seulement 1',
    shortName: 'CS1',
    description: 'Recueil de Cantiques « Crois Seulement » — Partie 1',
    count: 0
  },
  {
    id: 'crois_seulement_2',
    name: 'Crois Seulement 2',
    shortName: 'CS2',
    description: 'Recueil de Cantiques « Crois Seulement » — Partie 2',
    count: 0
  },
  {
    id: 'chants_goshen',
    name: 'Chants & Cantiques',
    shortName: 'CC',
    description: 'Chants et cantiques complets (Goshen Tabernacle)',
    count: 0
  },
  {
    id: 'hosanna',
    name: 'Hosanna',
    shortName: 'HOS',
    description: "Recueil de cantiques Hosanna — louange, adoration et éveil spirituel",
    count: 0
  },
  {
    id: 'victoire',
    name: 'Cantiques de la Victoire',
    shortName: 'CV',
    description: "Chants d'espérance, de combat spirituel et de triomphe",
    count: 0
  }
];

export const DEFAULT_HYMNS: Song[] = [
  // HOSANNA
  {
    id: 'hos_1',
    songbookId: 'hosanna',
    number: 1,
    title: 'Grand Dieu, nous te bénissons',
    category: 'Adoration',
    key: 'Fa Majeur',
    chorus:
      "Grand Dieu, nous te bénissons, Nous célébrons tes louanges !\nÉternel, nous t'adorons, Avec le chœur des saints anges.",
    verses: [
      "1. Grand Dieu, nous te bénissons,\nNous célébrons tes louanges !\nÉternel, nous t'adorons,\nAvec le chœur des saints anges,\nEt prosternés devant toi,\nNous t'adorons, ô grand Roi !",
      "2. Les cieux, la terre et les mers,\nRemplis de ta majesté,\nChantent en de saints concerts\nTa souveraine bonté.\nSaint, saint, saint est le Seigneur,\nLe Dieu de toute grandeur !",
      "3. Gloire soit au Saint-Esprit,\nGloire soit au Dieu suprême,\nGloire soit à Jésus-Christ,\nAu divin Sauveur qu'on aime !\nQue son nom soit exalté\nPendant toute l'éternité !"
    ]
  },
  {
    id: 'hos_2',
    songbookId: 'hosanna',
    number: 2,
    title: 'Quel ami fidèle et tendre',
    category: 'Prière & Confiance',
    key: 'Sol Majeur',
    chorus:
      'Quel ami fidèle et tendre\nNous avons en Jésus-Christ,\nToujours prêt à nous entendre,\nÀ répondre à notre cri !',
    verses: [
      "1. Quel ami fidèle et tendre\nNous avons en Jésus-Christ,\nToujours prêt à nous entendre,\nÀ répondre à notre cri !\nDisons-lui toujours nos peines,\nInvoquons-le en tout temps ;\nIl saura briser nos chaînes,\nConsoler ses chers enfants.",
      "2. En preuve de sa tendresse,\nIl s'est fait notre soutien ;\nDans l'épreuve et la détresse,\nEn lui seul nous sommes bien.\nS'il nous vient des jours de doute,\nS'il nous faut porter la croix,\nSuivons Jésus sur la route,\nÉcoutons sa douce voix.",
      "3. Jésus sait toute faiblesse,\nNos combats et nos douleurs ;\nIl s'attendrit sans cesse\nSur notre âme et sur nos pleurs.\nQuel ami si secourable,\nSi compatissant, si doux !\nEn Jésus, la paix durable\nEst offerte à chacun de nous."
    ]
  },
  {
    id: 'hos_3',
    songbookId: 'hosanna',
    number: 3,
    title: 'À toi la gloire, Ô Ressuscité',
    category: 'Résurrection',
    key: 'Mi Bémol',
    chorus: "À toi la gloire, Ô Ressuscité !\nÀ toi la victoire pour l'éternité !",
    verses: [
      "1. À toi la gloire, Ô Ressuscité !\nÀ toi la victoire pour l'éternité !\nL'ange étincelant a roulé la pierre,\nLe tombeau est vide, où est le mystère ?\nÀ toi la gloire, Ô Ressuscité !",
      "2. Vois-le paraître : C'est lui, c'est Jésus,\nTon Sauveur, ton Maître, ne doute plus !\nSois dans la joie, ô peuple du Seigneur,\nEt célèbre en chants son triomphe vainqueur !",
      "3. Craindrais-je encore ? Il vit à jamais,\nCelui que j'adore, le Prince de paix ;\nIl est ma victoire, mon puissant soutien,\nMa vie et ma gloire, non, je ne crains rien !"
    ]
  },
  {
    id: 'hos_4',
    songbookId: 'hosanna',
    number: 4,
    title: 'Jésus est au milieu de nous',
    category: 'Présence de Dieu',
    key: 'Ré Majeur',
    chorus:
      'Jésus est au milieu de nous,\nSon regard est plein de douceur ;\nIl nous tend ses bras, il nous appelle tous :\nVenez, venez, dit le Sauveur !',
    verses: [
      '1. Jésus est au milieu de nous,\nSon regard est plein de douceur ;\nIl nous tend ses bras, il nous appelle tous :\nVenez, venez, dit le Sauveur !',
      '2. Il veut pardonner nos péchés,\nGuérir nos cœurs meurtris, brisés ;\nDans son grand amour, il nous a tous cherchés,\nSur ses épaules nous a portés.',
      "3. Ne tardons plus, allons à lui,\nIl est la vie et le salut ;\nSaluons son jour qui aujourd'hui a relui,\nVers la patrie ayons les yeux fixés !"
    ]
  },
  {
    id: 'hos_5',
    songbookId: 'hosanna',
    number: 5,
    title: 'Hosanna ! Béni soit celui qui vient',
    category: 'Louange',
    key: 'La Majeur',
    chorus:
      'Hosanna ! Hosanna au plus haut des cieux !\nBéni soit celui qui vient au nom du Seigneur !',
    verses: [
      "1. Hosanna ! Béni soit celui qui vient au nom du Seigneur !\nQue les cieux résonnent de notre ferveur,\nCar le Roi des rois est entré dans nos cœurs.",
      '2. Poussez vers Dieu des cris de joie,\nCar il a accompli de grands prodiges ;\nSon bras puissant nous a délivrés de la loi,\nEt nous chantons sa gloire éternelle.',
      "3. Levons nos mains, élevons nos voix,\nHosanna, gloire à l'Agneau immolé !\nIl règne à jamais sur le trône de grâce."
    ]
  },

  // CANTIQUES DE LA VICTOIRE
  {
    id: 'cv_1',
    songbookId: 'victoire',
    number: 1,
    title: 'Victoire au nom de Jésus',
    category: 'Combat Spirituel',
    key: 'Do Majeur',
    chorus: 'Victoire ! Victoire au nom de Jésus !\nLe diable est vaincu, Jésus a prévalu !',
    verses: [
      "1. Quand l'ennemi surgit comme un fleuve impétueux,\nL'Esprit de l'Éternel lève un étendard contre lui ;\nAucune arme forgée ne pourra prospérer,\nCar le Dieu de Guilgal combat pour ses enfants.",
      '2. Marchons avec courage, la Bible à la main,\nProclamant les promesses du divin Maître ;\nPar le sang de l\'Agneau et la parole du témoignage,\nNous sommes plus que vainqueurs !',
      "3. Chantons, tressons des couronnes de louanges,\nPour celui qui est assis sur le trône élevé ;\nSon royaume n'aura jamais de fin !"
    ]
  },
  {
    id: 'cv_2',
    songbookId: 'victoire',
    number: 2,
    title: 'Debout, sainte cohorte !',
    category: 'Marche vers Sion',
    key: 'Si Bémol',
    chorus:
      "Debout ! Debout pour Jésus !\nSoutenez son étendard ;\nIl ne faut pas qu'il subisse un échec !",
    verses: [
      "1. Debout, sainte cohorte,\nSoldats du Roi des rois !\nTenez d'une main forte\nL'étendard de la croix !\nAu sentier de la gloire,\nJésus-Christ vous conduit ;\nD'une illustre victoire,\nSon bras vous a suivis.",
      "2. Debout ! C'est la trompette\nQui donne le signal !\nSainte armée, à la tête\nMarche le Général !\nSoyez fermes, fidèles,\nCombattez en son nom ;\nVous aurez des ailes\nPour la sainte Sion.",
      "3. Bientôt la lutte cesse,\nLe combat prendra fin ;\nEt la sainte promesse\nS'accomplira demain !"
    ]
  }
];

export const SONGBOOKS = DEFAULT_SONGBOOKS;
export const HYMNS = DEFAULT_HYMNS;

let goshenCache: Song[] | null = null;
let goshenLoadingPromise: Promise<Song[]> | null = null;

export async function loadGoshenHymns(): Promise<Song[]> {
  if (goshenCache) return goshenCache;
  if (goshenLoadingPromise) return goshenLoadingPromise;

  goshenLoadingPromise = (async () => {
    try {
      const res = await fetch('/data/hymns_goshen.json');
      if (!res.ok) return [];
      const data: unknown = await res.json();
      if (!Array.isArray(data)) return [];
      goshenCache = data as Song[];
      return goshenCache;
    } catch {
      return [];
    } finally {
      goshenLoadingPromise = null;
    }
  })();

  return goshenLoadingPromise;
}

export async function loadAllSongbooksAndHymns(): Promise<{
  songbooks: Songbook[];
  songs: Song[];
}> {
  const goshenSongs = await loadGoshenHymns();

  const songMap = new Map<string, Song>();
  const goshenTitleKeys = new Set(
    goshenSongs.map((s) => normalizeText(s.title).replace(/[^a-z0-9]/g, ''))
  );

  for (const s of goshenSongs) {
    songMap.set(s.id, s);
  }

  let hosExtraNum = goshenSongs.filter((s) => s.songbookId === 'hosanna').length;
  for (const s of DEFAULT_HYMNS) {
    const key = normalizeText(s.title).replace(/[^a-z0-9]/g, '');
    if (goshenTitleKeys.has(key)) continue;
    if (s.songbookId === 'hosanna') {
      hosExtraNum += 1;
      songMap.set(s.id, { ...s, number: hosExtraNum });
    } else {
      songMap.set(s.id, s);
    }
  }

  const allSongs = Array.from(songMap.values()).sort((a, b) => a.number - b.number);

  const bookMap = new Map<string, Songbook>();
  for (const b of DEFAULT_SONGBOOKS) {
    bookMap.set(b.id, { ...b, count: 0 });
  }

  for (const s of allSongs) {
    const book = bookMap.get(s.songbookId);
    if (book) {
      book.count += 1;
    }
  }

  return {
    songbooks: Array.from(bookMap.values()),
    songs: allSongs
  };
}

export function getSongsByBook(songbookId: string, sourceSongs: Song[] = DEFAULT_HYMNS): Song[] {
  if (!songbookId || songbookId === 'all') return sourceSongs;
  return sourceSongs.filter((s) => s.songbookId === songbookId);
}

export function formatSongLyrics(song: Song): string {
  if (song.sections && song.sections.length > 0) {
    return song.sections
      .map((sec) => {
        if (sec.kind === 'chorus') return `[Chœur / Refrain]\n${sec.text}`;
        if (sec.kind === 'verse' && sec.label) return `[${sec.label}]\n${sec.text}`;
        return sec.text;
      })
      .join('\n\n');
  }
  return [song.chorus ? `[Refrain]\n${song.chorus}` : '', ...song.verses]
    .filter(Boolean)
    .join('\n\n');
}

export function searchHymns(
  query: string,
  songbookId?: string,
  sourceSongs: Song[] = DEFAULT_HYMNS
): Song[] {
  const q = normalizeText(query);
  if (!q) {
    return songbookId ? getSongsByBook(songbookId, sourceSongs) : sourceSongs;
  }

  const numMatch = q.replace('#', '').replace(/^n°\s*/i, '').trim();
  const isNumber = !isNaN(Number(numMatch)) && numMatch !== '';

  return sourceSongs.filter((song) => {
    if (songbookId && songbookId !== 'all' && song.songbookId !== songbookId) return false;

    if (isNumber && song.number === Number(numMatch)) {
      return true;
    }

    const titleMatch = normalizeText(song.title).includes(q);
    const chorusMatch = song.chorus ? normalizeText(song.chorus).includes(q) : false;
    const versesMatch = song.verses.some((v) => normalizeText(v).includes(q));
    const sectionsMatch = song.sections
      ? song.sections.some((sec) => normalizeText(sec.text).includes(q))
      : false;
    const categoryMatch = song.category ? normalizeText(song.category).includes(q) : false;

    return titleMatch || chorusMatch || versesMatch || sectionsMatch || categoryMatch;
  });
}
