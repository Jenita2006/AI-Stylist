import React, { useState } from 'react';
import { ShieldCheck, Mail, Lock, User, ArrowRight, Sparkles, Check, AlertCircle } from 'lucide-react';
import { UserProfile } from '../types';

interface AuthPagesProps {
  onLoginSuccess: (profile: UserProfile) => void;
  isDarkMode: boolean;
}

export default function AuthPages({ onLoginSuccess, isDarkMode }: AuthPagesProps) {
  const [isLogin, setIsLogin] = useState(true);
  const [email, setEmail] = useState('amara@oviracouture.com');
  const [password, setPassword] = useState('password123');
  const [name, setName] = useState('Amara Sharma');
  const [rememberMe, setRememberMe] = useState(true);
  
  const [errorMsg, setErrorMsg] = useState('');
  const [successMsg, setSuccessMsg] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');
    setSuccessMsg('');

    if (!email.trim() || !password.trim()) {
      setErrorMsg('Please populate all login fields.');
      return;
    }

    if (!isLogin && !name.trim()) {
      setErrorMsg('Please specify your name to create your noble profile.');
      return;
    }

    setIsSubmitting(true);

    // Simulate luxury profile load
    setTimeout(() => {
      setIsSubmitting(false);
      const sessionProfile: UserProfile = {
        email: email.trim(),
        name: isLogin ? (email === 'amara@oviracouture.com' ? 'Amara Sharma' : email.split('@')[0]) : name.trim(),
        isLoggedIn: true,
        city: 'Mumbai',
        state: 'Maharashtra',
        pinCode: '400001',
        isMuseMember: email === 'amara@oviracouture.com' // Preloaded Muse Member status
      };

      if (rememberMe) {
        localStorage.setItem('eclat_profile', JSON.stringify(sessionProfile));
      }

      setSuccessMsg('Private salon entry granted. Weaving boutique details...');
      setTimeout(() => {
        onLoginSuccess(sessionProfile);
      }, 800);

    }, 1000);
  };

  const handleForgotPassword = () => {
    if (!email.trim()) {
      setErrorMsg('Please enter your email coordinate above first.');
      return;
    }
    setSuccessMsg(`An elegant recovery link has been dispatched to ${email}. Check inbox!`);
    setErrorMsg('');
  };

  return (
    <div className="min-h-screen flex items-center justify-center p-4 bg-[#FAF9F6] dark:bg-[#0A0A0A] text-left relative overflow-hidden">
      
      {/* Decorative ambient gold elements */}
      <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-amber-500/5 rounded-full blur-3xl pointer-events-none" />
      <div className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-rose-500/5 rounded-full blur-3xl pointer-events-none" />

      {/* Brand Top Anchor */}
      <div className="absolute top-6 left-6 flex items-center gap-3">
        <div className="w-9 h-9 rounded-full border border-amber-500/25 flex items-center justify-center bg-white/60 dark:bg-zinc-900/40 backdrop-blur-md">
          <span className="font-serif text-sm font-light tracking-widest text-amber-655 dark:text-amber-400">O</span>
        </div>
        <span className="font-serif tracking-[0.2em] text-xs font-black text-zinc-900 dark:text-zinc-150 uppercase">OVIRA COUTURE</span>
      </div>

      {/* Luxury Form Box */}
      <div className="w-full max-w-md p-8 rounded-3xl border border-amber-500/10 bg-white/70 dark:bg-zinc-950/70 backdrop-blur-md shadow-2xl relative overflow-hidden">
        
        <div className="space-y-6 relative">
          
          {/* Logo Title */}
          <div className="text-center space-y-2">
            <div className="space-y-1">
              <span className="text-[10px] uppercase font-mono tracking-[0.3em] text-amber-600 dark:text-amber-450 font-bold block">
                Le Salon de Haute Couture
              </span>
              <h2 className="text-2xl md:text-3xl font-serif font-black tracking-tight text-zinc-950 dark:text-zinc-50">
                {isLogin ? 'Welcome Back' : 'Create Noble Profile'}
              </h2>
              <p className="text-xs text-zinc-550 dark:text-zinc-400 font-light leading-relaxed">
                {isLogin 
                  ? 'Sign in to access your private wardrobe, styling reports, and orders.' 
                  : 'Join our exclusive couture catalog database today.'}
              </p>
            </div>
          </div>

          {/* Feedback Alerts */}
          {errorMsg && (
            <div className="p-3.5 rounded-xl bg-rose-500/5 border border-rose-500/15 text-rose-500 text-xs flex items-center gap-2">
              <AlertCircle className="w-4 h-4 flex-shrink-0" />
              <span className="font-serif font-light">{errorMsg}</span>
            </div>
          )}

          {successMsg && (
            <div className="p-3.5 rounded-xl bg-emerald-500/5 border border-emerald-500/15 text-emerald-600 text-xs flex items-center gap-2">
              <Check className="w-4 h-4 flex-shrink-0" />
              <span className="font-serif font-light">{successMsg}</span>
            </div>
          )}

          {/* Input Form */}
          <form onSubmit={handleSubmit} className="space-y-4 text-xs">
            
            {/* Name field (for Signup) */}
            {!isLogin && (
              <div className="space-y-1 text-left">
                <label className="text-[9px] font-mono uppercase text-zinc-500">Your Full Name</label>
                <div className="relative">
                  <User className="absolute left-3.5 top-3 w-4 h-4 text-zinc-400" />
                  <input
                    type="text"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Amara Sharma"
                    className="w-full bg-zinc-50 dark:bg-zinc-900/60 border border-zinc-200 dark:border-zinc-850 rounded-xl py-3 pl-10 pr-4 text-zinc-800 dark:text-zinc-200 focus:outline-none focus:ring-1 focus:ring-amber-500"
                  />
                </div>
              </div>
            )}

            {/* Email field */}
            <div className="space-y-1 text-left">
              <label className="text-[9px] font-mono uppercase text-zinc-500">Noble Email Coordinates</label>
              <div className="relative">
                <Mail className="absolute left-3.5 top-3 w-4 h-4 text-zinc-400" />
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="jenita@vogue.com"
                  className="w-full bg-zinc-50 dark:bg-zinc-900/60 border border-zinc-200 dark:border-zinc-850 rounded-xl py-3 pl-10 pr-4 text-zinc-800 dark:text-zinc-200 focus:outline-none focus:ring-1 focus:ring-amber-500"
                />
              </div>
            </div>

            {/* Password field */}
            <div className="space-y-1 text-left">
              <div className="flex justify-between items-center">
                <label className="text-[9px] font-mono uppercase text-zinc-500">Secret Passphrase</label>
                {isLogin && (
                  <button 
                    type="button" 
                    onClick={handleForgotPassword}
                    className="text-[9.5px] font-mono text-zinc-400 hover:text-amber-600 transition-colors cursor-pointer"
                  >
                    Forgot?
                  </button>
                )}
              </div>
              <div className="relative">
                <Lock className="absolute left-3.5 top-3 w-4 h-4 text-zinc-400" />
                <input
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  className="w-full bg-zinc-50 dark:bg-zinc-900/60 border border-zinc-200 dark:border-zinc-850 rounded-xl py-3 pl-10 pr-4 text-zinc-800 dark:text-zinc-200 focus:outline-none focus:ring-1 focus:ring-amber-500"
                />
              </div>
            </div>

            {/* Remember Me */}
            <div className="flex items-center justify-between pt-1 text-zinc-500 font-mono text-[10px]">
              <label className="flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={rememberMe}
                  onChange={(e) => setRememberMe(e.target.checked)}
                  className="rounded border-zinc-300 dark:border-zinc-850 text-amber-500 focus:ring-amber-500 w-3.5 h-3.5 cursor-pointer"
                />
                <span>Save credentials cookie</span>
              </label>
            </div>

            {/* Submit Button */}
            <button
              type="submit"
              disabled={isSubmitting}
              className="w-full bg-zinc-950 text-white dark:bg-amber-500 dark:text-zinc-950 font-mono text-xs font-black uppercase tracking-widest py-3 rounded-xl hover:opacity-90 active:scale-[0.98] transition-all flex items-center justify-center gap-2 cursor-pointer disabled:opacity-40 shadow-lg"
            >
              <span>{isSubmitting ? 'Verifying Credentials...' : (isLogin ? 'Enter Salon' : 'Register Profile')}</span>
              <ArrowRight className="w-4 h-4" />
            </button>

          </form>

          {/* Toggle Tab */}
          <div className="text-center pt-2">
            <button
              onClick={() => {
                setIsLogin(!isLogin);
                setErrorMsg('');
                setSuccessMsg('');
              }}
              className="text-[10.5px] text-zinc-500 hover:text-amber-600 dark:hover:text-amber-400 font-mono transition-colors font-bold cursor-pointer"
            >
              {isLogin 
                ? "First-time visitor? Register new profile" 
                : "Already registered patron? Sign in"}
            </button>
          </div>

          {/* Luxury Sandbox Info */}
          <div className="pt-4 border-t border-amber-500/10 text-center text-[10px] text-zinc-500 leading-relaxed font-serif italic">
            <span className="font-bold block text-amber-600 dark:text-amber-450 font-mono uppercase tracking-widest not-italic text-[9px] mb-1">
              ✦ Patron Sandbox Access ✦
            </span>
            Default coordinates are pre-loaded for immediate testing of our luxury boutique ecosystem.
          </div>

        </div>
      </div>
    </div>
  );
}
