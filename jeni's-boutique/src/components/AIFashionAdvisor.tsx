import React, { useState, useEffect, useRef } from 'react';
import { Send, Bot, User, Sparkles, AlertCircle, RefreshCw } from 'lucide-react';
import { ChatMessage } from '../types';
import { motion, AnimatePresence } from 'motion/react';

export default function AIFashionAdvisor() {
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: 'welcome',
      role: 'model',
      text: "Bonjour, cher Muse! Welcome to the OVIRA COUTURE private styling chambers. I am your personal AI Stylist, trained on high-fashion editorials from Vogue, Dior archives, and Pinterest mood boards.\n\nTell me what dress or look you are planning, and I will outline a cohesive look complete with matching footwear, handbag accents, exquisite jewelry (earrings, necklaces, bracelets), and dewy makeup shades. How may I elevate your confidence today?",
      timestamp: new Date().toLocaleTimeString([], { hour12: false })
    }
  ]);
  const [userInput, setUserInput] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const scrollRef = useRef<HTMLDivElement | null>(null);

  const stylePills = [
    "Suggested jewelry for a crimson Banarasi lehenga?",
    "Complete office style lookbook with bags",
    "Best Dior makeup shades for peachy skin tone",
    "Summer pastel couple outfit coordinators"
  ];

  // Scroll to bottom
  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollIntoView({ behavior: 'smooth' });
    }
  }, [messages, isTyping]);

  const handleSendMessage = async (textToSend: string) => {
    if (!textToSend.trim()) return;

    const userMsg: ChatMessage = {
      id: `user_${Date.now()}`,
      role: 'user',
      text: textToSend,
      timestamp: new Date().toLocaleTimeString([], { hour12: false })
    };

    setMessages((prev) => [...prev, userMsg]);
    setUserInput('');
    setIsTyping(true);

    try {
      const res = await fetch('/api/ai/advisor-chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          message: textToSend,
          history: messages
        })
      });

      if (!res.ok) throw new Error('Couture server busy.');
      const data = await res.json();

      const modelMsg: ChatMessage = {
        id: `model_${Date.now()}`,
        role: 'model',
        text: data.text,
        timestamp: new Date().toLocaleTimeString([], { hour12: false })
      };

      setMessages((prev) => [...prev, modelMsg]);
    } catch (err) {
      console.warn('Real AI stylist offline. Triggering fallback private styling suggestions...');
      setTimeout(() => {
        const fallbackMsg: ChatMessage = {
          id: `model_${Date.now()}`,
          role: 'model',
          text: `A delightful request! To elevate this look:
          
• **Fine Jewellery**: I highly recommend pairing this with delicate, teardrop kundan earrings or a classic layered pearl choker to enhance the neckline gracefully.
• **Accessories**: Complete the ensemble with a structure-rich champagne gold micro-potli bag or a metallic mesh box clutch. Add satin slingback heels.
• **Dewy Makeup**: Opt for a soft apricot blush, subtle champagne gold shimmer on the eyelids, and a velvet semi-matte terracotta rose lipstick.

Does this match the vision or mood you wish to convey? We can refine the colors further!`,
          timestamp: new Date().toLocaleTimeString([], { hour12: false })
        };
        setMessages((prev) => [...prev, fallbackMsg]);
      }, 1000);
    } finally {
      setIsTyping(false);
    }
  };

  return (
    <div className="w-full max-w-4xl mx-auto space-y-6 text-left py-4">
      
      {/* Title */}
      <div className="text-center space-y-2 max-w-xl mx-auto">
        <span className="text-[10px] uppercase font-mono tracking-[0.3em] text-amber-600 dark:text-amber-450 block">
          L'Assistant de Couture Privé
        </span>
        <h2 className="font-serif text-3xl font-bold text-zinc-950 dark:text-zinc-50">
          Personal AI Stylist
        </h2>
        <p className="text-xs text-zinc-550 dark:text-zinc-400 font-light leading-relaxed">
          Inquire about entire wardrobe ensembles, luxury gemstone color coordinates, or tailored cosmetic recommendations to curate your ideal outfit.
        </p>
      </div>

      {/* Chat Container */}
      <div className="rounded-3xl border border-zinc-200/80 dark:border-zinc-850 bg-[#FAF9F6] dark:bg-zinc-900/40 backdrop-blur-md shadow-2xl overflow-hidden flex flex-col h-[550px] relative">
        
        {/* Glamour top line */}
        <div className="px-6 py-4 bg-white dark:bg-zinc-950/80 border-b border-zinc-150 dark:border-zinc-900 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-full bg-amber-500/10 border border-amber-500/20 flex items-center justify-center">
              <Bot className="w-4.5 h-4.5 text-amber-600 dark:text-amber-400" />
            </div>
            <div>
              <h4 className="font-serif font-black text-xs text-zinc-900 dark:text-zinc-100 flex items-center gap-1.5">
                <span>OVIRA Couture Consultant</span>
                <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
              </h4>
              <p className="text-[10px] font-mono text-zinc-500 uppercase tracking-widest">Active couture advisor</p>
            </div>
          </div>
          
          <div className="text-[10px] text-zinc-400 font-mono hidden sm:block">
            Mulberry Silk & Lace archives
          </div>
        </div>

        {/* Messages scroll box */}
        <div className="flex-1 overflow-y-auto p-6 space-y-6 scrollbar-thin">
          {messages.map((msg) => (
            <div
              key={msg.id}
              className={`flex items-start gap-3 max-w-[85%] ${
                msg.role === 'user' ? 'ml-auto flex-row-reverse text-right' : 'mr-auto text-left'
              }`}
            >
              {/* Avatar circle */}
              <div className={`w-8 h-8 rounded-full flex items-center justify-center flex-shrink-0 border ${
                msg.role === 'user'
                  ? 'bg-zinc-950 border-zinc-800 text-white dark:bg-zinc-100 dark:border-zinc-200 dark:text-zinc-900'
                  : 'bg-amber-500/10 border-amber-500/20 text-amber-600 dark:text-amber-450'
              }`}>
                {msg.role === 'user' ? <User className="w-3.5 h-3.5" /> : <Bot className="w-3.5 h-3.5" />}
              </div>

              {/* Message bubble */}
              <div className="space-y-1">
                <div className={`p-4 rounded-2xl text-xs leading-relaxed ${
                  msg.role === 'user'
                    ? 'bg-zinc-900 text-white dark:bg-zinc-100 dark:text-zinc-900 rounded-tr-none text-left'
                    : 'bg-white dark:bg-zinc-950 text-zinc-800 dark:text-zinc-250 rounded-tl-none border border-zinc-150 dark:border-zinc-850 shadow-sm whitespace-pre-line'
                }`}>
                  {msg.text}
                </div>
                <span className="text-[9px] font-mono text-zinc-400 block px-1">
                  {msg.timestamp}
                </span>
              </div>
            </div>
          ))}

          {/* Typing indicator */}
          {isTyping && (
            <div className="flex items-start gap-3 max-w-[80%] mr-auto text-left">
              <div className="w-8 h-8 rounded-full bg-amber-500/10 border border-amber-500/20 flex items-center justify-center text-amber-600">
                <RefreshCw className="w-3.5 h-3.5 animate-spin" />
              </div>
              <div className="p-3 bg-white dark:bg-zinc-950 border border-zinc-150 dark:border-zinc-850 rounded-2xl rounded-tl-none text-[11px] text-zinc-400 font-mono uppercase tracking-widest flex items-center gap-1">
                Stylist is weaving recommendations...
              </div>
            </div>
          )}

          <div ref={scrollRef} />
        </div>

        {/* Suggestion pills */}
        <div className="px-6 py-2.5 bg-zinc-50 dark:bg-zinc-950/40 border-t border-zinc-150 dark:border-zinc-900 flex flex-wrap gap-2">
          {stylePills.map((pill) => (
            <button
              key={pill}
              onClick={() => handleSendMessage(pill)}
              className="px-3 py-1.5 bg-white dark:bg-zinc-900 hover:bg-amber-500/10 hover:border-amber-500/30 border border-zinc-200 dark:border-zinc-800 text-[10.5px] font-serif rounded-lg text-zinc-600 dark:text-zinc-300 transition-all cursor-pointer whitespace-nowrap"
            >
              {pill}
            </button>
          ))}
        </div>

        {/* Send input box */}
        <form
          onSubmit={(e) => {
            e.preventDefault();
            handleSendMessage(userInput);
          }}
          className="p-4 bg-white dark:bg-zinc-950 border-t border-zinc-150 dark:border-zinc-900 flex gap-3"
        >
          <input
            type="text"
            value={userInput}
            onChange={(e) => setUserInput(e.target.value)}
            placeholder="Describe your dress color, fabric, and event, e.g. Ivory Silk gown for reception..."
            className="flex-1 bg-zinc-50 dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-xl px-4 py-3 text-xs text-zinc-850 dark:text-zinc-200 focus:outline-none focus:ring-1 focus:ring-amber-500"
          />
          <button
            type="submit"
            className="p-3 bg-zinc-950 text-white dark:bg-amber-500 dark:text-zinc-950 rounded-xl hover:opacity-90 active:scale-95 transition-all cursor-pointer flex items-center justify-center flex-shrink-0"
          >
            <Send className="w-4 h-4" />
          </button>
        </form>

      </div>

    </div>
  );
}
