import React, { useState } from 'react';
import { Bell, Tag, Sparkles, Truck, Gift, Eye, CheckCircle2, ShoppingBag } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

export default function PatronNotifications() {
  const [notifications, setNotifications] = useState([
    {
      id: 1,
      type: 'arrival',
      title: '✦ L\'Harmonie de l\'Or Selection Released',
      desc: 'Our latest Autumn collection featuring hand-woven Banarasi silk with genuine metallic weavings is now open to VIP Patrons.',
      time: '2 hours ago',
      read: false,
      badge: 'NEW ARRIVAL',
      icon: <Sparkles className="w-5 h-5 text-[#D4AF37]" />
    },
    {
      id: 2,
      type: 'discount',
      title: 'Exclusive 20% Off Code Activated',
      desc: 'Use promo code WELCOME20 to save 20% on any evening gown or bridal lehenga checkout tonight.',
      time: '5 hours ago',
      read: false,
      badge: 'PRIVILEGE OFFER',
      icon: <Tag className="w-5 h-5 text-[#E6B8AF]" />
    },
    {
      id: 3,
      type: 'festival',
      title: 'Diwali Festival Luxe Pre-sale',
      desc: 'Access complimentary express concierge delivery and curated tanzanite temple-carved gold wrist cuffs on Diwali bookings.',
      time: '1 day ago',
      read: true,
      badge: 'FESTIVE OFFER',
      icon: <Gift className="w-5 h-5 text-[#0F8B8D]" />
    },
    {
      id: 4,
      type: 'order',
      title: 'Atelier Order Out for Delivery',
      desc: 'Your custom couture package has been sealed with lavender wax and dispatched from our South Mumbai atelier.',
      time: '2 days ago',
      read: true,
      badge: 'ORDER UPDATE',
      icon: <Truck className="w-5 h-5 text-[#0F8B8D]" />
    },
    {
      id: 5,
      type: 'birthday',
      title: 'Your Birthday Couture Coupon is Ready',
      desc: 'Celebrate your elegance. Unlock 25% off on our Haute Couture Bespoke collection using your personalized coupon.',
      time: '3 days ago',
      read: true,
      badge: 'BIRTHDAY OFFER',
      icon: <Gift className="w-5 h-5 text-[#E6B8AF]" />
    }
  ]);

  const markAllRead = () => {
    setNotifications(notifications.map(n => ({ ...n, read: true })));
  };

  const toggleRead = (id: number) => {
    setNotifications(notifications.map(n => n.id === id ? { ...n, read: !n.read } : n));
  };

  return (
    <div className="w-full max-w-4xl mx-auto py-4 text-left space-y-8 text-[#F8F7F2]">
      
      {/* Notifications Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-[#D4AF37]/20 pb-6">
        <div>
          <span className="text-xs font-mono text-[#D4AF37] uppercase tracking-widest flex items-center gap-2">
            <Bell className="w-3.5 h-3.5" /> Patron Communications
          </span>
          <h2 className="font-serif font-black text-3xl text-zinc-100 mt-1">
            Privilege Notifications
          </h2>
          <p className="text-xs text-zinc-400 font-light mt-1">
            Stay aligned with exclusive brand releases, live order updates, private discount codes, and celebratory birthday offerings.
          </p>
        </div>

        <button
          onClick={markAllRead}
          className="px-4 py-2 bg-zinc-900 border border-zinc-800 hover:bg-zinc-800 text-zinc-200 font-mono text-[10px] font-bold uppercase rounded-xl active:scale-95 transition-all cursor-pointer"
        >
          Mark All As Read
        </button>
      </div>

      {/* Notifications list */}
      <div className="space-y-4">
        {notifications.map((notif) => (
          <div
            key={notif.id}
            className={`p-5 rounded-3xl border transition-all flex items-start gap-4 text-xs text-zinc-300 text-left ${notif.read ? 'bg-zinc-950/40 border-zinc-900' : 'bg-[#D4AF37]/5 border-[#D4AF37]/20 shadow-[0_0_15px_rgba(214,175,55,0.04)]'}`}
          >
            {/* Left Type Icon */}
            <div className="p-3 bg-zinc-900 border border-zinc-850 rounded-2xl flex-shrink-0">
              {notif.icon}
            </div>

            {/* Middle copy */}
            <div className="flex-1 space-y-1.5 pr-2">
              <div className="flex flex-wrap items-center gap-2">
                <span className={`px-2 py-0.5 rounded text-[8.5px] font-mono uppercase tracking-widest font-black ${notif.read ? 'bg-zinc-900 text-zinc-500' : 'bg-[#D4AF37] text-zinc-950'}`}>
                  {notif.badge}
                </span>
                <span className="text-[10px] font-mono text-zinc-500">{notif.time}</span>
              </div>

              <h4 className={`font-serif font-bold text-sm ${notif.read ? 'text-zinc-300' : 'text-zinc-100'}`}>
                {notif.title}
              </h4>

              <p className="text-[11px] text-zinc-400 leading-relaxed font-serif font-light">
                {notif.desc}
              </p>
            </div>

            {/* Right Action */}
            <button
              onClick={() => toggleRead(notif.id)}
              className="p-1.5 hover:bg-zinc-900 rounded-lg text-zinc-500 hover:text-zinc-300 transition-all cursor-pointer self-center"
              title={notif.read ? 'Mark Unread' : 'Mark Read'}
            >
              <CheckCircle2 className={`w-5 h-5 ${notif.read ? 'text-zinc-600' : 'text-[#0F8B8D]'}`} />
            </button>
          </div>
        ))}
      </div>

    </div>
  );
}
