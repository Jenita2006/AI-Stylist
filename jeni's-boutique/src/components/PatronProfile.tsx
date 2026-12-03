import React from 'react';
import { User, Award, ShieldCheck, Heart, Clock, Gift, Compass, HelpCircle, Key, LogOut } from 'lucide-react';
import { UserProfile, OrderRecord, Product } from '../types';

interface PatronProfileProps {
  userProfile: UserProfile;
  orders: OrderRecord[];
  wishlistItems: Product[];
  onLogOut?: () => void;
  onSetTab?: (tab: string) => void;
}

export default function PatronProfile({
  userProfile,
  orders,
  wishlistItems,
  onLogOut,
  onSetTab
}: PatronProfileProps) {
  
  // Custom Achievements system based on order volume & membership
  const achievements = [
    { name: 'Gold Tier Patron', desc: 'Unlocked flat 15% discount code (GOLD15)', status: 'Active', icon: '👑' },
    { name: 'Fashion Queen Badge', desc: 'Participated in a weekly styling challenge', status: 'Active', icon: '🏆' },
    { name: 'Atelier Trendsetter', desc: 'Generated over 10 custom studio coordinates', status: 'Active', icon: '✨' },
    { name: 'Elite Diamond Member', desc: 'Reach 5 completed checkouts to unlock', status: orders.length >= 5 ? 'Active' : 'Locked', icon: '💎' },
  ];

  // AI Wardrobe memory
  const wardrobeMemory = [
    { name: 'Sabyasachi Heritage Crimson Bridal Lehenga', date: '2026-06-24', occ: 'Wedding Gala' },
    { name: 'Anita Dongre Sage Mint Organza Saree', date: '2026-06-24', occ: 'Cocktail Soirée' },
    { name: 'Gaurav Gupta Sculpted Midnight Blue Gown', date: '2026-06-23', occ: 'Cocktail Soirée' },
  ];

  return (
    <div className="w-full max-w-7xl mx-auto py-4 text-left space-y-8 text-[#F8F7F2]">
      
      {/* Profile Header Cards */}
      <div className="p-8 rounded-3xl border border-zinc-800 bg-zinc-900/10 backdrop-blur-md flex flex-col md:flex-row items-center justify-between gap-6">
        
        <div className="flex flex-col sm:flex-row items-center gap-5 text-center sm:text-left">
          <div className="w-20 h-20 rounded-full border-2 border-[#D4AF37] overflow-hidden bg-zinc-850 flex items-center justify-center text-[#D4AF37] relative">
            <User className="w-10 h-10" />
            <div className="absolute -bottom-1 left-1/2 -translate-x-1/2 bg-[#D4AF37] text-zinc-950 font-mono text-[8px] font-black uppercase px-2 py-0.5 rounded-full scale-90">
              {userProfile.isMuseMember ? 'MUSE' : 'PATRON'}
            </div>
          </div>

          <div className="space-y-1">
            <h2 className="font-serif font-black text-2xl text-zinc-100 flex items-center gap-2 justify-center sm:justify-start">
              <span>{userProfile.name}</span>
              {userProfile.isMuseMember && <ShieldCheck className="w-5 h-5 text-[#D4AF37]" />}
            </h2>
            <p className="text-xs text-zinc-400 font-mono">{userProfile.email}</p>
            <p className="text-[11px] text-zinc-500 font-serif font-light leading-normal">
              Registered Location: <strong className="text-zinc-300">{userProfile.city || 'Mumbai'}, {userProfile.state || 'Maharashtra'}</strong>
            </p>
          </div>
        </div>

        {/* Member status stats */}
        <div className="flex flex-wrap gap-4 justify-center md:justify-end text-center">
          <div className="p-4 bg-zinc-950/40 rounded-2xl border border-zinc-850 w-28">
            <span className="text-[8px] font-mono uppercase text-zinc-500 block">Orders</span>
            <span className="font-serif font-black text-lg text-zinc-100">{orders.length}</span>
          </div>
          <div className="p-4 bg-zinc-950/40 rounded-2xl border border-zinc-850 w-28">
            <span className="text-[8px] font-mono uppercase text-zinc-500 block">Wishlist</span>
            <span className="font-serif font-black text-lg text-zinc-100">{wishlistItems.length}</span>
          </div>
          <div className="p-4 bg-[#D4AF37]/5 border border-[#D4AF37]/10 rounded-2xl w-32">
            <span className="text-[8px] font-mono uppercase text-zinc-500 block">Rank status</span>
            <span className="font-serif font-bold text-xs text-[#D4AF37] block mt-0.5">Gold Patron</span>
          </div>
        </div>

      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        
        {/* LEFT COLUMN: Purchase History & AI Wardrobe Memory (Col span 7) */}
        <div className="lg:col-span-7 space-y-8">
          
          {/* Purchase History */}
          <div className="p-6 rounded-3xl border border-zinc-800 bg-zinc-900/20 backdrop-blur-md space-y-6">
            <div className="flex items-center justify-between">
              <h3 className="font-serif font-bold text-lg text-zinc-100 flex items-center gap-2">
                <Clock className="w-5 h-5 text-[#D4AF37]" />
                <span>Noble Order History</span>
              </h3>
              <span className="text-xs font-mono text-zinc-500">{orders.length} orders total</span>
            </div>

            {orders.length === 0 ? (
              <div className="py-12 text-center text-zinc-500 text-xs">
                No orders compiled yet. Finalize checkouts in your Shopping Bag to generate history.
              </div>
            ) : (
              <div className="space-y-4">
                {orders.map((or) => (
                  <div key={or.id} className="p-4 bg-zinc-950/60 rounded-2xl border border-zinc-850 text-xs text-zinc-300 space-y-3">
                    <div className="flex flex-wrap justify-between items-center border-b border-zinc-900 pb-2">
                      <div className="text-left font-mono">
                        <span className="text-[10px] text-zinc-500 uppercase block">Order Token ID</span>
                        <span className="font-bold text-[#D4AF37]">{or.id}</span>
                      </div>
                      <div className="text-right font-mono">
                        <span className="text-[10px] text-zinc-500 uppercase block">Total Amount Paid</span>
                        <span className="font-bold text-zinc-100">₹{or.totalAmount.toLocaleString('en-IN')}</span>
                      </div>
                    </div>

                    <div className="space-y-2 text-left">
                      {or.items.map((it, idx) => (
                        <div key={idx} className="flex items-center gap-3">
                          <img src={it.image} alt={it.productName} className="w-8 aspect-[3/4] object-cover rounded bg-zinc-900" />
                          <div className="flex-1">
                            <h5 className="font-serif font-bold text-xs text-zinc-200">{it.productName}</h5>
                            <span className="text-[10px] font-mono text-zinc-500 uppercase block">Size: {it.size} | Color: {it.color} | Qty: {it.quantity}</span>
                          </div>
                        </div>
                      ))}
                    </div>

                    <div className="flex justify-between items-center pt-2 border-t border-zinc-900">
                      <span className="font-mono text-[10px] text-zinc-500 uppercase">Estimated Delivery: {or.estimatedDelivery}</span>
                      <span className="px-2.5 py-0.5 rounded-full bg-[#0F8B8D]/10 border border-[#0F8B8D]/20 text-[#0F8B8D] text-[9.5px] font-mono uppercase tracking-wider font-bold">
                        {or.status.replace('_', ' ')}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* AI Wardrobe Memory */}
          <div className="p-6 rounded-3xl border border-zinc-800 bg-zinc-900/20 backdrop-blur-md space-y-4">
            <h3 className="font-serif font-bold text-lg text-zinc-100 flex items-center gap-2">
              <Compass className="w-5 h-5 text-[#D4AF37]" />
              <span>AI Wardrobe Memory</span>
            </h3>
            <p className="text-xs text-zinc-400 font-light">
              Your stylist records style coordinates recommended during AI Studio captures. These items help shape your future personalized recommendation indices.
            </p>

            <div className="space-y-2.5 pt-2">
              {wardrobeMemory.map((wd, idx) => (
                <div key={idx} className="p-3 bg-zinc-950/60 rounded-2xl border border-zinc-850 flex justify-between items-center text-xs text-zinc-300">
                  <div className="text-left font-serif">
                    <span className="font-bold text-zinc-250 block">{wd.name}</span>
                    <span className="text-[10px] text-zinc-500 font-mono block">Occasion: {wd.occ}</span>
                  </div>
                  <span className="font-mono text-[9.5px] text-[#D4AF37] bg-[#D4AF37]/5 border border-[#D4AF37]/10 px-2.5 py-0.5 rounded-full">
                    ANALYZED MEMORY
                  </span>
                </div>
              ))}
            </div>
          </div>

        </div>

        {/* RIGHT COLUMN: Achievements & Privileges Closet (Col span 5) */}
        <div className="lg:col-span-5 space-y-6">
          
          {/* Achievements Grid */}
          <div className="p-6 rounded-3xl border border-zinc-800 bg-zinc-900/20 backdrop-blur-md space-y-4">
            <h3 className="font-serif font-bold text-base text-zinc-100 flex items-center gap-2">
              <Award className="w-5 h-5 text-[#D4AF37]" />
              <span>Patron Achievements</span>
            </h3>

            <div className="space-y-3">
              {achievements.map((ach) => (
                <div 
                  key={ach.name}
                  className={`p-3.5 rounded-2xl border flex items-center gap-3.5 text-xs text-zinc-300 text-left ${ach.status === 'Active' ? 'bg-zinc-950/60 border-zinc-850' : 'bg-zinc-950/20 border-zinc-900/60 opacity-40'}`}
                >
                  <span className="text-xl">{ach.icon}</span>
                  <div className="space-y-0.5">
                    <h5 className="font-serif font-black text-zinc-200">{ach.name}</h5>
                    <p className="text-[10.5px] text-zinc-400 font-light leading-tight">{ach.desc}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Log Out action */}
          {onLogOut && (
            <button
              onClick={onLogOut}
              className="w-full py-3.5 bg-rose-500/10 hover:bg-rose-500/20 border border-rose-500/25 text-rose-400 font-mono text-xs font-black uppercase tracking-widest rounded-2xl active:scale-95 transition-all cursor-pointer flex items-center justify-center gap-2"
            >
              <LogOut className="w-4 h-4" /> Terminate Active Session
            </button>
          )}

        </div>

      </div>

    </div>
  );
}
