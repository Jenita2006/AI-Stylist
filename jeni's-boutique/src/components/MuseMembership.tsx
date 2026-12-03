import React, { useState } from 'react';
import { Sparkles, Trophy, Star, Crown, CheckCircle2, CreditCard, ShieldCheck } from 'lucide-react';
import { UserProfile } from '../types';
import { motion, AnimatePresence } from 'motion/react';

interface MuseMembershipProps {
  userProfile: UserProfile;
  onEnroll: (name: string, email: string) => void;
}

export default function MuseMembership({ userProfile, onEnroll }: MuseMembershipProps) {
  const [nameInput, setNameInput] = useState(userProfile.name || '');
  const [emailInput, setEmailInput] = useState(userProfile.email || '');
  const [cardGlow, setCardGlow] = useState(false);

  const perks = [
    { title: "Personal AI Stylist Chamber", desc: "Uncapped, zero-latency recommendations with direct jewelry coordination and virtual catalog matches." },
    { title: "Complimentary Luxury Wrapping", desc: "Each delivery arrives wrapped in acid-free custom tissue, sealed in hand-pressed wax seals, and perfumed with lavender notes." },
    { title: "Ovira Muse Early Access", desc: "Browse high-fashion traditional weaves, handblock kurtis, and wedding lehengas 48 hours prior to public launch." },
    { title: "Elite Muse Birthday Gift", desc: "A bespoke handcrafted leather handbag or silver plated jewelry accessory dispatched on your birthday." },
    { title: "Buy 2 Get 1 Free & Priority Support", desc: "Applicable on all designer couture collections, backed by 24/7 dedicated personal shopping assistance." }
  ];

  return (
    <div className="w-full max-w-7xl mx-auto space-y-8 py-4 text-left">
      
      {/* Header */}
      <div className="text-center space-y-2 max-w-xl mx-auto">
        <span className="text-[10px] uppercase font-mono tracking-[0.3em] text-amber-600 dark:text-amber-450 block">
          L'Adhésion Muse Royale
        </span>
        <h2 className="font-serif text-3xl font-bold text-zinc-950 dark:text-zinc-50">
          Become an Ovira Muse
        </h2>
        <p className="text-xs text-zinc-550 dark:text-zinc-400 font-light leading-relaxed">
          Step into a world of sensory luxury, high-fashion privileges, and bespoke digital styling conveniences crafted for our most esteemed patrons.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch">
        
        {/* Left Column: Golden Card Display */}
        <div className="lg:col-span-5 flex flex-col justify-between">
          <div className="flex-1 rounded-3xl bg-gradient-to-br from-zinc-900 via-amber-950 to-zinc-950 p-8 text-white border border-amber-500/30 shadow-2xl relative overflow-hidden flex flex-col justify-between min-h-[350px]">
            
            {/* Ambient gold curves */}
            <div className="absolute top-0 right-0 w-64 h-64 bg-amber-500/10 rounded-full blur-3xl pointer-events-none" />
            <div className="absolute bottom-0 left-0 w-64 h-64 bg-rose-500/5 rounded-full blur-3xl pointer-events-none" />

            {/* Top Row */}
            <div className="flex justify-between items-start relative z-10">
              <div className="space-y-1">
                <span className="text-[10px] uppercase font-mono tracking-widest text-amber-400">
                  Exclusive Privilege Pass
                </span>
                <h3 className="font-serif text-2xl font-semibold tracking-wide">
                  ÉCLAT MUSE
                </h3>
              </div>
              <Crown className="w-10 h-10 text-amber-400 animate-pulse" />
            </div>

            {/* Middle Row: Card Chip & Monogram */}
            <div className="my-8 flex justify-between items-center relative z-10">
              {/* Chip representation */}
              <div className="w-12 h-9 rounded-lg bg-gradient-to-r from-amber-200 to-amber-500 opacity-80 flex flex-col justify-around p-1.5 border border-amber-600/20">
                <div className="h-[1px] bg-amber-800/40 w-full" />
                <div className="h-[1px] bg-amber-800/40 w-full" />
                <div className="h-[1px] bg-amber-800/40 w-full" />
              </div>

              {/* Intertwined ME Logo inside card */}
              <div className="w-12 h-12 rounded-full border border-amber-400/30 flex items-center justify-center bg-zinc-900/60">
                <span className="font-serif text-sm font-light tracking-widest text-amber-400">MÉ</span>
              </div>
            </div>

            {/* Bottom Row: Member details */}
            <div className="space-y-4 relative z-10">
              <div className="font-mono text-xs tracking-[0.25em] text-amber-300">
                {userProfile.isMuseMember ? 'MUSE-7782-9904-2026' : '•••• •••• •••• ••••'}
              </div>

              <div className="flex justify-between items-end font-mono text-[10px] text-zinc-400 uppercase tracking-widest">
                <div>
                  <span className="block text-[8px] text-zinc-500">MEMBER NAME</span>
                  <span className="font-bold text-white">{userProfile.isLoggedIn ? userProfile.name : 'Vogue Enquirer'}</span>
                </div>
                <div>
                  <span className="block text-[8px] text-zinc-500">EXPIRES</span>
                  <span className="font-bold text-white">06/2031</span>
                </div>
                <div>
                  <span className="block text-[8px] text-zinc-500">STATUS</span>
                  <span className="font-bold text-amber-400">
                    {userProfile.isMuseMember ? 'ROYAL MEMBER' : 'INVITEE'}
                  </span>
                </div>
              </div>
            </div>

          </div>

          {/* Verification badges */}
          <div className="grid grid-cols-2 gap-4 mt-6">
            <div className="p-4 rounded-2xl bg-zinc-50 dark:bg-zinc-900/40 border border-zinc-200 dark:border-zinc-850 flex items-center gap-3">
              <ShieldCheck className="w-6 h-6 text-amber-500 flex-shrink-0" />
              <div className="text-[10px] leading-tight font-mono uppercase text-zinc-500">
                <span className="font-bold text-zinc-900 dark:text-zinc-200 block">Verified Secure</span>
                100% genuine couture
              </div>
            </div>
            <div className="p-4 rounded-2xl bg-zinc-50 dark:bg-zinc-900/40 border border-zinc-200 dark:border-zinc-850 flex items-center gap-3">
              <CreditCard className="w-6 h-6 text-amber-500 flex-shrink-0" />
              <div className="text-[10px] leading-tight font-mono uppercase text-zinc-500">
                <span className="font-bold text-zinc-900 dark:text-zinc-200 block">Digital Token</span>
                Auto applied checkout
              </div>
            </div>
          </div>
        </div>

        {/* Right Column: Perks and Enrollment Forms */}
        <div className="lg:col-span-7 p-6 md:p-8 rounded-3xl border border-zinc-200 dark:border-zinc-850 bg-white dark:bg-zinc-900/20 backdrop-blur-md shadow-xl flex flex-col justify-between">
          
          <div className="space-y-6">
            <h3 className="font-serif font-bold text-xl text-zinc-950 dark:text-zinc-50 flex items-center gap-2">
              <Star className="w-5.5 h-5.5 text-amber-500" />
              <span>Complimentary Patron Benefits</span>
            </h3>

            {/* Perks list */}
            <div className="space-y-4">
              {perks.map((p, idx) => (
                <div key={idx} className="flex items-start gap-3">
                  <CheckCircle2 className="w-4.5 h-4.5 text-amber-500 mt-0.5 flex-shrink-0" />
                  <div className="space-y-0.5">
                    <h4 className="font-serif font-bold text-xs text-zinc-900 dark:text-zinc-200">
                      {p.title}
                    </h4>
                    <p className="text-[11px] text-zinc-500 dark:text-zinc-400 font-light leading-relaxed">
                      {p.desc}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Signup or Status panel */}
          <div className="mt-8 pt-6 border-t border-zinc-150 dark:border-zinc-800">
            {userProfile.isMuseMember ? (
              <div className="p-4 rounded-2xl bg-amber-500/10 border border-amber-500/20 text-center space-y-2">
                <Trophy className="w-8 h-8 text-amber-600 dark:text-amber-400 mx-auto animate-bounce" />
                <h4 className="font-serif font-bold text-sm text-amber-800 dark:text-amber-300">
                  Welcome to the Sisterhood, Ovira Muse!
                </h4>
                <p className="text-[11px] text-zinc-600 dark:text-zinc-400 font-light max-w-sm mx-auto">
                  Your premium subscription is fully active. An automated welcome gift comprising a 20% flat discount voucher code (<strong className="font-mono text-xs text-amber-655 font-bold">MUSE20</strong>) has been synchronized to your shopping bag.
                </p>
              </div>
            ) : (
              <div className="space-y-4">
                <div className="space-y-1">
                  <h4 className="font-serif font-bold text-xs text-zinc-800 dark:text-zinc-300">
                    Join the Ovira Muse Sisterhood
                  </h4>
                  <p className="text-[11px] text-zinc-500">
                    Absolutely complimentary membership. Enter your name and signature coordinates to receive your royal privilege token.
                  </p>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-left">
                  <div className="space-y-1">
                    <label className="text-[9px] font-mono uppercase text-zinc-500">Your Noble Name</label>
                    <input
                      type="text"
                      value={nameInput}
                      onChange={(e) => setNameInput(e.target.value)}
                      placeholder="e.g. Lady Isabella"
                      className="w-full px-3 py-2 text-xs bg-zinc-50 dark:bg-zinc-950 text-zinc-800 dark:text-zinc-200 border border-zinc-200 dark:border-zinc-800 rounded-xl focus:outline-none"
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="text-[9px] font-mono uppercase text-zinc-500">Noble Email Coordinates</label>
                    <input
                      type="email"
                      value={emailInput}
                      onChange={(e) => setEmailInput(e.target.value)}
                      placeholder="e.g. isabella@vogue.com"
                      className="w-full px-3 py-2 text-xs bg-zinc-50 dark:bg-zinc-950 text-zinc-800 dark:text-zinc-200 border border-zinc-200 dark:border-zinc-800 rounded-xl focus:outline-none"
                    />
                  </div>
                </div>

                <button
                  onClick={() => onEnroll(nameInput, emailInput)}
                  className="w-full py-3 bg-zinc-950 text-white dark:bg-amber-500 dark:text-zinc-950 font-mono text-xs font-black uppercase tracking-wider rounded-xl hover:opacity-95 active:scale-95 transition-all cursor-pointer shadow-lg flex items-center justify-center gap-2"
                >
                  <Sparkles className="w-4 h-4" /> Finalize My Privilege Adhesion
                </button>
              </div>
            )}
          </div>

        </div>

      </div>

    </div>
  );
}
