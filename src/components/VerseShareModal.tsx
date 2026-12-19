import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { X, Copy, Share2, Check, BookOpen, Music, FileText } from 'lucide-react';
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

  if (!data) return null;

  const formattedShareText = `🕊️ *GUILGAL TABERNACLE*\n\n📖 *${data.title} (${data.subtitle})*\n\n« ${data.text} »\n\n— ${data.reference}\n\n📲 *Application GUILGAL TABERNACLE - RDC Lubumbashi*`;

  const handleCopy = async () => {
    const ok = await copyTextToClipboard(formattedShareText);
    if (ok) {
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  const handleNativeShare = async () => {
    if (navigator.share) {
      try {
        await navigator.share({
          title: data.title,
          text: formattedShareText
        });
      } catch (e) {
        console.log('Share canceled or failed', e);
      }
    } else {
      handleCopy();
    }
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm">
          <motion.div
            initial={{ scale: 0.94, opacity: 0, y: 12 }}
            animate={{ scale: 1, opacity: 1, y: 0 }}
            exit={{ scale: 0.94, opacity: 0, y: 12 }}
            className="w-full max-w-lg bg-gradient-to-b from-[#21161E] via-[#1A1017] to-[#120B0F] border border-[#D4AF37]/50 rounded-2xl p-6 shadow-2xl text-white relative overflow-hidden"
          >
            <div className="flex items-center justify-between pb-4 border-b border-[#D4AF37]/20">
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
                onClick={onClose}
                className="p-1.5 rounded-full text-amber-200/70 hover:text-white hover:bg-white/10"
                aria-label="Fermer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="my-5 p-4 rounded-xl bg-[#120B0F] border border-[#D4AF37]/30 space-y-3">
              <div className="flex items-center justify-between text-xs text-[#F3C649] font-semibold gap-2">
                <span className="truncate">{data.title}</span>
                <span className="text-amber-300/80 font-mono shrink-0">{data.subtitle}</span>
              </div>

              <p className="text-sm font-serif italic leading-relaxed text-amber-100/90 max-h-48 overflow-y-auto whitespace-pre-line">
                « {data.text} »
              </p>

              <div className="text-right text-xs text-amber-300 font-medium font-mono">
                — {data.reference}
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3 pt-2">
              <button
                onClick={handleCopy}
                className="flex items-center justify-center space-x-2 py-2.5 px-4 rounded-xl bg-[#2C1D27] hover:bg-[#3D2937] text-amber-200 font-semibold text-sm border border-[#D4AF37]/30 transition-all active:scale-95"
              >
                {copied ? (
                  <>
                    <Check className="w-4 h-4 text-emerald-400" />
                    <span className="text-emerald-400">Copié !</span>
                  </>
                ) : (
                  <>
                    <Copy className="w-4 h-4" />
                    <span>Copier le texte</span>
                  </>
                )}
              </button>

              <button
                onClick={handleNativeShare}
                className="flex items-center justify-center space-x-2 py-2.5 px-4 rounded-xl bg-gradient-to-r from-[#D4AF37] to-[#C59B27] hover:from-[#E3BC45] hover:to-[#D4AF37] text-black font-extrabold text-sm shadow-lg shadow-[#D4AF37]/20 transition-all active:scale-95"
              >
                <Share2 className="w-4 h-4" />
                <span>Partager</span>
              </button>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
};
