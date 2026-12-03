import React, { useState, useRef, useEffect } from 'react';
import { Camera, Sparkles, RefreshCw, Upload, Sparkle, Shield, Layers, HelpCircle, AlertCircle, ArrowUp, ArrowDown, ZoomIn, ZoomOut, Eye, Check } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

export default function ARMirror() {
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const streamRef = useRef<MediaStream | null>(null);

  const [hasCameraAccess, setHasCameraAccess] = useState<boolean | null>(null);
  const [isCameraOn, setIsCameraOn] = useState(false);
  const [isCameraLoading, setIsCameraLoading] = useState(false);
  const [uploadedPhoto, setUploadedPhoto] = useState<string | null>(null);
  
  // Try On Category States
  const [activeCategory, setActiveCategory] = useState<'lipstick' | 'jewelry' | 'hairstyles' | 'sunglasses'>('lipstick');

  // Fitted Adjustments for the overlays
  const [overlayY, setOverlayY] = useState<number>(0); // Vertical adjust offset (pixels)
  const [overlayScale, setOverlayScale] = useState<number>(1.0); // Scale factor multiplier

  // Active items tried on
  const [activeLipstick, setActiveLipstick] = useState<string | null>(null);
  const [activeJewelry, setActiveJewelry] = useState<string | null>(null);
  const [activeHairstyle, setActiveHairstyle] = useState<string | null>(null);
  const [activeSunglasses, setActiveSunglasses] = useState<string | null>(null);

  // Lists of assets to try on
  const LIPSTICK_SHADES = [
    { name: 'Sabyasachi Crimson Velvet', hex: '#A81E2E', type: 'Rich Matte' },
    { name: 'Maison Royal Rose', hex: '#D65A7F', type: 'Satin Cream' },
    { name: 'Atelier Terracotta Glow', hex: '#BA5B3D', type: 'Velvet Matte' },
    { name: 'Ovira Peach Nude', hex: '#E29E87', type: 'Luminous Gloss' },
    { name: 'Sunset Gold Foil', hex: '#D4AF37', type: 'Metallic Spark' },
  ];

  const JEWELRY_ASSETS = [
    { name: 'Kundan Heritage Choker', icon: '👑', img: 'https://images.unsplash.com/photo-1599643478518-a784e5dc4c8f?q=80&w=200&auto=format&fit=crop', scale: 1.1, y: 120, label: 'Traditional gold choker with glass stones' },
    { name: 'Imperial Emerald Drop Collar', icon: '💎', img: 'https://images.unsplash.com/photo-1605100804763-247f67b3557e?q=80&w=200&auto=format&fit=crop', scale: 1.0, y: 110, label: 'Platinum necklace with heavy teardrop emeralds' },
    { name: 'Maison Solitaire Pendant', icon: '✨', img: 'https://images.unsplash.com/photo-1515562141207-7a88fb7ce338?q=80&w=200&auto=format&fit=crop', scale: 0.8, y: 95, label: 'Single floating rose gold princess-cut diamond' },
  ];

  const SUNGLASSES_ASSETS = [
    { name: 'Golden Atelier Cat-Eye', color: 'Gold Tint', label: 'Vintage flared frames with reflective gold lenses' },
    { name: 'Aviator Blackout Pro', color: 'Midnight Dark', label: 'Military grade metal wire double bridge frames' },
    { name: 'Amber Retro Rounds', color: 'Warm Tortoise', label: '70s inspired acetate thick round sunglasses' },
  ];

  const HAIRSTYLES_ASSETS = [
    { name: 'Royal French Bun chignon', style: 'Updo Bun', desc: 'Sleek center-parted crown twist pinned in back.' },
    { name: 'Vintage Hollywood Waves', style: 'Cascading Curls', desc: 'Heavy side sweep with high-volume structured waves.' },
    { name: 'Sleek High Ponytail', style: 'Modern Ponytail', desc: 'Ultra-stretched high finish wrap braid.' },
  ];

  // Drag & Drop Handling for Upload
  const [isDragging, setIsDragging] = useState(false);

  const startCamera = async () => {
    setIsCameraLoading(true);
    setUploadedPhoto(null);
    try {
      if (streamRef.current) {
        streamRef.current.getTracks().forEach((track) => track.stop());
      }
      const stream = await navigator.mediaDevices.getUserMedia({
        video: {
          width: { ideal: 640 },
          height: { ideal: 640 },
          facingMode: "user"
        }
      });
      streamRef.current = stream;
      setHasCameraAccess(true);
      setIsCameraOn(true);
    } catch (err) {
      console.warn('Webcam permission withheld or unavailable.', err);
      setHasCameraAccess(false);
      setIsCameraOn(false);
    } finally {
      setIsCameraLoading(false);
    }
  };

  const stopCamera = () => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((track) => track.stop());
      streamRef.current = null;
    }
    setIsCameraOn(false);
  };

  useEffect(() => {
    if (isCameraOn && videoRef.current && streamRef.current) {
      videoRef.current.srcObject = streamRef.current;
      videoRef.current.play().catch(e => console.log('Video playback error:', e));
    }
    return () => {
      stopCamera();
    };
  }, [isCameraOn]);

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(true);
  };

  const handleDragLeave = () => {
    setIsDragging(false);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    const file = e.dataTransfer.files?.[0];
    if (file && file.type.startsWith('image/')) {
      const reader = new FileReader();
      reader.onload = (event) => {
        setUploadedPhoto(event.target?.result as string);
        stopCamera();
      };
      reader.readAsDataURL(file);
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file && file.type.startsWith('image/')) {
      const reader = new FileReader();
      reader.onload = (event) => {
        setUploadedPhoto(event.target?.result as string);
        stopCamera();
      };
      reader.readAsDataURL(file);
    }
  };

  const handleResetAdjustments = () => {
    setOverlayY(0);
    setOverlayScale(1.0);
  };

  return (
    <div className="w-full max-w-7xl mx-auto py-4 text-left space-y-8 text-[#F8F7F2]">
      
      {/* Header Info */}
      <div className="border-b border-[#D4AF37]/20 pb-6">
        <span className="text-xs font-mono text-[#D4AF37] uppercase tracking-widest flex items-center gap-2">
          <Sparkles className="w-3.5 h-3.5 animate-pulse" /> Virtual Haute Couture Studio
        </span>
        <h2 className="font-serif font-black text-3xl text-zinc-100 mt-1">
          🪞 AR Try-On Mirror
        </h2>
        <p className="text-xs text-zinc-400 font-light mt-1">
          Open your live webcam or upload a clear front-facing portrait. Instantly superimpose high-fashion lipsticks, gold jewelry, and hairstyles to find your custom fit.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        
        {/* LEFT COLUMN: The Interactive Virtual Mirror Canvas (Col span 7) */}
        <div className="lg:col-span-7 space-y-4">
          
          <div 
            onDragOver={handleDragOver}
            onDragLeave={handleDragLeave}
            onDrop={handleDrop}
            className={`relative aspect-square w-full rounded-3xl overflow-hidden border bg-zinc-950 flex flex-col items-center justify-center transition-all duration-300 ${isDragging ? 'border-[#D4AF37] scale-[1.01] shadow-[0_0_20px_rgba(212,175,55,0.2)]' : 'border-zinc-800'}`}
          >
            {/* Live Camera Feed */}
            {isCameraOn && !uploadedPhoto && (
              <video
                ref={videoRef}
                autoPlay
                playsInline
                muted
                className="absolute inset-0 w-full h-full object-cover scale-x-[-1]"
              />
            )}

            {/* Uploaded portrait photo fallback */}
            {uploadedPhoto && !isCameraOn && (
              <img
                src={uploadedPhoto}
                alt="Portrait Selfie"
                className="absolute inset-0 w-full h-full object-cover"
                referrerPolicy="no-referrer"
              />
            )}

            {/* Empty State placeholder */}
            {!isCameraOn && !uploadedPhoto && (
              <div className="p-8 text-center space-y-4 max-w-sm">
                <div className="w-16 h-16 rounded-full bg-zinc-900 border border-zinc-800 flex items-center justify-center mx-auto text-[#D4AF37]">
                  <Upload className="w-6 h-6" />
                </div>
                <div className="space-y-1">
                  <h4 className="font-serif font-bold text-sm text-zinc-200">Load Your Mirror Portrait</h4>
                  <p className="text-[11px] text-zinc-400 leading-relaxed font-light">
                    Drag and drop a selfie here, or browse a local file to activate the interactive AR Try-On stage.
                  </p>
                </div>

                <div className="flex gap-3 justify-center pt-2">
                  <label className="px-4 py-2 bg-[#D4AF37] text-zinc-950 font-mono text-[10px] font-black uppercase rounded-xl tracking-wider cursor-pointer hover:opacity-90 active:scale-95 transition-all">
                    Browse File
                    <input type="file" accept="image/*" className="hidden" onChange={handleFileChange} />
                  </label>
                  <button
                    onClick={startCamera}
                    className="px-4 py-2 bg-zinc-900 border border-zinc-800 text-zinc-200 font-mono text-[10px] font-black uppercase rounded-xl tracking-wider hover:bg-zinc-800 active:scale-95 transition-all cursor-pointer"
                  >
                    Open Camera
                  </button>
                </div>
              </div>
            )}

            {/* Live blinking status badge */}
            {(isCameraOn || uploadedPhoto) && (
              <div className="absolute top-4 left-4 px-3 py-1 bg-zinc-950/80 border border-[#D4AF37]/30 text-[#D4AF37] rounded-full text-[9px] font-mono tracking-widest uppercase flex items-center gap-1.5 z-20">
                <span className="w-1.5 h-1.5 bg-[#D4AF37] rounded-full animate-ping" />
                {isCameraOn ? 'Secure Live Mirror' : 'Selfie Portrait'}
              </div>
            )}

            {/* ========================================= */}
            {/* AR ASSETS GRAPHICS OVERLAYS RENDER ENGINE */}
            {/* ========================================= */}
            {(isCameraOn || uploadedPhoto) && (
              <div className="absolute inset-0 pointer-events-none flex flex-col items-center justify-center z-10">
                
                {/* 1. HAIR OVERLAYS (Back layer of head) */}
                {activeHairstyle && (
                  <motion.div
                    style={{
                      transform: `translateY(${overlayY}px) scale(${overlayScale})`,
                    }}
                    className="absolute top-[20%] w-[320px] aspect-[4/3] mix-blend-multiply opacity-95 filter drop-shadow-xl"
                  >
                    {/* Simulated elegant hair graphic contour */}
                    <div className="w-full h-full bg-zinc-950/90 rounded-[50%] border-4 border-amber-500/10 flex items-center justify-center">
                      <span className="font-serif text-[10px] font-bold text-[#D4AF37] bg-black/80 px-2 py-1 rounded">
                        {activeHairstyle} hairstyle overlay
                      </span>
                    </div>
                  </motion.div>
                )}

                {/* 2. SUNGLASSES OVERLAY (Eye area) */}
                {activeSunglasses && (
                  <motion.div
                    style={{
                      transform: `translateY(${overlayY - 10}px) scale(${overlayScale})`,
                    }}
                    className="absolute top-[35%] w-56 h-12 bg-zinc-950/95 border-2 border-[#D4AF37]/40 rounded-full flex items-center justify-between px-6 shadow-2xl relative"
                  >
                    {/* Retro bridge */}
                    <div className="absolute left-1/2 -translate-x-1/2 -top-1 w-6 h-1.5 bg-[#D4AF37]" />
                    {/* Temples / reflections */}
                    <div className="w-10 h-10 rounded-full bg-zinc-900 border border-zinc-800" />
                    <span className="font-mono text-[8px] text-[#D4AF37]/80 uppercase font-black">AR GLASSES</span>
                    <div className="w-10 h-10 rounded-full bg-zinc-900 border border-zinc-800" />
                  </motion.div>
                )}

                {/* 3. LIPSTICK OVERLAY (Mouth area) */}
                {activeLipstick && (
                  <motion.div
                    className="absolute top-[52%] w-24 h-5 rounded-[50%] blur-[1px] opacity-80 border-t border-b flex items-center justify-center"
                    style={{
                      backgroundColor: activeLipstick,
                      boxShadow: `0 0 8px ${activeLipstick}`,
                      transform: `translateY(${overlayY + 45}px) scale(${overlayScale * 1.1})`
                    }}
                  >
                    <div className="w-10 h-0.5 bg-black/20" />
                  </motion.div>
                )}

                {/* 4. JEWELRY NECKLACE OVERLAY (Neck area) */}
                {activeJewelry && (
                  <motion.div
                    style={{
                      transform: `translateY(${overlayY + 115}px) scale(${overlayScale * 1.15})`,
                    }}
                    className="absolute top-[65%] w-60 h-20 flex flex-col items-center justify-start filter drop-shadow-lg"
                  >
                    <div className="w-full h-8 border-b-4 border-dashed border-[#D4AF37] rounded-b-[60%] flex items-center justify-around px-4">
                      <span className="text-[10px] bg-zinc-950 text-[#D4AF37] border border-[#D4AF37]/20 px-2 py-0.5 rounded font-serif font-medium">
                        ✦ {activeJewelry} ✦
                      </span>
                    </div>
                  </motion.div>
                )}

              </div>
            )}

            {/* Reticles when active */}
            {(isCameraOn || uploadedPhoto) && (
              <div className="absolute inset-0 pointer-events-none border border-zinc-800 flex flex-col justify-between p-4 z-10">
                <div className="flex justify-between">
                  <div className="w-6 h-6 border-t border-l border-[#D4AF37]/40" />
                  <div className="w-6 h-6 border-t border-r border-[#D4AF37]/40" />
                </div>
                <div className="flex justify-between">
                  <div className="w-6 h-6 border-b border-l border-[#D4AF37]/40" />
                  <div className="w-6 h-6 border-b border-r border-[#D4AF37]/40" />
                </div>
              </div>
            )}

          </div>

          {/* AR OFFSET ADJUSTMENT HUD */}
          {(isCameraOn || uploadedPhoto) && (
            <div className="p-4 rounded-2xl bg-zinc-900/30 border border-zinc-800 flex flex-col sm:flex-row items-center justify-between gap-4">
              <div className="text-left">
                <h5 className="font-serif font-bold text-xs text-zinc-200">Align Overlay Controls</h5>
                <p className="text-[10px] text-zinc-500 font-light mt-0.5">Adjust Y-offset and scale to fit the jewelry and lipstick precisely onto your portrait coordinates.</p>
              </div>

              <div className="flex flex-wrap gap-2">
                <button
                  onClick={() => setOverlayY(prev => prev - 5)}
                  className="p-2 bg-zinc-900 hover:bg-zinc-800 rounded-lg text-zinc-300 flex items-center gap-1 text-[10px] font-mono uppercase cursor-pointer"
                  title="Move Up"
                >
                  <ArrowUp className="w-3.5 h-3.5" /> Up
                </button>
                <button
                  onClick={() => setOverlayY(prev => prev + 5)}
                  className="p-2 bg-zinc-900 hover:bg-zinc-800 rounded-lg text-zinc-300 flex items-center gap-1 text-[10px] font-mono uppercase cursor-pointer"
                  title="Move Down"
                >
                  <ArrowDown className="w-3.5 h-3.5" /> Down
                </button>
                <button
                  onClick={() => setOverlayScale(prev => Math.min(2.0, prev + 0.05))}
                  className="p-2 bg-zinc-900 hover:bg-zinc-800 rounded-lg text-zinc-300 flex items-center gap-1 text-[10px] font-mono uppercase cursor-pointer"
                  title="Scale Larger"
                >
                  <ZoomIn className="w-3.5 h-3.5" /> Grow
                </button>
                <button
                  onClick={() => setOverlayScale(prev => Math.max(0.5, prev - 0.05))}
                  className="p-2 bg-zinc-900 hover:bg-zinc-800 rounded-lg text-zinc-300 flex items-center gap-1 text-[10px] font-mono uppercase cursor-pointer"
                  title="Scale Smaller"
                >
                  <ZoomOut className="w-3.5 h-3.5" /> Shrink
                </button>
                <button
                  onClick={handleResetAdjustments}
                  className="p-2 bg-zinc-950 hover:bg-zinc-900 rounded-lg text-[#D4AF37] border border-[#D4AF37]/10 text-[10px] font-mono uppercase cursor-pointer"
                >
                  Reset
                </button>
              </div>
            </div>
          )}

          {/* Reset button to clear selfie and try other things */}
          {(isCameraOn || uploadedPhoto) && (
            <div className="flex gap-3">
              <button
                onClick={() => {
                  stopCamera();
                  setUploadedPhoto(null);
                  setActiveLipstick(null);
                  setActiveJewelry(null);
                  setActiveSunglasses(null);
                  setActiveHairstyle(null);
                }}
                className="w-full py-2.5 bg-zinc-900 text-zinc-300 font-mono text-[10px] font-bold uppercase rounded-xl border border-zinc-800 tracking-wider hover:bg-zinc-800 cursor-pointer"
              >
                Clear Photo & Reset Try-On
              </button>
            </div>
          )}

        </div>

        {/* RIGHT COLUMN: Interactive Style Closet (Col span 5) */}
        <div className="lg:col-span-5 space-y-6 text-left">
          
          <div className="p-6 rounded-3xl border border-zinc-800 bg-zinc-900/10 backdrop-blur-sm space-y-6">
            
            <h3 className="font-serif font-bold text-lg text-zinc-100 flex items-center gap-2">
              <Layers className="w-5 h-5 text-[#D4AF37]" />
              <span>AR Try-On Closet</span>
            </h3>

            {/* Category Select tabs */}
            <div className="grid grid-cols-4 gap-1.5 bg-zinc-950 p-1 rounded-xl border border-zinc-850">
              {(['lipstick', 'jewelry', 'sunglasses', 'hairstyles'] as const).map(cat => (
                <button
                  key={cat}
                  onClick={() => setActiveCategory(cat)}
                  className={`py-1.5 rounded-lg text-[9.5px] font-mono uppercase font-black tracking-wider cursor-pointer ${activeCategory === cat ? 'bg-[#D4AF37] text-zinc-950' : 'text-zinc-400 hover:text-white'}`}
                >
                  {cat}
                </button>
              ))}
            </div>

            {/* LIPSTICK Closet */}
            {activeCategory === 'lipstick' && (
              <div className="space-y-4">
                <div className="text-xs text-zinc-400 leading-normal font-light">
                  Choose a luxury lip shade. Specially formatted to highlight skin radiance and match your warm/cool undertones:
                </div>

                <div className="space-y-2.5">
                  {LIPSTICK_SHADES.map(lip => (
                    <button
                      key={lip.name}
                      onClick={() => setActiveLipstick(lip.hex)}
                      className={`w-full p-3 bg-zinc-950/60 hover:bg-zinc-950 border rounded-2xl flex items-center justify-between text-xs cursor-pointer ${activeLipstick === lip.hex ? 'border-[#D4AF37]' : 'border-zinc-850'}`}
                    >
                      <div className="flex items-center gap-3">
                        <div className="w-5 h-5 rounded-full border border-white/10" style={{ backgroundColor: lip.hex }} />
                        <div className="text-left">
                          <span className="font-serif font-bold text-zinc-200 block">{lip.name}</span>
                          <span className="font-mono text-[9px] text-zinc-500 block uppercase">{lip.type}</span>
                        </div>
                      </div>

                      {activeLipstick === lip.hex && (
                        <Check className="w-4 h-4 text-[#D4AF37]" />
                      )}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* JEWELRY Closet */}
            {activeCategory === 'jewelry' && (
              <div className="space-y-4">
                <div className="text-xs text-zinc-400 leading-normal font-light">
                  Try on imperial statement neckpieces. Our algorithm renders them elegantly along your neck border:
                </div>

                <div className="space-y-2.5">
                  {JEWELRY_ASSETS.map(jw => (
                    <button
                      key={jw.name}
                      onClick={() => setActiveJewelry(jw.name)}
                      className={`w-full p-3 bg-zinc-950/60 hover:bg-zinc-950 border rounded-2xl flex items-center justify-between text-xs cursor-pointer ${activeJewelry === jw.name ? 'border-[#D4AF37]' : 'border-zinc-850'}`}
                    >
                      <div className="flex items-center gap-3">
                        <span className="text-lg">{jw.icon}</span>
                        <div className="text-left">
                          <span className="font-serif font-bold text-zinc-200 block">{jw.name}</span>
                          <span className="text-[10px] text-zinc-500 font-light block leading-tight">{jw.label}</span>
                        </div>
                      </div>

                      {activeJewelry === jw.name && (
                        <Check className="w-4 h-4 text-[#D4AF37]" />
                      )}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* SUNGLASSES Closet */}
            {activeCategory === 'sunglasses' && (
              <div className="space-y-4">
                <div className="text-xs text-zinc-400 leading-normal font-light">
                  Accessorize with high-fashion sunglasses from our designer catalog. Superimposed over your eye level:
                </div>

                <div className="space-y-2.5">
                  {SUNGLASSES_ASSETS.map(sg => (
                    <button
                      key={sg.name}
                      onClick={() => setActiveSunglasses(sg.name)}
                      className={`w-full p-3 bg-zinc-950/60 hover:bg-zinc-950 border rounded-2xl flex items-center justify-between text-xs cursor-pointer ${activeSunglasses === sg.name ? 'border-[#D4AF37]' : 'border-zinc-850'}`}
                    >
                      <div className="text-left space-y-0.5 flex-1">
                        <span className="font-serif font-bold text-zinc-200 block">{sg.name}</span>
                        <span className="font-mono text-[9px] text-zinc-500 block uppercase">Lens: {sg.color}</span>
                        <p className="text-[10.5px] text-zinc-400 font-light leading-tight mt-0.5">{sg.label}</p>
                      </div>

                      {activeSunglasses === sg.name && (
                        <Check className="w-4 h-4 text-[#D4AF37]" />
                      )}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* HAIRSTYLES Closet */}
            {activeCategory === 'hairstyles' && (
              <div className="space-y-4">
                <div className="text-xs text-zinc-400 leading-normal font-light">
                  Simulate luxury haircuts and elegant updos dynamically to complement your specific face shape:
                </div>

                <div className="space-y-2.5">
                  {HAIRSTYLES_ASSETS.map(hs => (
                    <button
                      key={hs.name}
                      onClick={() => setActiveHairstyle(hs.name)}
                      className={`w-full p-3 bg-zinc-950/60 hover:bg-zinc-950 border rounded-2xl flex items-center justify-between text-xs cursor-pointer ${activeHairstyle === hs.name ? 'border-[#D4AF37]' : 'border-zinc-850'}`}
                    >
                      <div className="text-left space-y-0.5 flex-1">
                        <span className="font-serif font-bold text-zinc-200 block">{hs.name}</span>
                        <span className="font-mono text-[9px] text-[#D4AF37] block uppercase">{hs.style}</span>
                        <p className="text-[10.5px] text-zinc-400 font-light leading-tight mt-0.5">{hs.desc}</p>
                      </div>

                      {activeHairstyle === hs.name && (
                        <Check className="w-4 h-4 text-[#D4AF37]" />
                      )}
                    </button>
                  ))}
                </div>
              </div>
            )}

          </div>

        </div>

      </div>

    </div>
  );
}
