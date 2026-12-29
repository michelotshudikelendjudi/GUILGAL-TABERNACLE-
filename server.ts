import express from 'express';
import dns from 'dns/promises';
import fs from 'fs';
import net from 'net';
import path from 'path';
import { fileURLToPath } from 'url';
import { createServer as createViteServer } from 'vite';
import { PDFParse } from 'pdf-parse';
import { requireAuth, type AuthRequest } from './src/middleware/auth.ts';
import {
  deleteFavoriteForUser,
  getOrCreateUser,
  getUserSnapshot,
  toggleReadMark,
  upsertFavoriteForUser,
  upsertReadingPosition,
  upsertUserSettings,
} from './src/db/users.ts';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT) || 3000;
const isProd = process.env.NODE_ENV === 'production';

const MAX_PDF_BYTES = 25 * 1024 * 1024;
const MAX_TEXT_BYTES = 5 * 1024 * 1024;
const MAX_REDIRECTS = 3;
const RATE_LIMIT_WINDOW_MS = 60_000;
const RATE_LIMIT_MAX_REQUESTS = 240;
const MAX_BATCH_ITEMS = 20;

const ALLOWED_BROCHURE_HOSTS = new Set([
  'd2w09gj4mqt5u.cloudfront.net',
  'branham.fr',
  'www.branham.fr',
  'branham.org',
  'www.branham.org',
  'branhammessage.info',
  'www.branhammessage.info'
]);

function loadCatalogAllowedUrls(): Set<string> {
  const allowed = new Set<string>();
  const candidates = [
    path.resolve(__dirname, 'public', 'data', 'brochures_catalog.json'),
    path.resolve(__dirname, 'dist', 'data', 'brochures_catalog.json')
  ];

  for (const filePath of candidates) {
    try {
      if (!fs.existsSync(filePath)) continue;
      const raw = JSON.parse(fs.readFileSync(filePath, 'utf-8'));
      if (!Array.isArray(raw)) continue;
      for (const item of raw) {
        if (item && typeof item.pdfUrl === 'string') {
          try {
            allowed.add(new URL(item.pdfUrl).toString());
          } catch {
            // Skip malformed entry
          }
        }
        if (item && typeof item.fallbackUrl === 'string') {
          try {
            allowed.add(new URL(item.fallbackUrl).toString());
          } catch {
            // Skip malformed entry
          }
        }
      }
      if (allowed.size > 0) break;
    } catch {
      // Ignore read errors
    }
  }
  return allowed;
}

const CATALOG_ALLOWED_URLS = loadCatalogAllowedUrls();

function isPrivateOrReservedIp(ip: string): boolean {
  const normalized = ip.toLowerCase().replace(/^::ffff:/, '');
  if (net.isIPv4(normalized)) {
    const parts = normalized.split('.').map(Number);
    if (parts.length !== 4 || parts.some((n) => Number.isNaN(n) || n < 0 || n > 255)) {
      return true;
    }
    const [a, b] = parts;
    if (a === 0 || a === 10 || a === 127) return true;
    if (a === 169 && b === 254) return true;
    if (a === 172 && b >= 16 && b <= 31) return true;
    if (a === 192 && b === 168) return true;
    if (a === 100 && b >= 64 && b <= 127) return true;
    if (a >= 224) return true;
    return false;
  }

  if (net.isIPv6(ip)) {
    const lower = ip.toLowerCase();
    if (
      lower === '::' ||
      lower === '::1' ||
      lower.startsWith('fc') ||
      lower.startsWith('fd') ||
      lower.startsWith('fe80') ||
      lower.startsWith('ff')
    ) {
      return true;
    }
    return false;
  }

  return true;
}

function validateAllowedBrochureHost(rawUrl: string): URL {
  if (typeof rawUrl !== 'string' || rawUrl.trim().length === 0 || rawUrl.length > 512) {
    throw new Error('URL invalide');
  }
  const parsed = new URL(rawUrl.trim());
  if (parsed.protocol !== 'https:') {
    throw new Error('Seul le protocole HTTPS est autorisé');
  }
  if (parsed.username || parsed.password) {
    throw new Error('Identifiants dans l’URL non autorisés');
  }
  if (parsed.port && parsed.port !== '443') {
    throw new Error('Port non autorisé');
  }
  const host = parsed.hostname.toLowerCase();
  if (!ALLOWED_BROCHURE_HOSTS.has(host)) {
    throw new Error('Source non autorisée');
  }
  return parsed;
}

