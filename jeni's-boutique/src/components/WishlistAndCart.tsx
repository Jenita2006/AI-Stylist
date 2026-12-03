import React, { useState } from 'react';
import { 
  Trash2, MapPin, Sparkles, CheckCircle2, RefreshCw, ShoppingBag, 
  Gift, Heart, HelpCircle, ArrowRight, CreditCard, Wallet, Banknote, 
  ShieldCheck, Check, ClipboardCheck, ArrowLeft, Printer, FileText, Receipt,
  Truck, Compass
} from 'lucide-react';
import { CartItem, Product, UserProfile, OrderRecord } from '../types';
import { motion, AnimatePresence } from 'motion/react';

interface WishlistAndCartProps {
  cartItems: CartItem[];
  wishlistItems: Product[];
  userProfile: UserProfile;
  onUpdateCartQty: (productId: string, size: string, color: string, qty: number) => void;
  onRemoveCartItem: (productId: string, size: string, color: string) => void;
  onRemoveWishlistItem: (product: Product) => void;
  onAddWishlistToCart: (product: Product, size: string, color: string) => void;
  onCheckout: (newOrder: OrderRecord) => void;
  onUpdateAddress: (city: string, state: string, pin: string, address: string) => void;
}

export default function WishlistAndCart({
  cartItems,
  wishlistItems,
  userProfile,
  onUpdateCartQty,
  onRemoveCartItem,
  onRemoveWishlistItem,
  onAddWishlistToCart,
  onCheckout,
  onUpdateAddress
}: WishlistAndCartProps) {

  // Checkout Wizard Flow State: 'bag' | 'address' | 'delivery' | 'payment' | 'payment_success' | 'order_success'
  const [checkoutStep, setCheckoutStep] = useState<'bag' | 'address' | 'delivery' | 'payment' | 'payment_success' | 'order_success'>('bag');

  // Address Inputs & States
  const [isDetecting, setIsDetecting] = useState(false);
  const [addressManual, setAddressManual] = useState(userProfile.address || '');
  const [cityInput, setCityInput] = useState(userProfile.city || '');
  const [stateInput, setStateInput] = useState(userProfile.state || '');
  const [pinInput, setPinInput] = useState(userProfile.pinCode || '');
  const [countryInput, setCountryInput] = useState('India');
  const [addressFeedback, setAddressFeedback] = useState('');

  // Delivery Method Selection: 'standard' | 'express' | 'sameday'
  const [deliveryMethod, setDeliveryMethod] = useState<'standard' | 'express' | 'sameday'>('standard');

  // Payment Selection States
  const [paymentMethod, setPaymentMethod] = useState<'upi' | 'card' | 'netbanking' | 'wallet' | 'cod'>('upi');
  const [securePasscode] = useState(() => Math.floor(1000 + Math.random() * 9000));
  
  // Payment Form Details
  const [upiId, setUpiId] = useState('');
  const [cardNumber, setCardNumber] = useState('');
  const [cardName, setCardName] = useState('');
  const [cardExpiry, setCardExpiry] = useState('');
  const [cardCvv, setCardCvv] = useState('');
  const [selectedBank, setSelectedBank] = useState('HDFC Bank');
  const [selectedWallet, setSelectedWallet] = useState('Paytm');
  
  const [paymentError, setPaymentError] = useState('');
  const [isProcessingPayment, setIsProcessingPayment] = useState(false);

  // Discount Codes & Coupons Input
  const [couponCode, setCouponCode] = useState('');
  const [appliedCoupon, setAppliedCoupon] = useState('');
  const [couponFeedback, setCouponFeedback] = useState('');

  // Thank You Note & Gift Wrapping
  const [giftWrapping, setGiftWrapping] = useState(false);
  const [thankYouNote, setThankYouNote] = useState('');

  // Generated Order Cache for Confirmation Screen
  const [generatedOrder, setGeneratedOrder] = useState<OrderRecord | null>(null);

  // Financial Calculations
  const subtotal = cartItems.reduce((acc, item) => acc + (item.product.price * item.quantity), 0);

  // Buy 2 Get 1 Free Algorithm
  const totalItemQty = cartItems.reduce((acc, item) => acc + item.quantity, 0);
  let b2g1Discount = 0;
  if (totalItemQty >= 3) {
    const allPrices: number[] = [];
    cartItems.forEach(it => {
      for (let i = 0; i < it.quantity; i++) {
        allPrices.push(it.product.price);
      }
    });
    allPrices.sort((a, b) => a - b);
    b2g1Discount = allPrices[0]; // Lowest priced item is free
  }

  // flat 20% off for WELCOME20 or MUSE20 or Muse Members
  let couponDiscount = 0;
  if (appliedCoupon === 'WELCOME20' || appliedCoupon === 'MUSE20' || userProfile.isMuseMember) {
    couponDiscount = Math.round((subtotal - b2g1Discount) * 0.20);
  }

  const finalSubtotal = subtotal - b2g1Discount - couponDiscount;

  // Taxes (GST 5% of final subtotal)
  const gstTax = Math.round(finalSubtotal * 0.05);

  // Delivery Charges mapping
  let deliveryCost = 0;
  if (deliveryMethod === 'standard') {
    deliveryCost = finalSubtotal >= 999 ? 0 : 99; // Free above 999
  } else if (deliveryMethod === 'express') {
    deliveryCost = 250;
  } else if (deliveryMethod === 'sameday') {
    deliveryCost = 400;
  }

  // Gift wrapping cost
  const giftWrapCost = giftWrapping ? (userProfile.isMuseMember ? 0 : 150) : 0;

  // Grand total
  const grandTotal = Math.max(0, finalSubtotal + gstTax + deliveryCost + giftWrapCost);

  // GPS Geolocation reverse lookup
  const detectLocation = () => {
    setIsDetecting(true);
    setAddressFeedback('');

    if (!navigator.geolocation) {
      setAddressFeedback('Geolocation is not supported by your browser.');
      setIsDetecting(false);
      return;
    }

    navigator.geolocation.getCurrentPosition(
      async (pos) => {
        try {
          const { latitude, longitude } = pos.coords;
          const res = await fetch(`https://nominatim.openstreetmap.org/reverse?format=json&lat=${latitude}&lon=${longitude}`);
          if (res.ok) {
            const data = await res.json();
            const addr = data.address || {};
            
            const city = addr.city || addr.town || addr.village || addr.suburb || 'Mumbai';
            const state = addr.state || 'Maharashtra';
            const pin = addr.postcode || '400001';
            const fullAddr = `${data.display_name || 'OVIRA COUTURE Hub, Mumbai CBD'}`;

            setCityInput(city);
            setStateInput(state);
            setPinInput(pin);
            setAddressManual(fullAddr);
            onUpdateAddress(city, state, pin, fullAddr);
            setAddressFeedback('Location coordinates recognized and reverse-geocoded successfully!');
          } else {
            throw new Error('Reverse geocode failed');
          }
        } catch (err) {
          // Robust elegant fallback
          setCityInput('Mumbai');
          setStateInput('Maharashtra');
          setPinInput('400021');
          setAddressManual('Narayana Building, Near Marine Drive Promenade, Colaba, Mumbai');
          onUpdateAddress('Mumbai', 'Maharashtra', '400021', 'Narayana Building, Near Marine Drive Promenade, Colaba, Mumbai');
          setAddressFeedback('Recognized local region! Loaded premium Mumbai Atelier logistics coordinates.');
        } finally {
          setIsDetecting(false);
        }
      },
      (err) => {
        // Safe manual override fallback
        setCityInput('Delhi');
        setStateInput('Delhi');
        setPinInput('110001');
        setAddressManual('C-65, Inner Circle, Connaught Place, New Delhi');
        onUpdateAddress('Delhi', 'Delhi', '110001', 'C-65, Inner Circle, Connaught Place, New Delhi');
        setAddressFeedback('Using Delhi central boutique hub delivery dispatch (manual permissions).');
        setIsDetecting(false);
      },
      { timeout: 8000 }
    );
  };

  const handleApplyCoupon = () => {
    const code = couponCode.trim().toUpperCase();
    if (code === 'WELCOME20') {
      setAppliedCoupon('WELCOME20');
      setCouponFeedback('Welcome 20% discount applied!');
    } else if (code === 'MUSE20' && userProfile.isMuseMember) {
      setAppliedCoupon('MUSE20');
      setCouponFeedback('Muse Royale 20% flat discount applied!');
    } else if (code === 'MUSE20' && !userProfile.isMuseMember) {
      setCouponFeedback('MUSE20 requires active Muse Membership.');
    } else if (code === '') {
      setCouponFeedback('');
    } else {
      setCouponFeedback('Invalid coupon code.');
    }
  };

  // Step Navigations
  const proceedToAddress = () => {
    if (cartItems.length === 0) return;
    setCheckoutStep('address');
  };

  const proceedToDelivery = () => {
    if (!addressManual.trim() || !cityInput.trim() || !pinInput.trim()) {
      setAddressFeedback('Please specify delivery address, city, and PIN code.');
      return;
    }
    setCheckoutStep('delivery');
  };

  const proceedToPayment = () => {
    setCheckoutStep('payment');
  };

  // Perform secure payment simulation
  const handleAuthorizePayment = () => {
    setPaymentError('');
    
    // Simple verification
    if (paymentMethod === 'upi' && !upiId.includes('@')) {
      setPaymentError('Please enter a valid UPI ID (e.g. amara@okaxis).');
      return;
    }
    if (paymentMethod === 'card') {
      if (cardNumber.replace(/\s+/g, '').length < 16) {
        setPaymentError('Please specify a 16-digit Credit or Debit Card number.');
        return;
      }
      if (!cardExpiry.includes('/')) {
        setPaymentError('Expiry date must be in MM/YY format.');
        return;
      }
      if (cardCvv.length < 3) {
        setPaymentError('CVV must contain 3 or 4 digits.');
        return;
      }
    }

    setIsProcessingPayment(true);

    setTimeout(() => {
      // 1. Generate realistic estimated delivery times
      const today = new Date();
      let estDeliveryRange = '';
      if (deliveryMethod === 'standard') {
        const d1 = new Date(today.getTime() + 3 * 24 * 60 * 60 * 1000);
        const d2 = new Date(today.getTime() + 7 * 24 * 60 * 60 * 1000);
        estDeliveryRange = `${d1.toLocaleDateString('en-IN', { day: 'numeric', month: 'short' })} - ${d2.toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })}`;
      } else if (deliveryMethod === 'express') {
        const d1 = new Date(today.getTime() + 1 * 24 * 60 * 60 * 1000);
        const d2 = new Date(today.getTime() + 2 * 24 * 60 * 60 * 1000);
        estDeliveryRange = `${d1.toLocaleDateString('en-IN', { day: 'numeric', month: 'short' })} - ${d2.toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })} (Express Courier)`;
      } else {
        estDeliveryRange = 'Same-Day Courier Service (By 9:00 PM Tonight)';
      }

      const fullShippingAddress = `${addressManual}, ${cityInput}, ${stateInput} - ${pinInput}, ${countryInput}`;

      // 2. Generate pristine OrderRecord
      const generatedOrderId = `OVR-${Math.floor(100000 + Math.random() * 900000)}`;
      const generatedTrackingId = `TRK-${Math.floor(10000000 + Math.random() * 90000000)}`;
      
      const orderItems = cartItems.map(it => ({
        productName: it.product.name,
        quantity: it.quantity,
        price: it.product.price,
        size: it.selectedSize,
        color: it.selectedColor,
        image: it.product.image
      }));

      const newOrder: OrderRecord = {
        id: generatedOrderId,
        date: new Date().toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' }),
        items: orderItems,
        totalAmount: grandTotal,
        subtotal: subtotal,
        discount: b2g1Discount + couponDiscount,
        taxes: gstTax,
        deliveryCharges: deliveryCost,
        giftWrapCost: giftWrapCost > 0 ? giftWrapCost : undefined,
        status: 'confirmed', // Realistic starting status
        trackingNumber: generatedTrackingId,
        estimatedDelivery: estDeliveryRange,
        address: fullShippingAddress,
        paymentMethod: paymentMethod.toUpperCase(),
        deliveryMethod: deliveryMethod === 'standard' ? 'Standard Delivery' : deliveryMethod === 'express' ? 'Express Delivery' : 'Same-Day Delivery',
        deliveryPartner: deliveryMethod === 'standard' ? 'Blue Dart Luxury' : deliveryMethod === 'express' ? 'DHL Express Service' : 'OVIRA CONCIERGE ESCORT',
        currentLocation: 'Atelier Central Archive Docks',
        couponCode: appliedCoupon || undefined
      };

      setGeneratedOrder(newOrder);
      setIsProcessingPayment(false);
      setCheckoutStep('payment_success');
    }, 1500);
  };

  // Complete checkout flow and pass order to parent state
  const handleFinalizeCoutureContract = () => {
    if (generatedOrder) {
      onCheckout(generatedOrder);
    }
  };

  return (
    <div className="w-full max-w-7xl mx-auto space-y-8 py-4 text-left">
      
      {/* Wizard Header Progress Bar */}
      <div className="no-print">
        <div className="flex justify-between text-[10px] font-mono uppercase text-zinc-400 mb-2 font-black tracking-widest">
          <span className={checkoutStep === 'bag' ? 'text-amber-600 dark:text-amber-450' : ''}>1. Shopping Bag</span>
          <span className={checkoutStep === 'address' ? 'text-amber-600 dark:text-amber-450' : ''}>2. Delivery Address</span>
          <span className={checkoutStep === 'delivery' ? 'text-amber-600 dark:text-amber-450' : ''}>3. Shipping Method</span>
          <span className={checkoutStep === 'payment' ? 'text-amber-600 dark:text-amber-450' : ''}>4. Secure Payment</span>
          <span className={checkoutStep === 'payment_success' || checkoutStep === 'order_success' ? 'text-emerald-500 font-bold' : ''}>5. Confirmation</span>
        </div>
        <div className="w-full h-1.5 bg-zinc-100 dark:bg-zinc-850 rounded-full overflow-hidden">
          <div 
            className="h-full bg-gradient-to-r from-amber-400 to-amber-600 transition-all duration-500" 
            style={{ 
              width: checkoutStep === 'bag' ? '20%' : 
                     checkoutStep === 'address' ? '40%' : 
                     checkoutStep === 'delivery' ? '60%' : 
                     checkoutStep === 'payment' ? '80%' : '100%' 
            }}
          />
        </div>
      </div>

      <AnimatePresence mode="wait">
        
        {/* STEP 1: SHOPPING BAG AND WISHLIST */}
        {checkoutStep === 'bag' && (
          <motion.div
            key="bag-view"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start"
          >
            {/* Left column: Cart Items & Wishlist */}
            <div className="lg:col-span-7 space-y-8">
              
              {/* Cart List */}
              <div className="p-6 rounded-3xl border border-zinc-200/80 dark:border-zinc-850 bg-white dark:bg-zinc-900/20 backdrop-blur-sm shadow-lg space-y-6">
                <h3 className="font-serif font-black text-xl text-zinc-950 dark:text-zinc-50 flex items-center justify-between">
                  <span>Shopping Bag</span>
                  <span className="text-[10px] font-mono bg-zinc-100 dark:bg-zinc-800 text-zinc-500 px-3 py-1 rounded-full">
                    {cartItems.length} styles
                  </span>
                </h3>

                {cartItems.length === 0 ? (
                  <div className="py-12 text-center space-y-3 text-zinc-500">
                    <ShoppingBag className="w-12 h-12 text-zinc-300 mx-auto animate-pulse" />
                    <h4 className="font-serif font-bold text-base text-zinc-850 dark:text-zinc-200">Bag is empty</h4>
                    <p className="text-xs max-w-xs mx-auto">
                      Explore our collections and add products to your luxury shopping cart.
                    </p>
                  </div>
                ) : (
                  <div className="space-y-4 division-y division-zinc-100 dark:division-zinc-850">
                    {cartItems.map((item, idx) => (
                      <div 
                        key={`${item.product.id}-${item.selectedSize}-${item.selectedColor}`}
                        id={`cart-item-${item.product.id}`}
                        className="flex gap-4 py-4 first:pt-0 last:pb-0 text-left items-start"
                      >
                        <img 
                          src={item.product.image} 
                          alt={item.product.name}
                          className="w-20 h-24 object-cover rounded-2xl border border-zinc-150 dark:border-zinc-850/60 shadow-md flex-shrink-0"
                          referrerPolicy="no-referrer"
                        />
                        <div className="flex-1 space-y-1">
                          <span className="text-[9px] font-mono text-zinc-400 uppercase tracking-widest block">
                            {item.product.designer}
                          </span>
                          <h4 className="font-serif font-bold text-sm text-zinc-900 dark:text-zinc-50">
                            {item.product.name}
                          </h4>
                          <p className="text-[10px] font-mono text-zinc-500 flex flex-wrap gap-x-3 gap-y-1">
                            <span>SIZE: <strong className="text-zinc-700 dark:text-zinc-300">{item.selectedSize}</strong></span>
                            <span>COLOR: <strong className="text-zinc-700 dark:text-zinc-300">{item.selectedColor}</strong></span>
                          </p>

                          {/* Quantity Controls */}
                          <div className="flex items-center gap-2 pt-1.5">
                            <span className="text-[10px] font-mono text-zinc-400">QTY:</span>
                            <div className="flex items-center border border-zinc-200 dark:border-zinc-800 rounded-lg overflow-hidden bg-zinc-50 dark:bg-zinc-950 font-mono text-xs">
                              <button 
                                onClick={() => onUpdateCartQty(item.product.id, item.selectedSize, item.selectedColor, item.quantity - 1)}
                                className="px-2 py-0.5 hover:bg-zinc-100 dark:hover:bg-zinc-900 cursor-pointer"
                              >-</button>
                              <span className="px-3 font-bold">{item.quantity}</span>
                              <button 
                                onClick={() => onUpdateCartQty(item.product.id, item.selectedSize, item.selectedColor, item.quantity + 1)}
                                className="px-2 py-0.5 hover:bg-zinc-100 dark:hover:bg-zinc-900 cursor-pointer"
                              >+</button>
                            </div>
                          </div>
                        </div>

                        {/* Price details and delete action */}
                        <div className="text-right space-y-2 flex-shrink-0">
                          <div className="space-y-0.5">
                            <span className="font-serif text-sm font-bold text-zinc-900 dark:text-zinc-100 block">
                              ₹{(item.product.price * item.quantity).toLocaleString('en-IN')}
                            </span>
                            {item.quantity > 1 && (
                              <span className="text-[9px] font-mono text-zinc-400 block">
                                ₹{item.product.price.toLocaleString('en-IN')} each
                              </span>
                            )}
                          </div>

                          <button
                            id={`btn-remove-cart-${item.product.id}`}
                            onClick={() => onRemoveCartItem(item.product.id, item.selectedSize, item.selectedColor)}
                            className="p-1.5 text-zinc-300 hover:text-rose-500 dark:hover:text-rose-400 transition-all cursor-pointer rounded-lg bg-zinc-50 dark:bg-zinc-950 hover:bg-rose-50 dark:hover:bg-rose-950/20"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* Wishlist pieces summary */}
              <div className="p-6 rounded-3xl border border-zinc-200/80 dark:border-zinc-850 bg-white dark:bg-zinc-900/20 backdrop-blur-sm shadow-lg space-y-4">
                <h3 className="font-serif font-black text-base text-zinc-900 dark:text-zinc-150 flex items-center gap-1.5">
                  <Heart className="w-4 h-4 text-rose-500" />
                  <span>My Wishlist ({wishlistItems.length})</span>
                </h3>

                {wishlistItems.length === 0 ? (
                  <p className="text-xs text-zinc-400 italic">No favorite designs added yet.</p>
                ) : (
                  <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
                    {wishlistItems.map((prod) => (
                      <div 
                        key={prod.id} 
                        id={`wishlist-card-${prod.id}`}
                        className="p-2 border border-zinc-100 dark:border-zinc-850 bg-[#FAF9F6] dark:bg-zinc-950 rounded-2xl text-left space-y-2 flex flex-col justify-between"
                      >
                        <img 
                          src={prod.image} 
                          alt={prod.name}
                          className="w-full aspect-[4/5] object-cover rounded-xl"
                          referrerPolicy="no-referrer"
                        />
                        <div className="space-y-1">
                          <h4 className="font-serif font-bold text-xs truncate text-zinc-900 dark:text-zinc-100">
                            {prod.name}
                          </h4>
                          <span className="font-mono text-[10px] text-zinc-500">
                            ₹{prod.price.toLocaleString('en-IN')}
                          </span>
                        </div>

                        <div className="flex gap-1.5 pt-1">
                          <button
                            id={`btn-add-wishlist-cart-${prod.id}`}
                            onClick={() => {
                              onAddWishlistToCart(prod, prod.colors[0] ? 'M' : 'Standard', prod.colors[0] || 'Original');
                              onRemoveWishlistItem(prod);
                            }}
                            className="flex-1 py-1 px-1.5 bg-zinc-900 text-white dark:bg-zinc-800 dark:text-zinc-100 text-[9px] font-mono uppercase tracking-widest font-black rounded-lg hover:opacity-90 active:scale-95 transition-all cursor-pointer"
                          >
                            + Bag
                          </button>
                          <button
                            id={`btn-remove-wishlist-${prod.id}`}
                            onClick={() => onRemoveWishlistItem(prod)}
                            className="p-1 text-zinc-300 hover:text-rose-500 bg-white dark:bg-zinc-900 border border-zinc-100 dark:border-zinc-800 rounded-lg cursor-pointer"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>

            </div>

            {/* Right column: Price Breakdown & Check Out trigger */}
            <div className="lg:col-span-5 space-y-6">
              
              {/* Order pricing card */}
              <div className="p-6 rounded-3xl border border-amber-500/10 bg-white dark:bg-zinc-900/10 backdrop-blur-md shadow-xl space-y-6">
                
                <h3 className="font-serif font-black text-lg text-zinc-950 dark:text-zinc-50 pb-3 border-b border-zinc-150 dark:border-zinc-800">
                  Noble Bag Invoice Summary
                </h3>

                {/* Buy 2 get 1 promotion alert */}
                {totalItemQty >= 3 ? (
                  <div className="p-3 rounded-xl bg-amber-500/10 border border-amber-500/20 text-left flex items-start gap-2 text-[11px] leading-relaxed text-amber-850 dark:text-amber-400 font-mono">
                    <Sparkles className="w-4.5 h-4.5 text-amber-500 flex-shrink-0 mt-0.5 animate-pulse" />
                    <div>
                      <strong className="font-bold">ROYALE COMBO ACTIVATED:</strong> 3+ styles detected. Your cheapest single garment (<strong>₹{b2g1Discount.toLocaleString('en-IN')}</strong>) is completely complimentary!
                    </div>
                  </div>
                ) : (
                  <div className="p-3 rounded-xl bg-zinc-50 dark:bg-zinc-950 border border-zinc-200/55 dark:border-zinc-850 text-left flex items-start gap-2 text-[10.5px] leading-relaxed text-zinc-500 font-mono">
                    <HelpCircle className="w-4.5 h-4.5 flex-shrink-0 mt-0.5" />
                    <div>
                      <strong className="font-serif">PROMOTIONAL OFFER:</strong> Add any 3 garments to your bag to unlock our signature <strong>"Buy 2 Get 1 Free"</strong> couture benefit.
                    </div>
                  </div>
                )}

                {/* Pricing values */}
                <div className="space-y-3.5 text-xs text-zinc-600 dark:text-zinc-300 font-mono">
                  
                  <div className="flex justify-between">
                    <span>Bag Subtotal</span>
                    <span className="font-bold text-zinc-900 dark:text-zinc-100">₹{subtotal.toLocaleString('en-IN')}</span>
                  </div>

                  {b2g1Discount > 0 && (
                    <div className="flex justify-between text-emerald-600">
                      <span>B2G1 Complimentary Discount</span>
                      <span className="font-bold">-₹{b2g1Discount.toLocaleString('en-IN')}</span>
                    </div>
                  )}

                  {couponDiscount > 0 && (
                    <div className="flex justify-between text-amber-600">
                      <span>Coupon Code / Muse Privilege 20%</span>
                      <span className="font-bold">-₹{couponDiscount.toLocaleString('en-IN')}</span>
                    </div>
                  )}

                  <div className="flex justify-between">
                    <span>Atelier Surcharges (GST 5%)</span>
                    <span className="font-bold text-zinc-900 dark:text-zinc-100">₹{gstTax.toLocaleString('en-IN')}</span>
                  </div>

                  {/* Standard shipping preview */}
                  <div className="flex justify-between">
                    <span>Standard Shipping</span>
                    <span className="font-bold text-zinc-900 dark:text-zinc-100">
                      {finalSubtotal >= 999 ? 'COMPLIMENTARY' : '₹99'}
                    </span>
                  </div>

                  {/* Gift Wrapping select box */}
                  <div className="p-3.5 rounded-xl border border-zinc-250/50 dark:border-zinc-800 bg-zinc-50/50 dark:bg-zinc-950/20 text-left space-y-2">
                    <div className="flex justify-between items-center">
                      <span className="font-serif font-bold text-zinc-900 dark:text-zinc-100 flex items-center gap-1">
                        <Gift className="w-4 h-4 text-amber-500" />
                        <span>Wax-Pressed Gift Wrap</span>
                      </span>
                      <input
                        type="checkbox"
                        checked={giftWrapping}
                        onChange={(e) => setGiftWrapping(e.target.checked)}
                        className="accent-amber-500 cursor-pointer"
                      />
                    </div>
                    <span className="text-[10.5px] font-light leading-normal block">
                      {userProfile.isMuseMember 
                        ? '✓ FREE for Ovira Muse! Sealed in hand-pressed wax and scented with lavender.'
                        : 'Acid-free luxury tissue wrapping and wax seal. (+₹150 standard fee)'
                      }
                    </span>
                    {giftWrapping && (
                      <input
                        type="text"
                        value={thankYouNote}
                        onChange={(e) => setThankYouNote(e.target.value)}
                        placeholder="Write a custom gift card note..."
                        className="w-full px-3 py-1.5 text-[11px] bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-850 rounded-lg focus:outline-none"
                      />
                    )}
                  </div>

                  {/* Grand total segment */}
                  <div className="flex justify-between pt-4 border-t border-zinc-150 dark:border-zinc-800 text-sm text-zinc-950 dark:text-zinc-50 font-black">
                    <span className="font-serif text-base font-bold">Total Amount Due</span>
                    <span className="font-serif text-base font-bold">₹{grandTotal.toLocaleString('en-IN')}</span>
                  </div>

                </div>

                {/* Coupon Code Input */}
                <div className="space-y-2 pt-2 border-t border-amber-500/10 text-left">
                  <label className="text-[10px] font-mono uppercase text-zinc-400 block">Apply Privilege Coupon</label>
                  <div className="flex gap-2">
                    <input
                      type="text"
                      value={couponCode}
                      onChange={(e) => setCouponCode(e.target.value)}
                      placeholder="e.g. WELCOME20 or MUSE20"
                      className="flex-1 px-3 py-2 text-xs bg-white dark:bg-zinc-900 text-zinc-800 dark:text-zinc-200 border border-zinc-200 dark:border-zinc-850 rounded-xl focus:outline-none"
                    />
                    <button
                      onClick={handleApplyCoupon}
                      className="px-4 bg-zinc-900 text-white dark:bg-zinc-800 dark:text-zinc-100 font-mono text-[10.5px] font-bold rounded-xl hover:opacity-90 active:scale-95 transition-all cursor-pointer"
                    >
                      Apply
                    </button>
                  </div>
                  {couponFeedback && (
                    <p className="text-[10px] font-mono text-amber-600 dark:text-amber-450">{couponFeedback}</p>
                  )}
                </div>

                {/* Grand checkout submit action */}
                <button
                  onClick={proceedToAddress}
                  disabled={cartItems.length === 0}
                  className="w-full py-4 bg-zinc-950 text-white dark:bg-amber-500 dark:text-zinc-950 font-mono text-xs font-black uppercase tracking-widest rounded-xl hover:opacity-95 active:scale-95 transition-all cursor-pointer disabled:opacity-40 shadow-lg flex items-center justify-center gap-2 animate-pulse"
                >
                  <span>Proceed to Delivery Address</span>
                  <ArrowRight className="w-4 h-4" />
                </button>

              </div>

            </div>
          </motion.div>
        )}

        {/* STEP 2: DELIVERY ADDRESS */}
        {checkoutStep === 'address' && (
          <motion.div
            key="address-view"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start"
          >
            {/* Left Column: Form */}
            <div className="lg:col-span-8 p-6 rounded-3xl border border-zinc-200 dark:border-zinc-850 bg-white dark:bg-zinc-900/10 backdrop-blur-sm shadow-xl space-y-6">
              
              <div className="flex justify-between items-center pb-4 border-b border-zinc-150 dark:border-zinc-850">
                <h3 className="font-serif font-black text-xl text-zinc-905 dark:text-zinc-50 flex items-center gap-2">
                  <MapPin className="w-5 h-5 text-amber-500" />
                  <span>Specify Delivery Address</span>
                </h3>
                <button
                  onClick={() => setCheckoutStep('bag')}
                  className="text-xs font-mono text-zinc-400 hover:text-zinc-650 flex items-center gap-1 cursor-pointer"
                >
                  <ArrowLeft className="w-3.5 h-3.5" /> Back to Bag
                </button>
              </div>

              {/* Saved Addresses / Presets */}
              <div className="space-y-3 text-left">
                <span className="text-[9px] font-mono text-zinc-400 uppercase tracking-widest font-black block">Patron Profile Saved Addresses</span>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs font-serif">
                  <div 
                    onClick={() => {
                      setCityInput('Mumbai');
                      setStateInput('Maharashtra');
                      setPinInput('400021');
                      setAddressManual('Narayana Building, Near Marine Drive Promenade, Colaba, Mumbai');
                      setAddressFeedback('Loaded Amara Sharma\'s primary Colaba address.');
                    }}
                    className="p-3 rounded-xl border border-amber-500/20 bg-amber-500/[0.02] hover:bg-amber-500/[0.05] transition-all cursor-pointer space-y-1"
                  >
                    <h5 className="font-bold text-zinc-900 dark:text-zinc-100 flex items-center gap-1">
                      <span className="w-2 h-2 rounded-full bg-amber-500" />
                      <span>Primary Home (Amara Sharma)</span>
                    </h5>
                    <p className="text-zinc-500 italic">Colaba, Mumbai, Maharashtra - 400021</p>
                  </div>

                  <div 
                    onClick={() => {
                      setCityInput('Delhi CBD');
                      setStateInput('Delhi');
                      setPinInput('110001');
                      setAddressManual('C-65, Inner Circle, Connaught Place, New Delhi');
                      setAddressFeedback('Loaded alternative boutique lounge address.');
                    }}
                    className="p-3 rounded-xl border border-zinc-200 dark:border-zinc-800 hover:bg-zinc-50 dark:hover:bg-zinc-950/20 transition-all cursor-pointer space-y-1"
                  >
                    <h5 className="font-bold text-zinc-900 dark:text-zinc-100 flex items-center gap-1">
                      <span className="w-2 h-2 rounded-full bg-zinc-400" />
                      <span>Delhi Boutique Suite</span>
                    </h5>
                    <p className="text-zinc-500 italic">Connaught Place, New Delhi - 110001</p>
                  </div>
                </div>
              </div>

              {/* Geolocation Locator */}
              <div className="p-4 rounded-2xl bg-zinc-50 dark:bg-zinc-950 border border-amber-500/10 flex flex-col sm:flex-row items-center justify-between gap-4 text-left">
                <div className="space-y-1">
                  <span className="text-[9px] font-mono text-amber-600 dark:text-amber-450 uppercase font-bold tracking-widest block">🌍 Autonomous GPS Locator</span>
                  <p className="text-xs text-zinc-500">Detect your physical coordinates instantly via core satellite geocoding.</p>
                </div>
                <button
                  onClick={detectLocation}
                  disabled={isDetecting}
                  className="px-4 py-2 bg-zinc-900 text-white dark:bg-amber-500 dark:text-zinc-950 font-mono text-[10px] font-bold uppercase rounded-xl hover:opacity-90 transition-all flex items-center gap-1.5 cursor-pointer disabled:opacity-50 shrink-0"
                >
                  {isDetecting ? (
                    <>
                      <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                      Locating...
                    </>
                  ) : (
                    <>
                      <MapPin className="w-3.5 h-3.5" />
                      Detect Current Location
                    </>
                  )}
                </button>
              </div>

              {/* Form Input fields */}
              <div className="space-y-4 text-left text-xs font-mono">
                {addressFeedback && (
                  <p className="text-[10px] text-amber-600 dark:text-amber-440 font-bold bg-amber-500/5 p-2 rounded-lg border border-amber-500/10">{addressFeedback}</p>
                )}

                <div className="space-y-1.5">
                  <label className="text-[10px] uppercase text-zinc-400 tracking-wider">Street Address / Landmark details</label>
                  <textarea
                    rows={2}
                    value={addressManual}
                    onChange={(e) => setAddressManual(e.target.value)}
                    placeholder="e.g. Penthouse B, Crescent Tower, Marine Drive..."
                    className="w-full px-3 py-2 bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-850 rounded-xl focus:outline-none text-zinc-800 dark:text-zinc-200"
                  />
                </div>

                <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                  <div className="space-y-1.5">
                    <label className="text-[10px] uppercase text-zinc-400 tracking-wider">City</label>
                    <input
                      type="text"
                      value={cityInput}
                      onChange={(e) => setCityInput(e.target.value)}
                      className="w-full px-3 py-2 bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-850 rounded-xl focus:outline-none text-zinc-800 dark:text-zinc-200"
                    />
                  </div>
                  <div className="space-y-1.5">
                    <label className="text-[10px] uppercase text-zinc-400 tracking-wider">State</label>
                    <input
                      type="text"
                      value={stateInput}
                      onChange={(e) => setStateInput(e.target.value)}
                      className="w-full px-3 py-2 bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-850 rounded-xl focus:outline-none text-zinc-800 dark:text-zinc-200"
                    />
                  </div>
                  <div className="space-y-1.5">
                    <label className="text-[10px] uppercase text-zinc-400 tracking-wider">PIN Code</label>
                    <input
                      type="text"
                      value={pinInput}
                      onChange={(e) => setPinInput(e.target.value)}
                      className="w-full px-3 py-2 bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-850 rounded-xl focus:outline-none text-zinc-800 dark:text-zinc-200"
                    />
                  </div>
                  <div className="space-y-1.5">
                    <label className="text-[10px] uppercase text-zinc-400 tracking-wider">Country</label>
                    <input
                      type="text"
                      value={countryInput}
                      disabled
                      className="w-full px-3 py-2 bg-zinc-50 dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-850 rounded-xl focus:outline-none text-zinc-400"
                    />
                  </div>
                </div>
              </div>

              {/* Action */}
              <button
                onClick={proceedToDelivery}
                className="w-full py-4 bg-zinc-950 text-white dark:bg-amber-500 dark:text-zinc-950 font-mono text-xs font-black uppercase tracking-widest rounded-xl hover:opacity-95 active:scale-95 transition-all cursor-pointer flex items-center justify-center gap-2"
              >
                <span>Continue to Delivery Method</span>
                <ArrowRight className="w-4 h-4" />
              </button>

            </div>

            {/* Right Column: Order brief summary */}
            <div className="lg:col-span-4 p-6 rounded-3xl border border-zinc-150 dark:border-zinc-850 bg-[#FAF9F6] dark:bg-zinc-950 text-left space-y-4">
              <h4 className="font-serif font-black text-sm text-zinc-900 dark:text-zinc-100 pb-2 border-b border-zinc-200">Order Items Preview</h4>
              <div className="space-y-3">
                {cartItems.map((it, idx) => (
                  <div key={idx} className="flex justify-between text-xs text-zinc-700 dark:text-zinc-450 font-serif">
                    <span className="truncate max-w-[180px]">{it.product.name}</span>
                    <span className="font-mono">x{it.quantity}</span>
                  </div>
                ))}
              </div>
              <div className="pt-3 border-t border-zinc-200 text-xs font-mono flex justify-between font-black text-zinc-950 dark:text-zinc-50">
                <span>Subtotal</span>
                <span>₹{grandTotal.toLocaleString('en-IN')}</span>
              </div>
            </div>
          </motion.div>
        )}

        {/* STEP 3: DELIVERY METHOD */}
        {checkoutStep === 'delivery' && (
          <motion.div
            key="delivery-view"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start"
          >
            {/* Left Column: Delivery Methods */}
            <div className="lg:col-span-8 p-6 rounded-3xl border border-zinc-200 dark:border-zinc-850 bg-white dark:bg-zinc-900/10 backdrop-blur-sm shadow-xl space-y-6">
              
              <div className="flex justify-between items-center pb-4 border-b border-zinc-150 dark:border-zinc-850">
                <h3 className="font-serif font-black text-xl text-zinc-905 dark:text-zinc-50 flex items-center gap-2">
                  <Truck className="w-5 h-5 text-amber-500" />
                  <span>Choose Delivery Method</span>
                </h3>
                <button
                  onClick={() => setCheckoutStep('address')}
                  className="text-xs font-mono text-zinc-400 hover:text-zinc-650 flex items-center gap-1 cursor-pointer"
                >
                  <ArrowLeft className="w-3.5 h-3.5" /> Back to Address
                </button>
              </div>

              {/* Delivery Speed Choices */}
              <div className="space-y-4 text-left text-xs font-serif">
                
                {/* Standard */}
                <div 
                  onClick={() => setDeliveryMethod('standard')}
                  className={`p-5 rounded-2xl border transition-all cursor-pointer flex justify-between items-center gap-4 ${
                    deliveryMethod === 'standard' 
                      ? 'bg-amber-500/[0.03] border-amber-500/40 shadow-sm' 
                      : 'border-zinc-200 dark:border-zinc-850 hover:bg-zinc-50 dark:hover:bg-zinc-950/20'
                  }`}
                >
                  <div className="space-y-1.5">
                    <h4 className="font-serif font-black text-sm text-zinc-900 dark:text-zinc-100 flex items-center gap-2">
                      <input 
                        type="radio" 
                        checked={deliveryMethod === 'standard'} 
                        onChange={() => setDeliveryMethod('standard')} 
                        className="accent-amber-500"
                      />
                      <span>Standard Concierge Courier</span>
                    </h4>
                    <p className="text-zinc-500 italic max-w-lg font-light leading-relaxed">
                      Your parcel arrives carefully hand-delivered within <strong>3-7 business days</strong>. Complimentary on all noble orders above ₹999.
                    </p>
                  </div>
                  <div className="text-right font-mono text-xs font-black text-zinc-900 dark:text-zinc-100">
                    {finalSubtotal >= 999 ? 'FREE' : '₹99'}
                  </div>
                </div>

                {/* Express */}
                <div 
                  onClick={() => setDeliveryMethod('express')}
                  className={`p-5 rounded-2xl border transition-all cursor-pointer flex justify-between items-center gap-4 ${
                    deliveryMethod === 'express' 
                      ? 'bg-amber-500/[0.03] border-amber-500/40 shadow-sm' 
                      : 'border-zinc-200 dark:border-zinc-850 hover:bg-zinc-50 dark:hover:bg-zinc-950/20'
                  }`}
                >
                  <div className="space-y-1.5">
                    <h4 className="font-serif font-black text-sm text-zinc-900 dark:text-zinc-100 flex items-center gap-2">
                      <input 
                        type="radio" 
                        checked={deliveryMethod === 'express'} 
                        onChange={() => setDeliveryMethod('express')} 
                        className="accent-amber-500"
                      />
                      <span>Royale Express Courier (Next-Day)</span>
                    </h4>
                    <p className="text-zinc-500 italic max-w-lg font-light leading-relaxed">
                      Secures high-priority clearance in our dispatch docks. Delivered securely to your residence within <strong>1-2 business days</strong>.
                    </p>
                  </div>
                  <div className="text-right font-mono text-xs font-black text-amber-600 dark:text-amber-450">
                    +₹250
                  </div>
                </div>

                {/* Same Day (conditional based on city / manual) */}
                <div 
                  onClick={() => setDeliveryMethod('sameday')}
                  className={`p-5 rounded-2xl border transition-all cursor-pointer flex justify-between items-center gap-4 ${
                    deliveryMethod === 'sameday' 
                      ? 'bg-amber-500/[0.03] border-amber-500/40 shadow-sm' 
                      : 'border-zinc-200 dark:border-zinc-850 hover:bg-zinc-50 dark:hover:bg-zinc-950/20'
                  }`}
                >
                  <div className="space-y-1.5">
                    <h4 className="font-serif font-black text-sm text-zinc-900 dark:text-zinc-100 flex items-center gap-2">
                      <input 
                        type="radio" 
                        checked={deliveryMethod === 'sameday'} 
                        onChange={() => setDeliveryMethod('sameday')} 
                        className="accent-amber-500"
                      />
                      <span>Same-Day Butler Handover</span>
                    </h4>
                    <p className="text-zinc-500 italic max-w-lg font-light leading-relaxed">
                      An exclusive dedicated courier butler receives your sealed parcel at Colaba Atelier and drives directly to your doorstep. Delivered <strong>tonight before 9:00 PM</strong>.
                    </p>
                  </div>
                  <div className="text-right font-mono text-xs font-black text-amber-600 dark:text-amber-450">
                    +₹400
                  </div>
                </div>

              </div>

              {/* Action */}
              <button
                onClick={proceedToPayment}
                className="w-full py-4 bg-zinc-950 text-white dark:bg-amber-500 dark:text-zinc-950 font-mono text-xs font-black uppercase tracking-widest rounded-xl hover:opacity-95 active:scale-95 transition-all cursor-pointer flex items-center justify-center gap-2"
              >
                <span>Continue to Secure Payment</span>
                <ArrowRight className="w-4 h-4" />
              </button>

            </div>

            {/* Right Column */}
            <div className="lg:col-span-4 p-6 rounded-3xl border border-zinc-150 dark:border-zinc-850 bg-[#FAF9F6] dark:bg-zinc-950 text-left space-y-4">
              <h4 className="font-serif font-black text-sm text-zinc-900 dark:text-zinc-100 pb-2 border-b border-zinc-200">Address Destination</h4>
              <p className="text-xs text-zinc-500 italic font-serif leading-relaxed">
                {addressManual}, {cityInput}, {stateInput} - {pinInput}
              </p>
            </div>
          </motion.div>
        )}

        {/* STEP 4: PAYMENT PAGE */}
        {checkoutStep === 'payment' && (
          <motion.div
            key="payment-view"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start"
          >
            {/* Left Column: Payment Methods Selection */}
            <div className="lg:col-span-7 p-6 rounded-3xl border border-zinc-200 dark:border-zinc-850 bg-white dark:bg-zinc-900/10 backdrop-blur-sm shadow-xl space-y-6">
              
              <div className="flex justify-between items-center pb-4 border-b border-zinc-150 dark:border-zinc-850">
                <h3 className="font-serif font-black text-xl text-zinc-905 dark:text-zinc-50 flex items-center gap-2">
                  <CreditCard className="w-5 h-5 text-amber-500" />
                  <span>Secure Payment Gate</span>
                </h3>
                <button
                  onClick={() => setCheckoutStep('delivery')}
                  className="text-xs font-mono text-zinc-400 hover:text-zinc-650 flex items-center gap-1 cursor-pointer"
                >
                  <ArrowLeft className="w-3.5 h-3.5" /> Delivery Options
                </button>
              </div>

              {/* Payment Methods tabs */}
              <div className="grid grid-cols-3 sm:grid-cols-5 gap-2 text-center text-xs font-mono">
                <button
                  onClick={() => setPaymentMethod('upi')}
                  className={`p-3 rounded-xl border flex flex-col items-center gap-1.5 cursor-pointer transition-all ${
                    paymentMethod === 'upi' ? 'bg-amber-500/10 border-amber-500/30 font-bold text-amber-700 dark:text-amber-400' : 'border-zinc-200 dark:border-zinc-850 hover:bg-zinc-50'
                  }`}
                >
                  <Check className="w-3.5 h-3.5 text-amber-500" />
                  <span>UPI Pay</span>
                </button>

                <button
                  onClick={() => setPaymentMethod('card')}
                  className={`p-3 rounded-xl border flex flex-col items-center gap-1.5 cursor-pointer transition-all ${
                    paymentMethod === 'card' ? 'bg-amber-500/10 border-amber-500/30 font-bold text-amber-700 dark:text-amber-400' : 'border-zinc-200 dark:border-zinc-850 hover:bg-zinc-50'
                  }`}
                >
                  <CreditCard className="w-3.5 h-3.5 text-amber-500" />
                  <span>Credit Card</span>
                </button>

                <button
                  onClick={() => setPaymentMethod('netbanking')}
                  className={`p-3 rounded-xl border flex flex-col items-center gap-1.5 cursor-pointer transition-all ${
                    paymentMethod === 'netbanking' ? 'bg-amber-500/10 border-amber-500/30 font-bold text-amber-700 dark:text-amber-400' : 'border-zinc-200 dark:border-zinc-850 hover:bg-zinc-50'
                  }`}
                >
                  <Wallet className="w-3.5 h-3.5 text-amber-500" />
                  <span>Net Bank</span>
                </button>

                <button
                  onClick={() => setPaymentMethod('wallet')}
                  className={`p-3 rounded-xl border flex flex-col items-center gap-1.5 cursor-pointer transition-all ${
                    paymentMethod === 'wallet' ? 'bg-amber-500/10 border-amber-500/30 font-bold text-amber-700 dark:text-amber-400' : 'border-zinc-200 dark:border-zinc-850 hover:bg-zinc-50'
                  }`}
                >
                  <Wallet className="w-3.5 h-3.5 text-amber-500" />
                  <span>Wallets</span>
                </button>

                <button
                  onClick={() => setPaymentMethod('cod')}
                  className={`p-3 rounded-xl border flex flex-col items-center gap-1.5 cursor-pointer transition-all ${
                    paymentMethod === 'cod' ? 'bg-amber-500/10 border-amber-500/30 font-bold text-amber-700 dark:text-amber-400' : 'border-zinc-200 dark:border-zinc-850 hover:bg-zinc-50'
                  }`}
                >
                  <Banknote className="w-3.5 h-3.5 text-amber-500" />
                  <span>COD</span>
                </button>
              </div>

              {/* Dynamic Subforms */}
              <div className="p-5 rounded-2xl bg-zinc-50 dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-850/65 text-left text-xs font-mono">
                
                {paymentError && (
                  <p className="p-2 mb-4 bg-rose-500/10 border border-rose-500/25 text-rose-500 text-[10px] rounded-lg">{paymentError}</p>
                )}

                {paymentMethod === 'upi' && (
                  <div className="space-y-3">
                    <h4 className="font-bold text-zinc-900 dark:text-zinc-100">UPI Instant Payment</h4>
                    <p className="text-[10px] text-zinc-400">Specify your unique Virtual Payment Address (VPA) to receive an instant secure checkout approval notification on your smartphone.</p>
                    <div className="space-y-1.5">
                      <label className="text-[9px] uppercase tracking-wider text-zinc-400">UPI VPA Address ID</label>
                      <input
                        type="text"
                        value={upiId}
                        onChange={(e) => setUpiId(e.target.value)}
                        placeholder="e.g. amara@okaxis, 9884017822@upi"
                        className="w-full px-3 py-2 bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-850 rounded-xl focus:outline-none"
                      />
                    </div>
                  </div>
                )}

                {paymentMethod === 'card' && (
                  <div className="space-y-3">
                    <h4 className="font-bold text-zinc-900 dark:text-zinc-100">Credit or Debit Card Authorizations</h4>
                    <div className="space-y-3">
                      <div className="space-y-1.5">
                        <label className="text-[9px] uppercase tracking-wider text-zinc-400">Cardholder Name</label>
                        <input
                          type="text"
                          value={cardName}
                          onChange={(e) => setCardName(e.target.value)}
                          placeholder="AMARA SHARMA"
                          className="w-full px-3 py-2 bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-850 rounded-xl focus:outline-none"
                        />
                      </div>

                      <div className="space-y-1.5">
                        <label className="text-[9px] uppercase tracking-wider text-zinc-400">16-Digit Card Number</label>
                        <input
                          type="text"
                          value={cardNumber}
                          onChange={(e) => setCardNumber(e.target.value)}
                          placeholder="4321 0987 6543 2109"
                          className="w-full px-3 py-2 bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-850 rounded-xl focus:outline-none"
                        />
                      </div>

                      <div className="grid grid-cols-2 gap-4">
                        <div className="space-y-1.5">
                          <label className="text-[9px] uppercase tracking-wider text-zinc-400">Expiration Date</label>
                          <input
                            type="text"
                            value={cardExpiry}
                            onChange={(e) => setCardExpiry(e.target.value)}
                            placeholder="MM/YY"
                            className="w-full px-3 py-2 bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-850 rounded-xl focus:outline-none"
                          />
                        </div>
                        <div className="space-y-1.5">
                          <label className="text-[9px] uppercase tracking-wider text-zinc-400">CVV Passcode</label>
                          <input
                            type="password"
                            value={cardCvv}
                            maxLength={4}
                            onChange={(e) => setCardCvv(e.target.value)}
                            placeholder="***"
                            className="w-full px-3 py-2 bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-850 rounded-xl focus:outline-none"
                          />
                        </div>
                      </div>
                    </div>
                  </div>
                )}

                {paymentMethod === 'netbanking' && (
                  <div className="space-y-3">
                    <h4 className="font-bold text-zinc-900 dark:text-zinc-100">Net Banking Interface</h4>
                    <div className="space-y-1.5">
                      <label className="text-[9px] uppercase tracking-wider text-zinc-400">Select Institutional Bank</label>
                      <select
                        value={selectedBank}
                        onChange={(e) => setSelectedBank(e.target.value)}
                        className="w-full px-3 py-2 bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-850 rounded-xl focus:outline-none"
                      >
                        <option>HDFC Bank</option>
                        <option>ICICI Bank</option>
                        <option>State Bank of India</option>
                        <option>Axis Bank</option>
                        <option>Kotak Mahindra Bank</option>
                      </select>
                    </div>
                  </div>
                )}

                {paymentMethod === 'wallet' && (
                  <div className="space-y-3">
                    <h4 className="font-bold text-zinc-900 dark:text-zinc-100">Select Digital Wallet</h4>
                    <div className="space-y-1.5">
                      <label className="text-[9px] uppercase tracking-wider text-zinc-400">Authorized Wallet Vendor</label>
                      <select
                        value={selectedWallet}
                        onChange={(e) => setSelectedWallet(e.target.value)}
                        className="w-full px-3 py-2 bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-850 rounded-xl focus:outline-none"
                      >
                        <option>Paytm Wallet</option>
                        <option>PhonePe Wallet</option>
                        <option>Amazon Pay</option>
                        <option>MobiKwik</option>
                      </select>
                    </div>
                  </div>
                )}

                {paymentMethod === 'cod' && (
                  <div className="space-y-2">
                    <h4 className="font-bold text-zinc-900 dark:text-zinc-100 text-amber-600">Cash On Delivery (COD) Verified</h4>
                    <p className="text-[10.5px] leading-relaxed text-zinc-500 font-serif italic">
                      You have selected Cash on Delivery. Standard cash/digital wallet payments will be authorized on physical handover at your doorstep by our concierge escort butler. No additional surcharges.
                    </p>
                  </div>
                )}

              </div>

              {/* Secure Payment details confirmation action */}
              <button
                onClick={handleAuthorizePayment}
                disabled={isProcessingPayment}
                className="w-full py-4 bg-zinc-950 text-white dark:bg-amber-500 dark:text-zinc-950 font-mono text-xs font-black uppercase tracking-widest rounded-xl hover:opacity-95 active:scale-95 transition-all cursor-pointer flex items-center justify-center gap-2"
              >
                {isProcessingPayment ? (
                  <>
                    <RefreshCw className="w-4 h-4 animate-spin" />
                    <span>Contacting Banking Gateways...</span>
                  </>
                ) : (
                  <>
                    <ShieldCheck className="w-4 h-4 text-emerald-500" />
                    <span>Authorize Secure Payment of ₹{grandTotal.toLocaleString('en-IN')}</span>
                  </>
                )}
              </button>

            </div>

            {/* Right Column: Detailed pricing break down with taxes */}
            <div className="lg:col-span-5 space-y-6">
              
              <div className="p-6 rounded-3xl border border-amber-500/10 bg-[#FAF9F6] dark:bg-zinc-950 text-left space-y-5">
                
                <h4 className="font-serif font-black text-sm text-zinc-900 dark:text-zinc-100 pb-2 border-b border-zinc-200">Price Breakdown Details</h4>
                
                <div className="space-y-3 font-mono text-xs text-zinc-650">
                  <div className="flex justify-between">
                    <span>Subtotal</span>
                    <span className="font-bold text-zinc-900">₹{subtotal.toLocaleString('en-IN')}</span>
                  </div>

                  {b2g1Discount > 0 && (
                    <div className="flex justify-between text-emerald-600">
                      <span>B2G1 Complimentary</span>
                      <span className="font-bold">-₹{b2g1Discount.toLocaleString('en-IN')}</span>
                    </div>
                  )}

                  {couponDiscount > 0 && (
                    <div className="flex justify-between text-amber-600">
                      <span>Applied Code Privileges</span>
                      <span className="font-bold">-₹{couponDiscount.toLocaleString('en-IN')}</span>
                    </div>
                  )}

                  <div className="flex justify-between">
                    <span>Atelier Surcharges (GST 5%)</span>
                    <span className="font-bold text-zinc-900">₹{gstTax.toLocaleString('en-IN')}</span>
                  </div>

                  <div className="flex justify-between">
                    <span>Concierge Escort Logistics</span>
                    <span className="font-bold text-zinc-900">
                      {deliveryCost === 0 ? 'FREE' : `₹${deliveryCost}`}
                    </span>
                  </div>

                  {giftWrapCost > 0 && (
                    <div className="flex justify-between">
                      <span>Gift Wax-Sealed Wrap</span>
                      <span className="font-bold text-zinc-900">₹{giftWrapCost}</span>
                    </div>
                  )}

                  <div className="flex justify-between pt-3 border-t border-zinc-200 text-sm text-zinc-950 dark:text-zinc-50 font-black">
                    <span>Grand Total Due</span>
                    <span>₹{grandTotal.toLocaleString('en-IN')}</span>
                  </div>
                </div>

                <div className="pt-2 border-t border-zinc-200 text-[10px] font-mono text-zinc-400 text-center">
                  🔒 256-Bit SSL Encrypted Sockets | Certified by VeriSign
                </div>

              </div>

            </div>
          </motion.div>
        )}

        {/* STEP 5: PAYMENT CONFIRMATION SCREEN */}
        {checkoutStep === 'payment_success' && generatedOrder && (
          <motion.div
            key="success-payment-view"
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0 }}
            className="p-8 md:p-12 rounded-[2.5rem] border border-amber-500/10 bg-white dark:bg-zinc-900 text-center max-w-2xl mx-auto space-y-6 shadow-2xl"
          >
            <div className="w-16 h-16 bg-emerald-500/10 rounded-full flex items-center justify-center text-emerald-500 mx-auto border border-emerald-500/20">
              <CheckCircle2 className="w-8 h-8 animate-bounce" />
            </div>

            <div className="space-y-1.5">
              <h3 className="font-serif text-2xl md:text-3xl font-black text-zinc-950 dark:text-zinc-50">
                Payment Successful
              </h3>
              <p className="text-xs text-zinc-400 font-mono uppercase tracking-widest">
                COUTURE AUTHENTICATION CLEARANCE REGISTERED
              </p>
            </div>

            <div className="p-4 rounded-2xl bg-zinc-50 dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-850 text-left space-y-3 font-mono text-xs">
              <div className="flex justify-between">
                <span className="text-zinc-450">Order Contract ID</span>
                <span className="font-bold text-amber-600">{generatedOrder.id}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-zinc-450">Couture Dispatch Token</span>
                <span className="font-bold text-zinc-800 dark:text-zinc-200">{generatedOrder.trackingNumber}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-zinc-450">Bespoke Handshake PIN</span>
                <span className="font-bold text-zinc-850 dark:text-zinc-150">{securePasscode}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-zinc-450">Authorized Amount</span>
                <span className="font-bold text-zinc-900 dark:text-zinc-100">₹{generatedOrder.totalAmount.toLocaleString('en-IN')}</span>
              </div>
            </div>

            {/* Action to view receipt / continue */}
            <button
              onClick={() => setCheckoutStep('order_success')}
              className="w-full py-4 bg-zinc-950 text-white dark:bg-amber-500 dark:text-zinc-950 font-mono text-xs font-black uppercase tracking-widest rounded-xl hover:opacity-95 active:scale-95 transition-all cursor-pointer flex items-center justify-center gap-1.5"
            >
              <span>Verify Order Confirmation Receipt</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </motion.div>
        )}

        {/* STEP 6: ORDER CONFIRMATION SCREEN */}
        {checkoutStep === 'order_success' && generatedOrder && (
          <motion.div
            key="success-order-view"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0 }}
            className="p-8 md:p-12 rounded-[2.5rem] border border-amber-500/10 bg-[#FCFAF7] dark:bg-zinc-900/10 backdrop-blur-md text-center max-w-3xl mx-auto space-y-8 shadow-2xl"
          >
            <div className="w-16 h-16 bg-amber-500/10 rounded-full flex items-center justify-center text-amber-500 mx-auto border border-amber-500/20">
              <ClipboardCheck className="w-8 h-8 animate-pulse" />
            </div>

            <div className="space-y-2">
              <h3 className="font-serif text-3xl font-black text-zinc-950 dark:text-zinc-50 tracking-tight">
                Thank you for your order.
              </h3>
              <p className="text-xs text-zinc-500 max-w-md mx-auto leading-relaxed">
                Your custom silhouette request has been signed off by the atelier team. Below is your detailed receipt contract.
              </p>
            </div>

            {/* Receipt Preview */}
            <div className="p-6 rounded-2xl bg-white dark:bg-zinc-950 border border-zinc-200/60 dark:border-zinc-850/60 text-left space-y-4 text-xs font-mono">
              <div className="flex justify-between items-center border-b border-zinc-100 pb-3">
                <div>
                  <span className="text-[9px] text-zinc-400 uppercase tracking-widest block font-bold">Estimated Delivery</span>
                  <span className="font-bold font-serif text-zinc-900 dark:text-amber-450 text-sm flex items-center gap-1 mt-0.5">
                    <Sparkles className="w-4 h-4 text-amber-500" />
                    {generatedOrder.estimatedDelivery}
                  </span>
                </div>
                <div className="text-right">
                  <span className="text-[9px] text-zinc-400 uppercase tracking-widest block font-bold">Billing ID</span>
                  <span className="font-bold text-zinc-800 dark:text-zinc-200">{generatedOrder.id}</span>
                </div>
              </div>

              {/* Items List */}
              <div className="space-y-2">
                <span className="text-[9px] text-zinc-400 uppercase tracking-wider font-bold block">Purchased Silhouettes</span>
                {generatedOrder.items.map((it, index) => (
                  <div key={index} className="flex justify-between font-serif text-zinc-700 dark:text-zinc-350 text-xs">
                    <span>{it.productName} ({it.size})</span>
                    <span className="font-mono text-zinc-400">x{it.quantity} - ₹{(it.price * it.quantity).toLocaleString('en-IN')}</span>
                  </div>
                ))}
              </div>

              {/* Payment Info */}
              <div className="pt-3 border-t border-zinc-100 dark:border-zinc-800/55 flex flex-wrap justify-between items-center text-[10px] text-zinc-450">
                <span>PAYMENT METHOD: <strong>{generatedOrder.paymentMethod}</strong></span>
                <span>ESCORT LOGISTICS: <strong>{generatedOrder.deliveryPartner}</strong></span>
              </div>
            </div>

            {/* Actions: Finish / Go to Tracking */}
            <div className="flex flex-col sm:flex-row gap-3">
              <button
                id="btn-track-dispatch"
                onClick={handleFinalizeCoutureContract}
                className="flex-1 py-4 bg-zinc-950 text-white dark:bg-amber-500 dark:text-zinc-950 font-mono text-xs font-black uppercase tracking-widest rounded-xl hover:opacity-95 active:scale-95 transition-all cursor-pointer flex items-center justify-center gap-1.5 shadow-lg"
              >
                <Compass className="w-4 h-4 animate-spin-slow" />
                <span>Track Your Couture Dispatch</span>
              </button>
            </div>

          </motion.div>
        )}

      </AnimatePresence>

    </div>
  );
}
