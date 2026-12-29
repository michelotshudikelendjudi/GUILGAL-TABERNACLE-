import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
  X,
  Copy,
  Share2,
  Check,
  BookOpen,
  Music,
  FileText,
  MessageCircle,
  Mail,
  MessageSquare,
  Send
} from 'lucide-react';
import { copyTextToClipboard } from '../utils/clipboard';

interface ShareItemData {
  title: string;
  subtitle: string;
  text: string;
  reference: string;
  type: 'verse' | 'song' | 'brochure';
}

interface VerseShareModalProps {
  isOpen: boolean;
  onClose: () => void;
  data: ShareItemData | null;
}

export const VerseShareModal: React.FC<VerseShareModalProps> = ({ isOpen, onClose, data }) => {
  const [copied, setCopied] = useState(false);
  const [shareHint, setShareHint] = useState('');

  if (!data) return null;

  const whatsappText = `🕊️ *GUILGAL TABERNACLE*\n\n📖 *${data.title} (${data.subtitle})*\n\n« ${data.text} »\n\n— ${data.reference}\n\n📲 *Application GUILGAL TABERNACLE - RDC Lubumbashi*`;
  const plainText = `GUILGAL TABERNACLE\n\n${data.title} (${data.subtitle})\n\n« ${data.text} »\n\n— ${data.reference}\n\nApplication GUILGAL TABERNACLE - RDC Lubumbashi`;
  const emailSubject = `${data.title} — GUILGAL TABERNACLE`;

  const whatsappUrl = `https://api.whatsapp.com/send?text=${encodeURIComponent(whatsappText)}`;
  const gmailUrl = `https://mail.google.com/mail/?view=cm&fs=1&su=${encodeURIComponent(emailSubject)}&body=${encodeURIComponent(plainText)}`;
  const smsUrl = `sms:?body=${encodeURIComponent(plainText)}`;
  const telegramUrl = `https://t.me/share/url?text=${encodeURIComponent(plainText)}`;
  const mailtoUrl = `mailto:?subject=${encodeURIComponent(emailSubject)}&body=${encodeURIComponent(plainText)}`;

  const handleCopy = async () => {
    const ok = await copyTextToClipboard(plainText);
    if (ok) {
      setCopied(true);
      setShareHint('');
      setTimeout(() => setCopied(false), 2200);
    }
  };

  const handleNativeShare = async () => {
    if (typeof navigator !== 'undefined' && typeof navigator.share === 'function') {
      try {
        await navigator.share({
          title: emailSubject,
          text: plainText
        });
        setShareHint('');
        return;
      } catch (e: any) {
        if (e?.name === 'AbortError') return;
        console.log('Share failed', e);
      }
    }
    const ok = await copyTextToClipboard(plainText);
    if (ok) {
      setCopied(true);
      setShareHint('Texte copié ! Collez-le dans l’application de votre choix.');
      setTimeout(() => setCopied(false), 2500);
    }
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <div
          className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-0 sm:p-4 bg-black/80 backdrop-blur-sm"
          onClick={onClose}
        >
          <motion.div
            initial={{ scale: 0.96, opacity: 0, y: 24 }}
            animate={{ scale: 1, opacity: 1, y: 0 }}
            exit={{ scale: 0.96, opacity: 0, y: 24 }}
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-lg bg-gradient-to-b from-[#21161E] via-[#1A1017] to-[#120B0F] border-t sm:border border-[#D4AF37]/50 rounded-t-2xl sm:rounded-2xl p-5 sm:p-6 shadow-2xl text-white relative overflow-hidden max-h-[90vh] overflow-y-auto"
          >
            <div className="flex items-center justify-between pb-3.5 border-b border-[#D4AF37]/20">
              <div className="flex items-center space-x-2">
                {data.type === 'verse' ? (
                  <BookOpen className="w-5 h-5 text-[#F3C649]" />
                ) : data.type === 'song' ? (
                  <Music className="w-5 h-5 text-[#F3C649]" />
                ) : (
                  <FileText className="w-5 h-5 text-[#F3C649]" />
                )}
                <h3 className="text-base font-bold font-serif text-[#FFE89C]">
                  Partager{' '}
                  {data.type === 'verse'
                    ? 'le Verset'
                    : data.type === 'song'
                    ? 'le Cantique'
                    : 'la Brochure'}
                </h3>
              </div>
              <button
                type="button"
                onClick={onClose}
                className="p-1.5 rounded-full text-amber-200/70 hover:text-white hover:bg-white/10"
                aria-label="Fermer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="my-4 p-3.5 sm:p-4 rounded-xl bg-[#120B0F] border border-[#D4AF37]/30 space-y-2.5">
              <div className="flex items-center justify-between text-xs text-[#F3C649] font-semibold gap-2">
                <span className="truncate">{data.title}</span>
                <span className="text-amber-300/80 font-mono shrink-0">{data.subtitle}</span>
              </div>

              <p className="text-sm font-serif italic leading-relaxed text-amber-100/90 max-h-36 overflow-y-auto whitespace-pre-line">
                « {data.text} »
              </p>

              <div className="text-right text-xs text-amber-300 font-medium font-mono">
                — {data.reference}
              </div>
            </div>

            <p className="text-[11px] font-semibold uppercase tracking-wider text-amber-300/75 mb-2.5">
              Choisir une application
            </p>

            <div className="grid grid-cols-3 gap-2.5 mb-3.5">
              <a
                href={whatsappUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="flex flex-col items-center justify-center gap-1.5 py-3 px-2 rounded-xl bg-[#1F3A2C]/80 hover:bg-[#25D366]/25 border border-[#25D366]/40 text-emerald-100 transition-all active:scale-95"
              >
                <MessageCircle className="w-5 h-5 text-[#25D366]" />
                <span className="text-[11px] font-semibold">WhatsApp</span>
              </a>

              <a
                href={gmailUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="flex flex-col items-center justify-center gap-1.5 py-3 px-2 rounded-xl bg-[#3A1E20]/80 hover:bg-[#EA4335]/25 border border-[#EA4335]/40 text-rose-100 transition-all active:scale-95"
              >
                <Mail className="w-5 h-5 text-[#F87171]" />
                <span className="text-[11px] font-semibold">Gmail</span>
              </a>

              <a
                href={smsUrl}
                className="flex flex-col items-center justify-center gap-1.5 py-3 px-2 rounded-xl bg-[#1B2C3D]/80 hover:bg-sky-500/25 border border-sky-400/40 text-sky-100 transition-all active:scale-95"
              >
                <MessageSquare className="w-5 h-5 text-sky-400" />
                <span className="text-[11px] font-semibold">Messages</span>
              </a>

              <a
                href={telegramUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="flex flex-col items-center justify-center gap-1.5 py-3 px-2 rounded-xl bg-[#1A2B38]/80 hover:bg-cyan-500/25 border border-cyan-400/40 text-cyan-100 transition-all active:scale-95"
              >
                <Send className="w-5 h-5 text-cyan-400" />
                <span className="text-[11px] font-semibold">Telegram</span>
              </a>

              <a
                href={mailtoUrl}
                className="flex flex-col items-center justify-center gap-1.5 py-3 px-2 rounded-xl bg-[#2C2029]/90 hover:bg-[#D4AF37]/25 border border-[#D4AF37]/35 text-amber-100 transition-all active:scale-95"
              >
                <Mail className="w-5 h-5 text-[#F3C649]" />
                <span className="text-[11px] font-semibold">E-mail</span>
              </a>

              <button
                type="button"
                onClick={handleNativeShare}
                className="flex flex-col items-center justify-center gap-1.5 py-3 px-2 rounded-xl bg-gradient-to-b from-[#D4AF37]/30 to-[#C59B27]/20 hover:from-[#D4AF37]/45 hover:to-[#C59B27]/30 border border-[#D4AF37]/50 text-[#FFE89C] transition-all active:scale-95"
              >
                <Share2 className="w-5 h-5 text-[#F3C649]" />
                <span className="text-[11px] font-semibold">Autres</span>
              </button>
            </div>

            {shareHint && (
              <p className="text-xs text-center text-amber-200/90 bg-[#291B24] border border-[#D4AF37]/25 rounded-lg py-2 px-3 mb-3">
                {shareHint}
              </p>
            )}

            <button
              type="button"
              onClick={handleCopy}
              className="w-full flex items-center justify-center space-x-2 py-3 px-4 rounded-xl bg-[#2C1D27] hover:bg-[#3D2937] text-amber-200 font-semibold text-sm border border-[#D4AF37]/35 transition-all active:scale-95"
            >
              {copied ? (
                <>
                  <Check className="w-4 h-4 text-emerald-400" />
                  <span className="text-emerald-400">Texte copié !</span>
                </>
              ) : (
                <>
                  <Copy className="w-4 h-4" />
                  <span>Copier le texte</span>
                </>
              )}
            </button>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
};

