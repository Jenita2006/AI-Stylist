import React, { useState } from 'react';
import { Search, SlidersHorizontal, Eye, Heart, ShoppingBag, X, Star, Sparkles, CheckCircle } from 'lucide-react';
import { Product } from '../types';
import { FASHION_CATALOG } from '../data/fashionCatalog';
import { motion, AnimatePresence } from 'motion/react';

interface CollectionsViewProps {
  onAddProductToCart: (product: Product, size: string, color: string) => void;
  onAddProductToWishlist: (product: Product) => void;
  wishlistIds: string[];
  recentlyViewedIds: string[];
  onProductViewed: (id: string) => void;
}

export default function CollectionsView({
  onAddProductToCart,
  onAddProductToWishlist,
  wishlistIds,
  recentlyViewedIds,
  onProductViewed
}: CollectionsViewProps) {
  
  // States
  const [selectedCollection, setSelectedCollection] = useState<string>('All');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedColor, setSelectedColor] = useState('');
  const [selectedFabric, setSelectedFabric] = useState('');
  const [selectedStyle, setSelectedStyle] = useState('');
  const [selectedTrend, setSelectedTrend] = useState('');
  const [budgetLimit, setBudgetLimit] = useState<number>(50000);
  const [showFilters, setShowFilters] = useState(false);

  // Detail Modal State
  const [activeProduct, setActiveProduct] = useState<Product | null>(null);
  const [activeSize, setActiveSize] = useState('M');
  const [activeColor, setActiveColor] = useState('');
  const [addedMessage, setAddedMessage] = useState(false);

  const collectionsList = [
    'All',
    'Casual wear',
    'College wear',
    'Office wear',
    'Party wear',
    'Wedding collections',
    'Traditional collections',
    'Sarees',
    'Kurtis',
    'Indo-western wear',
    'Evening gowns',
    'Kids wear',
    'Couple collections',
    'Festival collections',
    'Winter collections',
    'Summer collections'
  ];

  const fabrics = ['All', 'Silk', 'Linen', 'Crepe', 'Cotton', 'Satin', 'Velvet', 'Georgette', 'Organza', 'Chiffon'];
  const styles = ['All', 'Minimalist', 'Avant-Garde', 'Bohemian', 'Royal', 'Chic'];
  const trends = ['All', 'Summer Pastel', 'Floral Revival', 'Metallic Glitz', 'Timeless Gold'];
  const colors = ['All', 'Ivory', 'Gold', 'Emerald', 'Blush', 'Lavender', 'Pink', 'Crimson', 'Black', 'Blue'];

  // Handle Detail Modal Trigger
  const handleInspectProduct = (prod: Product) => {
    onProductViewed(prod.id);
    setActiveProduct(prod);
    setActiveSize('M');
    setActiveColor(prod.colors[0]);
    setAddedMessage(false);
  };

  const handleAddToCartFromModal = () => {
    if (activeProduct) {
      onAddProductToCart(activeProduct, activeSize, activeColor);
      setAddedMessage(true);
      setTimeout(() => setAddedMessage(false), 2000);
    }
  };

  // Filter logic
  const filteredProducts = FASHION_CATALOG.filter((prod) => {
    const matchesCollection = selectedCollection === 'All' || prod.collection === selectedCollection;
    
    const matchesSearch = searchQuery === '' || 
      prod.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      prod.description.toLowerCase().includes(searchQuery.toLowerCase()) ||
      prod.fabric.toLowerCase().includes(searchQuery.toLowerCase()) ||
      prod.designer.toLowerCase().includes(searchQuery.toLowerCase()) ||
      prod.occasion.toLowerCase().includes(searchQuery.toLowerCase());

    const matchesColor = selectedColor === '' || selectedColor === 'All' || 
      prod.colors.some(c => c.toLowerCase().includes(selectedColor.toLowerCase()));

    const matchesFabric = selectedFabric === '' || selectedFabric === 'All' || prod.fabric === selectedFabric;
    const matchesStyle = selectedStyle === '' || selectedStyle === 'All' || prod.style === selectedStyle;
    const matchesTrend = selectedTrend === '' || selectedTrend === 'All' || prod.trend === selectedTrend;
    const matchesBudget = prod.price <= budgetLimit;

    return matchesCollection && matchesSearch && matchesColor && matchesFabric && matchesStyle && matchesTrend && matchesBudget;
  });

  // Recently Viewed matching
  const recentlyViewedProducts = FASHION_CATALOG.filter((prod) =>
    recentlyViewedIds.includes(prod.id)
  );

  return (
    <div className="w-full max-w-7xl mx-auto space-y-8 py-4 text-left">
      
      {/* Search and Filters panel */}
      <div className="p-6 rounded-3xl border border-zinc-200/80 dark:border-zinc-850 bg-[#FAF9F6] dark:bg-zinc-900/40 backdrop-blur-md shadow-lg space-y-4">
        
        <div className="flex flex-col sm:flex-row gap-4 items-center">
          {/* Search bar */}
          <div className="relative flex-1 w-full">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-zinc-400" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search by Occasion, Fabric, Style, Designer, or Trend..."
              className="w-full pl-11 pr-4 py-3 bg-white dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-850 text-xs text-zinc-850 dark:text-zinc-200 rounded-xl focus:outline-none focus:ring-1 focus:ring-amber-500"
            />
          </div>

          {/* Toggle filter panel button */}
          <button
            onClick={() => setShowFilters(!showFilters)}
            className="px-5 py-3 bg-zinc-950 text-white dark:bg-zinc-800 dark:text-zinc-100 font-mono text-xs font-bold rounded-xl flex items-center gap-2 hover:opacity-90 transition-all cursor-pointer w-full sm:w-auto justify-center"
          >
            <SlidersHorizontal className="w-4 h-4" />
            <span>Filters</span>
            {showFilters ? '▲' : '▼'}
          </button>
        </div>

        {/* Dynamic Filters Panel */}
        <AnimatePresence>
          {showFilters && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              exit={{ opacity: 0, height: 0 }}
              className="overflow-hidden border-t border-zinc-150 dark:border-zinc-800 pt-4"
            >
              <div className="grid grid-cols-1 sm:grid-cols-5 gap-4 text-left">
                
                {/* Fabric selection */}
                <div className="space-y-1">
                  <label className="text-[10px] font-mono uppercase text-zinc-500">Fabric</label>
                  <select
                    value={selectedFabric}
                    onChange={(e) => setSelectedFabric(e.target.value)}
                    className="w-full px-3 py-2 bg-white dark:bg-zinc-950 text-xs rounded-xl border border-zinc-200 dark:border-zinc-800 focus:outline-none"
                  >
                    {fabrics.map((f) => <option key={f} value={f === 'All' ? '' : f}>{f}</option>)}
                  </select>
                </div>

                {/* Style selection */}
                <div className="space-y-1">
                  <label className="text-[10px] font-mono uppercase text-zinc-500">Style</label>
                  <select
                    value={selectedStyle}
                    onChange={(e) => setSelectedStyle(e.target.value)}
                    className="w-full px-3 py-2 bg-white dark:bg-zinc-950 text-xs rounded-xl border border-zinc-200 dark:border-zinc-800 focus:outline-none"
                  >
                    {styles.map((s) => <option key={s} value={s === 'All' ? '' : s}>{s}</option>)}
                  </select>
                </div>

                {/* Trend selection */}
                <div className="space-y-1">
                  <label className="text-[10px] font-mono uppercase text-zinc-500">Trend</label>
                  <select
                    value={selectedTrend}
                    onChange={(e) => setSelectedTrend(e.target.value)}
                    className="w-full px-3 py-2 bg-white dark:bg-zinc-950 text-xs rounded-xl border border-zinc-200 dark:border-zinc-800 focus:outline-none"
                  >
                    {trends.map((t) => <option key={t} value={t === 'All' ? '' : t}>{t}</option>)}
                  </select>
                </div>

                {/* Color selection */}
                <div className="space-y-1">
                  <label className="text-[10px] font-mono uppercase text-zinc-500">Color Palette</label>
                  <select
                    value={selectedColor}
                    onChange={(e) => setSelectedColor(e.target.value)}
                    className="w-full px-3 py-2 bg-white dark:bg-zinc-950 text-xs rounded-xl border border-zinc-200 dark:border-zinc-800 focus:outline-none"
                  >
                    {colors.map((c) => <option key={c} value={c === 'All' ? '' : c}>{c}</option>)}
                  </select>
                </div>

                {/* Budget selection */}
                <div className="space-y-1">
                  <label className="text-[10px] font-mono uppercase text-zinc-500 flex justify-between">
                    <span>Max Budget</span>
                    <span className="font-bold">₹{budgetLimit.toLocaleString('en-IN')}</span>
                  </label>
                  <input
                    type="range"
                    min="2000"
                    max="50000"
                    step="1000"
                    value={budgetLimit}
                    onChange={(e) => setBudgetLimit(Number(e.target.value))}
                    className="w-full accent-amber-500 h-1.5 bg-zinc-200 dark:bg-zinc-850 rounded-lg cursor-pointer"
                  />
                </div>

              </div>
            </motion.div>
          )}
        </AnimatePresence>

      </div>

      {/* 15 Collections tabs - horizontal scrolling */}
      <div className="flex gap-2.5 overflow-x-auto pb-3 scrollbar-none scroll-smooth">
        {collectionsList.map((col) => {
          const isActive = selectedCollection === col;
          return (
            <button
              key={col}
              onClick={() => setSelectedCollection(col)}
              className={`px-4.5 py-2 rounded-full font-serif text-xs transition-all cursor-pointer whitespace-nowrap border ${
                isActive
                  ? 'bg-zinc-950 text-white dark:bg-amber-500 dark:text-zinc-950 border-transparent shadow-md'
                  : 'bg-white text-zinc-700 dark:bg-zinc-900 dark:text-zinc-300 border-zinc-200 dark:border-zinc-800 hover:bg-zinc-50 dark:hover:bg-zinc-850'
              }`}
            >
              {col === 'All' ? '✧ All Creations ✧' : col}
            </button>
          );
        })}
      </div>

      {/* Primary Products Grid */}
      <div className="space-y-4">
        <h3 className="font-serif font-black text-xl text-zinc-900 dark:text-zinc-50 flex items-center gap-2">
          <span>{selectedCollection === 'All' ? 'Atelier Catalogue' : selectedCollection}</span>
          <span className="text-[10px] font-mono bg-zinc-150 dark:bg-zinc-800 text-zinc-500 px-2.5 py-0.5 rounded-full">
            {filteredProducts.length} pieces
          </span>
        </h3>

        {filteredProducts.length === 0 ? (
          <div className="py-20 text-center rounded-3xl border border-zinc-200 dark:border-zinc-850 space-y-3 text-zinc-500">
            <Sparkles className="w-12 h-12 text-zinc-300 mx-auto animate-pulse" />
            <h4 className="font-serif font-bold text-base text-zinc-850 dark:text-zinc-200">No couture matched</h4>
            <p className="text-xs max-w-sm mx-auto">
              Our master weavers are busy composing new pieces. Try relaxing your filters or budget constraints.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-8">
            {filteredProducts.map((prod) => {
              const isWishlisted = wishlistIds.includes(prod.id);
              return (
                <motion.div
                  key={prod.id}
                  layout
                  className="group rounded-3xl border border-zinc-200/80 dark:border-zinc-850 bg-white dark:bg-zinc-900/20 overflow-hidden shadow-md flex flex-col justify-between hover:shadow-xl transition-all duration-300 relative text-left"
                >
                  
                  {/* Status ribbons */}
                  <div className="absolute top-3 left-3 z-10 flex flex-col gap-1.5">
                    {prod.isNew && (
                      <span className="px-2.5 py-1 bg-amber-500 text-zinc-950 font-mono text-[8px] font-black uppercase tracking-widest rounded-lg shadow-sm">
                        New
                      </span>
                    )}
                    {prod.isBestseller && (
                      <span className="px-2.5 py-1 bg-rose-500 text-white font-mono text-[8px] font-black uppercase tracking-widest rounded-lg shadow-sm">
                        Bestseller
                      </span>
                    )}
                  </div>

                  {/* Wishlist floating toggle */}
                  <button
                    onClick={() => onAddProductToWishlist(prod)}
                    className="absolute top-3 right-3 z-10 p-2 rounded-full bg-white/70 dark:bg-zinc-900/80 hover:bg-white dark:hover:bg-zinc-950 shadow-md backdrop-blur-sm transition-all duration-300 cursor-pointer"
                  >
                    <Heart className={`w-4 h-4 ${isWishlisted ? 'text-rose-500 fill-rose-500' : 'text-zinc-655'}`} />
                  </button>

                  {/* Image container */}
                  <div className="relative aspect-[3/4] bg-zinc-50 overflow-hidden cursor-pointer" onClick={() => handleInspectProduct(prod)}>
                    <img
                      src={prod.image}
                      alt={prod.name}
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700"
                      referrerPolicy="no-referrer"
                    />
                    
                    {/* Hover inspection overlay */}
                    <div className="absolute inset-0 bg-zinc-950/40 opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex items-center justify-center">
                      <div className="px-4 py-2 bg-white/95 dark:bg-zinc-900/95 text-zinc-900 dark:text-white font-mono text-[10px] font-black uppercase tracking-widest rounded-full shadow-lg flex items-center gap-1">
                        <Eye className="w-3.5 h-3.5 text-amber-500" /> Quick Inspect
                      </div>
                    </div>
                  </div>

                  {/* Body info */}
                  <div className="p-5 space-y-4 flex-1 flex flex-col justify-between">
                    
                    <div className="space-y-1.5">
                      <div className="flex justify-between items-center text-[9px] font-mono text-zinc-400 uppercase tracking-widest">
                        <span>{prod.designer}</span>
                        <span className="flex items-center gap-0.5 text-amber-500 font-bold">
                          <Star className="w-3 h-3 fill-amber-500" /> {prod.rating}
                        </span>
                      </div>

                      <h4 className="font-serif font-bold text-sm text-zinc-900 dark:text-zinc-100 hover:text-amber-600 transition-colors cursor-pointer line-clamp-2" onClick={() => handleInspectProduct(prod)}>
                        {prod.name}
                      </h4>

                      <p className="text-[10.5px] text-zinc-500 line-clamp-2 leading-relaxed font-light">
                        {prod.description}
                      </p>
                    </div>

                    <div className="space-y-2.5 pt-2 border-t border-zinc-100 dark:border-zinc-850">
                      
                      {/* Price section */}
                      <div className="flex justify-between items-baseline">
                        <span className="font-serif font-black text-base text-zinc-900 dark:text-zinc-50">
                          ₹{prod.price.toLocaleString('en-IN')}
                        </span>
                        {prod.originalPrice && (
                          <span className="font-mono text-xs text-zinc-400 line-through">
                            ₹{prod.originalPrice.toLocaleString('en-IN')}
                          </span>
                        )}
                      </div>

                      {/* Add to bag button */}
                      <button
                        onClick={() => onAddProductToCart(prod, 'M', prod.colors[0])}
                        className="w-full py-2.5 bg-zinc-950 text-white dark:bg-zinc-800 dark:text-white hover:bg-amber-500 hover:text-zinc-950 dark:hover:bg-amber-500 dark:hover:text-zinc-950 font-mono text-[10px] font-black uppercase tracking-widest rounded-xl transition-all duration-300 flex items-center justify-center gap-1.5 cursor-pointer shadow-sm"
                      >
                        <ShoppingBag className="w-3.5 h-3.5" /> Add to Shopping Bag
                      </button>

                    </div>

                  </div>

                </motion.div>
              );
            })}
          </div>
        )}
      </div>

      {/* Recently Viewed segment */}
      {recentlyViewedProducts.length > 0 && (
        <div className="space-y-4 pt-10 border-t border-zinc-200 dark:border-zinc-850">
          <h3 className="font-serif font-black text-lg text-zinc-900 dark:text-zinc-150">
            Recently Viewed Pieces
          </h3>

          <div className="grid grid-cols-2 sm:grid-cols-6 gap-6">
            {recentlyViewedProducts.map((p) => (
              <div
                key={p.id}
                onClick={() => handleInspectProduct(p)}
                className="group cursor-pointer rounded-2xl border border-zinc-200 dark:border-zinc-850 overflow-hidden text-center bg-white dark:bg-zinc-900 flex flex-col justify-between"
              >
                <div className="relative aspect-[3/4] bg-zinc-100 overflow-hidden">
                  <img
                    src={p.image}
                    alt={p.name}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                    referrerPolicy="no-referrer"
                  />
                </div>
                <div className="p-2.5">
                  <h4 className="font-serif text-[10.5px] font-bold text-zinc-800 dark:text-zinc-200 truncate leading-tight">
                    {p.name}
                  </h4>
                  <p className="font-mono text-[10px] font-bold text-zinc-900 dark:text-zinc-100">
                    ₹{p.price.toLocaleString('en-IN')}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* DETAILED COUTURE INSPECTION MODAL */}
      <AnimatePresence>
        {activeProduct && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            
            {/* Backdrop */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setActiveProduct(null)}
              className="absolute inset-0 bg-zinc-950/70 backdrop-blur-md"
            />

            {/* Modal Body */}
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="relative w-full max-w-4xl bg-[#FCFAF7] dark:bg-zinc-950 text-zinc-800 dark:text-zinc-200 border border-amber-500/25 rounded-3xl p-6 md:p-8 shadow-2xl overflow-hidden max-h-[90vh] overflow-y-auto flex flex-col md:flex-row gap-8"
            >
              
              {/* Close Button */}
              <button
                onClick={() => setActiveProduct(null)}
                className="absolute top-4 right-4 p-2 rounded-full hover:bg-zinc-200/50 dark:hover:bg-zinc-900 transition-colors cursor-pointer z-10"
              >
                <X className="w-5 h-5 text-zinc-500" />
              </button>

              {/* Product Visual */}
              <div className="md:w-1/2 aspect-[3/4] bg-zinc-100 rounded-2xl overflow-hidden shadow-inner flex-shrink-0 relative">
                <img
                  src={activeProduct.image}
                  alt={activeProduct.name}
                  className="w-full h-full object-cover"
                  referrerPolicy="no-referrer"
                />
                
                {/* Floating tags */}
                <div className="absolute bottom-4 left-4 bg-zinc-950/70 text-white text-[9px] font-mono uppercase px-3 py-1.5 rounded-lg tracking-widest backdrop-blur-sm">
                  Couture Collection: {activeProduct.collection}
                </div>
              </div>

              {/* Product Specifications & Interactions */}
              <div className="md:w-1/2 text-left space-y-5 flex flex-col justify-between">
                
                <div className="space-y-3">
                  <div className="flex justify-between items-baseline">
                    <span className="text-[10px] font-mono uppercase tracking-widest text-zinc-400">
                      Designer: {activeProduct.designer}
                    </span>
                    <span className="flex items-center gap-1 text-xs text-amber-500 font-bold">
                      <Star className="w-3.5 h-3.5 fill-amber-500" /> {activeProduct.rating} ({activeProduct.reviewsCount} reviews)
                    </span>
                  </div>

                  <h3 className="font-serif text-2xl font-black text-zinc-950 dark:text-zinc-50 leading-tight">
                    {activeProduct.name}
                  </h3>

                  <div className="flex items-baseline gap-4">
                    <span className="font-serif font-black text-2xl text-zinc-950 dark:text-zinc-50">
                      ₹{activeProduct.price.toLocaleString('en-IN')}
                    </span>
                    {activeProduct.originalPrice && (
                      <span className="font-mono text-sm text-zinc-400 line-through">
                        ₹{activeProduct.originalPrice.toLocaleString('en-IN')}
                      </span>
                    )}
                  </div>

                  <p className="text-xs text-zinc-650 dark:text-zinc-350 leading-relaxed font-light font-serif border-t border-b border-amber-500/10 py-3">
                    {activeProduct.description}
                  </p>

                  {/* Core specifications */}
                  <div className="grid grid-cols-2 gap-x-6 gap-y-2 font-mono text-[10.5px] text-zinc-550 pt-2 text-left">
                    <div>
                      <span className="text-zinc-400">Fabric Thread:</span> {activeProduct.fabric}
                    </div>
                    <div>
                      <span className="text-zinc-400">Trend Category:</span> {activeProduct.trend}
                    </div>
                    <div>
                      <span className="text-zinc-400">Style Profile:</span> {activeProduct.style}
                    </div>
                    <div>
                      <span className="text-zinc-400">Best Occasion:</span> {activeProduct.occasion}
                    </div>
                  </div>
                </div>

                <div className="space-y-4 pt-4">
                  {/* Color Swatch */}
                  <div className="space-y-1.5 text-left">
                    <span className="text-[10px] font-mono uppercase text-zinc-500 block">Select Colorway</span>
                    <div className="flex gap-2.5">
                      {activeProduct.colors.map((c) => (
                        <button
                          key={c}
                          onClick={() => setActiveColor(c)}
                          className={`px-3 py-1.5 text-xs font-mono rounded-lg border transition-all cursor-pointer ${
                            activeColor === c
                              ? 'bg-zinc-950 text-white dark:bg-amber-500 dark:text-zinc-950 border-transparent shadow-sm font-bold'
                              : 'bg-white dark:bg-zinc-900 border-zinc-200 dark:border-zinc-800 text-zinc-655'
                          }`}
                        >
                          {c}
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Size Guide */}
                  <div className="space-y-1.5 text-left">
                    <span className="text-[10px] font-mono uppercase text-zinc-550 block">Select Custom Size</span>
                    <div className="flex gap-2">
                      {['XS', 'S', 'M', 'L', 'XL'].map((s) => (
                        <button
                          key={s}
                          onClick={() => setActiveSize(s)}
                          className={`w-9 h-9 font-mono text-xs rounded-xl flex items-center justify-center border transition-all cursor-pointer ${
                            activeSize === s
                              ? 'bg-zinc-950 text-white dark:bg-amber-500 dark:text-zinc-950 border-transparent shadow-md font-bold'
                              : 'bg-white dark:bg-zinc-900 border-zinc-200 dark:border-zinc-800 text-zinc-600 dark:text-zinc-300'
                          }`}
                        >
                          {s}
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Add to Cart from Modal */}
                  <div className="space-y-2 pt-4">
                    <button
                      onClick={handleAddToCartFromModal}
                      className="w-full py-3 bg-zinc-950 text-white dark:bg-amber-500 dark:text-zinc-950 font-mono text-xs font-black uppercase tracking-wider rounded-xl hover:opacity-95 active:scale-95 transition-all cursor-pointer shadow-md flex items-center justify-center gap-2"
                    >
                      <ShoppingBag className="w-4 h-4" /> Add to Shopping Bag
                    </button>

                    <button
                      onClick={() => {
                        onAddProductToWishlist(activeProduct);
                      }}
                      className="w-full py-3 bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 text-zinc-800 dark:text-zinc-200 font-mono text-xs font-black uppercase tracking-wider rounded-xl hover:bg-zinc-50 transition-all cursor-pointer flex items-center justify-center gap-2"
                    >
                      <Heart className="w-4 h-4 text-rose-500" />
                      <span>{wishlistIds.includes(activeProduct.id) ? 'Remove From Wishlist' : 'Save to My Wishlist'}</span>
                    </button>

                    {/* Feedback added */}
                    <AnimatePresence>
                      {addedMessage && (
                        <motion.div
                          initial={{ opacity: 0, y: 5 }}
                          animate={{ opacity: 1, y: 0 }}
                          exit={{ opacity: 0 }}
                          className="p-2 bg-emerald-500/10 border border-emerald-500/20 rounded-xl text-center text-emerald-655 text-[11px] font-mono flex items-center justify-center gap-1.5"
                        >
                          <CheckCircle className="w-4 h-4 text-emerald-600" /> Added to shopping bag beautifully!
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </div>
                </div>

              </div>

            </motion.div>
          </div>
        )}
      </AnimatePresence>

    </div>
  );
}
