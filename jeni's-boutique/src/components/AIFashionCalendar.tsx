import React, { useState } from 'react';
import { Calendar, Sparkles, MapPin, Sun, Moon, Sparkle, ArrowRight, BookOpen, Clock, Heart, Plus, Compass } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

export default function AIFashionCalendar() {
  const [selectedDay, setSelectedDay] = useState<number>(new Date().getDate());
  const [selectedOccasion, setSelectedOccasion] = useState<'Office' | 'College' | 'Party' | 'Wedding' | 'Festival' | 'Vacation'>('Office');
  const [activePlan, setActivePlan] = useState<any>(null);

  const daysInMonth = Array.from({ length: 30 }, (_, i) => i + 1);

  // Occasions Database for look matching
  const LOOKS_PLANNER = {
    Office: {
      title: "Consigliere Boardroom Suiting",
      outfit: "Zara Sand Beige Cotton double-breasted Blazer paired with high-waisted fluid crepe trouser pants.",
      jewelry: "OVIRA COUTURE Single Pearl Floating Necklace and classic Gold Huggies.",
      bags: "Prada Re-Edition Saffiano Handbag in black leather.",
      shoes: "Hermès Calfskin Slide Sandals.",
      makeup: "Ovira Peach Nude luminous lip gloss and soft apricot blush.",
      hairstyle: "Classic Center-Parted Low Chignon.",
      quote: "Command the boardroom with silent confidence and structural precision.",
      score: 98,
      weather: "Mild & Breezy (24°C) - Perfect for structured blazers"
    },
    College: {
      title: "Chic Academic Minimalist",
      outfit: "Biba Premium Ivory Cotton handblock Kurta layered over cropped white linen pants.",
      jewelry: "Fine Silver Filigree Jhumkas and thin silver cuffs.",
      bags: "H&M Premium Leather Mini Shoulder Bag.",
      shoes: "Needledust Pastel Floral Threadwork Juttis.",
      makeup: "Charlotte Tilbury Pillow Talk Original Pink Nude and rose-dust cheeks.",
      hairstyle: "Romantic Wispy Face-Framing Messy Bun.",
      quote: "Let your daily coordinate celebrate heritage print blocks and organic cotton ease.",
      score: 95,
      weather: "Warm & Sunny (29°C) - Sustainable breathable cotton recommended"
    },
    Party: {
      title: "Midnight Shimmer Soirée",
      outfit: "H&M Atelier Velvet Cowl Slip Gown in deep emerald green, styled with customized thin crystal straps.",
      jewelry: "Art-Deco Geometric Diamond Collar and matching Halo Studs.",
      bags: "Zara Metallic Mesh Box Clutch.",
      shoes: "Jimmy Choo Glittering Ankle-Wrap Stiletto Heels.",
      makeup: "Dior Rouge 999 Classic Crimson Red and cool charcoal smoked eyeshadow.",
      hairstyle: "Sleek Side-Parted Liquid Glass Hair Bob.",
      quote: "Glow with absolute radiance. Let metallic mesh catch every flicker of twilight.",
      score: 97,
      weather: "Pleasant Evening (21°C) - Rich velvet slip drape is perfect"
    },
    Wedding: {
      title: "Imperial Sabyasachi Heritage Drape",
      outfit: "Sabyasachi Heritage Crimson Bridal Lehenga adorned with antique gold zardozi motifs and sheer organza dupatta.",
      jewelry: "Royal Antique Gold Kundan Choker and heavy yellow gold Filigree Chandbalis.",
      bags: "Sabyasachi Heritage Velvet Potli Bag with handcrafted zardozi tasseling.",
      shoes: "Biba Hand-Embroidered Raw Silk Festive Juttis.",
      makeup: "Tom Ford Matte Terracotta Chilli Lip and golden-bronze shimmer eyeshadow.",
      hairstyle: "Traditional Jasmine-Adorned Gajra Braided Bun.",
      quote: "Honor timeless craftsmanship. Let raw silk and heavy kundan tell an ancient royal love story.",
      score: 99,
      weather: "Mild Indoors (22°C) - Rich heavy zardozi coordinates beautifully"
    },
    Festival: {
      title: "L'Harmonie Banarasi Splendor",
      outfit: "Ajio Luxe Banarasi Katan Silk Saree featuring hand-woven gold zari jaal motifs.",
      jewelry: "Polki Diamond Heritage Studs and traditional Gold Temple wrist-bands.",
      bags: "Biba Zardozi Embroidered Silk Potli.",
      shoes: "OVIRA COUTURE Liquid Gold Strappy Sandals.",
      makeup: "Charlotte Tilbury Walk of No Shame and baked peach blush.",
      hairstyle: "Chic Soft French Twist secured with a gold-leaf clasp.",
      quote: "Celebrate tradition through the pristine weave of pure katan silk.",
      score: 96,
      weather: "Brisk & Festive (19°C) - Handloom katan silk offers natural premium warm structure"
    },
    Vacation: {
      title: "Cote d'Azur Riviera Sun-Dress",
      outfit: "Anita Dongre Sage Mint Organza printed midi sundress with scalloped lace-trimmed borders.",
      jewelry: "Baroque Pearl Droplets with Brushed Gold hoops.",
      bags: "Nykaa Fashion Beaded Shell Box Minaudière.",
      shoes: "OVIRA COUTURE Gold-Foil Metallic Flat Sandals.",
      makeup: "Dior Addict Lip Glow Mahogany and sun-kissed glow highlights.",
      hairstyle: "Tousled Beachy Waves with fine pearl pins.",
      quote: "Breathe in the ocean breeze in flowy hand-painted floral organza silhouettes.",
      score: 94,
      weather: "Balmy Sea Winds (31°C) - Semi-sheer organza keeps you elegantly cool"
    }
  };

  const handleGeneratePlan = () => {
    setActivePlan(LOOKS_PLANNER[selectedOccasion]);
  };

  return (
    <div className="w-full max-w-7xl mx-auto py-4 text-left space-y-8 text-[#F8F7F2]">
      
      {/* Page Header */}
      <div className="border-b border-[#D4AF37]/20 pb-6">
        <span className="text-xs font-mono text-[#D4AF37] uppercase tracking-widest flex items-center gap-2">
          <Calendar className="w-3.5 h-3.5" /> Luxury Wardrobe Organizer
        </span>
        <h2 className="font-serif font-black text-3xl text-zinc-100 mt-1">
          📅 AI Fashion Calendar
        </h2>
        <p className="text-xs text-zinc-400 font-light mt-1">
          Coordinate your lifestyle schedule. Select an occasion (Office, College, Party, Wedding, Festival, Vacation), pick your calendar day, and let the OVIRA COUTURE AI assemble your perfect outfit coordinates.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        
        {/* LEFT COLUMN: Occasions & Calendar Month View (Col-span 5) */}
        <div className="lg:col-span-5 space-y-6">
          
          {/* Occasion Pickers */}
          <div className="p-6 rounded-3xl border border-zinc-800 bg-zinc-900/10 backdrop-blur-sm space-y-4">
            <h4 className="font-serif font-bold text-sm text-zinc-200 flex items-center gap-2">
              <Compass className="w-4 h-4 text-[#D4AF37]" />
              <span>Select Daily Occasion</span>
            </h4>

            <div className="grid grid-cols-2 gap-2">
              {(['Office', 'College', 'Party', 'Wedding', 'Festival', 'Vacation'] as const).map(oc => (
                <button
                  key={oc}
                  onClick={() => {
                    setSelectedOccasion(oc);
                    setActivePlan(null); // Reset when switching
                  }}
                  className={`py-3 px-4 rounded-xl text-xs font-serif font-black transition-all flex items-center justify-between cursor-pointer ${selectedOccasion === oc ? 'bg-[#D4AF37] text-zinc-950 shadow-md' : 'bg-zinc-900/40 text-zinc-300 border border-zinc-850 hover:bg-zinc-900'}`}
                >
                  <span>{oc}</span>
                  <ArrowRight className="w-3.5 h-3.5 opacity-50" />
                </button>
              ))}
            </div>
          </div>

          {/* June Calendar grid simulation */}
          <div className="p-6 rounded-3xl border border-zinc-800 bg-zinc-900/10 backdrop-blur-sm space-y-4">
            <div className="flex items-center justify-between">
              <h4 className="font-serif font-bold text-sm text-zinc-200">June 2026</h4>
              <span className="text-[10px] font-mono text-zinc-400 uppercase tracking-widest">Active Month</span>
            </div>

            <div className="grid grid-cols-7 gap-2 text-center text-[10px] font-mono font-bold text-zinc-500 uppercase tracking-wider border-b border-zinc-850 pb-2">
              <span>S</span><span>M</span><span>T</span><span>W</span><span>T</span><span>F</span><span>S</span>
            </div>

            <div className="grid grid-cols-7 gap-2">
              {daysInMonth.map(day => (
                <button
                  key={day}
                  onClick={() => {
                    setSelectedDay(day);
                    setActivePlan(null);
                  }}
                  className={`aspect-square rounded-lg flex items-center justify-center font-mono text-xs font-bold transition-all cursor-pointer ${selectedDay === day ? 'bg-[#D4AF37] text-zinc-950 shadow-md scale-105' : 'bg-zinc-950/40 text-zinc-300 hover:bg-zinc-900 border border-zinc-900/40'}`}
                >
                  {day}
                </button>
              ))}
            </div>
          </div>

          <button
            onClick={handleGeneratePlan}
            className="w-full py-3.5 bg-gradient-to-r from-[#D4AF37] to-[#E6B8AF] text-zinc-950 font-mono text-xs font-black uppercase tracking-widest rounded-2xl hover:opacity-95 active:scale-95 transition-all cursor-pointer shadow-lg flex items-center justify-center gap-2"
          >
            <Sparkles className="w-4 h-4" /> Assembled Daily Coordinate Lookbook
          </button>

        </div>

        {/* RIGHT COLUMN: Assembled Dynamic Planner (Col-span 7) */}
        <div className="lg:col-span-7">
          <AnimatePresence mode="wait">
            {activePlan ? (
              <motion.div
                initial={{ opacity: 0, scale: 0.98 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.98 }}
                className="p-8 rounded-3xl border border-zinc-800 bg-[#1e1e1e] space-y-6"
              >
                {/* Header coordinates */}
                <div className="flex justify-between items-start border-b border-zinc-800 pb-5">
                  <div className="text-left space-y-1">
                    <span className="text-[9.5px] font-mono text-[#D4AF37] bg-[#D4AF37]/10 px-2.5 py-1 rounded-full uppercase tracking-wider font-bold">
                      June {selectedDay}, 2026 ✦ {selectedOccasion} Plan
                    </span>
                    <h3 className="font-serif font-black text-xl text-zinc-100 pt-1 leading-tight">
                      {activePlan.title}
                    </h3>
                  </div>

                  <div className="text-right">
                    <span className="text-[10px] font-mono text-zinc-400 block uppercase">Match Level</span>
                    <span className="font-serif font-black text-xl text-[#0F8B8D]">{activePlan.score}%</span>
                  </div>
                </div>

                {/* Weather Grounding Alert */}
                <div className="p-3 bg-zinc-900 rounded-xl border border-zinc-800 flex items-center justify-between text-xs font-mono text-zinc-300">
                  <div className="flex items-center gap-2">
                    <Sun className="w-4 h-4 text-[#D4AF37]" />
                    <span>{activePlan.weather}</span>
                  </div>
                  <span className="text-[10px] text-zinc-500 font-bold">LIVE METAR GROUNDED</span>
                </div>

                {/* Outfit breakdown closet */}
                <div className="space-y-4 text-xs">
                  
                  {/* Outfit */}
                  <div className="p-4 bg-zinc-950/60 rounded-2xl border border-zinc-850 flex items-start gap-4 text-left">
                    <span className="text-xl">👗</span>
                    <div className="space-y-0.5">
                      <span className="text-[9px] font-mono text-zinc-500 uppercase font-bold">Couture Silhouettes</span>
                      <p className="font-serif font-bold text-zinc-200 leading-normal">{activePlan.outfit}</p>
                    </div>
                  </div>

                  {/* Jewelry */}
                  <div className="p-4 bg-zinc-950/60 rounded-2xl border border-zinc-850 flex items-start gap-4 text-left">
                    <span className="text-xl">💎</span>
                    <div className="space-y-0.5">
                      <span className="text-[9px] font-mono text-zinc-500 uppercase font-bold">Jewelry Elements</span>
                      <p className="font-serif text-zinc-300 leading-normal">{activePlan.jewelry}</p>
                    </div>
                  </div>

                  {/* Makeup & Hair */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div className="p-4 bg-zinc-950/60 rounded-2xl border border-zinc-850 flex items-start gap-3.5 text-left">
                      <span className="text-lg">💄</span>
                      <div className="space-y-0.5">
                        <span className="text-[9px] font-mono text-zinc-500 uppercase font-bold">Lipstick & Blush</span>
                        <p className="font-serif text-zinc-300 leading-tight">{activePlan.makeup}</p>
                      </div>
                    </div>
                    <div className="p-4 bg-zinc-950/60 rounded-2xl border border-zinc-850 flex items-start gap-3.5 text-left">
                      <span className="text-lg">💁‍♀️</span>
                      <div className="space-y-0.5">
                        <span className="text-[9px] font-mono text-zinc-500 uppercase font-bold">Hairstyle Contour</span>
                        <p className="font-serif text-zinc-300 leading-tight">{activePlan.hairstyle}</p>
                      </div>
                    </div>
                  </div>

                  {/* Bags & Shoes */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div className="p-4 bg-zinc-950/60 rounded-2xl border border-zinc-850 flex items-start gap-3.5 text-left">
                      <span className="text-lg">👜</span>
                      <div className="space-y-0.5">
                        <span className="text-[9px] font-mono text-zinc-500 uppercase font-bold">Designer Handbag</span>
                        <p className="font-serif text-zinc-300 leading-tight">{activePlan.bags}</p>
                      </div>
                    </div>
                    <div className="p-4 bg-zinc-950/60 rounded-2xl border border-zinc-850 flex items-start gap-3.5 text-left">
                      <span className="text-lg">👠</span>
                      <div className="space-y-0.5">
                        <span className="text-[9px] font-mono text-zinc-500 uppercase font-bold">Footwear</span>
                        <p className="font-serif text-zinc-300 leading-tight">{activePlan.shoes}</p>
                      </div>
                    </div>
                  </div>

                </div>

                {/* Designer Quote banner */}
                <div className="p-4 bg-[#D4AF37]/5 border border-[#D4AF37]/20 rounded-2xl font-serif text-xs text-[#D4AF37] leading-relaxed italic">
                  "{activePlan.quote}"
                </div>

              </motion.div>
            ) : (
              <div className="p-12 text-center rounded-3xl border border-zinc-800 bg-zinc-900/10 backdrop-blur-sm space-y-4 text-zinc-500 py-24">
                <Compass className="w-12 h-12 text-zinc-700 mx-auto animate-pulse" />
                <h4 className="font-serif font-bold text-base text-zinc-300">Awaiting Calendar Coordinate Compilation</h4>
                <p className="text-xs max-w-xs mx-auto leading-relaxed">
                  Select a day in the calendar grid and click the generate button above to compile your personalized, brand-guided fashion coordinates.
                </p>
              </div>
            )}
          </AnimatePresence>
        </div>

      </div>

    </div>
  );
}
