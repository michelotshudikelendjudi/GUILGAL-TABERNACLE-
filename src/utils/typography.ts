import { AppSettings, FontFamily, FontSize, LineSpacing } from '../types';

export const FONT_SIZE_ORDER: FontSize[] = ['xs', 'sm', 'base', 'lg', 'xl', '2xl'];

export const FONT_SIZE_LABELS: Record<FontSize, { label: string; px: string }> = {
  xs: { label: 'Très petit', px: '13px' },
  sm: { label: 'Petit', px: '15px' },
  base: { label: 'Moyen', px: '17px' },
  lg: { label: 'Grand', px: '19px' },
  xl: { label: 'Très grand', px: '22px' },
  '2xl': { label: 'Géant', px: '25px' }
};

export const FONT_FAMILY_OPTIONS: Array<{
  id: FontFamily;
  label: string;
  desc: string;
  previewClass: string;
}> = [
  { id: 'serif', label: 'Sérif Classique', desc: 'Georgia biblique', previewClass: 'font-classic' },
  { id: 'sans', label: 'Sans-Sérif Moderne', desc: 'Écriture droite nette', previewClass: 'font-modern' },
  { id: 'cinzel', label: 'Sérif Solennel', desc: 'Palatino littéraire', previewClass: 'font-solennel tracking-wide' },
  { id: 'times', label: 'Times Traditionnel', desc: 'Caractères classiques', previewClass: 'font-times' },
  { id: 'mono', label: 'Machine à écrire', desc: 'Caractères espacés', previewClass: 'font-typewriter' }
];

export function stepFontSize(current: FontSize, delta: -1 | 1): FontSize {
  const idx = FONT_SIZE_ORDER.indexOf(current);
  const safeIdx = idx === -1 ? 2 : idx;
  const nextIdx = Math.max(0, Math.min(FONT_SIZE_ORDER.length - 1, safeIdx + delta));
  return FONT_SIZE_ORDER[nextIdx];
}

export function getFontFamilyClass(fontFamily: FontFamily): string {
  switch (fontFamily) {
    case 'sans':
      return 'font-modern';
    case 'cinzel':
      return 'font-solennel tracking-wide';
    case 'times':
      return 'font-times';
    case 'mono':
      return 'font-typewriter';
    case 'serif':
    default:
      return 'font-classic';
  }
}

export function getLineSpacingClass(lineSpacing: LineSpacing): string {
  switch (lineSpacing) {
    case 'compact':
      return 'leading-snug';
    case 'relaxed':
      return 'leading-loose';
    case 'normal':
    default:
      return 'leading-relaxed';
  }
}

export function getReaderTextSizeClass(
  fontSize: FontSize,
  lineSpacing: LineSpacing = 'normal',
  scaleUp = false
): string {
  const leading = getLineSpacingClass(lineSpacing);
  if (scaleUp) {
    switch (fontSize) {
      case 'xs':
        return `text-sm sm:text-base ${leading}`;
      case 'sm':
        return `text-base sm:text-lg ${leading}`;
      case 'lg':
        return `text-xl sm:text-2xl ${leading}`;
      case 'xl':
        return `text-2xl sm:text-3xl ${leading}`;
      case '2xl':
        return `text-3xl sm:text-4xl ${leading}`;
      case 'base':
      default:
        return `text-lg sm:text-xl ${leading}`;
    }
  }

  switch (fontSize) {
    case 'xs':
      return `text-[13px] ${leading}`;
    case 'sm':
      return `text-[15px] ${leading}`;
    case 'lg':
      return `text-[19px] ${leading}`;
    case 'xl':
      return `text-[22px] ${leading}`;
    case '2xl':
      return `text-[25px] ${leading}`;
    case 'base':
    default:
      return `text-[17px] ${leading}`;
  }
}

export function getReaderParagraphClasses(settings: AppSettings, scaleUp = false): string {
  const alignClass =
    settings.textAlign === 'justify'
      ? 'text-justify'
      : settings.textAlign === 'left'
      ? 'text-left'
      : 'text-center';
  return `${getFontFamilyClass(settings.fontFamily)} ${getReaderTextSizeClass(
    settings.fontSize,
    settings.lineSpacing,
    scaleUp
  )} ${alignClass}`;
}
