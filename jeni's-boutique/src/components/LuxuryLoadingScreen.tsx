import React, { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Sparkles } from 'lucide-react';

export default function LuxuryLoadingScreen() {
  const [progress, setProgress] = useState(0);
  const [visible, setVisible] = useState(true);

  const quotes = [
    "\"Elegance is not standing out, but being remembered.\" — Giorgio Armani",
    "\"Fashion fades, only style remains the same.\" — Coco Chanel",
    "\"Dressing is a way of life.\" — Yves Saint Laurent",
    "\"Luxury is the ease of a t-shirt in a very expensive dress.\" — Karl Lagerfeld"
  ];

  const [currentQuote] = useState(() => quotes[Math.floor(Math.random() * quotes.length)]);

  useEffect(() => {
    const interval = setInterval(() => {
      setProgress((prev) => {
        if (prev >= 100) {
          clearInterval(interval);
          setTimeout(() => setVisible(false), 600);
          return 100;
        }
        return prev + 4;
      });
    }, 80);

    return () => clearInterval(interval);
  }, []);

  if (!visible) return null;

  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        transition={{ duration: 0.8, ease: 'easeInOut' }}
        className="fixed inset-0 z-50 flex flex-col items-center justify-center bg-[#FAF9F6] dark:bg-[#0A0A0A] text-zinc-900 dark:text-zinc-50"
      >
        <div className="max-w-md w-full px-6 text-center space-y-8">
          
          {/* Logo Animation */}
          <motion.div
            initial={{ scale: 0.95, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            transition={{ duration: 1, ease: 'easeOut' }}
            className="flex flex-col items-center space-y-3"
          >
            <div className="relative w-20 h-20 rounded-full border border-amber-500/35 flex items-center justify-center bg-white/50 dark:bg-zinc-900/50 shadow-xl backdrop-blur-md">
              <span className="font-serif text-3xl font-light tracking-widest text-amber-655 dark:text-amber-400">MÉ</span>
              <motion.div 
                animate={{ rotate: 360 }}
                transition={{ duration: 12, repeat: Infinity, ease: 'linear' }}
                className="absolute inset-0 rounded-full border-t-2 border-amber-500/60"
              />
            </div>
            
            <div className="space-y-1">
              <h1 className="font-serif text-2xl tracking-[0.25em] uppercase font-bold text-zinc-900 dark:text-zinc-100">
                OVIRA COUTURE
              </h1>
              <p className="text-[10px] uppercase tracking-[0.4em] font-mono text-zinc-550 dark:text-amber-500/80">
                Fashion Crafted for You
              </p>
            </div>
          </motion.div>

          {/* Inspirational Quote */}
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.4, duration: 0.8 }}
            className="h-16 flex items-center justify-center"
          >
            <p className="font-serif italic text-xs leading-relaxed text-zinc-550 dark:text-zinc-400 font-light px-4">
              {currentQuote}
            </p>
          </motion.div>

          {/* Luxury loading bar */}
          <div className="space-y-2">
            <div className="h-[2px] w-full bg-zinc-200 dark:bg-zinc-850 rounded-full overflow-hidden relative">
              <motion.div
                initial={{ width: '0%' }}
                animate={{ width: `${progress}%` }}
                className="h-full bg-gradient-to-r from-amber-500 via-rose-300 to-amber-600 rounded-full"
              />
            </div>
            
            <div className="flex justify-between items-center text-[9px] font-mono tracking-widest uppercase text-zinc-500">
              <span className="flex items-center gap-1">
                <Sparkles className="w-3 h-3 text-amber-500 animate-pulse" />
                Handcrafting visual fabrics
              </span>
              <span>{progress}%</span>
            </div>
          </div>

        </div>
      </motion.div>
    </AnimatePresence>
  );
}
