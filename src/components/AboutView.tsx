import React, { useState } from 'react';
import { ThemeMode } from '../types';
import { GuilgalLogo } from './GuilgalLogo';
import { FEATURED_VERSES } from '../data/bibleData';
import { copyTextToClipboard } from '../utils/clipboard';
import {
  User,
  Mail,
  Phone,
  BookOpen,
  MapPin,
  ShieldCheck,
  Copy,
  Check
} from 'lucide-react';

interface AboutViewProps {
  theme?: ThemeMode;
}

export const AboutView: React.FC<AboutViewProps> = ({ theme = 'dark-gold' }) => {
  const [copiedField, setCopiedField] = useState<string | null>(null);
  const isLight = theme === 'light';

  const devInfo = {
    appName: 'GUILGAL TABERNACLE',
    subtitle: 'Église Interdénominationnelle - RDC Lubumbashi',
    developer: 'Michel OTSHUDIKELE NDJUDI',
    email: 'michelotshudikelendjudi@gmail.com',
    phone: '+243 826 260 842',
    location: 'Lubumbashi, République Démocratique du Congo',
    version: '1.1.1 (Bible LSG 1910 Complète · Cantiques · 1 242 Brochures)'
  };

  const handleCopyContact = async (text: string, field: string) => {
    const ok = await copyTextToClipboard(text);
    if (ok) {
      setCopiedField(field);
      setTimeout(() => setCopiedField(null), 1800);
    }
  };

  return (
    <div className="max-w-5xl mx-auto px-3 sm:px-5 py-4 space-y-5">
      <div className="bg-gradient-to-b from-[#241720] via-[#1C121A] to-[#120B0F] p-6 sm:p-8 rounded-3xl border border-[#D4AF37]/40 shadow-2xl text-center space-y-4">
        <div className="flex justify-center">
          <GuilgalLogo size={170} animated showShimmer />
        </div>

        <div className="space-y-1">
          <h1 className="text-2xl sm:text-3xl font-extrabold font-serif tracking-widest text-transparent bg-clip-text bg-gradient-to-r from-[#FFE89C] via-[#F3C649] to-[#C59B27] uppercase">
            {devInfo.appName}
          </h1>
          <p className="text-xs sm:text-sm text-amber-200/80 font-medium">{devInfo.subtitle}</p>
          <p className="text-xs text-[#F3C649] font-mono pt-1">{devInfo.version}</p>
        </div>
      </div>

      <div className="bg-[#181016] p-5 sm:p-6 rounded-2xl border border-[#D4AF37]/30 space-y-4 shadow-lg">
        <div className="flex items-center space-x-2 text-sm font-bold font-serif text-[#FFE89C] pb-2 border-b border-[#D4AF37]/20">
          <User className="w-5 h-5 text-[#F3C649]" />
          <span>Informations sur le Développeur</span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
          <div className="p-3.5 rounded-xl bg-[#120B0F] border border-[#D4AF37]/20 flex items-center space-x-3">
            <div className="p-2 rounded-lg bg-[#291B24] text-[#F3C649]">
              <User className="w-4 h-4" />
            </div>
            <div>
              <span className="text-[10px] text-amber-300/60 uppercase block font-semibold">
                Développeur
              </span>
              <span className="text-sm font-bold text-amber-100 font-serif">{devInfo.developer}</span>
            </div>
          </div>

          <button
            onClick={() => handleCopyContact(devInfo.email, 'email')}
            className="p-3.5 rounded-xl bg-[#120B0F] border border-[#D4AF37]/20 flex items-center justify-between hover:border-[#D4AF37]/50 transition-all text-left"
          >
            <div className="flex items-center space-x-3 min-w-0">
              <div className="p-2 rounded-lg bg-[#291B24] text-[#F3C649] shrink-0">
                <Mail className="w-4 h-4" />
              </div>
              <div className="min-w-0">
                <span className="text-[10px] text-amber-300/60 uppercase block font-semibold">
                  Adresse E-mail
                </span>
                <span className="text-xs font-bold text-amber-100 truncate block font-mono">
                  {devInfo.email}
                </span>
              </div>
            </div>
            {copiedField === 'email' ? (
              <Check className="w-4 h-4 text-emerald-400 shrink-0 ml-1" />
            ) : (
              <Copy className="w-3.5 h-3.5 text-amber-400/60 shrink-0 ml-1" />
            )}
          </button>

          <button
            onClick={() => handleCopyContact(devInfo.phone, 'phone')}
            className="p-3.5 rounded-xl bg-[#120B0F] border border-[#D4AF37]/20 flex items-center justify-between hover:border-[#D4AF37]/50 transition-all text-left"
          >
            <div className="flex items-center space-x-3">
              <div className="p-2 rounded-lg bg-[#291B24] text-[#F3C649] shrink-0">
                <Phone className="w-4 h-4" />
              </div>
              <div>
                <span className="text-[10px] text-amber-300/60 uppercase block font-semibold">
                  Téléphone / WhatsApp
                </span>
                <span className="text-xs font-bold text-amber-100 font-mono">{devInfo.phone}</span>
              </div>
            </div>
            {copiedField === 'phone' ? (
              <Check className="w-4 h-4 text-emerald-400 shrink-0" />
            ) : (
              <Copy className="w-3.5 h-3.5 text-amber-400/60 shrink-0" />
            )}
          </button>

          <div className="p-3.5 rounded-xl bg-[#120B0F] border border-[#D4AF37]/20 flex items-center space-x-3">
            <div className="p-2 rounded-lg bg-[#291B24] text-[#F3C649] shrink-0">
              <MapPin className="w-4 h-4" />
            </div>
            <div>
              <span className="text-[10px] text-amber-300/60 uppercase block font-semibold">
                Siège & Localisation
              </span>
              <span className="text-xs font-bold text-amber-100 font-serif">{devInfo.location}</span>
            </div>
          </div>
        </div>
      </div>

      <div className="bg-[#181016] p-5 sm:p-6 rounded-2xl border border-[#D4AF37]/30 space-y-4 shadow-lg">
        <div className="flex items-center space-x-2 text-sm font-bold font-serif text-[#FFE89C] pb-2 border-b border-[#D4AF37]/20">
          <BookOpen className="w-5 h-5 text-[#F3C649]" />
          <span>Fondements Scripturaires du Message</span>
        </div>

        <div className="space-y-3">
          {FEATURED_VERSES.map((v, idx) => (
            <div
              key={idx}
              className="p-3.5 rounded-xl bg-[#120B0F] border border-[#D4AF37]/20 space-y-1.5"
            >
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold font-mono text-[#F3C649]">
                  {v.bookName} {v.chapter}:{v.verse}
                </span>
                <span className="text-[11px] text-amber-300/60 font-serif italic">
                  Écriture Inscrite
                </span>
              </div>
              <p className="text-xs font-serif italic text-amber-100/90 leading-relaxed">
                « {v.text} »
              </p>
            </div>
          ))}
        </div>
      </div>

      <div className="p-4 rounded-2xl bg-gradient-to-r from-[#241720] via-[#1C121A] to-[#241720] border border-[#D4AF37]/30 flex items-center space-x-3 text-xs text-amber-200">
        <ShieldCheck className="w-6 h-6 text-[#F3C649] shrink-0" />
        <div className="space-y-0.5">
          <span className="font-bold text-[#FFE89C] block">Application Rapide & Intégrée</span>
          <p className="text-[11px] text-amber-200/80">
            Les 66 livres de la Bible Louis Segond 1910, les recueils de cantiques et les brochures sont intégrés et mis à jour par les concepteurs.
          </p>
        </div>
      </div>

      <div
        className={`text-center text-[11px] font-mono py-2 ${
          isLight ? 'text-amber-900/75' : 'text-amber-300/60'
        }`}
      >
        © {new Date().getFullYear()} GUILGAL TABERNACLE · Tous droits réservés.
      </div>
    </div>
  );
};
