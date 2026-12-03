import React, { useState } from 'react';
import { 
  DollarSign, ShoppingBag, Package, Users, Star, Bell, Gift, TrendingUp, BarChart2, CheckCircle2, AlertTriangle, ArrowUpRight, ArrowDownRight, Edit2, Plus, Check, X, Shield, Eye
} from 'lucide-react';
import { motion } from 'motion/react';
import { FASHION_CATALOG } from '../data/fashionCatalog';
import { Product, OrderRecord } from '../types';

interface AdminDashboardProps {
  onAddProduct?: (newProd: Product) => void;
  onUpdateInventory?: (productId: string, newStock: number) => void;
  orders?: OrderRecord[];
  onUpdateOrderStatus?: (orderId: string, newStatus: OrderRecord['status'], currentLocation: string) => void;
}

export default function AdminDashboard({ onAddProduct, onUpdateInventory, orders = [], onUpdateOrderStatus }: AdminDashboardProps) {
  // Mock Data for Admin Panel
  const [activeTab, setActiveTab] = useState<'overview' | 'orders' | 'products' | 'reviews' | 'coupons'>('overview');
  
  // Real catalog state for simulation
  const [productsList, setProductsList] = useState<Product[]>(FASHION_CATALOG);
  const [coupons, setCoupons] = useState([
    { code: 'WELCOME20', type: 'Percentage', value: 20, description: '20% off on first checkout', status: 'Active', usageCount: 142 },
    { code: 'MUSE20', type: 'Percentage', value: 20, description: 'Exclusive 20% off for Ovira Muse patrons', status: 'Active', usageCount: 88 },
    { code: 'GOLD15', type: 'Percentage', value: 15, description: 'Special 15% off for Gold rank members', status: 'Active', usageCount: 45 },
    { code: 'DIAMOND25', type: 'Percentage', value: 25, description: 'Diamond Tier anniversary reward', status: 'Active', usageCount: 12 },
  ]);

  // Coupon form state
  const [newCode, setNewCode] = useState('');
  const [newValue, setNewValue] = useState(20);
  const [newDesc, setNewDesc] = useState('');
  const [newType, setNewType] = useState('Percentage');

  // Customer Reviews state
  const [reviews, setReviews] = useState([
    { id: 1, author: 'Sienna Sterling', rating: 5, comment: 'The embroidery on the Sabyasachi lehenga is absolute perfection. Truly felt like royalty.', product: 'Sabyasachi Heritage Crimson Bridal Lehenga', approved: true },
    { id: 2, author: 'Zara Khan', rating: 4, comment: 'Exquisite silk fabric. The color is slightly deeper than the image but looks extremely luxurious.', product: 'Ajio Luxe Banarasi Katan Silk Saree', approved: false },
    { id: 3, author: 'Ananya Sharma', rating: 5, comment: 'Outstanding customer experience. The voice assistant guided me flawlessly and delivery was prompt.', product: 'Anita Dongre Sage Mint Organza Saree', approved: true },
    { id: 4, author: 'Mira Rajput', rating: 5, comment: 'The fit is impeccable. Truly a bespoke luxury experience.', product: 'Gaurav Gupta Sculpted Midnight Blue Gown', approved: false },
  ]);

  // Inventory adjustment state
  const [editingProductId, setEditingProductId] = useState<string | null>(null);
  const [tempInventory, setTempInventory] = useState<number>(10);

  // Core metrics calculations
  const totalRevenue = 4850000; 
  const totalOrdersCount = 148;
  const totalCustomers = 1250;
  const averageReviewScore = 4.8;

  // Static insights for the designer
  const topSellingStyles = [
    { name: 'Sabyasachi Heritage Crimson Bridal Lehenga', sales: 42, revenue: 3570000 },
    { name: 'Anita Dongre Sage Mint Organza Saree', sales: 31, revenue: 1240000 },
    { name: 'Gaurav Gupta Sculpted Midnight Blue Gown', sales: 24, revenue: 2160000 },
    { name: 'Biba Premium Ivory Handblock Kurta Set', sales: 18, revenue: 144000 },
  ];

  const popularColors = [
    { color: 'Crimson Red', share: '34%', hex: '#9E1B1B' },
    { color: 'Sage Green', share: '24%', hex: '#9FAF90' },
    { color: 'Antique Gold', share: '22%', hex: '#D4AF37' },
    { color: 'Midnight Blue', share: '20%', hex: '#191970' },
  ];

  const handleCreateCoupon = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newCode) return;
    setCoupons([
      ...coupons,
      { code: newCode.toUpperCase(), type: newType, value: newValue, description: newDesc, status: 'Active', usageCount: 0 }
    ]);
    setNewCode('');
    setNewDesc('');
  };

  const toggleReviewApproval = (id: number) => {
    setReviews(reviews.map(rev => rev.id === id ? { ...rev, approved: !rev.approved } : rev));
  };

  const handleSaveStock = (productId: string) => {
    if (onUpdateInventory) {
      onUpdateInventory(productId, tempInventory);
    }
    setEditingProductId(null);
  };

  return (
    <div className="w-full max-w-7xl mx-auto py-4 text-left space-y-8 text-[#F8F7F2]">
      
      {/* Top Welcome Title */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-[#D4AF37]/20 pb-6">
        <div>
          <span className="text-xs font-mono text-[#D4AF37] uppercase tracking-widest flex items-center gap-2">
            <Shield className="w-3.5 h-3.5" /> Founder & Executive Admin Suite
          </span>
          <h2 className="font-serif font-black text-3xl text-zinc-100">
            Welcome Back, Ovira Curator
          </h2>
          <p className="text-xs text-zinc-400 font-light mt-1">
            Analyze brand performance, inventory levels, active coupons, and approve patron-submitted couture reviews.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <span className="px-3.5 py-1.5 rounded-full bg-[#0F8B8D]/10 border border-[#0F8B8D]/30 text-xs font-mono text-[#0F8B8D] flex items-center gap-1.5">
            <span className="w-2 h-2 rounded-full bg-[#0F8B8D] animate-ping" />
            Atelier System Online
          </span>
          <span className="text-[10px] font-mono text-zinc-400 bg-zinc-900 border border-zinc-800 px-3 py-1.5 rounded-xl">
            UTC: 2026-06-24 14:15
          </span>
        </div>
      </div>

      {/* Main Admin Tab Selectors */}
      <div className="flex flex-wrap gap-2 border-b border-zinc-800 pb-2">
        <button
          onClick={() => setActiveTab('overview')}
          className={`px-5 py-2.5 rounded-xl font-mono text-xs font-bold uppercase transition-all flex items-center gap-2 cursor-pointer ${activeTab === 'overview' ? 'bg-[#D4AF37] text-zinc-950' : 'bg-zinc-900/50 text-zinc-400 hover:text-white'}`}
        >
          <BarChart2 className="w-4 h-4" /> Brand Overview
        </button>
        <button
          onClick={() => setActiveTab('orders')}
          className={`px-5 py-2.5 rounded-xl font-mono text-xs font-bold uppercase transition-all flex items-center gap-2 cursor-pointer ${activeTab === 'orders' ? 'bg-[#D4AF37] text-zinc-950' : 'bg-zinc-900/50 text-zinc-400 hover:text-white'}`}
        >
          <ShoppingBag className="w-4 h-4" /> Atelier Orders ({orders.length})
        </button>
        <button
          onClick={() => setActiveTab('products')}
          className={`px-5 py-2.5 rounded-xl font-mono text-xs font-bold uppercase transition-all flex items-center gap-2 cursor-pointer ${activeTab === 'products' ? 'bg-[#D4AF37] text-zinc-950' : 'bg-zinc-900/50 text-zinc-400 hover:text-white'}`}
        >
          <Package className="w-4 h-4" /> Products & Stock
        </button>
        <button
          onClick={() => setActiveTab('reviews')}
          className={`px-5 py-2.5 rounded-xl font-mono text-xs font-bold uppercase transition-all flex items-center gap-2 cursor-pointer ${activeTab === 'reviews' ? 'bg-[#D4AF37] text-zinc-950' : 'bg-zinc-900/50 text-zinc-400 hover:text-white'}`}
        >
          <Star className="w-4 h-4" /> Reviews Moderation
        </button>
        <button
          onClick={() => setActiveTab('coupons')}
          className={`px-5 py-2.5 rounded-xl font-mono text-xs font-bold uppercase transition-all flex items-center gap-2 cursor-pointer ${activeTab === 'coupons' ? 'bg-[#D4AF37] text-zinc-950' : 'bg-zinc-900/50 text-zinc-400 hover:text-white'}`}
        >
          <Gift className="w-4 h-4" /> Privilege Coupons
        </button>
      </div>

      {/* Tab Panels */}
      {activeTab === 'overview' && (
        <div className="space-y-8">
          
          {/* Top High-Value Performance Cards */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            <div className="p-6 rounded-3xl border border-zinc-800 bg-zinc-900/40 backdrop-blur-md relative overflow-hidden flex flex-col justify-between h-32">
              <span className="text-[10px] font-mono uppercase text-zinc-400 tracking-wider">Total Atelier Revenue</span>
              <div className="flex items-baseline gap-2">
                <span className="font-serif text-3xl font-black text-zinc-100">₹{(totalRevenue).toLocaleString('en-IN')}</span>
                <span className="text-[#0F8B8D] text-[10px] font-mono font-bold flex items-center"><ArrowUpRight className="w-3 h-3" /> +18.4%</span>
              </div>
              <div className="absolute right-4 bottom-4 p-3 bg-[#D4AF37]/10 rounded-2xl text-[#D4AF37]">
                <DollarSign className="w-6 h-6" />
              </div>
            </div>

            <div className="p-6 rounded-3xl border border-zinc-800 bg-zinc-900/40 backdrop-blur-md relative overflow-hidden flex flex-col justify-between h-32">
              <span className="text-[10px] font-mono uppercase text-zinc-400 tracking-wider">Couture Orders</span>
              <div className="flex items-baseline gap-2">
                <span className="font-serif text-3xl font-black text-zinc-100">{totalOrdersCount}</span>
                <span className="text-[#0F8B8D] text-[10px] font-mono font-bold flex items-center"><ArrowUpRight className="w-3 h-3" /> +12.3%</span>
              </div>
              <div className="absolute right-4 bottom-4 p-3 bg-[#D4AF37]/10 rounded-2xl text-[#D4AF37]">
                <ShoppingBag className="w-6 h-6" />
              </div>
            </div>

            <div className="p-6 rounded-3xl border border-zinc-800 bg-zinc-900/40 backdrop-blur-md relative overflow-hidden flex flex-col justify-between h-32">
              <span className="text-[10px] font-mono uppercase text-zinc-400 tracking-wider">Active Patrons</span>
              <div className="flex items-baseline gap-2">
                <span className="font-serif text-3xl font-black text-zinc-100">{totalCustomers}</span>
                <span className="text-[#0F8B8D] text-[10px] font-mono font-bold flex items-center"><ArrowUpRight className="w-3 h-3" /> +8.1%</span>
              </div>
              <div className="absolute right-4 bottom-4 p-3 bg-[#D4AF37]/10 rounded-2xl text-[#D4AF37]">
                <Users className="w-6 h-6" />
              </div>
            </div>

            <div className="p-6 rounded-3xl border border-zinc-800 bg-zinc-900/40 backdrop-blur-md relative overflow-hidden flex flex-col justify-between h-32">
              <span className="text-[10px] font-mono uppercase text-zinc-400 tracking-wider">Satisfaction Index</span>
              <div className="flex items-baseline gap-2">
                <span className="font-serif text-3xl font-black text-zinc-100">{averageReviewScore} / 5.0</span>
                <span className="text-zinc-400 text-[10px] font-mono flex items-center">Complimentary Support</span>
              </div>
              <div className="absolute right-4 bottom-4 p-3 bg-[#D4AF37]/10 rounded-2xl text-[#D4AF37]">
                <Star className="w-6 h-6" />
              </div>
            </div>
          </div>

          {/* Visual Grid analytics */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
            {/* Top selling products */}
            <div className="lg:col-span-7 p-6 rounded-3xl border border-zinc-800 bg-zinc-900/20 backdrop-blur-md space-y-4">
              <div className="flex items-center justify-between">
                <h4 className="font-serif font-bold text-base text-zinc-100">
                  Top-Selling Couture Styles
                </h4>
                <TrendingUp className="w-4 h-4 text-[#D4AF37]" />
              </div>

              <div className="space-y-4">
                {topSellingStyles.map((item, idx) => (
                  <div key={idx} className="flex justify-between items-center p-3 bg-zinc-950/40 rounded-2xl border border-zinc-850">
                    <div className="space-y-0.5 text-left flex-1 max-w-sm">
                      <span className="text-[9px] font-mono text-[#D4AF37] uppercase tracking-wider">Rank #{idx+1}</span>
                      <h5 className="font-serif text-xs font-bold text-zinc-200 truncate">{item.name}</h5>
                    </div>
                    <div className="text-right ml-4">
                      <span className="text-[10px] font-mono text-zinc-400 block">{item.sales} sold</span>
                      <span className="font-serif font-black text-xs text-[#0F8B8D]">₹{item.revenue.toLocaleString('en-IN')}</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Color Popularity & Trends */}
            <div className="lg:col-span-5 p-6 rounded-3xl border border-zinc-800 bg-zinc-900/20 backdrop-blur-md space-y-4">
              <h4 className="font-serif font-bold text-base text-zinc-100">
                Popular Colors & Aesthetics
              </h4>

              <div className="space-y-4">
                {popularColors.map((col, idx) => (
                  <div key={idx} className="flex justify-between items-center">
                    <div className="flex items-center gap-3">
                      <div className="w-5 h-5 rounded-full border border-zinc-700 shadow-md" style={{ backgroundColor: col.hex }} />
                      <span className="font-serif text-xs text-zinc-200">{col.color}</span>
                    </div>
                    <div className="text-right">
                      <span className="font-mono text-xs font-bold text-zinc-300">{col.share}</span>
                    </div>
                  </div>
                ))}
              </div>

              <div className="p-3.5 bg-zinc-950/60 rounded-2xl border border-zinc-850 text-xs text-zinc-400 leading-relaxed font-serif italic text-center">
                "Warm undertone shades (Crimson, Gold) account for 56% of this week’s dynamic studio lookbook generations."
              </div>
            </div>
          </div>

        </div>
      )}

      {activeTab === 'products' && (
        <div className="p-6 rounded-3xl border border-zinc-800 bg-zinc-900/20 backdrop-blur-sm space-y-6">
          <div className="flex items-center justify-between">
            <h3 className="font-serif font-bold text-lg text-zinc-100">
              Couture Atelier Catalog Inventory
            </h3>
            <span className="text-xs font-mono text-zinc-400">{productsList.length} total designs</span>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="border-b border-zinc-850 text-zinc-400 font-mono text-[10px] uppercase tracking-wider">
                  <th className="py-3 px-4">Design Item</th>
                  <th className="py-3 px-4">Designer</th>
                  <th className="py-3 px-4">Collection</th>
                  <th className="py-3 px-4">Price</th>
                  <th className="py-3 px-4 text-center">Availability Status</th>
                  <th className="py-3 px-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-zinc-900">
                {productsList.map((prod) => (
                  <tr key={prod.id} className="hover:bg-zinc-900/20 transition-colors">
                    <td className="py-4 px-4 flex items-center gap-3">
                      <div className="w-10 aspect-[3/4] rounded bg-zinc-800 overflow-hidden flex-shrink-0 border border-zinc-700">
                        <img src={prod.image} alt={prod.name} className="w-full h-full object-cover" />
                      </div>
                      <span className="font-serif font-bold text-zinc-100 max-w-xs block leading-snug">{prod.name}</span>
                    </td>
                    <td className="py-4 px-4 font-mono text-zinc-300">{prod.designer}</td>
                    <td className="py-4 px-4 text-zinc-400">{prod.collection}</td>
                    <td className="py-4 px-4 font-mono font-bold text-[#D4AF37]">₹{prod.price.toLocaleString('en-IN')}</td>
                    <td className="py-4 px-4 text-center">
                      <span className="px-2.5 py-1 rounded-full bg-emerald-500/15 border border-emerald-500/20 text-emerald-400 text-[10px] font-mono uppercase">
                        In Stock (Prêt)
                      </span>
                    </td>
                    <td className="py-4 px-4 text-right">
                      <button className="p-1.5 hover:bg-zinc-800 rounded-lg text-zinc-400 hover:text-white transition-all cursor-pointer">
                        <Edit2 className="w-4 h-4" />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {activeTab === 'reviews' && (
        <div className="p-6 rounded-3xl border border-zinc-800 bg-zinc-900/20 backdrop-blur-sm space-y-6">
          <div>
            <h3 className="font-serif font-bold text-lg text-zinc-100">
              Patron Reviews Moderation
            </h3>
            <p className="text-xs text-zinc-400 font-light mt-1">
              Verify feedback before they appear on the primary luxury product details page.
            </p>
          </div>

          <div className="space-y-4">
            {reviews.map((rev) => (
              <div 
                key={rev.id}
                className={`p-4 rounded-2xl border transition-all flex flex-col md:flex-row md:items-center justify-between gap-4 ${rev.approved ? 'bg-zinc-900/40 border-zinc-850' : 'bg-[#D4AF37]/5 border-[#D4AF37]/20'}`}
              >
                <div className="space-y-2 text-left">
                  <div className="flex items-center gap-2">
                    <span className="font-serif font-black text-xs text-zinc-100">{rev.author}</span>
                    <div className="flex text-[#D4AF37]">
                      {Array.from({ length: rev.rating }).map((_, i) => (
                        <Star key={i} className="w-3.5 h-3.5 fill-[#D4AF37]" />
                      ))}
                    </div>
                    {!rev.approved && (
                      <span className="px-2 py-0.5 bg-amber-500/10 text-amber-500 rounded text-[9px] font-mono uppercase tracking-widest font-black">
                        Pending Approval
                      </span>
                    )}
                  </div>

                  <p className="font-serif font-light text-xs text-zinc-300 leading-relaxed italic">
                    "{rev.comment}"
                  </p>
                  <span className="text-[10px] font-mono text-zinc-500 block uppercase">
                    Product: {rev.product}
                  </span>
                </div>

                <div className="flex items-center gap-2 self-end md:self-center">
                  <button
                    onClick={() => toggleReviewApproval(rev.id)}
                    className={`px-4 py-1.5 rounded-xl font-mono text-[10px] font-bold uppercase transition-all flex items-center gap-1.5 cursor-pointer ${rev.approved ? 'bg-zinc-800 text-zinc-400 hover:text-white' : 'bg-[#0F8B8D]/25 text-[#0F8B8D] border border-[#0F8B8D]/30'}`}
                  >
                    {rev.approved ? (
                      <>
                        <X className="w-3.5 h-3.5" /> Reject / Hide
                      </>
                    ) : (
                      <>
                        <Check className="w-3.5 h-3.5" /> Approve & Display
                      </>
                    )}
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {activeTab === 'coupons' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          
          {/* Coupons list */}
          <div className="lg:col-span-7 p-6 rounded-3xl border border-zinc-800 bg-zinc-900/20 backdrop-blur-sm space-y-6">
            <h3 className="font-serif font-bold text-base text-zinc-100">
              Active Privilege Promo Codes
            </h3>

            <div className="space-y-4">
              {coupons.map((cp) => (
                <div key={cp.code} className="p-4 bg-zinc-950/60 rounded-2xl border border-zinc-850 flex justify-between items-center text-xs">
                  <div className="space-y-1 text-left">
                    <span className="px-3 py-1 bg-[#D4AF37]/10 text-[#D4AF37] border border-[#D4AF37]/20 rounded-xl font-mono text-xs font-bold tracking-wider">
                      {cp.code}
                    </span>
                    <p className="text-zinc-300 text-xs mt-1.5 font-serif font-light">{cp.description}</p>
                    <span className="text-[10px] font-mono text-zinc-500 block">
                      Value: {cp.value}% Off ({cp.type})
                    </span>
                  </div>
                  <div className="text-right">
                    <span className="text-[10px] font-mono text-zinc-400 block">{cp.usageCount} checkouts</span>
                    <span className="text-[10px] text-[#0F8B8D] font-bold font-mono">ACTIVE</span>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Create new coupon form */}
          <div className="lg:col-span-5 p-6 rounded-3xl border border-zinc-800 bg-zinc-900/20 backdrop-blur-sm space-y-6">
            <h3 className="font-serif font-bold text-base text-zinc-100">
              Authorize New Privilege Code
            </h3>

            <form onSubmit={handleCreateCoupon} className="space-y-4 text-xs text-zinc-300">
              <div className="space-y-1">
                <label className="text-[10px] font-mono uppercase text-zinc-400 block">Promo Code Name</label>
                <input
                  type="text"
                  placeholder="e.g. SUMMER25"
                  value={newCode}
                  onChange={(e) => setNewCode(e.target.value)}
                  className="w-full px-3 py-2 bg-zinc-950 text-zinc-200 border border-zinc-850 rounded-xl focus:outline-none"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label className="text-[10px] font-mono uppercase text-zinc-400 block">Type</label>
                  <select
                    value={newType}
                    onChange={(e) => setNewType(e.target.value)}
                    className="w-full px-3 py-2 bg-zinc-950 text-zinc-200 border border-zinc-850 rounded-xl focus:outline-none"
                  >
                    <option value="Percentage">Percentage</option>
                    <option value="Fixed">Fixed Amount</option>
                  </select>
                </div>
                <div className="space-y-1">
                  <label className="text-[10px] font-mono uppercase text-zinc-400 block">Value</label>
                  <input
                    type="number"
                    value={newValue}
                    onChange={(e) => setNewValue(parseInt(e.target.value) || 0)}
                    className="w-full px-3 py-2 bg-zinc-950 text-zinc-200 border border-zinc-850 rounded-xl focus:outline-none"
                  />
                </div>
              </div>

              <div className="space-y-1">
                <label className="text-[10px] font-mono uppercase text-zinc-400 block">Description / Condition</label>
                <textarea
                  rows={2}
                  placeholder="e.g. 25% off during royal summer showcase."
                  value={newDesc}
                  onChange={(e) => setNewDesc(e.target.value)}
                  className="w-full px-3 py-2 bg-zinc-950 text-zinc-200 border border-zinc-850 rounded-xl focus:outline-none"
                />
              </div>

              <button
                type="submit"
                className="w-full py-2.5 bg-[#D4AF37] text-zinc-950 font-mono text-xs font-bold uppercase rounded-xl hover:opacity-95 cursor-pointer shadow-md"
              >
                Authorize Privilege Coupon ✦
              </button>
            </form>
          </div>

        </div>
      )}

      {activeTab === 'orders' && (
        <div className="p-6 rounded-3xl border border-zinc-800 bg-zinc-900/20 backdrop-blur-sm space-y-6">
          <div>
            <h3 className="font-serif font-bold text-lg text-zinc-100 flex items-center gap-2">
              <ShoppingBag className="w-5 h-5 text-[#D4AF37]" />
              <span>Atelier Executive Order Operations Queue</span>
            </h3>
            <p className="text-xs text-zinc-400 font-light mt-1">
              Manage active patron dispatches, transition parcel states, and update butler coordinates manually. 
              <span className="text-amber-500 font-bold ml-1">Demo Mode – Order statuses are simulated.</span> No automatic delivery overrides.
            </p>
          </div>

          {orders.length === 0 ? (
            <div className="py-16 text-center border border-zinc-800 rounded-3xl space-y-3 bg-zinc-950/40">
              <ShoppingBag className="w-12 h-12 text-zinc-700 mx-auto animate-pulse" />
              <h4 className="font-serif font-bold text-sm text-zinc-400">No Orders in Queue</h4>
              <p className="text-xs text-zinc-500 max-w-xs mx-auto font-light">
                When a patron completes a checkout from their Shopping Bag, the order details will show up here in real time.
              </p>
            </div>
          ) : (
            <div className="space-y-6">
              {orders.map((or) => (
                <div key={or.id} className="p-6 rounded-3xl border border-zinc-800 bg-zinc-950/70 space-y-5 text-left">
                  
                  {/* Order metadata banner */}
                  <div className="flex flex-wrap items-start justify-between gap-4 border-b border-zinc-800 pb-4">
                    <div className="space-y-1">
                      <div className="flex items-center gap-2">
                        <span className="text-[#D4AF37] font-mono text-xs font-bold">{or.id}</span>
                        <span className="text-[10px] text-zinc-500 font-mono">| {or.date}</span>
                        <span className="px-2 py-0.5 bg-zinc-850 text-zinc-350 text-[9px] font-mono rounded">
                          {or.paymentMethod}
                        </span>
                        <span className="px-2 py-0.5 bg-zinc-800 border border-zinc-750 text-zinc-400 text-[9px] font-mono rounded">
                          {or.deliveryMethod}
                        </span>
                      </div>
                      <p className="text-[11px] font-serif font-light text-zinc-300 leading-normal">
                        Patron Destination: <span className="text-zinc-100 italic">{or.address}</span>
                      </p>
                    </div>

                    <div className="text-right font-mono">
                      <span className="text-[10px] text-zinc-500 uppercase block">Grand Total Paid</span>
                      <span className="text-sm font-serif font-black text-emerald-400">₹{or.totalAmount.toLocaleString('en-IN')}</span>
                    </div>
                  </div>

                  {/* Order Items */}
                  <div className="space-y-3 pl-2">
                    <h5 className="text-[10px] font-mono text-zinc-400 uppercase tracking-widest">Couture Styles Ordered</h5>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      {or.items.map((it, idx) => (
                        <div key={idx} className="flex items-center gap-3 p-2 bg-zinc-900/40 rounded-xl border border-zinc-850">
                          <img src={it.image} alt={it.productName} className="w-10 aspect-[3/4] object-cover rounded bg-zinc-800" />
                          <div className="flex-1 space-y-0.5">
                            <h6 className="font-serif font-bold text-xs text-zinc-200 truncate">{it.productName}</h6>
                            <span className="text-[9.5px] font-mono text-zinc-500 block uppercase">
                              Size: {it.size} | Color: {it.color} | Qty: {it.quantity} @ ₹{it.price.toLocaleString('en-IN')}
                            </span>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Operational Controls */}
                  <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 pt-4 border-t border-zinc-850 items-end">
                    
                    {/* Status updater dropdown buttons (col span 8) */}
                    <div className="lg:col-span-8 space-y-2">
                      <label className="text-[10px] font-mono uppercase text-zinc-400 block">
                        Transition Logistics Lifecycle State
                      </label>
                      <div className="flex flex-wrap gap-1.5">
                        {(['confirmed', 'processing', 'packed', 'shipped', 'out_for_delivery', 'delivered', 'cancelled', 'returned'] as const).map((st) => {
                          const isActive = or.status === st;
                          const bgColors = {
                            confirmed: 'bg-indigo-500/10 border-indigo-500/20 text-indigo-400 hover:bg-indigo-500/20',
                            processing: 'bg-amber-500/10 border-amber-500/20 text-amber-400 hover:bg-amber-500/20',
                            packed: 'bg-orange-500/10 border-orange-500/20 text-orange-400 hover:bg-orange-500/20',
                            shipped: 'bg-sky-500/10 border-sky-500/20 text-sky-400 hover:bg-sky-500/20',
                            out_for_delivery: 'bg-rose-500/10 border-rose-500/20 text-rose-400 hover:bg-rose-500/20',
                            delivered: 'bg-emerald-500/10 border-emerald-500/20 text-emerald-400 hover:bg-emerald-500/20',
                            cancelled: 'bg-zinc-500/10 border-zinc-500/20 text-zinc-400 hover:bg-zinc-500/20',
                            returned: 'bg-fuchsia-500/10 border-fuchsia-500/20 text-fuchsia-400 hover:bg-fuchsia-500/20',
                          };

                          const activeBgColors = {
                            confirmed: 'bg-indigo-500 text-zinc-950 border-indigo-400',
                            processing: 'bg-amber-500 text-zinc-950 border-amber-400',
                            packed: 'bg-orange-500 text-zinc-950 border-orange-400',
                            shipped: 'bg-sky-500 text-zinc-950 border-sky-400',
                            out_for_delivery: 'bg-rose-500 text-zinc-950 border-rose-400',
                            delivered: 'bg-emerald-500 text-zinc-950 border-emerald-400',
                            cancelled: 'bg-zinc-500 text-zinc-950 border-zinc-400',
                            returned: 'bg-fuchsia-500 text-zinc-950 border-fuchsia-400',
                          };

                          return (
                            <button
                              key={st}
                              onClick={() => onUpdateOrderStatus?.(or.id, st, or.currentLocation)}
                              className={`px-3 py-1.5 rounded-xl border font-mono text-[9px] font-bold uppercase transition-all cursor-pointer ${
                                isActive ? activeBgColors[st] : bgColors[st]
                              }`}
                            >
                              {st.replace(/_/g, ' ')}
                            </button>
                          );
                        })}
                      </div>
                    </div>

                    {/* Depot location input (col span 4) */}
                    <div className="lg:col-span-4 space-y-2">
                      <label htmlFor={`loc-input-${or.id}`} className="text-[10px] font-mono uppercase text-zinc-400 block">
                        Update Current Hub Location
                      </label>
                      <div className="flex gap-2">
                        <input
                          id={`loc-input-${or.id}`}
                          type="text"
                          defaultValue={or.currentLocation || ''}
                          placeholder="e.g. Departed Colaba Logistics Hub"
                          onBlur={(e) => {
                            if (e.target.value !== or.currentLocation) {
                              onUpdateOrderStatus?.(or.id, or.status, e.target.value);
                            }
                          }}
                          onKeyDown={(e) => {
                            if (e.key === 'Enter') {
                              onUpdateOrderStatus?.(or.id, or.status, (e.target as HTMLInputElement).value);
                              (e.target as HTMLInputElement).blur();
                            }
                          }}
                          className="flex-1 px-3 py-2 bg-zinc-900 border border-zinc-800 rounded-xl text-zinc-200 text-xs focus:outline-none focus:border-[#D4AF37]"
                        />
                        <button
                          type="button"
                          onClick={(e) => {
                            const input = document.getElementById(`loc-input-${or.id}`) as HTMLInputElement;
                            if (input) {
                              onUpdateOrderStatus?.(or.id, or.status, input.value);
                            }
                          }}
                          className="px-3 bg-zinc-800 hover:bg-[#D4AF37] hover:text-zinc-950 text-zinc-300 font-mono text-[10px] font-bold rounded-xl transition-all cursor-pointer"
                        >
                          Save
                        </button>
                      </div>
                    </div>

                  </div>

                </div>
              ))}
            </div>
          )}
        </div>
      )}

    </div>
  );
}
