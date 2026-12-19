import React, { useEffect, useRef, useState } from 'react';
import { motion } from 'motion/react';
import { GuilgalLogo } from './GuilgalLogo';
import { Sparkles, ArrowRight } from 'lucide-react';

interface SplashScreenProps {
  onComplete: () => void;
}

export const SplashScreen: React.FC<SplashScreenProps> = ({ onComplete }) => {
  const [progress, setProgress] = useState(0);
  const completedRef = useRef(false);

  const finishSplash = () => {
    if (completedRef.current) return;
    completedRef.current = true;
    onComplete();
  };

  useEffect(() => {
    const duration = 2200;
    const intervalTime = 30;
    const step = 100 / (duration / intervalTime);
    let completionTimeout: ReturnType<typeof setTimeout> | null = null;

    const timer = setInterval(() => {
      setProgress((prev) => {
        if (prev >= 100) {
          clearInterval(timer);
          if (!completionTimeout) {
            completionTimeout = setTimeout(() => {
              finishSplash();
            }, 180);
          }
          return 100;
        }
        return Math.min(100, prev + step);
      });
    }, intervalTime);

    return () => {
      clearInterval(timer);
      if (completionTimeout) clearTimeout(completionTimeout);
    };
  }, []);

  return (
    <div className="fixed inset-0 z-50 flex flex-col items-center justify-between bg-gradient-to-b from-[#120D10] via-[#0A0709] to-[#040203] text-white p-6 overflow-hidden select-none">
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,rgba(212,175,55,0.15)_0%,transparent_70%)] pointer-events-none" />

      {/* Top Header / Skip Button */}
      <div className="w-full max-w-md flex justify-between items-center z-10 pt-4">
        <div className="flex items-center space-x-2 text-[#D4AF37] text-xs font-semibold tracking-wider uppercase bg-[#241A20]/80 backdrop-blur px-3 py-1.5 rounded-full border border-[#D4AF37]/30 shadow-sm">
          <Sparkles className="w-3.5 h-3.5 animate-pulse" />
          <span>Édition Complète</span>
        </div>
        <button
          onClick={finishSplash}
          className="flex items-center space-x-1 text-xs text-amber-200/70 hover:text-amber-300 transition-colors px-3 py-1.5 rounded-full border border-amber-500/20 hover:bg-amber-500/10 active:scale-95"
        >
          <span>Passer</span>
          <ArrowRight className="w-3.5 h-3.5" />
        </button>
      </div>

      {/* Main Center Content */}
      <div className="flex flex-col items-center justify-center my-auto z-10 text-center px-4">
        <motion.div
          initial={{ scale: 0.8, opacity: 0, y: 20 }}
          animate={{ scale: 1, opacity: 1, y: 0 }}
          transition={{ duration: 0.8, ease: 'easeOut' }}
          className="relative mb-6"
        >
          <div className="absolute -inset-4 bg-[#D4AF37]/20 rounded-full blur-2xl animate-pulse-slow" />
          <GuilgalLogo size={240} animated showShimmer />
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 15 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, delay: 0.3 }}
          className="space-y-2"
        >
          <h1 className="text-3xl sm:text-4xl font-extrabold tracking-widest text-transparent bg-clip-text bg-gradient-to-r from-[#FFE89C] via-[#F3C649] to-[#C59B27] font-serif uppercase drop-shadow-md">
            GUILGAL TABERNACLE
          </h1>
          <p className="text-xs sm:text-sm text-amber-200/80 font-medium tracking-wide max-w-xs mx-auto">
            RDC - LUBUMBASHI INTERDÉNOMINATIONNEL
          </p>
        </motion.div>

        {/* Verses Highlight Badge */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.8, delay: 0.6 }}
          className="mt-6 inline-block bg-gradient-to-r from-[#241A20] via-[#33232C] to-[#241A20] border border-[#D4AF37]/40 px-4 py-2 rounded-xl text-amber-100 text-xs shadow-lg"
        >
          <p className="font-serif italic text-amber-200/90">
            « Jésus-Christ est le même hier, aujourd'hui, et éternellement. »
          </p>
          <span className="text-[10px] text-[#D4AF37] font-semibold block text-right mt-1">
            Hébreux 13:8
          </span>
        </motion.div>
      </div>

      {/* Bottom Loading Progress Bar */}
      <div className="w-full max-w-xs z-10 pb-6 space-y-3">
        <div className="flex justify-between items-center text-[11px] font-medium text-amber-200/70">
          <span>Chargement des Écritures...</span>
          <span className="text-[#F3C649] font-bold tabular-nums">{Math.round(progress)}%</span>
        </div>
        <progress
          value={Math.round(progress)}
          max={100}
          className="w-full h-2 rounded-full overflow-hidden accent-[#D4AF37] bg-[#241A20]"
        />
      </div>
    </div>
  );
};
