import React, { useState } from 'react';
import { 
  Mail, Phone, MapPin, Globe, Share2, Sparkles, 
  Linkedin, Instagram, Compass, CheckCircle, Smartphone 
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

export default function DigitalVisitingCard() {
  const [copied, setCopied] = useState(false);
  const [rotated, setRotated] = useState(false);

  const cardDetails = {
    founder: "Ovira",
    title: "Chief Creative Director & Curator",
    brand: "OVIRA COUTURE",
    tagline: "Fashion Crafted for You",
    phone: "+91 90000 12345",
    email: "concierge@oviracouture.com",
    address: "The Golden Atelier, 4th Floor, Crescent Tower, Marine Drive, Mumbai, IN",
    website: "www.oviracouture.com",
    socials: {
      instagram: "https://instagram.com/oviracouture",
      pinterest: "https://pinterest.com/oviracouture",
      linkedin: "https://linkedin.com/company/oviracouture"
    }
  };

  const handleShare = () => {
    navigator.clipboard.writeText(JSON.stringify(cardDetails, null, 2));
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div id="visiting-card" className="w-full max-w-md mx-auto py-8 px-4 flex flex-col items-center">
      
      {/* Title */}
      <div className="text-center space-y-1 max-w-xs mx-auto mb-6">
        <span className="text-[9px] uppercase font-mono tracking-[0.3em] text-[#D4AF37] block font-bold">
          L'identité Numérique
        </span>
        <h2 className="font-serif text-xl font-bold text-zinc-900 dark:text-zinc-100">
          Digital Visiting Card
        </h2>
        <p className="text-[10px] text-zinc-550 dark:text-zinc-400 font-light font-serif">
          Click the card to rotate. Share or save this credential to your private contacts.
        </p>
      </div>

      {/* 3D Rotating Card Container */}
      <div 
        className="w-full h-64 [perspective:1000px] cursor-pointer group"
        onClick={() => setRotated(!rotated)}
      >
        <motion.div 
          className="relative w-full h-full [transform-style:preserve-3d] transition-all duration-700"
          animate={{ rotateY: rotated ? 180 : 0 }}
        >
          {/* FRONT SIDE */}
          <div className="absolute w-full h-full rounded-3xl border border-amber-500/20 bg-zinc-950 text-white p-6 shadow-2xl flex flex-col justify-between overflow-hidden [backface-visibility:hidden]">
            
            {/* Background elements */}
            <div className="absolute top-[-50%] left-[-20%] w-[120%] h-[150%] bg-[radial-gradient(circle_at_center,_rgba(245,158,11,0.08)_0%,_transparent_60%)] pointer-events-none" />
            <div className="absolute bottom-[-10px] right-[-10px] opacity-10">
              <span className="font-serif text-9xl tracking-tighter text-[#D4AF37]">O</span>
            </div>

            {/* Top Row with emblem and micro chips */}
            <div className="flex justify-between items-start z-10">
              <div className="flex items-center gap-2">
                {/* O Gold Logo Emblem */}
                <div className="w-10 h-10 rounded-full bg-gradient-to-tr from-amber-600 to-amber-300 p-[1.5px] flex items-center justify-center shadow-lg relative">
                  <div className="w-full h-full rounded-full bg-zinc-950 flex items-center justify-center">
                    <span className="font-serif text-sm font-light text-amber-400">O</span>
                  </div>
                  <div className="absolute inset-[-2px] rounded-full border border-amber-500/20 animate-[spin_8s_linear_infinite]" />
                </div>
                <div className="text-left">
                  <h3 className="font-serif text-sm font-bold tracking-[0.25em] text-amber-400">OVIRA COUTURE</h3>
                  <span className="text-[8px] font-mono uppercase tracking-[0.3em] text-zinc-400 block mt-0.5">Haute Couture Atelier</span>
                </div>
              </div>
              <div className="p-1.5 bg-zinc-900 border border-amber-500/10 rounded-lg">
                <Smartphone className="w-4 h-4 text-amber-500/70" />
              </div>
            </div>

            {/* Middle Row with Name */}
            <div className="space-y-1 z-10 text-left pt-6">
              <h4 className="font-serif text-2xl font-light tracking-wide text-white flex items-center gap-2">
                <span>{cardDetails.founder}</span>
                <span className="text-amber-400 text-xs font-mono font-bold">💎</span>
              </h4>
              <p className="text-[10px] font-mono text-zinc-400 uppercase tracking-widest">
                {cardDetails.title}
              </p>
            </div>

            {/* Bottom Row with Tagline */}
            <div className="flex justify-between items-end border-t border-zinc-850 pt-4 z-10 font-mono text-[9px] text-zinc-500 tracking-wider">
              <span>{cardDetails.tagline}</span>
              <span className="text-amber-500 flex items-center gap-1">
                <Sparkles className="w-3 h-3 text-amber-400 animate-pulse" /> Ovira Muse
              </span>
            </div>

          </div>

          {/* BACK SIDE (QR & Contacts) */}
          <div className="absolute w-full h-full rounded-3xl border border-amber-500/20 bg-zinc-950 text-white p-6 shadow-2xl flex flex-col justify-between [transform:rotateY(180deg)] [backface-visibility:hidden] overflow-hidden">
            
            <div className="absolute inset-0 bg-gradient-to-b from-zinc-950 via-zinc-950/90 to-zinc-950/40 pointer-events-none" />

            <div className="grid grid-cols-12 gap-4 items-center z-10 text-left h-full">
              {/* QR Code Presentation */}
              <div className="col-span-5 flex flex-col items-center justify-center space-y-1.5">
                <div className="w-24 h-24 bg-white p-1.5 rounded-xl border border-amber-500/30 shadow-lg relative flex items-center justify-center">
                  {/* Luxury Stylized QR Code vector approximation */}
                  <svg className="w-full h-full text-zinc-900" viewBox="0 0 100 100">
                    <rect x="0" y="0" width="20" height="20" fill="currentColor" />
                    <rect x="5" y="5" width="10" height="10" fill="white" />
                    <rect x="80" y="0" width="20" height="20" fill="currentColor" />
                    <rect x="85" y="5" width="10" height="10" fill="white" />
                    <rect x="0" y="80" width="20" height="20" fill="currentColor" />
                    <rect x="5" y="85" width="10" height="10" fill="white" />
                    {/* Middle dots */}
                    <rect x="30" y="10" width="8" height="8" fill="currentColor" />
                    <rect x="45" y="20" width="12" height="12" fill="currentColor" />
                    <rect x="10" y="45" width="12" height="8" fill="currentColor" />
                    <rect x="35" y="45" width="15" height="15" fill="currentColor" />
                    <rect x="70" y="40" width="10" height="25" fill="currentColor" />
                    <rect x="65" y="70" width="25" height="10" fill="currentColor" />
                    <rect x="30" y="75" width="12" height="12" fill="currentColor" />
                    {/* Golden Emblem O Core */}
                    <circle cx="50" cy="50" r="12" fill="#d97706" />
                    <text x="50" y="53" textAnchor="middle" fill="white" fontSize="10" fontWeight="light" fontFamily="serif">O</text>
                  </svg>
                  <div className="absolute inset-0 rounded-xl border border-amber-500/20 pointer-events-none" />
                </div>
                <span className="text-[8px] font-mono text-amber-400 uppercase tracking-widest">Scan to Save</span>
              </div>

              {/* Direct Info list */}
              <div className="col-span-7 space-y-2.5 font-mono text-[9px] text-zinc-400 leading-normal pl-2 border-l border-zinc-850">
                <div className="space-y-0.5">
                  <span className="text-zinc-600 block uppercase text-[7px]">Atelier Creator</span>
                  <span className="font-serif text-sm font-bold text-white">{cardDetails.founder}</span>
                </div>
                <div className="flex items-center gap-1.5">
                  <Phone className="w-3 h-3 text-amber-500 flex-shrink-0" />
                  <span className="truncate">{cardDetails.phone}</span>
                </div>
                <div className="flex items-center gap-1.5">
                  <Mail className="w-3 h-3 text-amber-500 flex-shrink-0" />
                  <span className="truncate">{cardDetails.email}</span>
                </div>
                <div className="flex items-start gap-1.5">
                  <MapPin className="w-3 h-3 text-amber-500 flex-shrink-0 mt-0.5" />
                  <span className="line-clamp-2 leading-tight">{cardDetails.address}</span>
                </div>
              </div>
            </div>

            {/* Social icons bottom row */}
            <div className="flex justify-between items-center border-t border-zinc-850 pt-3 z-10">
              <div className="flex gap-3 text-zinc-500">
                <a href={cardDetails.socials.linkedin} target="_blank" rel="noreferrer" onClick={(e) => e.stopPropagation()} className="hover:text-amber-400">
                  <Linkedin className="w-3.5 h-3.5" />
                </a>
                <a href={cardDetails.socials.instagram} target="_blank" rel="noreferrer" onClick={(e) => e.stopPropagation()} className="hover:text-amber-400">
                  <Instagram className="w-3.5 h-3.5" />
                </a>
                <a href="https://pinterest.com" target="_blank" rel="noreferrer" onClick={(e) => e.stopPropagation()} className="hover:text-amber-400">
                  <Compass className="w-3.5 h-3.5" />
                </a>
              </div>
              <span className="text-[8px] font-mono text-zinc-550 uppercase tracking-[0.2em]">OVIRA COUTURE Atelier</span>
            </div>

          </div>
        </motion.div>
      </div>

      {/* Sharing controls under card */}
      <div className="flex gap-4 mt-6">
        <button
          onClick={handleShare}
          className="px-5 py-2.5 bg-zinc-900 text-white dark:bg-zinc-100 dark:text-zinc-900 border border-amber-500/10 hover:border-amber-500/30 rounded-xl font-mono text-[10px] font-bold uppercase tracking-widest flex items-center gap-2 shadow-md transition-all active:scale-95 cursor-pointer"
        >
          {copied ? (
            <>
              <CheckCircle className="w-3.5 h-3.5 text-emerald-500" /> Copied Info
            </>
          ) : (
            <>
              <Share2 className="w-3.5 h-3.5 text-amber-500" /> Share V-Card
            </>
          )}
        </button>

        <button
          onClick={() => setRotated(!rotated)}
          className="px-5 py-2.5 bg-amber-500 text-zinc-950 rounded-xl font-mono text-[10px] font-black uppercase tracking-widest hover:opacity-90 shadow-md transition-all active:scale-95 cursor-pointer"
        >
          ✦ Flip Card
        </button>
      </div>

    </div>
  );
}
