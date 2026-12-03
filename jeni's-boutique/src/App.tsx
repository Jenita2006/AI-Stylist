import React, { useState, useEffect } from 'react';
import { 
  Crown, LogOut, Sun, Moon, Heart, ShoppingBag, MapPin, 
  Sparkles, Star, ChevronRight, Home, ArrowLeft,
  MessageSquare, UserCheck, HelpCircle, Gift, Truck, Compass, CheckCircle, Bell
} from 'lucide-react';
import { UserProfile, CartItem, Product, OrderRecord } from './types';

// Import our luxury components
import AuthPages from './components/AuthPages';
import LuxuryLoadingScreen from './components/LuxuryLoadingScreen';
import MagicLogoReveal from './components/MagicLogoReveal';
import AICoutureStudio from './components/AICoutureStudio';
import AIFashionAdvisor from './components/AIFashionAdvisor';
import CollectionsView from './components/CollectionsView';
import WishlistAndCart from './components/WishlistAndCart';
import MuseMembership from './components/MuseMembership';
import OrderTracking from './components/OrderTracking';
import OviraCircle from './components/OviraCircle';
import DigitalVisitingCard from './components/DigitalVisitingCard';
import LiveLocation from './components/LiveLocation';

// Import newly created modular components
import ARMirror from './components/ARMirror';
import AIFashionCalendar from './components/AIFashionCalendar';
import PatronProfile from './components/PatronProfile';
import PatronNotifications from './components/PatronNotifications';
import AdminDashboard from './components/AdminDashboard';

