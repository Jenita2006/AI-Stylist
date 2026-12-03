import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Sparkles, X, Gem, Unlock } from 'lucide-react';
import TheStoryOfOvira from './TheStoryOfOvira';

export default function MagicLogoReveal() {
  const [isOpen, setIsOpen] = useState(false);
  const [clickCount, setClickCount] = useState(0);
  const [isSecretUnlocked, setIsSecretUnlocked] = useState(false);

  const handleLogoClick = () => {
    const nextCount = clickCount + 1;
    setClickCount(nextCount);
    if (nextCount >= 5) {
      setIsSecretUnlocked(true);
    }
    setIsOpen(true);
  };

  const handleClose = () => {
    setIsOpen(false);
    // Reset click count when closing so they can unlock it again if they wish, or keep it unlocked!
  };

  return (
    <div className="w-full flex flex-col items-center justify-center py-8 border-b border-zinc-200/60 dark:border-zinc-900 bg-white dark:bg-zinc-950 relative overflow-hidden rounded-3xl">
      
      {/* Absolute back decor */}
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-80 h-80 bg-amber-500/5 dark:bg-amber-500/10 rounded-full blur-3xl pointer-events-none" />

      {/* Big Animated Logo Anchor */}
      <motion.button
        onClick={handleLogoClick}
        className="group flex flex-col items-center gap-1 focus:outline-none relative z-10 cursor-pointer"
        whileHover={{ scale: 1.02 }}
        whileTap={{ scale: 0.98 }}
      >
        {/* Glowing Logo Monogram */}
        <div className="relative w-24 h-24 flex items-center justify-center">
          {/* Rotating golden outline */}
          <div className="absolute inset-0 border-2 border-amber-500/40 rotate-45 rounded-xl group-hover:border-amber-400 group-hover:shadow-[0_0_25px_rgba(245,158,11,0.35)] transition-all duration-700" />
          <div className="absolute inset-2 border border-amber-300/20 rotate-45 rounded-lg animate-[spin_10s_linear_infinite]" />
          
          <span className="font-serif text-4xl font-light tracking-wider text-transparent bg-clip-text bg-gradient-to-r from-amber-600 via-amber-200 to-amber-400 z-10 select-none">
            O
          </span>
          
          <div className="absolute -top-1.5 -right-1.5">
            <Sparkles className="w-4 h-4 text-amber-500 animate-bounce" />
          </div>
        </div>

        <div className="text-center mt-3">
          <h1 className="font-serif text-xl tracking-[0.25em] font-black text-zinc-900 dark:text-zinc-150 uppercase flex items-center gap-1.5 justify-center">
            OVIRA COUTURE
          </h1>
          <p className="text-[10px] uppercase tracking-[0.35em] font-mono text-amber-600 dark:text-amber-400 flex items-center gap-1.5 justify-center font-bold">
            <span>Fashion Crafted for You</span>
            <span className="w-1.5 h-1.5 rounded-full bg-amber-500 animate-ping" />
          </p>

          {isSecretUnlocked ? (
            <span className="text-[10px] text-emerald-600 dark:text-emerald-400 font-mono font-bold mt-2 flex items-center gap-1 justify-center animate-pulse">
              <Unlock className="w-3 h-3" /> Founder's Secret Unlocked! Click to View ✦
            </span>
          ) : (
            <span className="text-[10px] text-amber-600 dark:text-amber-400 hover:underline mt-2 block font-mono font-bold">
              ✦ Click to Unveil Our Story ✦
            </span>
          )}
        </div>
      </motion.button>

      {/* MAGICAL STORY CARD OVERLAY */}
      <AnimatePresence>
        {isOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            
            {/* Dark blur backdrop */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={handleClose}
              className="absolute inset-0 bg-zinc-950/80 backdrop-blur-md"
            />

            {/* Magazine-style story card */}
            <motion.div
              initial={{ opacity: 0, scale: 0.92, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.92, y: 20 }}
              transition={{ type: 'spring', damping: 25, stiffness: 180 }}
              className="relative w-full max-w-4xl bg-[#FCFAF7] dark:bg-zinc-950 text-zinc-800 dark:text-zinc-250 border border-amber-500/20 rounded-3xl p-6 md:p-10 shadow-2xl overflow-hidden text-left max-h-[90vh] overflow-y-auto"
            >
              {/* Close Button */}
              <button
                onClick={handleClose}
                className="absolute top-6 right-6 p-2 rounded-full bg-zinc-100 hover:bg-zinc-200 dark:bg-zinc-900 dark:hover:bg-zinc-800 transition-colors cursor-pointer z-20"
                title="Close"
              >
                <X className="w-5 h-5 text-zinc-500 hover:text-zinc-900 dark:hover:text-zinc-200" />
              </button>

              <TheStoryOfOvira onClose={handleClose} isSecretUnlocked={isSecretUnlocked} />

            </motion.div>
          </div>
        )}
      </AnimatePresence>

    </div>
  );
}