function validateCatalogBrochureUrl(rawUrl: string): URL {
  const parsed = validateAllowedBrochureHost(rawUrl);
  const canonical = parsed.toString();
  const isKnownCatalogUrl = CATALOG_ALLOWED_URLS.has(canonical);
  const isOfficialBranhamFrSermon =
    parsed.hostname.toLowerCase() === 'branham.fr' &&
    /^\/sermons\/[0-9]{2}-[0-9]{4}[A-Za-z0-9]*(?:%20%2A)?$/.test(parsed.pathname);

  if (!isKnownCatalogUrl && !isOfficialBranhamFrSermon) {
    throw new Error('URL absente du catalogue officiel');
  }
  return parsed;
}

async function assertPublicDnsResolution(hostname: string): Promise<void> {
  if (net.isIP(hostname)) {
    if (isPrivateOrReservedIp(hostname)) {
      throw new Error('Adresse IP privée refusée');
    }
    return;
  }
  const records = await dns.lookup(hostname, { all: true });
  if (!records || records.length === 0) {
    throw new Error('Résolution DNS impossible');
  }
  for (const record of records) {
    if (isPrivateOrReservedIp(record.address)) {
      throw new Error('Adresse réseau refusée');
    }
  }
}

async function readResponseWithLimit(response: Response, maxBytes: number): Promise<Buffer> {
  const contentLengthHeader = response.headers.get('content-length');
  if (contentLengthHeader) {
    const expected = Number(contentLengthHeader);
    if (Number.isFinite(expected) && expected > maxBytes) {
      throw new Error('Fichier trop volumineux');
    }
  }

  if (!response.body) {
    const buf = Buffer.from(await response.arrayBuffer());
    if (buf.length > maxBytes) {
      throw new Error('Fichier trop volumineux');
    }
    return buf;
  }

  const reader = response.body.getReader();
  const chunks: Buffer[] = [];
  let total = 0;

  while (true) {
    const { done, value } = await reader.read();
    if (done) break;
    if (value) {
      total += value.byteLength;
      if (total > maxBytes) {
        await reader.cancel().catch(() => {});
        throw new Error('Fichier trop volumineux');
      }
      chunks.push(Buffer.from(value));
    }
  }

  return Buffer.concat(chunks, total);
}

async function fetchWithSafeRedirects(
  initialUrl: URL,
  signal: AbortSignal
): Promise<{ response: Response; finalUrl: URL }> {
  let currentUrl = initialUrl;

  for (let hop = 0; hop <= MAX_REDIRECTS; hop++) {
    validateAllowedBrochureHost(currentUrl.toString());
    await assertPublicDnsResolution(currentUrl.hostname);

    const response = await fetch(currentUrl.toString(), {
      headers: { 'User-Agent': 'GuilgalTabernacle/1.2' },
      redirect: 'manual',
      signal
    });

    if (response.status >= 300 && response.status < 400) {
      const location = response.headers.get('location');
      if (!location) {
        throw new Error('Redirection invalide');
      }
      const nextUrl = new URL(location, currentUrl);
      currentUrl = validateAllowedBrochureHost(nextUrl.toString());
      continue;
    }

    return { response, finalUrl: currentUrl };
  }

  throw new Error('Trop de redirections');
}

function decodeHtmlEntities(input: string): string {
  return input
    .replace(/&nbsp;/gi, ' ')
    .replace(/&amp;/gi, '&')
    .replace(/&lt;/gi, '<')
    .replace(/&gt;/gi, '>')
    .replace(/&quot;/gi, '"')
    .replace(/&#039;|&#8217;|&rsquo;/gi, '’')
    .replace(/&lsquo;/gi, '‘')
    .replace(/&ldquo;/gi, '“')
    .replace(/&rdquo;/gi, '”')
    .replace(/&ndash;/gi, '–')
    .replace(/&mdash;/gi, '—')
    .replace(/&laquo;/gi, '«')
    .replace(/&raquo;/gi, '»')
    .replace(/&hellip;/gi, '…')
    .replace(/&agrave;/gi, 'à')
    .replace(/&eacute;/gi, 'é')
    .replace(/&egrave;/gi, 'è')
    .replace(/&ecirc;/gi, 'ê')
    .replace(/&ccedil;/gi, 'ç')
    .replace(/&#x([0-9a-f]+);/gi, (_, hex) => {
      const code = parseInt(hex, 16);
      return Number.isFinite(code) && code > 0 && code <= 0x10ffff ? String.fromCodePoint(code) : '';
    })
    .replace(/&#(\d+);/g, (_, num) => {
      const code = Number(num);
      return Number.isFinite(code) && code > 0 && code <= 0x10ffff ? String.fromCodePoint(code) : '';
    });
}

