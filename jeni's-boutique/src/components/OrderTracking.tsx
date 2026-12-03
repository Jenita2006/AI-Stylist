import React, { useState, useEffect } from 'react';
import { 
  Truck, MapPin, Package, ClipboardCheck, Play, Pause, 
  RotateCcw, ShieldCheck, EyeOff, Radio, Lock, Compass, Sparkles, CheckCircle2,
  FileText, XCircle, Undo2, RefreshCw, X, Printer, Receipt, Download
} from 'lucide-react';
import { OrderRecord } from '../types';
import { motion, AnimatePresence } from 'motion/react';
import LiveLocation from './LiveLocation';

interface OrderTrackingProps {
  orders: OrderRecord[];
  onCancelOrder?: (orderId: string) => void;
  onReturnOrder?: (orderId: string) => void;
  onUpdateOrderStatus?: (orderId: string, newStatus: OrderRecord['status'], currentLocation: string) => void;
}

export default function OrderTracking({ orders, onCancelOrder, onReturnOrder, onUpdateOrderStatus }: OrderTrackingProps) {
  const [selectedOrder, setSelectedOrder] = useState<OrderRecord | null>(orders[0] || null);

  // States for interactive invoice modal
  const [showInvoiceOrder, setShowInvoiceOrder] = useState<OrderRecord | null>(null);

  // Live Simulation / Status sync states
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [isSimulating, setIsSimulating] = useState(false);
  const [gpsLatitude, setGpsLatitude] = useState(18.9220); // Mumbai base
  const [gpsLongitude, setGpsLongitude] = useState(72.8347);
  const [statusMessage, setStatusMessage] = useState('Checking dispatch telemetry with core satellites...');

  // Configuration settings (simulated)
  const [anonymizeAddress, setAnonymizeAddress] = useState(false);
  const [pinHandshake] = useState(true);
  const [securePasscode] = useState(() => Math.floor(1000 + Math.random() * 9000));

  const speakMessage = (text: string) => {
    if (typeof window !== 'undefined' && window.speechSynthesis) {
      window.speechSynthesis.cancel();
      const utterance = new SpeechSynthesisUtterance(text);
      utterance.rate = 1.0;
      window.speechSynthesis.speak(utterance);
    }
  };

  // Sequential realistic status simulation
  useEffect(() => {
    let timer: NodeJS.Timeout;
    if (isSimulating && selectedOrder) {
      const statuses: OrderRecord['status'][] = [
        'confirmed',
        'processing',
        'packed',
        'shipped',
        'in_transit',
        'out_for_delivery',
        'delivered'
      ];
      const currentIndex = statuses.indexOf(selectedOrder.status);
      if (currentIndex < statuses.length - 1 && selectedOrder.status !== 'cancelled' && selectedOrder.status !== 'returned') {
        timer = setTimeout(() => {
          const nextStatus = statuses[currentIndex + 1];
          let nextLocation = selectedOrder.currentLocation;
          switch (nextStatus) {
            case 'processing': nextLocation = 'Confirmed by Atelier. Master craftsmen selected premium fabrics.'; break;
            case 'packed': nextLocation = 'Garment packed in acid-free tissue and wax-sealed.'; break;
            case 'shipped': nextLocation = 'Dispatched from South Mumbai Central Dispatch Hub.'; break;
            case 'in_transit': nextLocation = 'Package in transit via premium express logistics transit route.'; break;
            case 'out_for_delivery': nextLocation = 'Elite concierge butler out for delivery in your neighborhood.'; break;
            case 'delivered': nextLocation = 'Delivered successfully. Handover signature verified.'; break;
          }
          if (onUpdateOrderStatus) {
            onUpdateOrderStatus(selectedOrder.id, nextStatus, nextLocation);
          }
          speakMessage(`Couture update: ${nextStatus.replace(/_/g, ' ')}. ${nextLocation}`);
        }, 4000);
      } else {
        setIsSimulating(false);
        if (selectedOrder.status === 'delivered') {
          speakMessage("Your luxury couture delivery simulation has reached its final destination. Delivered successfully.");
        }
      }
    }
    return () => clearTimeout(timer);
  }, [isSimulating, selectedOrder?.status, selectedOrder?.id]);

  // Sync selected order when orders list updates (e.g. status changes)
  useEffect(() => {
    if (selectedOrder) {
      const updated = orders.find(o => o.id === selectedOrder.id);
      if (updated) {
        setSelectedOrder(updated);
      }
    } else if (orders.length > 0) {
      setSelectedOrder(orders[0]);
    }
  }, [orders]);

  // Translate status to progress percentage
  const getProgressPercentage = (status: OrderRecord['status']) => {
    switch (status) {
      case 'confirmed': return 14;
      case 'processing': return 28;
      case 'packed': return 42;
      case 'shipped': return 57;
      case 'in_transit': return 71;
      case 'out_for_delivery': return 85;
      case 'delivered': return 100;
      case 'cancelled': return 0;
      case 'returned': return 0;
      default: return 14;
    }
  };

  // Timeline checklist configuration
  const trackingSteps = [
    { status: 'confirmed', title: 'Order Placed', desc: 'Your luxury fashion request is securely logged in the Atelier books.', icon: ClipboardCheck },
    { status: 'processing', title: 'Confirmed', desc: 'Atelier master craftsmen have confirmed your order and started garment tailoring.', icon: Sparkles },
    { status: 'packed', title: 'Packed', desc: 'Your silhouettes are packed in acid-free tissue and wax-sealed.', icon: Package },
    { status: 'shipped', title: 'Dispatched', desc: 'Handed over to premium express courier partner and dispatched.', icon: Truck },
    { status: 'in_transit', title: 'In Transit', desc: 'Your package is currently in transit to your local delivery hub.', icon: Compass },
    { status: 'out_for_delivery', title: 'Out for Delivery', desc: 'An elite logistics concierge escort is approaching your residence.', icon: MapPin },
    { status: 'delivered', title: 'Delivered', desc: 'Handover signature verified. Wear your couture with grace.', icon: CheckCircle2 }
  ];

  // Dynamic coordinates interpolation & status message log based on current status
  useEffect(() => {
    if (!selectedOrder) return;

    const baseLat = 18.9220;
    const baseLng = 72.8347;

    switch (selectedOrder.status) {
      case 'confirmed':
        setGpsLatitude(baseLat);
        setGpsLongitude(baseLng);
        setStatusMessage('Order logged in boutique archives. Initial dispatch schedules are being drafted.');
        break;
      case 'processing':
        setGpsLatitude(baseLat + 0.0015);
        setGpsLongitude(baseLng - 0.0012);
        setStatusMessage('Artisan workrooms are tailoring your silhouette coordinates. Fabric selection completed.');
        break;
      case 'packed':
        setGpsLatitude(baseLat + 0.0034);
        setGpsLongitude(baseLng - 0.0028);
        setStatusMessage('Wax-sealing complete. The package is resting in our luxury dispatch docks.');
        break;
      case 'shipped':
        setGpsLatitude(baseLat + 0.0085);
        setGpsLongitude(baseLng - 0.0075);
        setStatusMessage(`Handed over to ${selectedOrder.deliveryPartner || 'OVIRA CONCIERGE'}. Transit route clearance authorized.`);
        break;
      case 'in_transit':
        setGpsLatitude(baseLat + 0.0125);
        setGpsLongitude(baseLng - 0.0105);
        setStatusMessage('Your couture package is in transit between hubs. Speed and handling are monitored.');
        break;
      case 'out_for_delivery':
        setGpsLatitude(18.9095);
        setGpsLongitude(72.8182);
        setStatusMessage(`Escort Butler is navigating the local avenue. Handshake token [${securePasscode}] is ready.`);
        break;
      case 'delivered':
        setGpsLatitude(18.9067);
        setGpsLongitude(72.8143);
        setStatusMessage('Handover successfully completed. Secure signature received and verified.');
        break;
      case 'cancelled':
        setGpsLatitude(0);
        setGpsLongitude(0);
        setStatusMessage('This noble dispatch has been cancelled and garments returned to archive racks.');
        break;
      case 'returned':
        setGpsLatitude(0);
        setGpsLongitude(0);
        setStatusMessage('Return request received. Our reverse concierge escort has retrieved the silhouette.');
        break;
    }
  }, [selectedOrder?.status]);

  // Refresh simulation helper
  const handleRefreshTracking = () => {
    setIsRefreshing(true);
    setTimeout(() => {
      setIsRefreshing(false);
    }, 1200);
  };

  const currentProgress = selectedOrder ? getProgressPercentage(selectedOrder.status) : 0;

  return (
    <div className="w-full max-w-7xl mx-auto space-y-8 py-4 text-left">
      
      {/* Visual Header */}
      <div className="text-center space-y-2 max-w-xl mx-auto">
        <h2 className="font-serif text-3xl md:text-4xl font-black text-zinc-950 dark:text-zinc-50 tracking-tight">
          Couture Dispatches
        </h2>
        <p className="text-xs text-zinc-500 font-mono uppercase tracking-[0.2em]">
          OVIRA COUTURE LOGISTICS PIPELINE
        </p>
      </div>

      {/* Geolocation Ambient Details */}
      <LiveLocation />

      {orders.length === 0 ? (
        <div className="p-12 text-center rounded-3xl border border-dashed border-zinc-200 dark:border-zinc-850 space-y-4 bg-white dark:bg-zinc-900/10">
          <Truck className="w-12 h-12 text-zinc-300 mx-auto animate-pulse" />
          <h4 className="font-serif font-bold text-lg text-zinc-850 dark:text-zinc-200">No Dispatches Registered</h4>
          <p className="text-xs text-zinc-400 max-w-sm mx-auto">
            You have no active orders in your couture profile. Browse our collections and place your first order.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          
          {/* Left Column: Historical Orders */}
          <div className="lg:col-span-4 space-y-4">
            <h3 className="font-serif font-black text-base text-zinc-900 dark:text-zinc-150 px-1 flex justify-between items-center">
              <span>Active & Historic Orders</span>
              <span className="text-[10px] font-mono bg-zinc-100 dark:bg-zinc-800 text-zinc-500 px-2.5 py-1 rounded-full">
                {orders.length}
              </span>
            </h3>

            <div className="space-y-3 max-h-[500px] overflow-y-auto pr-1 scrollbar-thin">
              {orders.map((ord) => {
                const isSelected = selectedOrder?.id === ord.id;
                const progress = getProgressPercentage(ord.status);
                return (
                  <div
                    key={ord.id}
                    id={`order-card-${ord.id}`}
                    onClick={() => setSelectedOrder(ord)}
                    className={`p-4 rounded-2xl border transition-all duration-300 cursor-pointer text-left space-y-3 ${
                      isSelected
                        ? 'bg-white dark:bg-zinc-900 border-amber-500/40 shadow-md ring-1 ring-amber-500/20'
                        : 'bg-[#FAF9F6] dark:bg-zinc-950 border-zinc-200 dark:border-zinc-850 hover:bg-white dark:hover:bg-zinc-900/60'
                    }`}
                  >
                    <div className="flex justify-between items-center text-[10.5px] font-mono">
                      <span className="text-amber-600 dark:text-amber-450 font-bold">{ord.id}</span>
                      <span className="text-zinc-400">{ord.date}</span>
                    </div>

                    <div className="space-y-1">
                      {ord.items.map((it, idx) => (
                        <div key={idx} className="flex justify-between text-xs text-zinc-700 dark:text-zinc-300">
                          <span className="truncate max-w-[180px] font-serif">{it.productName} ({it.size})</span>
                          <span className="font-mono text-zinc-500">x{it.quantity}</span>
                        </div>
                      ))}
                    </div>

                    <div className="flex justify-between items-center pt-2.5 border-t border-zinc-150 dark:border-zinc-850 text-xs">
                      <div>
                        <span className="text-[9px] font-mono text-zinc-400 block uppercase">Grand Total</span>
                        <span className="font-bold text-zinc-900 dark:text-zinc-100 font-serif">
                          ₹{ord.totalAmount.toLocaleString('en-IN')}
                        </span>
                      </div>

                      <span className={`px-2.5 py-1 rounded-full text-[9px] font-mono tracking-widest uppercase font-black ${
                        ord.status === 'delivered'
                          ? 'bg-emerald-100 dark:bg-emerald-950/40 text-emerald-800 dark:text-emerald-400'
                          : ord.status === 'cancelled'
                          ? 'bg-zinc-100 dark:bg-zinc-900 text-zinc-400'
                          : ord.status === 'returned'
                          ? 'bg-rose-100 dark:bg-rose-950/40 text-rose-800 dark:text-rose-450'
                          : 'bg-amber-100 dark:bg-amber-950/40 text-amber-800 dark:text-amber-400 animate-pulse'
                      }`}>
                        {ord.status.replace(/_/g, ' ')}
                      </span>
                    </div>

                  </div>
                );
              })}
            </div>
          </div>

          {/* Right Column: Dynamic Dispatch Tracking Details */}
          <div className="lg:col-span-8 space-y-6">
            
            {selectedOrder && (
              <div className="p-6 md:p-8 rounded-3xl border border-zinc-200 dark:border-zinc-850 bg-white dark:bg-zinc-900/20 backdrop-blur-md shadow-xl space-y-6">
                
                {/* Header Metadata */}
                <div className="pb-4 border-b border-zinc-150 dark:border-zinc-800 flex flex-col sm:flex-row justify-between items-start gap-4">
                  <div className="space-y-1">
                    <div className="flex items-center gap-2">
                      <span className="px-2 py-0.5 bg-amber-500 text-zinc-950 font-mono text-[8px] tracking-widest uppercase rounded font-bold">
                        ● Live Telemetry
                      </span>
                      <span className="text-[10px] font-mono uppercase tracking-widest text-zinc-400">
                        Elite Courier Dispatch
                      </span>
                    </div>
                    <h3 className="font-serif text-lg font-bold text-zinc-900 dark:text-zinc-100 flex flex-wrap items-center gap-1.5">
                      <span>Tracking ID:</span>
                      <span className="text-amber-600 dark:text-amber-450 font-mono text-base">{selectedOrder.trackingNumber}</span>
                    </h3>
                  </div>

                  {/* Refresh Tracking Action and Invoice Download */}
                  <div className="flex flex-wrap gap-2 pt-1">
                    <button
                      id="btn-simulate-tracking"
                      onClick={() => {
                        if (selectedOrder.status === 'delivered') {
                          if (onUpdateOrderStatus) {
                            onUpdateOrderStatus(selectedOrder.id, 'confirmed', 'Order reset for delivery simulation');
                          }
                          speakMessage("Resetting delivery to order placed stage.");
                        }
                        setIsSimulating(!isSimulating);
                      }}
                      className={`px-3 py-1.5 rounded-lg text-xs font-mono flex items-center gap-1.5 transition-all ${
                        isSimulating
                          ? 'bg-rose-500 text-white hover:bg-rose-600'
                          : 'bg-emerald-500/10 hover:bg-emerald-500/25 text-emerald-800 dark:text-emerald-400'
                      }`}
                    >
                      {isSimulating ? (
                        <>
                          <Pause className="w-3.5 h-3.5 animate-pulse" />
                          <span>Stop Simulation</span>
                        </>
                      ) : (
                        <>
                          <Play className="w-3.5 h-3.5" />
                          <span>{selectedOrder.status === 'delivered' ? 'Restart Simulation' : 'Simulate Delivery'}</span>
                        </>
                      )}
                    </button>

                    <button
                      id="btn-refresh-tracking"
                      onClick={handleRefreshTracking}
                      disabled={isRefreshing}
                      className="px-3 py-1.5 bg-zinc-100 dark:bg-zinc-800 hover:bg-zinc-200 dark:hover:bg-zinc-750 text-zinc-800 dark:text-zinc-200 rounded-lg text-xs font-mono flex items-center gap-1.5 transition-all"
                    >
                      <RefreshCw className={`w-3.5 h-3.5 ${isRefreshing ? 'animate-spin' : ''}`} />
                      <span>{isRefreshing ? 'Refreshing...' : 'Refresh Status'}</span>
                    </button>

                    <button
                      id="btn-download-invoice"
                      onClick={() => setShowInvoiceOrder(selectedOrder)}
                      className="px-3 py-1.5 bg-amber-500/10 hover:bg-amber-500/25 text-amber-800 dark:text-amber-450 rounded-lg text-xs font-mono flex items-center gap-1.5 transition-all"
                    >
                      <FileText className="w-3.5 h-3.5" />
                      <span>Noble Invoice</span>
                    </button>
                  </div>
                </div>

                {/* Logistics Partner & Estimated Delivery */}
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 p-4 rounded-2xl bg-zinc-50 dark:bg-zinc-950 border border-zinc-200/60 dark:border-zinc-850/60 font-mono text-[11px]">
                  <div>
                    <span className="text-zinc-400 block uppercase text-[8.5px]">Logistics Partner</span>
                    <span className="font-bold text-zinc-800 dark:text-zinc-200">
                      {selectedOrder.deliveryPartner || 'OVIRA CONCIERGE EXPRESS'}
                    </span>
                  </div>
                  <div>
                    <span className="text-zinc-400 block uppercase text-[8.5px]">Delivery Service</span>
                    <span className="font-bold text-zinc-800 dark:text-zinc-200 uppercase">
                      {selectedOrder.deliveryMethod || 'Standard Delivery'}
                    </span>
                  </div>
                  <div>
                    <span className="text-zinc-400 block uppercase text-[8.5px]">Estimated Delivery</span>
                    <span className="font-bold text-amber-600 dark:text-amber-450 flex items-center gap-1 text-xs">
                      <Sparkles className="w-3.5 h-3.5 text-amber-500" />
                      {selectedOrder.estimatedDelivery}
                    </span>
                  </div>
                </div>

                {/* VISUAL REALISTIC PROGRESS BAR */}
                {selectedOrder.status !== 'cancelled' && selectedOrder.status !== 'returned' ? (
                  <div className="space-y-2">
                    <div className="flex justify-between items-center text-[10px] font-mono text-zinc-450 uppercase tracking-wider">
                      <span>Dispatch Status</span>
                      <span className="font-bold text-amber-600 dark:text-amber-400">{currentProgress}% Processed</span>
                    </div>
                    <div className="w-full h-3 bg-zinc-100 dark:bg-zinc-850 rounded-full overflow-hidden p-[2px] border border-zinc-200 dark:border-zinc-800">
                      <motion.div 
                        initial={{ width: 0 }}
                        animate={{ width: `${currentProgress}%` }}
                        transition={{ duration: 0.8, ease: 'easeOut' }}
                        className="h-full rounded-full bg-gradient-to-r from-amber-400 to-amber-600 shadow-inner"
                      />
                    </div>
                  </div>
                ) : (
                  <div className="p-3 text-center rounded-xl bg-zinc-50 dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-850 text-xs font-mono text-zinc-400 uppercase">
                    This order status is: {selectedOrder.status}
                  </div>
                )}

                {/* PREMIUM VECTOR LUXURY MAP VIEW (Only shown if active and not cancelled/returned) */}
                {selectedOrder.status !== 'cancelled' && selectedOrder.status !== 'returned' && (
                  <div className="relative rounded-2xl border border-amber-500/10 bg-zinc-50 dark:bg-zinc-950/70 p-4 overflow-hidden aspect-[16/10] sm:aspect-[21/9] flex items-center justify-center">
                    
                    {/* Styled SVG Map Overlay */}
                    <svg className="absolute inset-0 w-full h-full text-zinc-300 dark:text-zinc-900" viewBox="0 0 500 200" fill="none" xmlns="http://www.w3.org/2000/svg">
                      <defs>
                        <pattern id="mapGrid" width="20" height="20" patternUnits="userSpaceOnUse">
                          <path d="M 20 0 L 0 0 0 20" fill="none" stroke="currentColor" strokeWidth="0.5" strokeOpacity="0.1" />
                        </pattern>
                      </defs>
                      <rect width="100%" height="100%" fill="url(#mapGrid)" />

                      {/* Coastal line or land boundary accent */}
                      <path d="M-10 150 C 150 160, 300 130, 510 170" stroke="#f59e0b" strokeWidth="1" strokeOpacity="0.15" strokeDasharray="3 3" />
                      
                      {/* Luxury stylized highways (Golden colorways) */}
                      <path d="M 30,50 L 150,45 L 280,80 L 450,110" stroke="#f59e0b" strokeWidth="2.5" strokeOpacity="0.1" />
                      <path d="M 120,20 L 150,45 L 180,120 L 250,150 L 450,110" stroke="#f59e0b" strokeWidth="2" strokeOpacity="0.12" />
                      <path d="M 280,80 L 450,110" stroke="#fda4af" strokeWidth="3.5" strokeOpacity="0.2" strokeLinecap="round" />

                      {/* Landmark text anchors */}
                      <text x="35" y="40" fill="#a1a1aa" fontSize="6" fontFamily="monospace" letterSpacing="1">MUMBAI ATELIER</text>
                      <circle cx="30" cy="50" r="2" fill="#f59e0b" />

                      <text x="210" y="70" fill="#a1a1aa" fontSize="6" fontFamily="monospace" letterSpacing="1">PROMENADE JUNCTION</text>
                      <circle cx="280" cy="80" r="1.5" fill="#a1a1aa" />

                      <text x="390" y="100" fill="#a1a1aa" fontSize="6" fontFamily="monospace" letterSpacing="1">PATRON RESIDENCE</text>
                      <circle cx="450" cy="110" r="2" fill="#f43f5e" />

                      {/* Courier Moving Scooter Path */}
                      {(() => {
                        const progressRatio = currentProgress / 100;
                        let butlerX = 30;
                        let butlerY = 50;

                        if (progressRatio <= 0.3) {
                          const localRatio = progressRatio / 0.3;
                          butlerX = 30 + (150 - 30) * localRatio;
                          butlerY = 50 + (45 - 50) * localRatio;
                        } else if (progressRatio <= 0.6) {
                          const localRatio = (progressRatio - 0.3) / 0.3;
                          butlerX = 150 + (280 - 150) * localRatio;
                          butlerY = 45 + (80 - 45) * localRatio;
                        } else {
                          const localRatio = (progressRatio - 0.6) / 0.4;
                          butlerX = 280 + (450 - 280) * localRatio;
                          butlerY = 80 + (110 - 80) * localRatio;
                        }

                        return (
                          <g>
                            <circle cx={butlerX} cy={butlerY} r="10" fill="#f59e0b" fillOpacity="0.15" className="animate-ping" />
                            <circle cx={butlerX} cy={butlerY} r="5" fill="#f59e0b" />
                            <rect x={butlerX - 18} y={butlerY - 14} width="36" height="8" rx="2" fill="#18181b" stroke="#f59e0b" strokeWidth="0.5" />
                            <text x={butlerX} y={butlerY - 8} textAnchor="middle" fill="#f59e0b" fontSize="5" fontFamily="monospace" fontWeight="bold">CONCIERGE</text>
                          </g>
                        );
                      })()}
                    </svg>

                    {/* Absolute overlay dashboard card */}
                    <div className="absolute bottom-3 left-3 right-3 bg-white/95 dark:bg-zinc-950/95 border border-amber-500/10 p-3 rounded-xl backdrop-blur-md shadow-lg flex flex-wrap justify-between items-center gap-3 font-mono text-[9.5px]">
                      <div className="flex gap-4">
                        <div>
                          <span className="text-zinc-400 block uppercase text-[7.5px]">Coordinates</span>
                          <span className="font-bold text-zinc-900 dark:text-zinc-100">
                            {anonymizeAddress ? '18.XXXX° N, 72.XXXX° E' : `${gpsLatitude.toFixed(4)}° N, ${gpsLongitude.toFixed(4)}° E`}
                          </span>
                        </div>
                        <div>
                          <span className="text-zinc-400 block uppercase text-[7.5px]">Signal Quality</span>
                          <span className="font-bold text-emerald-500 flex items-center gap-1">
                            <Radio className="w-3 h-3 animate-pulse" /> SAT-LINK ACTIVE
                          </span>
                        </div>
                        <div>
                          <span className="text-zinc-400 block uppercase text-[7.5px]">Handshake Code</span>
                          <span className="font-bold text-amber-600 dark:text-amber-400 font-mono">
                            {pinHandshake ? securePasscode : 'DISABLED'}
                          </span>
                        </div>
                      </div>

                      <div className="text-xs font-bold text-zinc-500 hover:text-amber-500">
                        <Compass className="w-4 h-4 animate-[spin_10s_linear_infinite]" />
                      </div>
                    </div>

                  </div>
                )}

                {/* Current Location Log description */}
                <div className="p-4 rounded-xl bg-[#FCFAF7] dark:bg-zinc-950 border border-amber-500/10 flex items-start gap-3">
                  <Compass className="w-5 h-5 text-amber-600 dark:text-amber-450 flex-shrink-0 animate-[spin_12s_linear_infinite]" />
                  <div className="space-y-0.5 text-left flex-1">
                    <span className="text-[9px] font-mono uppercase text-zinc-400 block">Package Location Log</span>
                    <p className="text-xs text-zinc-850 dark:text-zinc-200 font-serif leading-relaxed">
                      {statusMessage}
                    </p>
                  </div>
                  <div className="text-right font-mono text-[9px] text-zinc-400">
                    STATUS: <span className="font-bold text-amber-600 uppercase">{selectedOrder.status}</span>
                  </div>
                </div>

                {/* PATRON ACTIONS: CANCEL AND RETURN REQUEST */}
                <div className="flex flex-wrap gap-3 pt-2">
                  {/* Cancel button is only active during Confirmed or Processing */}
                  {(selectedOrder.status === 'confirmed' || selectedOrder.status === 'processing') && onCancelOrder && (
                    <button
                      id="btn-cancel-order"
                      onClick={() => {
                        if (window.confirm('Are you absolutely certain you wish to cancel this noble couture request?')) {
                          onCancelOrder(selectedOrder.id);
                        }
                      }}
                      className="px-4 py-2.5 bg-rose-50 border border-rose-200 hover:bg-rose-100 text-rose-700 dark:bg-rose-950/20 dark:border-rose-900/40 dark:text-rose-400 rounded-xl font-mono text-[10px] font-black uppercase tracking-wider flex items-center gap-1.5 transition-all cursor-pointer"
                    >
                      <XCircle className="w-4 h-4" />
                      <span>Cancel Couture Order</span>
                    </button>
                  )}

                  {/* Return button is only active once delivered */}
                  {selectedOrder.status === 'delivered' && onReturnOrder && (
                    <button
                      id="btn-return-order"
                      onClick={() => {
                        const reason = window.prompt('Please describe the reason for return (e.g. Fit adjustments, Color swap):');
                        if (reason !== null) {
                          onReturnOrder(selectedOrder.id);
                        }
                      }}
                      className="px-4 py-2.5 bg-zinc-50 border border-zinc-250 hover:bg-zinc-100 text-zinc-700 dark:bg-zinc-900/50 dark:border-zinc-800 dark:text-zinc-300 rounded-xl font-mono text-[10px] font-black uppercase tracking-wider flex items-center gap-1.5 transition-all cursor-pointer"
                    >
                      <Undo2 className="w-4 h-4" />
                      <span>Request Return Courier</span>
                    </button>
                  )}
                </div>

                {/* VERTICAL TIMELINE CHECKLIST */}
                <div className="space-y-6 pt-4 text-left border-t border-zinc-150 dark:border-zinc-800">
                  <h4 className="font-serif font-black text-sm text-zinc-900 dark:text-zinc-100">
                    Logistics Timeline Stages
                  </h4>
                  <div className="space-y-6">
                    {trackingSteps.map((st, idx) => {
                      const stepNum = idx + 1;
                      const orderStepValue = getProgressPercentage(selectedOrder.status);
                      const stepTargetValue = getProgressPercentage(st.status as OrderRecord['status']);
                      
                      // Handle cancelled/returned special UI
                      const isCancelled = selectedOrder.status === 'cancelled';
                      const isReturned = selectedOrder.status === 'returned';

                      let isCompleted = false;
                      let isActive = false;

                      if (!isCancelled && !isReturned) {
                        isCompleted = orderStepValue >= stepTargetValue;
                        // Determine active phase
                        const currentStatusIdx = trackingSteps.findIndex(s => s.status === selectedOrder.status);
                        isActive = currentStatusIdx === idx;
                      }

                      const StepIcon = st.icon;

                      return (
                        <div key={idx} className="flex gap-4 relative">
                          {/* vertical line segment */}
                          {idx < trackingSteps.length - 1 && (
                            <div className={`absolute left-4.5 top-8 bottom-0 w-[1.5px] ${
                              isCompleted ? 'bg-amber-500' : 'bg-zinc-200 dark:bg-zinc-800'
                            }`} />
                          )}

                          <div className={`w-9 h-9 rounded-full flex items-center justify-center border-2 flex-shrink-0 transition-all duration-500 ${
                            isCompleted
                              ? 'bg-amber-500 border-amber-500 text-zinc-950'
                              : isActive
                              ? 'bg-white dark:bg-zinc-900 border-rose-500 text-rose-500 animate-pulse'
                              : 'bg-zinc-50 dark:bg-zinc-900 border-zinc-200 dark:border-zinc-800 text-zinc-400'
                          }`}>
                            {isCompleted ? <CheckCircle2 className="w-4.5 h-4.5 font-bold" /> : <StepIcon className="w-4 h-4" />}
                          </div>

                          <div className="space-y-0.5">
                            <h4 className={`font-serif font-bold text-sm flex items-center gap-2 ${
                              isCompleted || isActive ? 'text-zinc-950 dark:text-zinc-50' : 'text-zinc-400'
                            }`}>
                              <span>{st.title}</span>
                              {isActive && (
                                <span className="px-2 py-0.5 bg-rose-500 text-white text-[8px] font-mono rounded tracking-widest animate-pulse">
                                  CURRENT PHASE
                                </span>
                              )}
                            </h4>
                            <p className={`text-xs ${isCompleted || isActive ? 'text-zinc-650 dark:text-zinc-300' : 'text-zinc-400'} font-light max-w-xl`}>
                              {st.desc}
                            </p>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>

                {/* Final Destination Delivery details */}
                <div className="pt-6 border-t border-zinc-150 dark:border-zinc-800 space-y-2 text-left">
                  <span className="text-[10px] font-mono uppercase text-zinc-400">Patron Shipping Address</span>
                  <p className="text-xs text-zinc-750 dark:text-zinc-350 font-serif leading-relaxed italic">
                    {anonymizeAddress 
                      ? `${selectedOrder.address.slice(0, 30)}... [GPS Obfuscation Active]` 
                      : selectedOrder.address
                    }
                  </p>
                </div>

              </div>
            )}

          </div>

        </div>
      )}

      {/* LUXURY RECEIPT / INVOICE MODAL (OPEN PRINTABLE POPUP) */}
      <AnimatePresence>
        {showInvoiceOrder && (
          <div className="fixed inset-0 z-50 overflow-y-auto flex items-center justify-center p-4 bg-zinc-950/80 backdrop-blur-sm">
            
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="relative w-full max-w-3xl bg-white dark:bg-zinc-900 border border-amber-500/20 rounded-[2rem] shadow-2xl p-6 md:p-8 space-y-6 text-zinc-800 dark:text-zinc-100 max-h-[90vh] overflow-y-auto"
            >
              
              {/* Controls bar */}
              <div className="flex justify-between items-center pb-4 border-b border-zinc-200 dark:border-zinc-800 no-print">
                <div className="flex items-center gap-1 text-amber-600 font-serif font-black text-sm">
                  <Receipt className="w-4 h-4" />
                  <span>Patron Invoice Panel</span>
                </div>

                <div className="flex items-center gap-2">
                  <button
                    onClick={() => window.print()}
                    className="px-4 py-2 bg-zinc-950 text-white dark:bg-amber-500 dark:text-zinc-950 font-mono text-[10px] font-bold uppercase rounded-xl tracking-wider hover:opacity-90 flex items-center gap-1.5 transition-all cursor-pointer"
                  >
                    <Printer className="w-3.5 h-3.5" />
                    <span>Print / Save PDF</span>
                  </button>
                  <button
                    onClick={() => setShowInvoiceOrder(null)}
                    className="p-2 text-zinc-400 hover:text-zinc-650 dark:hover:text-zinc-100 rounded-full transition-all cursor-pointer"
                  >
                    <X className="w-5 h-5" />
                  </button>
                </div>
              </div>

              {/* PRINTABLE INVOICE SHEET */}
              <div id="printable-invoice-sheet" className="space-y-6 p-2 text-left bg-white text-zinc-900 dark:bg-zinc-900 dark:text-zinc-100 rounded-2xl">
                
                {/* Invoice Banner Brand */}
                <div className="flex flex-col sm:flex-row justify-between items-start gap-4 pb-6 border-b border-zinc-100 dark:border-zinc-800">
                  <div className="space-y-1">
                    <div className="flex items-center gap-2">
                      <span className="w-8 h-8 rounded-full border border-amber-500/30 flex items-center justify-center font-serif font-black text-amber-600 bg-amber-50/50 text-base">O</span>
                      <h2 className="font-serif text-xl font-black text-zinc-950 dark:text-zinc-50 tracking-widest uppercase">OVIRA COUTURE</h2>
                    </div>
                    <p className="text-[10px] font-mono uppercase tracking-[0.15em] text-zinc-450 italic">
                      "Fashion Crafted for You"
                    </p>
                  </div>
                  
                  <div className="text-left sm:text-right font-mono text-[10px] text-zinc-500 space-y-0.5">
                    <p><strong>INVOICE ID:</strong> OV-{showInvoiceOrder.trackingNumber.slice(3)}</p>
                    <p><strong>DATE:</strong> {showInvoiceOrder.date}</p>
                    <p><strong>ORDER ID:</strong> {showInvoiceOrder.id}</p>
                    <p><strong>STATUS:</strong> <span className="text-amber-600 font-bold uppercase">{showInvoiceOrder.status}</span></p>
                  </div>
                </div>

                {/* Addresses & Dispatch Config */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6 text-xs border-b border-zinc-100 dark:border-zinc-800 pb-6">
                  <div className="space-y-1">
                    <span className="text-[9px] font-mono uppercase text-zinc-400 tracking-wider font-bold block">Consignee Billing Details</span>
                    <h4 className="font-serif font-bold text-zinc-900 dark:text-zinc-50">Amara Sharma</h4>
                    <p className="text-zinc-550 leading-relaxed max-w-xs italic font-serif">
                      {showInvoiceOrder.address}
                    </p>
                    <p className="text-[10px] font-mono text-zinc-400 pt-1">Email: amara@oviracouture.com</p>
                  </div>

                  <div className="space-y-1 font-mono text-[10px] text-zinc-500">
                    <span className="text-[9px] font-mono uppercase text-zinc-400 tracking-wider font-bold block">Escort Logistics Summary</span>
                    <p><strong>Escort Partner:</strong> {showInvoiceOrder.deliveryPartner || 'OVIRA CONCIERGE'}</p>
                    <p><strong>Service Level:</strong> {showInvoiceOrder.deliveryMethod || 'Standard Delivery'}</p>
                    <p><strong>Secure Handshake Passcode:</strong> {securePasscode}</p>
                    <p><strong>Payment Method:</strong> {showInvoiceOrder.paymentMethod || 'Cash On Delivery'}</p>
                  </div>
                </div>

                {/* Itemized Table */}
                <div className="space-y-2">
                  <span className="text-[9px] font-mono uppercase text-zinc-400 tracking-wider font-bold block">Purchased Silhouettes</span>
                  
                  <div className="border border-zinc-100 dark:border-zinc-800 rounded-xl overflow-hidden">
                    <table className="w-full text-left text-xs border-collapse">
                      <thead>
                        <tr className="bg-zinc-50 dark:bg-zinc-950 font-mono text-[10px] text-zinc-450 border-b border-zinc-150 dark:border-zinc-800">
                          <th className="p-3">Garment Details</th>
                          <th className="p-3 text-center">Attributes</th>
                          <th className="p-3 text-right">Price</th>
                          <th className="p-3 text-center">Qty</th>
                          <th className="p-3 text-right">Subtotal</th>
                        </tr>
                      </thead>
                      <tbody>
                        {showInvoiceOrder.items.map((it, idx) => (
                          <tr key={idx} className="border-b border-zinc-100 dark:border-zinc-800/55 text-[11.5px] font-serif">
                            <td className="p-3 font-bold text-zinc-900 dark:text-zinc-100">
                              {it.productName}
                            </td>
                            <td className="p-3 text-center font-mono text-[10px] text-zinc-500">
                              Size: {it.size} | Color: {it.color}
                            </td>
                            <td className="p-3 text-right font-mono">
                              ₹{it.price.toLocaleString('en-IN')}
                            </td>
                            <td className="p-3 text-center font-mono text-zinc-500">
                              {it.quantity}
                            </td>
                            <td className="p-3 text-right font-mono font-bold">
                              ₹{(it.price * it.quantity).toLocaleString('en-IN')}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>

                {/* Pricing summary cards block */}
                <div className="flex flex-col sm:flex-row justify-between items-start gap-6 pt-4 font-mono text-[11px] text-zinc-550">
                  <div className="text-left space-y-1 max-w-xs">
                    <span className="text-[8.5px] uppercase text-zinc-400 block tracking-widest font-bold">Atelier Guarantee Seal</span>
                    <p className="text-[10px] text-zinc-450 leading-normal font-serif italic">
                      This voucher represents an artisan tailors contract of quality. Each stitch, hem, and button has been inspected by OVIRA COUTURE ateliers.
                    </p>
                  </div>

                  <div className="w-full sm:w-64 space-y-2 border-t sm:border-t-0 border-zinc-100 dark:border-zinc-800 pt-4 sm:pt-0">
                    <div className="flex justify-between">
                      <span>Subtotal</span>
                      <span className="font-bold text-zinc-850 dark:text-zinc-150">₹{showInvoiceOrder.subtotal.toLocaleString('en-IN')}</span>
                    </div>
                    {showInvoiceOrder.discount > 0 && (
                      <div className="flex justify-between text-amber-600">
                        <span>Discount ({showInvoiceOrder.couponCode})</span>
                        <span className="font-bold">-₹{showInvoiceOrder.discount.toLocaleString('en-IN')}</span>
                      </div>
                    )}
                    <div className="flex justify-between">
                      <span>Taxes & Duties (GST)</span>
                      <span className="font-bold text-zinc-850 dark:text-zinc-150">₹{showInvoiceOrder.taxes.toLocaleString('en-IN')}</span>
                    </div>
                    <div className="flex justify-between">
                      <span>Concierge Escort Charge</span>
                      <span className="font-bold text-zinc-850 dark:text-zinc-150">
                        {showInvoiceOrder.deliveryCharges === 0 ? 'FREE' : `₹${showInvoiceOrder.deliveryCharges}`}
                      </span>
                    </div>
                    {showInvoiceOrder.giftWrapCost && showInvoiceOrder.giftWrapCost > 0 ? (
                      <div className="flex justify-between">
                        <span>Wax-Pressed Gift Wrap</span>
                        <span className="font-bold text-zinc-850 dark:text-zinc-150">₹{showInvoiceOrder.giftWrapCost}</span>
                      </div>
                    ) : null}

                    <div className="flex justify-between pt-2 border-t border-zinc-150 dark:border-zinc-850 text-xs text-zinc-950 dark:text-zinc-50 font-black">
                      <span className="uppercase tracking-widest">Grand Total</span>
                      <span className="font-serif text-sm">₹{showInvoiceOrder.totalAmount.toLocaleString('en-IN')}</span>
                    </div>
                  </div>
                </div>

                {/* Footer terms */}
                <div className="pt-6 border-t border-dashed border-zinc-200 dark:border-zinc-800 text-center space-y-1">
                  <p className="text-[9px] font-mono uppercase tracking-[0.2em] text-zinc-400">
                    Thank you for patronizing OVIRA COUTURE
                  </p>
                  <p className="text-[8px] font-mono text-zinc-500">
                    All prices are inclusive of GST. All reverse logistics and custom fitting claims must be submitted within 14 solar cycles of delivery signature.
                  </p>
                </div>

              </div>

            </motion.div>

          </div>
        )}
      </AnimatePresence>

    </div>
  );
}
