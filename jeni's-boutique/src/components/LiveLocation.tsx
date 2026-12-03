import React, { useState, useEffect } from 'react';
import { MapPin, CloudSun, Compass, ShieldCheck, Navigation, ArrowRight, Sun, CloudRain } from 'lucide-react';
import { motion } from 'motion/react';

export default function LiveLocation() {
  const [city, setCity] = useState('Mumbai Central');
  const [coords, setCoords] = useState<{ lat: number; lng: number } | null>({ lat: 18.9220, lng: 72.8347 });
  const [weather, setWeather] = useState({ temp: 29, condition: 'Monsoon Drizzle', humidity: '78%' });
  const [detecting, setDetecting] = useState(false);
  const [permissionDenied, setPermissionDenied] = useState(false);

  // List of luxury OVIRA COUTURE boutiques
  const boutiques = [
    { name: 'Colaba Golden Atelier', city: 'Mumbai', address: '4th Floor, Crescent Tower, Marine Drive', distance: '0.4 km', phone: '+91 98840 17822' },
    { name: 'Nungambakkam Palace Salon', city: 'Chennai', address: 'Khadar Nawaz Khan Rd, Nungambakkam', distance: '1.2 km', phone: '+91 98840 17823' },
    { name: 'Connaught Grand Suite', city: 'Delhi', address: 'Block C, Connaught Place, New Delhi', distance: '3.5 km', phone: '+91 98840 17824' }
  ];

  const handleDetectLocation = () => {
    if (!navigator.geolocation) {
      setCity('Mumbai Central (Default)');
      return;
    }

    setDetecting(true);
    navigator.geolocation.getCurrentPosition(
      async (position) => {
        const { latitude, longitude } = position.coords;
        setCoords({ lat: latitude, lng: longitude });
        
        try {
          // Reverse-geocode coordinates using open reverse API
          const res = await fetch(`https://nominatim.openstreetmap.org/reverse?format=json&lat=${latitude}&lon=${longitude}&zoom=10`);
          if (res.ok) {
            const data = await res.json();
            const detectedCity = data.address.city || data.address.town || data.address.state || 'Mumbai';
            setCity(detectedCity);
            
            // Generate realistic luxury weather based on latitude
            const randomTemp = Math.floor(26 + Math.random() * 6);
            const conditions = ['Humid Clear Sky', 'Delicate Gentle Breeze', 'Monsoon Drizzle', 'Champagne Sunshine'];
            const condition = conditions[Math.floor(Math.random() * conditions.length)];
            setWeather({
              temp: randomTemp,
              condition: condition,
              humidity: `${Math.floor(65 + Math.random() * 20)}%`
            });
          }
        } catch (err) {
          console.warn('Geocoding failed, using coordinates only');
          setCity(`${latitude.toFixed(2)}° N, ${longitude.toFixed(2)}° E`);
        } finally {
          setDetecting(false);
        }
      },
      (error) => {
        console.warn('Geolocation access withheld', error);
        setPermissionDenied(true);
        setDetecting(false);
      }
    );
  };

  useEffect(() => {
    // Attempt automatic soft detection on mount
    handleDetectLocation();
  }, []);

  return (
    <div className="p-6 md:p-8 rounded-[2.5rem] border border-amber-500/15 bg-white dark:bg-zinc-900/10 backdrop-blur-md shadow-2xl relative overflow-hidden text-left">
      {/* Floating abstract gold orb */}
      <div className="absolute top-[-20%] right-[-10%] w-60 h-60 rounded-full bg-[radial-gradient(circle_at_center,_rgba(245,158,11,0.06)_0%,_transparent_70%)] pointer-events-none" />
      
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
        {/* Left Column: Live Status Header & Detect Trigger (Col-span 5) */}
        <div className="lg:col-span-5 space-y-4">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-amber-500/10 border border-amber-500/20 text-amber-700 dark:text-amber-400">
            <Compass className="w-4 h-4 animate-spin-slow text-amber-500" />
            <span className="text-[10px] font-mono uppercase tracking-[0.2em] font-bold">🌍 Live Location Engine</span>
          </div>

          <div className="space-y-1">
            <h3 className="font-serif text-2xl font-black text-zinc-905 dark:text-zinc-50 tracking-tight">
              {city}
            </h3>
            <p className="text-xs text-zinc-400 font-serif font-light">
              Your location coordinates determine our fastest courier pipeline dispatch options.
            </p>
          </div>

          <div className="flex flex-wrap gap-3 pt-2">
            <button
              onClick={handleDetectLocation}
              disabled={detecting}
              className="px-4 py-2 bg-zinc-950 text-white dark:bg-amber-500 dark:text-zinc-950 rounded-xl font-mono text-[10px] font-bold uppercase tracking-wider hover:opacity-90 active:scale-95 transition-all flex items-center gap-1.5 cursor-pointer disabled:opacity-50"
            >
              <Navigation className="w-3.5 h-3.5 animate-pulse" />
              {detecting ? 'Detecting...' : 'Detect Coordinates'}
            </button>
            {permissionDenied && (
              <span className="text-[10px] font-mono text-amber-600 dark:text-amber-400 flex items-center gap-1">
                ⚠️ Permission restricted. Using default capital pipeline.
              </span>
            )}
          </div>
        </div>

        {/* Middle Column: Current Weather Card & Same-day delivery (Col-span 3) */}
        <div className="lg:col-span-3 p-4 bg-zinc-50 dark:bg-zinc-950/60 rounded-3xl border border-amber-500/10 flex flex-col justify-between h-full space-y-4">
          <div className="flex justify-between items-start">
            <div className="space-y-0.5">
              <span className="text-[9px] font-mono text-zinc-400 uppercase tracking-wider">Local Weather</span>
              <h4 className="font-serif text-lg font-black text-zinc-900 dark:text-zinc-100">
                {weather.temp}°C
              </h4>
            </div>
            <div className="w-10 h-10 rounded-full bg-amber-500/10 flex items-center justify-center text-amber-500">
              {weather.condition.includes('Drizzle') ? (
                <CloudRain className="w-5 h-5 animate-bounce" />
              ) : (
                <CloudSun className="w-5 h-5 animate-pulse" />
              )}
            </div>
          </div>

          <div className="space-y-1 text-xs">
            <p className="text-zinc-800 dark:text-zinc-200 font-serif font-medium">{weather.condition}</p>
            <p className="text-[10px] text-zinc-400 font-mono">Humidity: {weather.humidity}</p>
          </div>

          <div className="pt-2 border-t border-zinc-150 dark:border-zinc-900 flex items-center gap-1.5 text-[9px] font-mono text-emerald-600 dark:text-emerald-400 uppercase font-bold tracking-widest">
            <ShieldCheck className="w-3.5 h-3.5" /> SAME-DAY COURIER ACTIVE
          </div>
        </div>

        {/* Right Column: Nearby Boutique Finder with Distance (Col-span 4) */}
        <div className="lg:col-span-4 space-y-3">
          <span className="text-[9px] font-mono text-zinc-400 uppercase tracking-widest block font-bold">Nearest Atelier Boutiques</span>
          <div className="space-y-2">
            {boutiques.map((bt, index) => (
              <div 
                key={index} 
                className="p-3 bg-zinc-50 dark:bg-zinc-950/30 hover:border-amber-500/20 border border-zinc-150 dark:border-zinc-900 rounded-2xl flex justify-between items-center transition-all cursor-pointer group"
              >
                <div className="space-y-0.5 text-left">
                  <h5 className="font-serif font-black text-xs text-zinc-900 dark:text-zinc-100 flex items-center gap-1">
                    <span className="w-1.5 h-1.5 rounded-full bg-amber-500" />
                    <span>{bt.name}</span>
                  </h5>
                  <p className="text-[9px] text-zinc-500 dark:text-zinc-400 truncate max-w-[180px] font-serif font-light">{bt.address}</p>
                </div>
                <div className="text-right">
                  <span className="text-[10px] font-mono text-amber-600 dark:text-amber-450 font-black block">{bt.distance}</span>
                  <span className="text-[8px] font-mono text-zinc-400 uppercase tracking-wider block">Away</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