function cleanPdfTextToParagraphs(rawText: string): string[] {
  let cleaned = rawText.replace(/\r\n/g, '\n');

  cleaned = cleaned.replace(/--\s*\d+\s+of\s+\d+\s*--\s*(?:\n\s*(?:\d+\s+)?(?:L\s*A\s+PA\s*ROLE\s+PA\s*RLÉE|[A-ZÀ-Ÿ0-9\s’'«»\-.,:;!?()]{4,90}))?/gi, '\n');
  cleaned = cleaned.replace(/\n\s*(?:Avis de droit d[’']auteur|FRENCH\s*©\s*\d{4}\s*VGR)[\s\S]*$/i, '');

  cleaned = cleaned
    .replace(/\uf6e1/g, '\n_START ')
    .split('\n')
    .filter((line) => {
      const trimmed = line.trim();
      if (!trimmed) return true;
      if (/W\s*W\s*i\s*i\s*l/i.test(trimmed)) return false;
      if (/^(?:L\s*A\s+PA\s*ROLE\s+PA\s*RLÉE|\d+\s+L\s*A\s+PA\s*ROLE)/i.test(trimmed)) return false;
      if (/^Veuillez adresser toute correspondance/i.test(trimmed)) return false;
      if (/^VOICE OF GOD RECORDINGS/i.test(trimmed)) return false;
      if (/^www\.branham\.org$/i.test(trimmed)) return false;
      return true;
    })
    .join('\n');

  cleaned = cleaned.replace(/_START/g, '\n');

  const rawBlocks = cleaned
    .split(/\n{2,}|\n(?=\d{1,3}\s+[^\d\s])/)
    .map((b) => b.replace(/\s+/g, ' ').trim())
    .filter((b) => b.length > 8);

  const paragraphs: string[] = [];
  for (let i = 0; i < rawBlocks.length; i++) {
    let block = rawBlocks[i];
    if (
      paragraphs.length === 0 &&
      block.length < 110 &&
      !/^\d+\s/.test(block) &&
      block === block.toUpperCase() &&
      /[A-ZÀ-Ÿ]{3}/.test(block)
    ) {
      continue;
    }
    block = block.replace(/^(?:E-)?\d{1,3}[.)]?\s+(?=[^\d])/, '').trim();
    if (block.length > 10) {
      paragraphs.push(block);
    }
  }

  return paragraphs;
}

function extractBranhamFrSermonParagraphs(html: string): string[] {
  const rdMatches = [...html.matchAll(/<p[^>]*class="[^"]*rd-p[^"]*"[^>]*>[\s\S]*?<span[^>]*class="[^"]*rd-pt[^"]*"[^>]*>([\s\S]*?)<\/span>[\s\S]*?<\/p>/gi)];
  if (rdMatches.length === 0) return [];

  if (rdMatches.length <= 3) {
    const expanded: string[] = [];
    for (const m of rdMatches) {
      const parts = m[1].split(/<br\s*\/?>/gi);
      for (const part of parts) {
        const clean = decodeHtmlEntities(part.replace(/<[^>]+>/g, ' '))
          .replace(/\s+/g, ' ')
          .trim();
        if (clean.length > 5) expanded.push(clean);
      }
    }
    if (expanded.length > 1) return expanded;
  }

  return rdMatches
    .map((m) => {
      const inner = m[1]
        .replace(/<br\s*\/?>/gi, ' ')
        .replace(/<[^>]+>/g, ' ');
      return decodeHtmlEntities(inner).replace(/\s+/g, ' ').trim();
    })
    .filter((p) => p.length > 5);
}

async function fetchAndExtractUrl(targetUrl: URL): Promise<{
  paragraphs?: string[];
  rawJson?: any;
  pageCount?: number;
  sourceUrl: string;
}> {
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 25000);

  let response: Response;
  let finalUrl: URL;
  try {
    ({ response, finalUrl } = await fetchWithSafeRedirects(targetUrl, controller.signal));
  } finally {
    clearTimeout(timeout);
  }

  if (!response.ok) {
    const err: any = new Error(`Échec du téléchargement (${response.status})`);
    err.status = response.status;
    throw err;
  }

  const contentType = (response.headers.get('content-type') || '').toLowerCase();
  const isPdf =
    contentType.includes('application/pdf') ||
    finalUrl.pathname.toLowerCase().endsWith('.pdf');

  if (isPdf) {
    const buf = await readResponseWithLimit(response, MAX_PDF_BYTES);
    const parser = new PDFParse({ data: buf });
    const result = await parser.getText();
    await parser.destroy();

    const paragraphs = cleanPdfTextToParagraphs(result.text || '');
    const totalChars = paragraphs.reduce((sum, p) => sum + p.length, 0);
    const pageCount = result.total || 0;
    const isLikelyScannedPdf =
      paragraphs.length < 3 ||
      (pageCount >= 4 && totalChars < pageCount * 120);

    return {
      paragraphs: isLikelyScannedPdf ? [] : paragraphs,
      pageCount: pageCount || undefined,
      sourceUrl: targetUrl.toString()
    };
  }

  const textBuf = await readResponseWithLimit(response, MAX_TEXT_BYTES);
  const text = textBuf.toString('utf-8');

  if (
    contentType.includes('application/json') ||
    text.trim().startsWith('{') ||
    text.trim().startsWith('[')
  ) {
    return { rawJson: JSON.parse(text), sourceUrl: targetUrl.toString() };
  }

  if (finalUrl.hostname.toLowerCase().includes('branham.fr')) {
    const sermonParagraphs = extractBranhamFrSermonParagraphs(text);
    if (sermonParagraphs.length > 0) {
      return { paragraphs: sermonParagraphs, sourceUrl: targetUrl.toString() };
    }
  }

  const stripped = decodeHtmlEntities(
    text
      .replace(/<script[\s\S]*?<\/script>/gi, ' ')
      .replace(/<style[\s\S]*?<\/style>/gi, ' ')
      .replace(/<(?:nav|header|footer)[\s\S]*?<\/(?:nav|header|footer)>/gi, ' ')
      .replace(/<\/(p|div|h1|h2|h3|li|br)>/gi, '\n\n')
      .replace(/<[^>]+>/g, ' ')
  );

  const paragraphs = stripped
    .split(/\n{2,}/)
    .map((p) => p.replace(/\s+/g, ' ').trim())
    .filter((p) => p.length > 20);

  return { paragraphs, sourceUrl: targetUrl.toString() };
}

async function startServer() {
  const app = express();
  app.disable('x-powered-by');
  app.set('trust proxy', 1);

  // Baseline security headers (preserving iframe preview compatibility)
  app.use((_req, res, next) => {
    res.setHeader('X-Content-Type-Options', 'nosniff');
    res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
    res.setHeader('Permissions-Policy', 'camera=(), microphone=(), geolocation=(), payment=(), usb=()');
    res.setHeader('X-Permitted-Cross-Domain-Policies', 'none');
    res.setHeader('Cross-Origin-Resource-Policy', 'same-origin');
    next();
  });

  app.use(express.json({ limit: '256kb' }));

  // Sliding-window per-IP rate limiter for API routes
  const rateLimiter = new Map<string, number[]>();
  app.use('/api', (req, res, next) => {
    const ip = req.ip || req.socket.remoteAddress || 'unknown';
    const now = Date.now();
    const recent = (rateLimiter.get(ip) || []).filter((ts) => now - ts < RATE_LIMIT_WINDOW_MS);

    if (recent.length >= RATE_LIMIT_MAX_REQUESTS) {
      res.status(429).json({ error: 'Trop de requêtes. Veuillez patienter un instant.' });
      return;
    }

    recent.push(now);
    rateLimiter.set(ip, recent);

    if (rateLimiter.size > 1000) {
      for (const [key, timestamps] of rateLimiter.entries()) {
        const active = timestamps.filter((ts) => now - ts < RATE_LIMIT_WINDOW_MS);
        if (active.length === 0) rateLimiter.delete(key);
        else rateLimiter.set(key, active);
      }
    }

    next();
  });

  function buildExtractCandidates(rawUrl: string, rawFallbackUrl: string, rawCode: string): URL[] {
    const candidates: URL[] = [];
    const primaryUrl = validateCatalogBrochureUrl(rawUrl);
    const fallbackUrl = rawFallbackUrl ? validateCatalogBrochureUrl(rawFallbackUrl) : null;

    // When a branham.fr PDF is paired with a structured branham.fr/sermons HTML page,
    // extract the clean HTML paragraphs first (much faster and immune to image-only scanned PDFs).
    const primaryIsBranhamFrPdf =
      primaryUrl.hostname.toLowerCase().includes('branham.fr') &&
      primaryUrl.pathname.toLowerCase().endsWith('.pdf');
    const fallbackIsBranhamFrHtml =
      fallbackUrl !== null &&
      fallbackUrl.hostname.toLowerCase() === 'branham.fr' &&
      fallbackUrl.pathname.startsWith('/sermons/');

    if (primaryIsBranhamFrPdf && fallbackIsBranhamFrHtml && fallbackUrl) {
      candidates.push(fallbackUrl, primaryUrl);
    } else {
      candidates.push(primaryUrl);
      if (fallbackUrl) {
        candidates.push(fallbackUrl);
      }
    }

    if (rawCode && /^[0-9]{2}-[0-9]{4}[A-Za-z0-9]*$/.test(rawCode.trim())) {
      const cleanCode = rawCode.trim().toUpperCase().replace(/S$/, 'E');
      candidates.push(new URL(`https://branham.fr/sermons/${encodeURIComponent(cleanCode)}`));
      const bareCode = cleanCode.replace(/[A-Z]+$/, '');
      if (bareCode !== cleanCode) {
        candidates.push(new URL(`https://branham.fr/sermons/${encodeURIComponent(bareCode)}`));
      }
    }

    const seen = new Set<string>();
    return candidates.filter((u) => {
      const s = u.toString();
      if (seen.has(s)) return false;
      seen.add(s);
      return true;
    });
  }

  async function extractBrochureFromCandidates(candidates: URL[]): Promise<{
    paragraphs?: string[];
    rawJson?: any;
    pageCount?: number;
    sourceUrl: string;
  }> {
    let lastError: any = new Error('Impossible de traiter cette brochure.');
    for (const candidate of candidates) {
      try {
        const result = await fetchAndExtractUrl(candidate);
        if (result.rawJson || (result.paragraphs && result.paragraphs.length > 0)) {
          return result;
        }
      } catch (err: any) {
        lastError = err;
      }
    }
    throw lastError;
  }

  // Extract readable text paragraphs from an allowlisted catalog brochure URL
  app.get('/api/brochures/extract', async (req, res) => {
    const rawUrl = typeof req.query.url === 'string' ? req.query.url : '';
    const rawFallbackUrl = typeof req.query.fallbackUrl === 'string' ? req.query.fallbackUrl : '';
    const rawCode = typeof req.query.code === 'string' ? req.query.code : '';

    if (!rawUrl) {
      res.status(400).json({ error: 'Paramètre url manquant' });
      return;
    }

    let uniqueCandidates: URL[];
    try {
      uniqueCandidates = buildExtractCandidates(rawUrl, rawFallbackUrl, rawCode);
    } catch (err: any) {
      res.status(403).json({ error: err?.message || 'Source non autorisée' });
      return;
    }

    try {
      const result = await extractBrochureFromCandidates(uniqueCandidates);
      res.json(result);
    } catch (err: any) {
      const status = typeof err?.status === 'number' && err.status >= 400 ? err.status : 500;
      res.status(status).json({
        error: 'Impossible de traiter cette brochure.'
      });
    }
  });

  // Bulk extract up to MAX_BATCH_ITEMS allowlisted catalog brochures per request
  app.post('/api/brochures/batch', async (req, res) => {
    const items = req.body?.items;
    if (!Array.isArray(items) || items.length === 0 || items.length > MAX_BATCH_ITEMS) {
      res.status(400).json({ error: `Veuillez fournir entre 1 et ${MAX_BATCH_ITEMS} brochures.` });
      return;
    }

    const tasks = items.map(async (rawItem: unknown) => {
      if (!rawItem || typeof rawItem !== 'object') {
        return { id: '', ok: false, error: 'Entrée invalide' };
      }
      const entry = rawItem as Record<string, unknown>;
      const id = typeof entry.id === 'string' ? entry.id.trim().slice(0, 100) : '';
      const rawUrl = typeof entry.url === 'string' ? entry.url : '';
      const rawFallbackUrl = typeof entry.fallbackUrl === 'string' ? entry.fallbackUrl : '';
      const rawCode = typeof entry.code === 'string' ? entry.code.slice(0, 32) : '';

      if (!id || !rawUrl) {
        return { id, ok: false, error: 'Paramètres manquants' };
      }

      let candidates: URL[];
      try {
        candidates = buildExtractCandidates(rawUrl, rawFallbackUrl, rawCode);
      } catch (err: any) {
        return { id, ok: false, error: err?.message || 'Source non autorisée' };
      }

      try {
        const result = await extractBrochureFromCandidates(candidates);
        if (!Array.isArray(result.paragraphs) || result.paragraphs.length === 0) {
          return { id, ok: false, error: 'Aucun texte extractible' };
        }
        return {
          id,
          ok: true,
          paragraphs: result.paragraphs,
          sourceUrl: result.sourceUrl
        };
      } catch {
        return { id, ok: false, error: 'Échec de récupération' };
      }
    });

    const results = await Promise.all(tasks);
    res.json({ results });
  });

  // Stream original PDF cleanly for inline viewing from allowlisted catalog sources
  app.get('/api/brochures/pdf', async (req, res) => {
    const rawUrl = typeof req.query.url === 'string' ? req.query.url : '';
    const rawFallbackUrl = typeof req.query.fallbackUrl === 'string' ? req.query.fallbackUrl : '';
    if (!rawUrl) {
      res.status(400).send('Paramètre url manquant');
      return;
    }

    const candidates: URL[] = [];
    try {
      candidates.push(validateCatalogBrochureUrl(rawUrl));
      if (rawFallbackUrl) {
        candidates.push(validateCatalogBrochureUrl(rawFallbackUrl));
      }
    } catch (err: any) {
      res.status(403).send(err?.message || 'Source non autorisée');
      return;
    }

    for (const targetUrl of candidates) {
      const controller = new AbortController();
      const timeout = setTimeout(() => controller.abort(), 25000);
      try {
        const { response, finalUrl } = await fetchWithSafeRedirects(targetUrl, controller.signal);
        if (!response.ok) continue;
        const ct = (response.headers.get('content-type') || '').toLowerCase();
        if (!ct.includes('pdf') && !finalUrl.pathname.toLowerCase().endsWith('.pdf')) {
          continue;
        }

        const pdfBuffer = await readResponseWithLimit(response, MAX_PDF_BYTES);
        if (pdfBuffer.length < 5 || pdfBuffer.subarray(0, 5).toString('ascii') !== '%PDF-') {
          continue;
        }
        const rawBase = path.basename(finalUrl.pathname).replace(/[^a-zA-Z0-9._-]/g, '_').replace(/^\.+/, '');
        const safeFileName = rawBase && rawBase.toLowerCase().endsWith('.pdf') ? rawBase : 'brochure.pdf';

        res.setHeader('Content-Type', 'application/pdf');
        res.setHeader('Content-Disposition', `inline; filename="${safeFileName}"`);
        res.send(pdfBuffer);
        return;
      } catch {
        // Try next candidate
      } finally {
        clearTimeout(timeout);
      }
    }

    res.status(404).send('PDF introuvable');
  });

  // Protected Cloud SQL routes for authenticated user data
  const VALID_FAVORITE_TYPES = new Set(['verse', 'song', 'brochure']);
  const VALID_READ_MARK_TYPES = new Set([
    'verse',
    'hymnSection',
    'hymnCompleted',
    'brochureParagraph',
    'brochureCompleted',
  ]);
  const VALID_THEMES = new Set(['dark-gold', 'dark', 'light']);
  const VALID_FONT_SIZES = new Set(['xs', 'sm', 'base', 'lg', 'xl', '2xl']);
  const VALID_FONT_FAMILIES = new Set(['serif', 'sans', 'cinzel', 'times', 'mono']);
  const VALID_LINE_SPACINGS = new Set(['compact', 'normal', 'relaxed']);
  const VALID_TEXT_ALIGNS = new Set(['left', 'center', 'justify']);

  const HAS_CTRL_CHARS = /[\x00-\x1f\x7f]/;
  const MIN_VALID_TIMESTAMP = 1_000_000_000_000;
  const MAX_REFERENCE_DATA_BYTES = 64_000;

  function sanitizeTimestamp(raw: unknown): number {
    const now = Date.now();
    if (typeof raw === 'number' && Number.isFinite(raw)) {
      const truncated = Math.trunc(raw);
      if (truncated >= MIN_VALID_TIMESTAMP && truncated <= now + 86_400_000) {
        return truncated;
      }
    }
    return now;
  }

  function isValidReferenceData(value: unknown): boolean {
    if (value === null || value === undefined) return true;
    if (typeof value !== 'object' || Array.isArray(value)) return false;
    try {
      return JSON.stringify(value).length <= MAX_REFERENCE_DATA_BYTES;
    } catch {
      return false;
    }
  }

  app.get('/api/user/data', requireAuth, async (req: AuthRequest, res) => {
    try {
      const uid = req.user!.uid;
      const email = req.user!.email ?? '';
      const name = typeof req.user!.name === 'string' ? req.user!.name : null;
      await getOrCreateUser(uid, email, name);
      const snapshot = await getUserSnapshot(uid);
      res.json(snapshot);
    } catch (error: unknown) {
      console.error('Failed to fetch user data:', error);
      res.status(500).json({ error: 'Erreur serveur.' });
    }
  });

  app.put('/api/user/favorites', requireAuth, async (req: AuthRequest, res) => {
    const body = req.body as Record<string, unknown> | undefined;
    const id = typeof body?.id === 'string' ? body.id.trim().slice(0, 200) : '';
    const type = typeof body?.type === 'string' ? body.type : '';
    const title = typeof body?.title === 'string' ? body.title.trim().slice(0, 300) : '';
    const subtitle = typeof body?.subtitle === 'string' ? body.subtitle.slice(0, 300) : '';
    const content = typeof body?.content === 'string' ? body.content.slice(0, 8000) : '';
    const addedAt = sanitizeTimestamp(body?.addedAt);

    if (
      !id ||
      HAS_CTRL_CHARS.test(id) ||
      !title ||
      !VALID_FAVORITE_TYPES.has(type) ||
      !isValidReferenceData(body?.referenceData)
    ) {
      res.status(400).json({ error: 'Données de favori invalides.' });
      return;
    }

    try {
      const user = await getOrCreateUser(
        req.user!.uid,
        req.user!.email ?? '',
        typeof req.user!.name === 'string' ? req.user!.name : null,
      );
      await upsertFavoriteForUser(user.id, {
        id,
        type: type as 'verse' | 'song' | 'brochure',
        title,
        subtitle,
        content,
        referenceData: body?.referenceData ?? null,
        addedAt,
      });
      res.json({ ok: true });
    } catch (error: unknown) {
      console.error('Failed to save favorite:', error);
      res.status(500).json({ error: 'Erreur serveur.' });
    }
  });

  app.delete('/api/user/favorites/:itemKey', requireAuth, async (req: AuthRequest, res) => {
    const itemKey = typeof req.params.itemKey === 'string' ? req.params.itemKey.trim().slice(0, 200) : '';
    if (!itemKey || HAS_CTRL_CHARS.test(itemKey)) {
      res.status(400).json({ error: 'Identifiant manquant ou invalide.' });
      return;
    }

    try {
      const user = await getOrCreateUser(
        req.user!.uid,
        req.user!.email ?? '',
        typeof req.user!.name === 'string' ? req.user!.name : null,
      );
      await deleteFavoriteForUser(user.id, itemKey);
      res.json({ ok: true });
    } catch (error: unknown) {
      console.error('Failed to delete favorite:', error);
      res.status(500).json({ error: 'Erreur serveur.' });
    }
  });

  app.put('/api/user/read-marks', requireAuth, async (req: AuthRequest, res) => {
    const body = req.body as Record<string, unknown> | undefined;
    const markType = typeof body?.markType === 'string' ? body.markType : '';
    const markKey = typeof body?.markKey === 'string' ? body.markKey.trim().slice(0, 200) : '';
    const active = body?.active;

    if (!markKey || HAS_CTRL_CHARS.test(markKey) || !VALID_READ_MARK_TYPES.has(markType) || typeof active !== 'boolean') {
      res.status(400).json({ error: 'Données de repère invalides.' });
      return;
    }

    try {
      const user = await getOrCreateUser(
        req.user!.uid,
        req.user!.email ?? '',
        typeof req.user!.name === 'string' ? req.user!.name : null,
      );
      await toggleReadMark(user.id, markType, markKey, active);
      res.json({ ok: true });
    } catch (error: unknown) {
      console.error('Failed to update read mark:', error);
      res.status(500).json({ error: 'Erreur serveur.' });
    }
  });

  app.put('/api/user/reading-position', requireAuth, async (req: AuthRequest, res) => {
    const body = req.body as Record<string, unknown> | undefined;
    const bookId = typeof body?.bookId === 'string' ? body.bookId.trim().slice(0, 64) : '';
    const bookName = typeof body?.bookName === 'string' ? body.bookName.trim().slice(0, 120) : '';
    const chapter = Number(body?.chapter);
    const verse = Number(body?.verse);
    const timestamp = sanitizeTimestamp(body?.timestamp);

    if (
      !bookId ||
      HAS_CTRL_CHARS.test(bookId) ||
      !bookName ||
      !Number.isInteger(chapter) || chapter < 1 || chapter > 200 ||
      !Number.isInteger(verse) || verse < 1 || verse > 200
    ) {
      res.status(400).json({ error: 'Position de lecture invalide.' });
      return;
    }

    try {
      const user = await getOrCreateUser(
        req.user!.uid,
        req.user!.email ?? '',
        typeof req.user!.name === 'string' ? req.user!.name : null,
      );
      await upsertReadingPosition(user.id, { bookId, bookName, chapter, verse, timestamp });
      res.json({ ok: true });
    } catch (error: unknown) {
      console.error('Failed to save reading position:', error);
      res.status(500).json({ error: 'Erreur serveur.' });
    }
  });

  app.put('/api/user/settings', requireAuth, async (req: AuthRequest, res) => {
    const body = req.body as Record<string, unknown> | undefined;
    const theme = typeof body?.theme === 'string' ? body.theme : '';
    const fontSize = typeof body?.fontSize === 'string' ? body.fontSize : '';
    const fontFamily = typeof body?.fontFamily === 'string' ? body.fontFamily : '';
    const lineSpacing = typeof body?.lineSpacing === 'string' ? body.lineSpacing : '';
    const textAlign = typeof body?.textAlign === 'string' ? body.textAlign : '';
    const showVerseNumbers = body?.showVerseNumbers;
    const autoSaveReadingState = body?.autoSaveReadingState;

    if (
      !VALID_THEMES.has(theme) ||
      !VALID_FONT_SIZES.has(fontSize) ||
      !VALID_FONT_FAMILIES.has(fontFamily) ||
      !VALID_LINE_SPACINGS.has(lineSpacing) ||
      !VALID_TEXT_ALIGNS.has(textAlign) ||
      typeof showVerseNumbers !== 'boolean' ||
      typeof autoSaveReadingState !== 'boolean'
    ) {
      res.status(400).json({ error: 'Paramètres invalides.' });
      return;
    }

    try {
      const user = await getOrCreateUser(
        req.user!.uid,
        req.user!.email ?? '',
        typeof req.user!.name === 'string' ? req.user!.name : null,
      );
      await upsertUserSettings(user.id, {
        theme,
        fontSize,
        fontFamily,
        lineSpacing,
        textAlign,
        showVerseNumbers,
        autoSaveReadingState,
      });
      res.json({ ok: true });
    } catch (error: unknown) {
      console.error('Failed to save settings:', error);
      res.status(500).json({ error: 'Erreur serveur.' });
    }
  });

  if (!isProd) {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa'
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.resolve(__dirname, 'dist');
    app.use(express.static(distPath));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Server listening on http://0.0.0.0:${PORT}`);
  });
}

startServer();
