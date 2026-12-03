import React, { useState } from 'react';
import { motion } from 'motion/react';
import { Sparkles, Calendar, BookOpen, ShieldCheck, Heart, Award, ArrowLeft, Gem, Lock, Unlock } from 'lucide-react';

interface TheStoryOfOviraProps {
  onClose?: () => void;
  isSecretUnlocked?: boolean;
}

export default function TheStoryOfOvira({ onClose, isSecretUnlocked = false }: TheStoryOfOviraProps) {
  const [activeSection, setActiveSection] = useState<'philosophy' | 'craftsmanship' | 'innovation' | 'legacy' | 'founder'>(
    'philosophy'
  );

  const timelineEvents = [
    {
      year: "2020",
      title: "The Golden Weave",
      desc: "Ovira Couture was founded with a singular focus: to liberate classical Indian luxury from heavy, uncomfortable drapes and introduce lightweight, flowing silhouettes with heritage Kanjeevaram and Banarasi zari work."
    },
    {
      year: "2022",
      title: "Milan Couture Debut",
      desc: "Presented the first 'Chambres d'Or' capsule collection in Milan, fusing premium gold brocade borders with contemporary structured gowns, receiving high critical acclaim."
    },
    {
      year: "2024",
      title: "Intelligent Style Integration",
      desc: "Pioneered the luxurious AI Studio. Fusing professional human style expertise with advanced biometric face and skin colorimetry analysis for truly bespoke wardrobe curation."
    },
    {
      year: "2026",
      title: "The Ultimate Atelier",
      desc: "Launching absolute secure delivery pipelines, patron loyalty privileges, and live-tracking dispatch portals, establishing the gold standard of luxury digital fashion."
    }
  ];

  const signatureStyles = [
    { title: "The Sovereign Saree Sensation", category: "Heritage Silk", description: "Infused with pure champagne gold and fine silver zardozi borders, handwoven over 180 hours." },
    { title: "Sculpted Champagne Corset Gown", category: "Contemporary Fusion", description: "Double-layered silk tulle structured around an exquisite, hand-molded bodice." },
    { title: "Ivory Pearl Zardozi Blazer Set", category: "Modern Tailoring", description: "Structured shoulder lines decorated with hand-sewn seed pearls, celebrating absolute confidence." }
  ];

  return (
    <div className="w-full max-w-5xl mx-auto py-6 px-2 text-left space-y-10">
      
      {/* Header Banner */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 border-b border-[#D4AF37]/20 pb-6">
        <div className="space-y-1">
          <div className="flex items-center gap-1.5 text-[#D4AF37]">
            <Gem className="w-4 h-4 animate-spin-slow" />
            <span className="text-[10px] font-mono uppercase tracking-[0.3em] font-bold">L'Atelier de la Création</span>
          </div>
          <h2 className="font-serif text-3xl font-black text-zinc-950 dark:text-zinc-50 tracking-tight flex items-center gap-2">
            THE STORY OF <span className="text-amber-600 dark:text-amber-400">OVIRA</span>
          </h2>
          <p className="text-xs text-zinc-500 dark:text-zinc-400 font-light font-serif italic">
            "Fashion Crafted for You – Where Heritage Splendor Meets Smart Personal Curation."
          </p>
        </div>

        {onClose && (
          <button
            onClick={onClose}
            className="px-4 py-2 bg-zinc-950 text-white dark:bg-zinc-100 dark:text-zinc-900 rounded-xl font-mono text-[10px] font-bold uppercase tracking-wider flex items-center gap-1.5 shadow-md hover:opacity-90 transition-all active:scale-95 cursor-pointer"
          >
            <ArrowLeft className="w-3.5 h-3.5" /> Close Memoir
          </button>
        )}
      </div>

      {/* Luxury Navigation Tabs */}
      <div className="flex flex-wrap gap-2 border-b border-zinc-200 dark:border-zinc-850 pb-4">
        {[
          { id: 'philosophy', label: 'Brand Philosophy' },
          { id: 'craftsmanship', label: 'Artisanal Craftsmanship' },
          { id: 'innovation', label: 'AI Couture Innovation' },
          { id: 'legacy', label: 'Atelier Legacy' },
          { id: 'founder', label: "Founder's Story", isLocked: !isSecretUnlocked }
        ].map((sec) => (
          <button
            key={sec.id}
            onClick={() => {
              if (sec.isLocked) return;
              setActiveSection(sec.id as any);
            }}
            disabled={sec.isLocked}
            className={`px-4 py-2 text-xs font-serif rounded-full border transition-all flex items-center gap-1.5 ${
              activeSection === sec.id
                ? 'bg-amber-500/10 border-amber-500/40 text-amber-700 dark:text-amber-400 font-bold'
                : sec.isLocked
                ? 'bg-zinc-100 dark:bg-zinc-900/30 border-zinc-200 dark:border-zinc-900 text-zinc-400 dark:text-zinc-600 cursor-not-allowed'
                : 'bg-white dark:bg-zinc-950 border-zinc-200 dark:border-zinc-850 text-zinc-600 dark:text-zinc-350 hover:bg-zinc-50 dark:hover:bg-zinc-900 cursor-pointer'
            }`}
          >
            {sec.isLocked ? <Lock className="w-3 h-3" /> : sec.id === 'founder' ? <Unlock className="w-3 h-3 text-emerald-500" /> : null}
            {sec.label}
          </button>
        ))}
      </div>

      {/* Main Tab Content Viewport */}
      <div className="min-h-[250px]">
        {activeSection === 'philosophy' && (
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            className="grid grid-cols-1 md:grid-cols-12 gap-8 items-start"
          >
            <div className="md:col-span-6 space-y-4">
              <span className="text-[9px] font-mono uppercase tracking-widest text-[#D4AF37] font-bold block">Philosophy of Grace</span>
              <h3 className="font-serif text-2xl font-bold text-zinc-900 dark:text-zinc-100">Couture Crafted Specifically For Your Aura</h3>
              <p className="text-xs text-zinc-600 dark:text-zinc-300 leading-relaxed font-serif font-light">
                At OVIRA COUTURE, we reject the industrial, mass-produced approach to fashion. We believe every piece of clothing should act as an extension of the wearer's unique geometry, color compatibility, and personal statement.
              </p>
              <p className="text-xs text-zinc-600 dark:text-zinc-300 leading-relaxed font-serif font-light">
                Our designs integrate classic Indian weaves with fluid contemporary silhouettes, ensuring you wrap yourself in absolute royalty, luxury, and confidence.
              </p>
            </div>
            <div className="md:col-span-6 p-6 rounded-3xl border border-[#D4AF37]/20 bg-gradient-to-br from-[#FCFAF7] via-white to-amber-500/5 dark:from-zinc-900/40 dark:to-zinc-950 shadow-xl space-y-4">
              <div className="flex items-center gap-2">
                <Sparkles className="w-5 h-5 text-amber-500 animate-pulse" />
                <h4 className="font-serif font-bold text-sm text-zinc-900 dark:text-zinc-100">The "O" Monogram Spirit</h4>
              </div>
              <p className="text-xs text-zinc-700 dark:text-zinc-300 font-serif leading-relaxed font-light">
                The Ovira "O" monogram symbolizes the endless cycle of classical artistic creation. Just as gold wire is continuously spun around handlooms, our commitment to timeless style knows no bounds. It represents grace, perfection, and the divine harmony of the universe.
              </p>
            </div>
          </motion.div>
        )}

        {activeSection === 'craftsmanship' && (
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            className="space-y-6"
          >
            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
              <div className="space-y-4">
                <span className="text-[9px] font-mono uppercase tracking-widest text-[#D4AF37] font-bold block">Pure Handloomed Silks</span>
                <h3 className="font-serif text-2xl font-bold text-zinc-900 dark:text-zinc-100">Weaving Heritage Thread by Thread</h3>
                <p className="text-xs text-zinc-600 dark:text-zinc-300 leading-relaxed font-serif font-light">
                  Our materials are sourced directly from verified master weavers across Chennai, Kanchipuram, and Varanasi. We use only organic mulberry silk dyed with pure vegetable pigments. Each border is woven with certified real silver wire, gilded with 24-karat gold zari, preserving heritage techniques that have flourished for centuries.
                </p>
              </div>
              <div className="space-y-4">
                <span className="text-[9px] font-mono uppercase tracking-widest text-[#D4AF37] font-bold block">Certified Authentication</span>
                <h3 className="font-serif text-2xl font-bold text-zinc-900 dark:text-zinc-100">Artisanal Pipelines</h3>
                <p className="text-xs text-zinc-600 dark:text-zinc-300 leading-relaxed font-serif font-light">
                  Every saree, lehenga, or gown leaving our atelier bears an embedded authenticity registry. This guarantees fair wages to original handloom weavers and authenticates the purity of the precious metallic threads woven into your attire.
                </p>
              </div>
            </div>

            <div className="pt-6 border-t border-zinc-150 dark:border-zinc-850">
              <h4 className="font-serif font-bold text-sm text-zinc-900 dark:text-zinc-100 mb-4">Ovira Atelier Signature Silhouettes</h4>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                {signatureStyles.map((sty, idx) => (
                  <div key={idx} className="p-4 rounded-xl border border-zinc-200 dark:border-zinc-850 bg-[#FAF9F6] dark:bg-zinc-950/60 space-y-1.5 text-left">
                    <span className="text-[9px] font-mono uppercase text-amber-600 dark:text-amber-450 block font-bold">{sty.category}</span>
                    <h5 className="font-serif font-bold text-xs text-zinc-900 dark:text-zinc-100 leading-tight">{sty.title}</h5>
                    <p className="text-[10px] text-zinc-500 dark:text-zinc-400 leading-normal font-serif font-light">{sty.description}</p>
                  </div>
                ))}
              </div>
            </div>
          </motion.div>
        )}

        {activeSection === 'innovation' && (
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            className="grid grid-cols-1 md:grid-cols-12 gap-8 items-start"
          >
            <div className="md:col-span-7 space-y-4">
              <span className="text-[9px] font-mono uppercase tracking-widest text-[#D4AF37] font-bold block">Biometric Fashion Synthesis</span>
              <h3 className="font-serif text-2xl font-bold text-zinc-900 dark:text-zinc-100">AI Studio: The Modern Digital Salon</h3>
              <p className="text-xs text-zinc-600 dark:text-zinc-300 leading-relaxed font-serif font-light">
                OVIRA COUTURE is the pioneer in AI-assisted luxury fashion. Rather than feeding you generic recommendations, our secure, server-side Gemini system evaluates real-time skin tones, undertones, facial shapes, and posture to assemble a bespoke 10-look wardrobe coordinates list.
              </p>
              <p className="text-xs text-zinc-600 dark:text-zinc-300 leading-relaxed font-serif font-light">
                We strictly protect your image privacy. Your biometric scan is processed on-the-fly and never stored on persistent public servers, ensuring absolute, uncompromising security.
              </p>
            </div>
            <div className="md:col-span-5 p-6 rounded-3xl border border-zinc-200 dark:border-zinc-850 bg-white dark:bg-zinc-900/10 space-y-4">
              <div className="flex items-center gap-2">
                <ShieldCheck className="w-5 h-5 text-emerald-500" />
                <h4 className="font-serif font-bold text-xs text-zinc-900 dark:text-zinc-100 uppercase tracking-wider">Uncompromising Standards</h4>
              </div>
              <p className="text-[11px] text-zinc-550 dark:text-zinc-400 font-mono leading-relaxed">
                ✓ Strict Face Detection Validation<br />
                ✓ True Color Palette Science<br />
                ✓ No Random Recommendations<br />
                ✓ 100% Client-Side Privacy Shield
              </p>
            </div>
          </motion.div>
        )}

        {activeSection === 'legacy' && (
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            className="space-y-8"
          >
            <div className="text-center space-y-2 max-w-md mx-auto">
              <Award className="w-6 h-6 text-[#D4AF37] mx-auto animate-bounce" />
              <h3 className="font-serif text-xl font-bold text-zinc-950 dark:text-zinc-50">Timeline of Our Metamorphosis</h3>
              <p className="text-[11px] text-zinc-500 font-light font-serif">
                Chronology of OVIRA COUTURE's prominent checkpoints.
              </p>
            </div>

            <div className="relative border-l border-[#D4AF37]/20 pl-6 space-y-8 max-w-3xl mx-auto">
              {timelineEvents.map((ev, idx) => (
                <div key={idx} className="relative group">
                  <div className="absolute left-[-31px] top-1.5 w-4.5 h-4.5 rounded-full border-2 border-amber-500 bg-white dark:bg-zinc-900 flex items-center justify-center shadow-md">
                    <Calendar className="w-2.5 h-2.5 text-amber-600" />
                  </div>
                  <div className="space-y-1">
                    <span className="font-mono text-[10px] font-black text-amber-700 dark:text-amber-400 bg-amber-500/10 px-2 py-0.5 rounded border border-amber-500/20">
                      {ev.year}
                    </span>
                    <h4 className="font-serif font-bold text-sm text-zinc-950 dark:text-zinc-50 mt-1">
                      {ev.title}
                    </h4>
                    <p className="text-xs text-zinc-550 dark:text-zinc-400 leading-relaxed font-serif font-light">
                      {ev.desc}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </motion.div>
        )}

        {activeSection === 'founder' && isSecretUnlocked && (
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            className="grid grid-cols-1 md:grid-cols-12 gap-8 items-start"
          >
            <div className="md:col-span-12 p-8 rounded-3xl border border-emerald-500/20 bg-emerald-500/5 dark:bg-emerald-950/10 space-y-4">
              <div className="flex items-center gap-2">
                <Unlock className="w-5 h-5 text-emerald-500 animate-bounce" />
                <h4 className="font-serif text-xl font-black text-emerald-800 dark:text-emerald-400 uppercase tracking-widest">
                  ✧ UNLOCKED: FOUNDER'S SECRET JOURNEY ✧
                </h4>
              </div>
              <div className="space-y-4 text-xs leading-relaxed text-zinc-750 dark:text-zinc-300 font-serif font-light">
                <p>
                  Welcome into the sanctum, dear patron. You have triggered the secret seal of the Ovira Atelier. 
                </p>
                <p>
                  Hailing from an ancestry deeply intertwined with Indian heritage handlooms, the founder of OVIRA COUTURE noticed a significant gap between classical drapes and contemporary global lifestyle wardrobes. The vision was to marry traditional silk aesthetics with structured Italian fits, so modern queens could express their lineage with contemporary elegance.
                </p>
                <p>
                  Our founder personally inspects the gold wire weight of each couture collection, visiting the handlooms in Chennai and Varanasi every month. By unlocking this story, you have become part of our elite inner circle. Use the special code <strong className="text-amber-600 dark:text-amber-400 font-bold font-mono text-sm bg-amber-500/10 px-2 py-1 rounded">FOUNDER15</strong> during checkout to redeem a private 15% discount as a token of our gratitude.
                </p>
              </div>
            </div>
          </motion.div>
        )}
      </div>

      {/* Secret Hint */}
      {!isSecretUnlocked && (
        <div className="text-center pt-4 border-t border-zinc-150 dark:border-zinc-850">
          <p className="text-[10px] text-zinc-400 font-mono tracking-widest flex items-center justify-center gap-1.5">
            <Lock className="w-3 h-3" /> SECRET FOUNDER'S STORY LOCK: Click the main brand logo 5 times consecutively to unlock the founder's memoir.
          </p>
        </div>
      )}

    </div>
  );
}
