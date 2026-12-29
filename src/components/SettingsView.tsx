import React, { useState } from 'react';
import { AppSettings, ThemeMode, FontSize, FontFamily, LineSpacing, TextAlign } from '../types';
import {
  saveAppSettings,
  DEFAULT_SETTINGS,
  getReadMarks,
  clearAllReadMarks
} from '../utils/storage';
import {
  FONT_SIZE_ORDER,
  FONT_SIZE_LABELS,
  FONT_FAMILY_OPTIONS,
  stepFontSize,
  getReaderParagraphClasses
} from '../utils/typography';
import {
  Settings,
  Moon,
  Sun,
  Type,
  Bookmark,
  Check,
  RotateCcw,
  Sparkles,
  Minus,
  Plus,
  AlignLeft,
  AlignCenter,
  AlignJustify,
  Underline,
  User,
  Mail,
  Phone,
  Trash2
} from 'lucide-react';

interface SettingsViewProps {
  settings: AppSettings;
  onUpdateSettings: (newSettings: AppSettings) => void;
}

export const SettingsView: React.FC<SettingsViewProps> = ({ settings, onUpdateSettings }) => {
  const [readMarksCount, setReadMarksCount] = useState(() => {
    const marks = getReadMarks();
    return {
      verses: marks.verses.length,
      hymns: marks.hymnsCompleted.length + marks.hymnSections.length,
      brochures: marks.brochuresCompleted.length + marks.brochureParagraphs.length
    };
  });
  const [marksCleared, setMarksCleared] = useState(false);

  const handleThemeChange = (theme: ThemeMode) => {
    onUpdateSettings(saveAppSettings({ theme }));
  };

  const handleFontSizeChange = (fontSize: FontSize) => {
    onUpdateSettings(saveAppSettings({ fontSize }));
  };

  const handleStepFontSize = (delta: -1 | 1) => {
    const next = stepFontSize(settings.fontSize, delta);
    onUpdateSettings(saveAppSettings({ fontSize: next }));
  };

  const handleFontFamilyChange = (fontFamily: FontFamily) => {
    onUpdateSettings(saveAppSettings({ fontFamily }));
  };

  const handleLineSpacingChange = (lineSpacing: LineSpacing) => {
    onUpdateSettings(saveAppSettings({ lineSpacing }));
  };

  const handleTextAlignChange = (textAlign: TextAlign) => {
    onUpdateSettings(saveAppSettings({ textAlign }));
  };

  const handleToggleBoolean = (field: 'autoSaveReadingState' | 'showVerseNumbers') => {
    onUpdateSettings(saveAppSettings({ [field]: !settings[field] }));
  };

  const handleResetDefaults = () => {
    onUpdateSettings(saveAppSettings(DEFAULT_SETTINGS));
  };

  const handleClearReadMarks = () => {
    clearAllReadMarks();
    setReadMarksCount({ verses: 0, hymns: 0, brochures: 0 });
    setMarksCleared(true);
    setTimeout(() => setMarksCleared(false), 2000);
  };

  const currentSizeIndex = FONT_SIZE_ORDER.indexOf(settings.fontSize);
  const currentSizeMeta = FONT_SIZE_LABELS[settings.fontSize] || FONT_SIZE_LABELS.base;

  return (
    <div className="max-w-4xl mx-auto px-2 sm:px-4 py-4 space-y-5">
      {/* Header Banner */}
      <div className="bg-gradient-to-r from-[#241720] via-[#1C121A] to-[#241720] p-4 rounded-2xl border border-[#D4AF37]/30 shadow-lg text-white flex items-center justify-between gap-3">
        <div className="flex items-center space-x-3">
          <div className="p-2.5 rounded-xl bg-[#D4AF37]/20 border border-[#D4AF37]/40 text-[#F3C649]">
            <Settings className="w-6 h-6" />
          </div>
          <div>
            <h2 className="text-lg font-bold font-serif text-[#FFE89C]">
              Paramètres de l'Application
            </h2>
            <p className="text-xs text-amber-200/70">
              Taille du texte, caractères, lecture et développement
            </p>
          </div>
        </div>

        <button
          onClick={handleResetDefaults}
          className="flex items-center space-x-1.5 px-3 py-2 rounded-xl bg-[#291B24] hover:bg-[#3D2937] text-amber-200 text-xs font-semibold border border-[#D4AF37]/30 transition-all active:scale-95 shrink-0"
          title="Réinitialiser les réglages"
        >
          <RotateCcw className="w-3.5 h-3.5" />
          <span>Réinitialiser</span>
        </button>
      </div>

      {/* 1. Theme Mode Selector */}
      <div className="bg-[#181016] p-4 sm:p-5 rounded-2xl border border-[#D4AF37]/30 space-y-3">
        <div className="flex items-center space-x-2 text-sm font-bold font-serif text-[#FFE89C]">
          <Sun className="w-4 h-4 text-[#F3C649]" />
          <span>Thème Visuel</span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <button
            onClick={() => handleThemeChange('dark-gold')}
            className={`p-3.5 rounded-xl border flex items-center justify-between transition-all ${
              settings.theme === 'dark-gold'
                ? 'bg-gradient-to-r from-[#2F1F2A] to-[#21151E] border-[#D4AF37] shadow-lg ring-1 ring-[#D4AF37]'
                : 'bg-[#120B0F] border-[#D4AF37]/20 hover:border-[#D4AF37]/50'
            }`}
          >
            <div className="flex items-center space-x-3">
              <span className="w-4 h-4 rounded-full bg-[#D4AF37] border border-black shadow" />
              <div className="text-left">
                <span className="text-xs font-bold text-amber-100 block">Sombre Doré</span>
                <span className="text-[10px] text-amber-300/60 block">Design signature Guilgal</span>
              </div>
            </div>
            {settings.theme === 'dark-gold' && <Check className="w-4 h-4 text-[#F3C649]" />}
          </button>

          <button
            onClick={() => handleThemeChange('dark')}
            className={`p-3.5 rounded-xl border flex items-center justify-between transition-all ${
              settings.theme === 'dark'
                ? 'bg-gradient-to-r from-[#212121] to-[#141414] border-[#D4AF37] shadow-lg ring-1 ring-[#D4AF37]'
                : 'bg-[#120B0F] border-[#D4AF37]/20 hover:border-[#D4AF37]/50'
            }`}
          >
            <div className="flex items-center space-x-3">
              <Moon className="w-4 h-4 text-slate-300" />
              <div className="text-left">
                <span className="text-xs font-bold text-amber-100 block">Noir Pur</span>
                <span className="text-[10px] text-amber-300/60 block">Optimal pour la nuit</span>
              </div>
            </div>
            {settings.theme === 'dark' && <Check className="w-4 h-4 text-[#F3C649]" />}
          </button>

          <button
            onClick={() => handleThemeChange('light')}
            className={`p-3.5 rounded-xl border flex items-center justify-between transition-all ${
              settings.theme === 'light'
                ? 'bg-amber-50 text-slate-900 border-[#D4AF37] shadow-lg ring-1 ring-[#D4AF37]'
                : 'bg-[#120B0F] text-amber-100 border-[#D4AF37]/20 hover:border-[#D4AF37]/50'
            }`}
          >
            <div className="flex items-center space-x-3">
              <Sun className="w-4 h-4 text-amber-600" />
              <div className="text-left">
                <span
                  className={`text-xs font-bold block ${
                    settings.theme === 'light' ? 'text-slate-900' : 'text-amber-100'
                  }`}
                >
                  Clair Élégant
                </span>
                <span
                  className={`text-[10px] block ${
                    settings.theme === 'light' ? 'text-slate-600' : 'text-amber-300/60'
                  }`}
                >
                  Fond clair contrasté
                </span>
              </div>
            </div>
            {settings.theme === 'light' && <Check className="w-4 h-4 text-amber-700" />}
          </button>
        </div>
      </div>

      {/* 2. Text Size: Decrease & Increase Controls */}
      <div className="bg-[#181016] p-4 sm:p-5 rounded-2xl border border-[#D4AF37]/30 space-y-4">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center space-x-2 text-sm font-bold font-serif text-[#FFE89C]">
            <Type className="w-4 h-4 text-[#F3C649]" />
            <span>Taille de la Police (Diminuer / Agrandir)</span>
          </div>
          <span className="text-xs font-mono text-[#F3C649] bg-[#120B0F] px-2.5 py-1 rounded-lg border border-[#D4AF37]/30 tabular-nums">
            {currentSizeMeta.label} · {currentSizeMeta.px}
          </span>
        </div>

        {/* Dedicated Stepper to Diminish / Enlarge */}
        <div className="flex items-center gap-3 bg-[#120B0F] p-2.5 rounded-xl border border-[#D4AF37]/20">
          <button
            onClick={() => handleStepFontSize(-1)}
            disabled={currentSizeIndex <= 0}
            className="flex items-center space-x-1.5 px-3.5 py-2.5 rounded-lg bg-[#291B24] hover:bg-[#D4AF37] hover:text-black disabled:opacity-40 text-amber-100 font-bold text-xs transition-all min-h-[42px]"
          >
            <Minus className="w-4 h-4" />
            <span>A- Diminuer</span>
          </button>

          <div className="flex-1 flex items-center gap-1.5">
            {FONT_SIZE_ORDER.map((sizeKey, idx) => (
              <button
                key={sizeKey}
                onClick={() => handleFontSizeChange(sizeKey)}
                aria-label={`Taille ${FONT_SIZE_LABELS[sizeKey].label}`}
                className={`flex-1 h-2.5 rounded-full transition-all ${
                  idx <= currentSizeIndex ? 'bg-[#D4AF37]' : 'bg-[#291B24] hover:bg-[#D4AF37]/40'
                }`}
              />
            ))}
          </div>

          <button
            onClick={() => handleStepFontSize(1)}
            disabled={currentSizeIndex >= FONT_SIZE_ORDER.length - 1}
            className="flex items-center space-x-1.5 px-3.5 py-2.5 rounded-lg bg-[#291B24] hover:bg-[#D4AF37] hover:text-black disabled:opacity-40 text-amber-100 font-bold text-xs transition-all min-h-[42px]"
          >
            <Plus className="w-4 h-4" />
            <span>A+ Agrandir</span>
          </button>
        </div>

        <div className="grid grid-cols-3 sm:grid-cols-6 gap-2">
          {FONT_SIZE_ORDER.map((sizeKey) => (
            <button
              key={sizeKey}
              onClick={() => handleFontSizeChange(sizeKey)}
              className={`p-2.5 rounded-xl border text-center transition-all ${
                settings.fontSize === sizeKey
                  ? 'bg-[#D4AF37] text-black font-extrabold shadow'
                  : 'bg-[#120B0F] text-amber-200 border-[#D4AF37]/20 hover:border-[#D4AF37]/50'
              }`}
            >
              <div className="text-xs font-bold">{FONT_SIZE_LABELS[sizeKey].label}</div>
              <div className="text-[10px] opacity-75 font-mono mt-0.5">{FONT_SIZE_LABELS[sizeKey].px}</div>
            </button>
          ))}
        </div>
      </div>

      {/* 3. Font Characters (Typographie) + Live Preview */}
      <div className="bg-[#181016] p-4 sm:p-5 rounded-2xl border border-[#D4AF37]/30 space-y-4">
        <div className="flex items-center space-x-2 text-sm font-bold font-serif text-[#FFE89C]">
          <Sparkles className="w-4 h-4 text-[#F3C649]" />
          <span>Caractères des Textes (Police d'écriture)</span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5">
          {FONT_FAMILY_OPTIONS.map((item) => (
            <button
              key={item.id}
              onClick={() => handleFontFamilyChange(item.id)}
              className={`p-3.5 rounded-xl border flex items-center justify-between transition-all ${
                settings.fontFamily === item.id
                  ? 'bg-gradient-to-r from-[#2F1F2A] to-[#21151E] border-[#D4AF37] text-amber-100 shadow ring-1 ring-[#D4AF37]/60'
                  : 'bg-[#120B0F] text-amber-200 border-[#D4AF37]/20 hover:border-[#D4AF37]/50'
              }`}
            >
              <div className="text-left space-y-0.5">
                <span className={`text-sm font-bold block ${item.previewClass}`}>{item.label}</span>
                <span className="text-[11px] text-amber-300/65 block">{item.desc}</span>
              </div>
              {settings.fontFamily === item.id && <Check className="w-4 h-4 text-[#F3C649] shrink-0" />}
            </button>
          ))}
        </div>

        {/* Live Typography Preview */}
        <div className="p-4 rounded-xl bg-[#120B0F] border border-[#D4AF37]/25 space-y-1.5">
          <span className="text-[10px] uppercase tracking-wider font-mono text-[#F3C649] block">
            Aperçu en direct du texte
          </span>
          <p className={`text-amber-100 ${getReaderParagraphClasses(settings)}`}>
            « Jésus Christ est le même hier, aujourd'hui, et éternellement. » — Hébreux 13:8
          </p>
        </div>
      </div>

      {/* 4. Additional Reading Settings */}
      <div className="bg-[#181016] p-4 sm:p-5 rounded-2xl border border-[#D4AF37]/30 space-y-4">
        <div className="flex items-center space-x-2 text-sm font-bold font-serif text-[#FFE89C]">
          <Bookmark className="w-4 h-4 text-[#F3C649]" />
          <span>Réglages Supplémentaires de Lecture</span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          {/* Line Spacing */}
          <div className="p-3.5 rounded-xl bg-[#120B0F] border border-[#D4AF37]/20 space-y-2">
            <span className="text-xs font-bold text-amber-100 block">Espacement des lignes (Interligne)</span>
            <div className="grid grid-cols-3 gap-1.5">
              {(
                [
                  { id: 'compact', label: 'Serré' },
                  { id: 'normal', label: 'Normal' },
                  { id: 'relaxed', label: 'Aéré' }
                ] as const
              ).map((opt) => (
                <button
                  key={opt.id}
                  onClick={() => handleLineSpacingChange(opt.id)}
                  className={`py-2 rounded-lg text-xs font-bold transition-all ${
                    settings.lineSpacing === opt.id
                      ? 'bg-[#D4AF37] text-black'
                      : 'bg-[#1D131A] text-amber-200 hover:bg-[#2A1C25]'
                  }`}
                >
                  {opt.label}
                </button>
              ))}
            </div>
          </div>

          {/* Text Alignment */}
          <div className="p-3.5 rounded-xl bg-[#120B0F] border border-[#D4AF37]/20 space-y-2">
            <span className="text-xs font-bold text-amber-100 block">Alignement des textes</span>
            <div className="grid grid-cols-3 gap-1.5">
              <button
                onClick={() => handleTextAlignChange('left')}
                className={`py-2 rounded-lg text-xs font-bold flex items-center justify-center space-x-1 transition-all ${
                  settings.textAlign === 'left'
                    ? 'bg-[#D4AF37] text-black'
                    : 'bg-[#1D131A] text-amber-200 hover:bg-[#2A1C25]'
                }`}
              >
                <AlignLeft className="w-3.5 h-3.5" />
                <span>À gauche</span>
              </button>
              <button
                onClick={() => handleTextAlignChange('center')}
                className={`py-2 rounded-lg text-xs font-bold flex items-center justify-center space-x-1 transition-all ${
                  settings.textAlign === 'center'
                    ? 'bg-[#D4AF37] text-black'
                    : 'bg-[#1D131A] text-amber-200 hover:bg-[#2A1C25]'
                }`}
              >
                <AlignCenter className="w-3.5 h-3.5" />
                <span>Centré</span>
              </button>
              <button
                onClick={() => handleTextAlignChange('justify')}
                className={`py-2 rounded-lg text-xs font-bold flex items-center justify-center space-x-1 transition-all ${
                  settings.textAlign === 'justify'
                    ? 'bg-[#D4AF37] text-black'
                    : 'bg-[#1D131A] text-amber-200 hover:bg-[#2A1C25]'
                }`}
              >
                <AlignJustify className="w-3.5 h-3.5" />
                <span>Justifié</span>
              </button>
            </div>
          </div>
        </div>

        <div className="space-y-2.5">
          <label className="flex items-center justify-between p-3 rounded-xl bg-[#120B0F] border border-[#D4AF37]/20 cursor-pointer">
            <div>
              <span className="text-xs font-bold text-amber-100 block">
                Afficher les numéros de versets et paragraphes
              </span>
              <span className="text-[10px] text-amber-300/60 block">
                Affiche les repères numériques dans la Bible et les Brochures
              </span>
            </div>
            <input
              type="checkbox"
              checked={settings.showVerseNumbers}
              onChange={() => handleToggleBoolean('showVerseNumbers')}
              className="w-4 h-4 accent-[#D4AF37]"
            />
          </label>

          <label className="flex items-center justify-between p-3 rounded-xl bg-[#120B0F] border border-[#D4AF37]/20 cursor-pointer">
            <div>
              <span className="text-xs font-bold text-amber-100 block">Conserver la dernière position de lecture</span>
              <span className="text-[10px] text-amber-300/60 block">
                Permet de reprendre immédiatement la lecture au chapitre précédent
              </span>
            </div>
            <input
              type="checkbox"
              checked={settings.autoSaveReadingState}
              onChange={() => handleToggleBoolean('autoSaveReadingState')}
              className="w-4 h-4 accent-[#D4AF37]"
            />
          </label>
        </div>

        {/* Read Marks Summary & Reset */}
        <div className="p-3.5 rounded-xl bg-[#120B0F] border border-[#D4AF37]/20 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-start space-x-2.5">
            <Underline className="w-4 h-4 text-[#F3C649] shrink-0 mt-0.5" />
            <div>
              <span className="text-xs font-bold text-amber-100 block">
                Passages soulignés (Déjà lus)
              </span>
              <span className="text-[11px] text-amber-200/75 tabular-nums">
                {readMarksCount.verses} verset(s) · {readMarksCount.hymns} marque(s) cantiques ·{' '}
                {readMarksCount.brochures} marque(s) brochures
              </span>
            </div>
          </div>

          <button
            onClick={handleClearReadMarks}
            className="flex items-center justify-center space-x-1.5 px-3 py-2 rounded-lg bg-rose-950/50 hover:bg-rose-900/60 text-rose-200 border border-rose-500/30 text-xs font-semibold shrink-0"
          >
            {marksCleared ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Trash2 className="w-3.5 h-3.5" />}
            <span>{marksCleared ? 'Soulignements effacés' : 'Effacer les soulignements'}</span>
          </button>
        </div>
      </div>

      {/* 5. Developer & Conception Info */}
      <div className="bg-[#181016] p-4 sm:p-5 rounded-2xl border border-[#D4AF37]/30 space-y-3">
        <div className="flex items-center space-x-2 text-sm font-bold font-serif text-[#FFE89C]">
          <User className="w-4 h-4 text-[#F3C649]" />
          <span>Développement & Conception</span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
          <div className="p-3 rounded-xl bg-[#120B0F] border border-[#D4AF37]/20">
            <span className="text-[10px] text-amber-300/60 uppercase font-semibold block">
              Concepteur & Développeur
            </span>
            <span className="text-sm font-bold text-[#FFE89C] font-serif">
              Michel OTSHUDIKELE NDJUDI
            </span>
            <span className="text-[11px] text-amber-200/75 block mt-0.5">
              GUILGAL TABERNACLE · Lubumbashi, RDC
            </span>
          </div>

          <div className="p-3 rounded-xl bg-[#120B0F] border border-[#D4AF37]/20 space-y-1">
            <div className="flex items-center space-x-2 text-amber-100">
              <Mail className="w-3.5 h-3.5 text-[#F3C649] shrink-0" />
              <span className="font-mono text-[11px] truncate">michelotshudikelendjudi@gmail.com</span>
            </div>
            <div className="flex items-center space-x-2 text-amber-100">
              <Phone className="w-3.5 h-3.5 text-[#F3C649] shrink-0" />
              <span className="font-mono text-[11px]">+243 826 260 842</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