export default function App() {
  const [isDarkMode, setIsDarkMode] = useState(false);
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [activeTab, setActiveTab] = useState<'home' | 'collections' | 'studio' | 'stylist' | 'cart' | 'membership' | 'orders' | 'circle' | 'visiting_card' | 'ar_mirror' | 'calendar' | 'profile' | 'notifications' | 'admin'>('home');
  const [prevTabs, setPrevTabs] = useState<string[]>(['home']);

  // Shopping cart, wishlist, and recently viewed state
  const [cartItems, setCartItems] = useState<CartItem[]>([]);
  const [wishlistItems, setWishlistItems] = useState<Product[]>([]);
  const [recentlyViewedIds, setRecentlyViewedIds] = useState<string[]>([]);
  
  // Luxury mock order dispatches
  const [orders, setOrders] = useState<OrderRecord[]>(() => {
    const saved = localStorage.getItem('eclat_orders');
    if (saved) {
      try {
        return JSON.parse(saved);
      } catch (err) {
        console.warn('Stale orders reset.');
      }
    }
    return [
      {
        id: 'MÉ-7782',
        date: '22 June 2026',
        items: [
          {
            productName: 'Viscountess Silk Double-Breasted Blazer',
            quantity: 1,
            price: 12500,
            size: 'M',
            color: 'Ivory Cream',
            image: 'https://images.unsplash.com/photo-1485968579580-b6d095142e6e?auto=format&fit=crop&w=600&q=80'
          }
        ],
        totalAmount: 10000, // Applied WELCOME20 coupon
        subtotal: 12500,
        discount: 2500,
        taxes: 500,
        deliveryCharges: 0,
        status: 'out_for_delivery',
        trackingNumber: 'MÉ-LOG-48821',
        estimatedDelivery: 'Today, 6:00 PM',
        address: 'Narayana Building, Near Marine Drive Promenade, Colaba, Mumbai',
        paymentMethod: 'Credit Card',
        deliveryMethod: 'Express Delivery',
        deliveryPartner: 'Maison Butler Elite',
        currentLocation: 'Departed Mumbai Central Hub'
      }
    ];
  });

  // Sync orders to local storage
  useEffect(() => {
    localStorage.setItem('eclat_orders', JSON.stringify(orders));
  }, [orders]);

  // Load from local storage
  useEffect(() => {
    const saved = localStorage.getItem('eclat_profile');
    if (saved) {
      try {
        setProfile(JSON.parse(saved));
      } catch (err) {
        console.warn('Stale profile discarded.');
      }
    }
  }, []);

  // Sync dark mode
  useEffect(() => {
    const root = window.document.documentElement;
    if (isDarkMode) {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
  }, [isDarkMode]);

  // Add navigation tracking for floating BACK button
  const handleNavigate = (tabName: 'home' | 'collections' | 'studio' | 'stylist' | 'cart' | 'membership' | 'orders' | 'circle' | 'visiting_card' | 'ar_mirror' | 'calendar' | 'profile' | 'notifications' | 'admin') => {
    if (activeTab !== tabName) {
      setPrevTabs((prev) => [...prev, activeTab]);
      setActiveTab(tabName);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  const handleBackNavigation = () => {
    if (prevTabs.length > 0) {
      const copy = [...prevTabs];
      const prev = copy.pop();
      setPrevTabs(copy);
      if (prev) {
        setActiveTab(prev as any);
        window.scrollTo({ top: 0, behavior: 'smooth' });
      }
    } else {
      setActiveTab('home');
    }
  };

  // Add to Cart
  const handleAddProductToCart = (product: Product, size: string, color: string) => {
    setCartItems((prev) => {
      const matchIndex = prev.findIndex(
        (item) => item.product.id === product.id && item.selectedSize === size && item.selectedColor === color
      );
      if (matchIndex > -1) {
        const copy = [...prev];
        copy[matchIndex].quantity += 1;
        return copy;
      }
      return [...prev, { product, quantity: 1, selectedSize: size, selectedColor: color }];
    });
  };

  // Remove Cart Item
  const handleRemoveCartItem = (productId: string, size: string, color: string) => {
    setCartItems((prev) => prev.filter(
      (item) => !(item.product.id === productId && item.selectedSize === size && item.selectedColor === color)
    ));
  };

  // Adjust Qty
  const handleUpdateCartQty = (productId: string, size: string, color: string, qty: number) => {
    setCartItems((prev) => prev.map((item) => {
      if (item.product.id === productId && item.selectedSize === size && item.selectedColor === color) {
        return { ...item, quantity: qty };
      }
      return item;
    }));
  };

  // Add to Wishlist
  const handleAddProductToWishlist = (product: Product) => {
    setWishlistItems((prev) => {
      const exists = prev.some((it) => it.id === product.id);
      if (exists) {
        return prev.filter((it) => it.id !== product.id);
      }
      return [...prev, product];
    });
  };

  const handleAddWishlistToCart = (product: Product, size: string, color: string) => {
    handleAddProductToCart(product, size, color);
    setWishlistItems((prev) => prev.filter((it) => it.id !== product.id));
  };

  // Log recently viewed items
  const handleProductViewed = (id: string) => {
    setRecentlyViewedIds((prev) => {
      const filtered = prev.filter((it) => it !== id);
      return [id, ...filtered].slice(0, 6);
    });
  };

  // Enroll as Muse Member
  const handleEnrollMuse = (name: string, email: string) => {
    if (profile) {
      const updated: UserProfile = {
        ...profile,
        name: name || profile.name,
        email: email || profile.email,
        isMuseMember: true,
        museMembershipDate: new Date().toLocaleDateString()
      };
      setProfile(updated);
      localStorage.setItem('eclat_profile', JSON.stringify(updated));
    }
  };

  // Trigger Checkout
  const handleCheckoutComplete = (newOrder: OrderRecord) => {
    setOrders((prev) => [newOrder, ...prev]);
    setCartItems([]);
    handleNavigate('orders');
  };

  // Update order status and current location manually via administrative dashboard
  const handleUpdateOrderStatus = (orderId: string, newStatus: OrderRecord['status'], currentLocation: string) => {
    setOrders((prev) => prev.map((ord) => {
      if (ord.id === orderId) {
        let est = ord.estimatedDelivery;
        if (newStatus === 'delivered') {
          est = 'Delivered successfully';
        } else if (newStatus === 'cancelled') {
          est = 'Cancelled';
        } else if (newStatus === 'returned') {
          est = 'Returned';
        }
        return {
          ...ord,
          status: newStatus,
          currentLocation: currentLocation || ord.currentLocation,
          estimatedDelivery: est
        };
      }
      return ord;
    }));
  };

  const handleCancelOrder = (orderId: string) => {
    handleUpdateOrderStatus(orderId, 'cancelled', 'Cancelled by patron request');
  };

  const handleReturnOrder = (orderId: string) => {
    handleUpdateOrderStatus(orderId, 'returned', 'Return requested by patron');
  };

  const handleUpdateAddress = (city: string, state: string, pin: string, address: string) => {
    if (profile) {
      const updated = { ...profile, city, state, pinCode: pin, address };
      setProfile(updated);
      localStorage.setItem('eclat_profile', JSON.stringify(updated));
    }
  };

  const handleLogout = () => {
    localStorage.removeItem('eclat_profile');
    setProfile(null);
    setPrevTabs(['home']);
    setActiveTab('home');
  };

  // Login handler
  const handleLoginSuccess = (userProfile: UserProfile) => {
    setProfile(userProfile);
  };

  if (!profile) {
    return <AuthPages onLoginSuccess={handleLoginSuccess} isDarkMode={isDarkMode} />;
  }

  const wishlistCount = wishlistItems.length;
  const cartCount = cartItems.reduce((acc, item) => acc + item.quantity, 0);

  return (
    <div className={`min-h-screen font-sans antialiased transition-colors duration-300 ${
      isDarkMode ? 'bg-[#0A0A0A] text-zinc-100' : 'bg-[#FAF9F6] text-zinc-900'
    }`}>
      
      {/* Absolute high-fashion lighting backdrop */}
      <div className="absolute top-0 left-0 w-full h-[600px] bg-gradient-to-b from-amber-500/5 via-transparent to-transparent pointer-events-none" />

      {/* Luxury dynamic load overlay */}
      <LuxuryLoadingScreen />

      {/* STICKY MAIN HEADER WITH GOLD ACCENTS */}
      <header className="sticky top-0 z-30 border-b border-amber-500/10 bg-white/90 dark:bg-[#0A0A0A]/90 backdrop-blur-md">
        <div className="max-w-7xl mx-auto px-4 md:px-6 h-20 flex items-center justify-between">
          
          {/* Logo & Monogram */}
          <button onClick={() => handleNavigate('home')} className="flex items-center gap-3 cursor-pointer focus:outline-none group">
            {/* Diamond JÉ Logo */}
            <div className="relative w-11 h-11 flex items-center justify-center bg-zinc-950 dark:bg-zinc-900 shadow-[0_0_15px_rgba(245,158,11,0.25)] border border-amber-500/30 rotate-45 group-hover:scale-105 transition-transform duration-300 rounded">
              <div className="-rotate-45 font-serif text-sm font-black tracking-widest text-transparent bg-clip-text bg-gradient-to-r from-amber-300 via-yellow-400 to-amber-200 uppercase flex items-center justify-center">
                JÉ
              </div>
              {/* Sparkles */}
              <div className="absolute -top-1 -right-1 text-amber-400 text-[8px] animate-pulse">✦</div>
              <div className="absolute -bottom-1 -left-1 text-amber-300 text-[6px] animate-ping">✦</div>
            </div>
            <div className="text-left">
              <h1 className="font-serif font-black tracking-[0.25em] text-xs md:text-sm text-zinc-950 dark:text-zinc-50 uppercase leading-none">
                JENITA ÉLYSÉE
              </h1>
              <span className="text-[9px] font-mono text-zinc-400 uppercase tracking-widest block mt-0.5">Luxury Tailored Around You</span>
            </div>
          </button>

          {/* Navigation Links */}
          <nav className="hidden lg:flex items-center gap-1 bg-[#FAF9F6]/80 dark:bg-zinc-900/40 p-1 rounded-full border border-amber-500/10 max-w-[850px] overflow-x-auto scrollbar-hide">
            <button
              onClick={() => handleNavigate('home')}
              className={`px-3 py-1.5 text-[11px] font-serif rounded-full transition-all cursor-pointer whitespace-nowrap ${
                activeTab === 'home'
                  ? 'bg-zinc-950 text-white dark:bg-amber-500 dark:text-zinc-950 shadow-md font-bold'
                  : 'text-zinc-500 hover:text-zinc-900 dark:hover:text-zinc-200'
              }`}
            >
              ✦ Salon Home ✦
            </button>
            <button
              onClick={() => handleNavigate('collections')}
              className={`px-3 py-1.5 text-[11px] font-serif rounded-full transition-all cursor-pointer whitespace-nowrap ${
                activeTab === 'collections'
                  ? 'bg-zinc-950 text-white dark:bg-amber-500 dark:text-zinc-950 shadow-md font-bold'
                  : 'text-zinc-500 hover:text-zinc-900 dark:hover:text-zinc-200'
              }`}
            >
              ✧ Catalogue ✧
            </button>
            <button
              onClick={() => handleNavigate('studio')}
              className={`px-3 py-1.5 text-[11px] font-serif rounded-full transition-all cursor-pointer whitespace-nowrap ${
                activeTab === 'studio'
                  ? 'bg-zinc-950 text-white dark:bg-amber-500 dark:text-zinc-950 shadow-md font-bold'
                  : 'text-zinc-500 hover:text-zinc-900 dark:hover:text-zinc-200'
              }`}
            >
              ✧ AI Studio ✧
            </button>
            <button
              onClick={() => handleNavigate('stylist')}
              className={`px-3 py-1.5 text-[11px] font-serif rounded-full transition-all cursor-pointer whitespace-nowrap ${
                activeTab === 'stylist'
                  ? 'bg-zinc-950 text-white dark:bg-amber-500 dark:text-zinc-950 shadow-md font-bold'
                  : 'text-zinc-500 hover:text-zinc-900 dark:hover:text-zinc-200'
              }`}
            >
              ✧ AI Stylist ✧
            </button>
            <button
              onClick={() => handleNavigate('ar_mirror')}
              className={`px-3 py-1.5 text-[11px] font-serif rounded-full transition-all cursor-pointer whitespace-nowrap ${
                activeTab === 'ar_mirror'
                  ? 'bg-zinc-950 text-white dark:bg-amber-500 dark:text-zinc-950 shadow-md font-bold'
                  : 'text-zinc-500 hover:text-zinc-900 dark:hover:text-zinc-200'
              }`}
            >
              ✧ AR Try-On ✧
            </button>
            <button
              onClick={() => handleNavigate('calendar')}
              className={`px-3 py-1.5 text-[11px] font-serif rounded-full transition-all cursor-pointer whitespace-nowrap ${
                activeTab === 'calendar'
                  ? 'bg-zinc-950 text-white dark:bg-amber-500 dark:text-zinc-950 shadow-md font-bold'
                  : 'text-zinc-500 hover:text-zinc-900 dark:hover:text-zinc-200'
              }`}
            >
              ✧ AI Calendar ✧
            </button>
            <button
              onClick={() => handleNavigate('circle')}
              className={`px-3 py-1.5 text-[11px] font-serif rounded-full transition-all cursor-pointer whitespace-nowrap ${
                activeTab === 'circle'
                  ? 'bg-zinc-950 text-white dark:bg-amber-500 dark:text-zinc-950 shadow-md font-bold'
                  : 'text-zinc-500 hover:text-zinc-900 dark:hover:text-zinc-200'
              }`}
            >
              ✧ Ovira Circle ✧
            </button>
            <button
              onClick={() => handleNavigate('membership')}
              className={`px-3 py-1.5 text-[11px] font-serif rounded-full transition-all cursor-pointer whitespace-nowrap ${
                activeTab === 'membership'
                  ? 'bg-zinc-950 text-white dark:bg-amber-500 dark:text-zinc-950 shadow-md font-bold'
                  : 'text-zinc-500 hover:text-zinc-900 dark:hover:text-zinc-200'
              }`}
            >
              ✧ Muse Card ✧
            </button>
            <button
              onClick={() => handleNavigate('orders')}
              className={`px-3 py-1.5 text-[11px] font-serif rounded-full transition-all cursor-pointer whitespace-nowrap ${
                activeTab === 'orders'
                  ? 'bg-zinc-950 text-white dark:bg-amber-500 dark:text-zinc-950 shadow-md font-bold'
                  : 'text-zinc-500 hover:text-zinc-900 dark:hover:text-zinc-200'
              }`}
            >
              ✧ Dispatches ✧
            </button>
            <button
              onClick={() => handleNavigate('admin')}
              className={`px-3 py-1.5 text-[11px] font-serif rounded-full transition-all cursor-pointer whitespace-nowrap ${
                activeTab === 'admin'
                  ? 'bg-zinc-950 text-white dark:bg-amber-500 dark:text-zinc-950 shadow-md font-bold'
                  : 'text-zinc-500 hover:text-zinc-900 dark:hover:text-zinc-200'
              }`}
            >
              ✧ Admin Panel ✧
            </button>
          </nav>

          {/* Right Header Icons */}
          <div className="flex items-center gap-3">
            
            {/* Theme Toggle */}
            <button
              onClick={() => setIsDarkMode(!isDarkMode)}
              className="p-2 rounded-xl bg-white dark:bg-zinc-900 border border-amber-500/5 hover:border-amber-500/20 text-zinc-400 hover:text-amber-500 transition-colors cursor-pointer shadow-sm"
              title="Toggle theme colorway"
            >
              {isDarkMode ? <Sun className="w-4.5 h-4.5 text-amber-400" /> : <Moon className="w-4.5 h-4.5" />}
            </button>

            {/* Notifications Bell toggle */}
            <button
              onClick={() => handleNavigate('notifications')}
              className="p-2 rounded-xl bg-white dark:bg-zinc-900 border border-amber-500/5 hover:border-amber-500/20 text-zinc-400 hover:text-amber-500 transition-colors relative cursor-pointer shadow-sm"
              title="Notifications Panel"
            >
              <Bell className="w-4.5 h-4.5" />
              <span className="absolute top-1.5 right-1.5 w-2 h-2 rounded-full bg-amber-500 animate-pulse" />
            </button>

            {/* Wishlist toggle */}
            <button
              onClick={() => handleNavigate('cart')}
              className="p-2 rounded-xl bg-white dark:bg-zinc-900 border border-amber-500/5 hover:border-amber-500/20 text-zinc-400 hover:text-rose-500 transition-colors relative cursor-pointer shadow-sm"
              title="Saved Wishlist"
            >
              <Heart className="w-4.5 h-4.5" />
              {wishlistCount > 0 && (
                <span className="absolute top-1.5 right-1.5 w-2 h-2 rounded-full bg-rose-500" />
              )}
            </button>

            {/* Shopping cart toggle */}
            <button
              onClick={() => handleNavigate('cart')}
              className="p-2.5 rounded-xl bg-white dark:bg-zinc-900 border border-amber-500/5 hover:border-amber-500/20 text-zinc-500 dark:text-zinc-400 hover:text-amber-500 dark:hover:text-amber-400 transition-colors relative cursor-pointer shadow-sm flex items-center gap-1.5"
              title="Shopping Bag"
            >
              <ShoppingBag className="w-4.5 h-4.5" />
              {cartCount > 0 && (
                <span className="font-mono text-[10px] font-bold bg-amber-500 text-zinc-950 px-1.5 py-0.5 rounded-full">
                  {cartCount}
                </span>
              )}
            </button>

            {/* User credentials split */}
            <button
              onClick={() => handleNavigate('profile')}
              className="hidden lg:flex flex-col text-right font-mono text-[10px] leading-tight text-zinc-400 hover:text-[#D4AF37] transition-all cursor-pointer text-left"
              title="My Patron Profile"
            >
              <span className="font-bold text-zinc-800 dark:text-zinc-200">{profile.name}</span>
              <span>{profile.isMuseMember ? '👑 ÉCLAT MUSE' : 'VALUED PATRON'}</span>
            </button>

            {/* Exit/Logout */}
            <button
              onClick={handleLogout}
              className="p-2 rounded-xl bg-rose-500/15 border border-rose-500/20 text-rose-500 hover:bg-rose-500 hover:text-white transition-colors cursor-pointer"
              title="Terminate Secure Session"
            >
              <LogOut className="w-4.5 h-4.5" />
            </button>

          </div>

        </div>
      </header>

      {/* CORE ACTIVE WORKSPACE */}
      <main className="max-w-7xl mx-auto px-4 md:px-6 py-6 space-y-8 flex-1">
        
        {/* MOBILE NAVIGATION WRAPPER BANNER */}
        <div className="lg:hidden flex overflow-x-auto scrollbar-hide py-1.5 gap-2 border-b border-amber-500/10">
          {[
            { id: 'home', label: 'Home' },
            { id: 'collections', label: 'Catalog' },
            { id: 'studio', label: 'AI Studio' },
            { id: 'stylist', label: 'AI Stylist' },
            { id: 'membership', label: 'Muse Card' },
            { id: 'cart', label: 'Bag' },
            { id: 'orders', label: 'Dispatches' }
          ].map((tab) => (
            <button
              key={tab.id}
              onClick={() => handleNavigate(tab.id as any)}
              className={`px-3 py-1.5 text-xs font-serif rounded-full border whitespace-nowrap ${
                activeTab === tab.id
                  ? 'bg-zinc-950 text-white dark:bg-amber-500 dark:text-zinc-950 border-transparent font-black'
                  : 'bg-white dark:bg-zinc-900 border-zinc-200 dark:border-zinc-800 text-zinc-500'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {/* COMPONENT ROUTER VIEWPORTS */}
        <div className="min-h-[500px]">
          
          {/* 1. HOMEPAGE */}
          {activeTab === 'home' && (
            <div className="space-y-12">
              
              {/* Giant Animated Logo story trigger anchor */}
              <MagicLogoReveal />

              {/* Spectacular Sunset Balcony Editorial Hero block */}
              <div className="relative rounded-[2.5rem] overflow-hidden aspect-[16/9] md:max-h-[500px] shadow-2xl border border-amber-500/15">
                <img
                  src="/src/assets/images/maison_eclat_hero_1782295876737.jpg"
                  alt="OVIRA COUTURE Sunset Balcony editorial"
                  className="w-full h-full object-cover"
                  referrerPolicy="no-referrer"
                />
                
                {/* Visual Glass gradient banner overlay */}
                <div className="absolute inset-0 bg-gradient-to-t from-zinc-950/80 via-zinc-950/30 to-transparent flex flex-col justify-end p-8 md:p-12 text-left">
                  <div className="max-w-xl space-y-4">
                    <span className="text-[10px] uppercase font-mono tracking-[0.3em] text-amber-400 font-bold block">
                      Summer Sunset Editorial
                    </span>
                    <h2 className="font-serif text-3xl md:text-5xl font-light text-white tracking-tight leading-none">
                      L'Harmonie du Rose et de l'Or
                    </h2>
                    <p className="text-xs md:text-sm text-zinc-350 leading-relaxed font-serif font-light">
                      Browse our high-fashion capsule weaves. Created with rich Chanderi Silks, delicate organzas, and exquisite silver zardozi wirework for our most discerning patrons.
                    </p>
                    <div className="flex gap-4 pt-2">
                      <button
                        onClick={() => handleNavigate('collections')}
                        className="px-6 py-3 bg-white text-zinc-950 font-mono text-xs font-black uppercase rounded-xl hover:bg-amber-400 hover:text-zinc-950 transition-all cursor-pointer shadow-lg"
                      >
                        Explore Catalogue
                      </button>
                      <button
                        onClick={() => handleNavigate('studio')}
                        className="px-6 py-3 bg-zinc-900/80 text-white border border-white/20 font-mono text-xs font-black uppercase rounded-xl hover:bg-white/10 backdrop-blur-sm transition-all cursor-pointer"
                      >
                        Couture AI Studio
                      </button>
                    </div>
                  </div>
                </div>
              </div>

              {/* Multi-category shortcut grid with gorgeous editorial graphics */}
              <div className="space-y-6">
                <div className="text-center space-y-1.5 max-w-xl mx-auto">
                  <span className="text-[10px] font-mono uppercase tracking-[0.3em] text-amber-600 dark:text-amber-450 block">
                    Les Catégories de l'Atelier
                  </span>
                  <h3 className="font-serif text-2xl font-bold tracking-tight text-zinc-950 dark:text-zinc-50">
                    Bespoke Collections
                  </h3>
                  <p className="text-xs text-zinc-500 font-light font-serif">
                    Step into specialized departments tailored for wedding galas, office meetings, winter ensembles, and traditional festive pujas.
                  </p>
                </div>

                <div className="grid grid-cols-2 md:grid-cols-4 gap-6 text-left">
                  {[
                    { id: 'Wedding collections', title: 'Royal Wedding', icon: '💍', desc: 'Banarasi lehengas & heavy zari weaves.', color: 'from-amber-500/10' },
                    { id: 'Sarees', title: 'Heritage Sarees', icon: '🌸', desc: 'Pure Kanjeevarams & organza scapes.', color: 'from-rose-500/10' },
                    { id: 'Evening gowns', title: 'Couture Gowns', icon: '✨', desc: 'Parisian corsets & crushed velvet.', color: 'from-purple-500/10' },
                    { id: 'Festival collections', title: 'Festive Pujas', icon: '🪔', desc: 'Bandhani palazzo & mirror drapes.', color: 'from-orange-500/10' }
                  ].map((cat) => (
                    <div
                      key={cat.id}
                      onClick={() => handleNavigate('collections')}
                      className="group p-5 rounded-2xl border border-zinc-200 dark:border-zinc-850 bg-white dark:bg-zinc-900/30 shadow-md hover:shadow-xl hover:border-amber-500/20 transition-all duration-300 cursor-pointer flex flex-col justify-between aspect-square"
                    >
                      <div className="space-y-4">
                        <div className="w-12 h-12 rounded-full bg-zinc-50 dark:bg-zinc-950 border border-zinc-150 dark:border-zinc-850 flex items-center justify-center text-2xl shadow-inner group-hover:scale-110 transition-transform">
                          {cat.icon}
                        </div>
                        <div className="space-y-1">
                          <h4 className="font-serif font-black text-sm text-zinc-900 dark:text-zinc-105">
                            {cat.title}
                          </h4>
                          <p className="text-[11px] text-zinc-500 dark:text-zinc-400 font-light leading-normal line-clamp-2">
                            {cat.desc}
                          </p>
                        </div>
                      </div>

                      <span className="text-[10px] font-mono text-amber-600 group-hover:underline flex items-center gap-1 mt-2">
                        View Pieces <ChevronRight className="w-3.5 h-3.5" />
                      </span>
                    </div>
                  ))}
                </div>
              </div>

              {/* Luxury Welcome banner segment */}
              <div className="p-8 md:p-10 rounded-[2rem] bg-gradient-to-r from-amber-500/15 via-[#FCFAF7] to-amber-500/10 border border-amber-500/15 flex flex-col md:flex-row items-center justify-between gap-6 text-left">
                <div className="space-y-2">
                  <div className="flex items-center gap-1.5 text-amber-700 dark:text-amber-450">
                    <Crown className="w-5 h-5" />
                    <span className="text-[10px] font-mono uppercase tracking-[0.25em] font-bold">Noble Welcome Token</span>
                  </div>
                  <h3 className="font-serif text-xl md:text-2xl font-bold text-zinc-900 dark:text-zinc-100">
                    Your Complimentary 20% Welcoming Disbursal
                  </h3>
                  <p className="text-xs text-zinc-550 leading-relaxed max-w-xl">
                    As a newly registered patron of OVIRA COUTURE, you have been allotted code <strong className="font-mono text-amber-750 font-bold bg-white dark:bg-zinc-900 px-2 py-0.5 rounded border border-amber-500/10">WELCOME20</strong> inside your shopping bag. Free concierge shipping above ₹999 automatically applied.
                  </p>
                </div>
                <button
                  onClick={() => handleNavigate('collections')}
                  className="px-6 py-3 bg-zinc-950 text-white dark:bg-amber-500 dark:text-zinc-950 font-mono text-xs font-black uppercase rounded-xl tracking-widest hover:opacity-90 transition-all cursor-pointer shadow-md shrink-0"
                >
                  Apply & Shop Now
                </button>
              </div>
              
              {/* Luxury Live Location Suite */}
              <LiveLocation />

            </div>
          )}

          {/* 2. CATALOGUE VIEWPORT */}
          {activeTab === 'collections' && (
            <CollectionsView
              onAddProductToCart={handleAddProductToCart}
              onAddProductToWishlist={handleAddProductToWishlist}
              wishlistIds={wishlistItems.map(w => w.id)}
              recentlyViewedIds={recentlyViewedIds}
              onProductViewed={handleProductViewed}
            />
          )}

          {/* 3. AI SILHOUETTE STUDIO */}
          {activeTab === 'studio' && (
            <AICoutureStudio
              onAddProductToCart={handleAddProductToCart}
              isDarkMode={isDarkMode}
            />
          )}

          {/* 4. AI PERSONAL STYLIST CHAMBERS */}
          {activeTab === 'stylist' && (
            <AIFashionAdvisor />
          )}

          {/* 5. SHOPPING BAG AND WISHLIST SUMMARY */}
          {activeTab === 'cart' && (
            <WishlistAndCart
              cartItems={cartItems}
              wishlistItems={wishlistItems}
              userProfile={profile}
              onUpdateCartQty={handleUpdateCartQty}
              onRemoveCartItem={handleRemoveCartItem}
              onRemoveWishlistItem={handleAddProductToWishlist}
              onAddWishlistToCart={handleAddWishlistToCart}
              onCheckout={handleCheckoutComplete}
              onUpdateAddress={handleUpdateAddress}
            />
          )}

          {/* 6. ECLAT MUSE MEMBERSHIP */}
          {activeTab === 'membership' && (
            <MuseMembership
              userProfile={profile}
              onEnroll={handleEnrollMuse}
            />
          )}

          {/* 7. COURIER LOGISTICS DISPATCHES */}
          {activeTab === 'orders' && (
            <OrderTracking 
              orders={orders} 
              onCancelOrder={handleCancelOrder}
              onReturnOrder={handleReturnOrder}
              onUpdateOrderStatus={handleUpdateOrderStatus}
            />
          )}

          {/* 8. OVIRA CIRCLE SOCIAL COMMUNITY */}
          {activeTab === 'circle' && (
            <OviraCircle />
          )}

          {/* 9. DIGITAL VISITING CARD */}
          {activeTab === 'visiting_card' && (
            <DigitalVisitingCard />
          )}

          {/* 10. INTERACTIVE AR TRY-ON MIRROR */}
          {activeTab === 'ar_mirror' && (
            <ARMirror />
          )}

          {/* 11. AI FASHION COORDINATES CALENDAR PLANNER */}
          {activeTab === 'calendar' && (
            <AIFashionCalendar />
          )}

          {/* 12. DETAILED PATRON PROFILE CHAMBER */}
          {activeTab === 'profile' && (
            <PatronProfile 
              userProfile={profile} 
              orders={orders} 
              wishlistItems={wishlistItems}
              onLogOut={handleLogout}
              onSetTab={(tab) => handleNavigate(tab as any)}
            />
          )}

          {/* 13. REAL-TIME PRIVILEGE NOTIFICATIONS */}
          {activeTab === 'notifications' && (
            <PatronNotifications />
          )}

          {/* 14. EXECUTIVE ADMINISTRATIVE DASHBOARD */}
          {activeTab === 'admin' && (
            <AdminDashboard 
              orders={orders} 
              onUpdateOrderStatus={handleUpdateOrderStatus} 
            />
          )}

        </div>

      </main>

      {/* DEDICATED MANDATED FLOATING NAVIGATION BARS (Ensures user can NEVER get stuck on any view) */}
      <div className="fixed bottom-4 right-4 z-40 flex items-center gap-2 bg-zinc-950/90 dark:bg-[#FAF9F6]/90 border border-zinc-850 dark:border-zinc-250 p-2 rounded-2xl shadow-xl backdrop-blur-md">
        
        {/* Return Home trigger */}
        <button
          onClick={() => {
            handleNavigate('home');
          }}
          className="p-2.5 rounded-xl bg-zinc-900 text-amber-500 dark:bg-white dark:text-zinc-900 hover:opacity-80 transition-all cursor-pointer"
          title="Return to Salon Home"
        >
          <Home className="w-4.5 h-4.5" />
        </button>

        {/* Floating Back Navigation trigger */}
        <button
          onClick={handleBackNavigation}
          className="p-2.5 rounded-xl bg-zinc-900 text-amber-500 dark:bg-white dark:text-zinc-900 hover:opacity-80 transition-all cursor-pointer flex items-center gap-1"
          title="Return to Previous Page"
        >
          <ArrowLeft className="w-4.5 h-4.5" />
          <span className="text-[9px] font-mono uppercase tracking-widest hidden md:inline">Back</span>
        </button>

        {/* Quick Cart button */}
        <button
          onClick={() => handleNavigate('cart')}
          className="px-3 py-1.5 rounded-xl bg-amber-500 text-zinc-950 font-mono text-[10px] font-black uppercase hover:scale-105 active:scale-95 transition-all cursor-pointer"
        >
          Noble Cart ({cartCount})
        </button>

        {/* Secure session exit lock */}
        <button
          onClick={handleLogout}
          className="p-2.5 rounded-xl bg-rose-600 text-white hover:bg-rose-700 transition-all cursor-pointer"
          title="Lock Profile Session"
        >
          <LogOut className="w-4.5 h-4.5" />
        </button>

      </div>

      {/* FOOTER COUTURE CREDIT */}
      <footer className="border-t border-amber-500/10 bg-white dark:bg-[#0A0A0A] p-8 mt-12 text-center text-xs text-zinc-500 space-y-2 leading-relaxed">
        <div className="w-12 h-12 rounded-full border border-amber-500/20 flex items-center justify-center mx-auto mb-2">
          <span className="font-serif text-sm font-light text-amber-550 dark:text-amber-450 tracking-widest">O</span>
        </div>
        <p className="font-serif font-black uppercase tracking-[0.25em] text-zinc-900 dark:text-zinc-150">
          OVIRA COUTURE – "Fashion Crafted for You"
        </p>
        <p className="max-w-md mx-auto text-[11px] font-light leading-normal font-serif italic text-zinc-400">
          "Elegance is not standing out, but being remembered." Designed as an interactive luxury fashion house centered around the aesthetics of smart personalized curation and high-fashion handlooms.
        </p>
        <p className="font-mono text-[9px] text-zinc-500 uppercase tracking-widest pt-2">
          © 2026 OVIRA COUTURE Ltd. Chennai, Mumbai, & Delhi central dispatch pipelines.
        </p>
      </footer>

    </div>
  );
}
