import React, { useRef, useState, useEffect } from 'react';
import { Camera, Sparkles, RefreshCw, Layers, CheckCircle, Shield, ShoppingBag, Gem, HelpCircle, Eye, Sliders, Volume2, VolumeX, Info, AlertCircle } from 'lucide-react';
import { AIStudioAnalysis, Product } from '../types';
import { motion, AnimatePresence } from 'motion/react';
import { FASHION_CATALOG } from '../data/fashionCatalog';
import { generatePersonalizedLooks } from '../utils/fashionEngine';
import {
  analyzeImageWithML,
  analyzeVideoFrameWithML,
  ensureVideoVisionModels,
  HumanVisionResult
} from '../utils/humanVisionDetector';

interface AICoutureStudioProps {
  onAddProductToCart: (product: Product, size: string, color: string) => void;
  isDarkMode: boolean;
}

export default function AICoutureStudio({ onAddProductToCart, isDarkMode }: AICoutureStudioProps) {
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const imgRef = useRef<HTMLImageElement | null>(null);
  const overlayCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const streamRef = useRef<MediaStream | null>(null);

  const [hasCameraAccess, setHasCameraAccess] = useState<boolean | null>(null);
  const [isCameraOn, setIsCameraOn] = useState(false);
  const [capturedImage, setCapturedImage] = useState<string | null>(null);
  const [isCameraLoading, setIsCameraLoading] = useState(false);
  const [isModelLoading, setIsModelLoading] = useState(false);
  const [faceDetected, setFaceDetected] = useState(false);
  const [validationError, setValidationError] = useState<string | null>(null);

  // Real-time lighting and ML biometric states
  const [lightingStatus, setLightingStatus] = useState<'analyzing' | 'perfect' | 'poor'>('analyzing');
  const [detectedBrightness, setDetectedBrightness] = useState<number | null>(null);
  const [estimatedTone, setEstimatedTone] = useState<string | null>(null);
  const [estimatedUndertone, setEstimatedUndertone] = useState<string | null>(null);
  const [estimatedFaceShape, setEstimatedFaceShape] = useState<string | null>(null);
  const [mlStatusMessage, setMlStatusMessage] = useState<string>('Position your face in front of the camera.');

  // Biometric details computed dynamically from MediaPipe ML vision models
  const [isHumanDetected, setIsHumanDetected] = useState(false);
  const [isFaceDetectedState, setIsFaceDetectedState] = useState(false);
  const [leftEyeDetected, setLeftEyeDetected] = useState(false);
  const [rightEyeDetected, setRightEyeDetected] = useState(false);
  const [noseDetected, setNoseDetected] = useState(false);
  const [mouthDetected, setMouthDetected] = useState(false);
  const [earsDetected, setEarsDetected] = useState(false);
  const [contourDetected, setContourDetected] = useState(false);
  const [confidenceScore, setConfidenceScore] = useState(0);

  const isLightingAcceptable = lightingStatus !== 'poor';
  const isAnalysisReady = isHumanDetected && isFaceDetectedState && confidenceScore >= 55 && isLightingAcceptable;

  // Auto-reset state when camera and snapshot are both inactive
  useEffect(() => {
    if (!isCameraOn && !capturedImage) {
      setFaceDetected(false);
      setLightingStatus('analyzing');
      setDetectedBrightness(null);
      setEstimatedTone(null);
      setEstimatedUndertone(null);
      setEstimatedFaceShape(null);
      setValidationError(null);
      setMlStatusMessage('Position your face in front of the camera.');

      // Reset ML vision metric variables
      setIsHumanDetected(false);
      setIsFaceDetectedState(false);
      setLeftEyeDetected(false);
      setRightEyeDetected(false);
      setNoseDetected(false);
      setMouthDetected(false);
      setEarsDetected(false);
      setContourDetected(false);
      setConfidenceScore(0);

      if (overlayCanvasRef.current) {
        const ctx = overlayCanvasRef.current.getContext('2d');
        ctx?.clearRect(0, 0, overlayCanvasRef.current.width, overlayCanvasRef.current.height);
      }
    }
  }, [isCameraOn, capturedImage]);

  // Manual configuration options as fallback/override
  const [selectedSkinTone, setSelectedSkinTone] = useState('Golden Olive');
  const [selectedFaceShape, setSelectedFaceShape] = useState('Oval');
  const [selectedBodyType, setSelectedBodyType] = useState('Hourglass');
  const [selectedOccasion, setSelectedOccasion] = useState('Wedding Gala');

  // NEW Advanced Parameter options
  const [selectedHairColor, setSelectedHairColor] = useState('Ravishing Obsidian');
  const [selectedEyeColor, setSelectedEyeColor] = useState('Deep Charcoal');
  const [selectedHeight, setSelectedHeight] = useState("Standard (5'4\" - 5'7\")");
  const [selectedAgeGroup, setSelectedAgeGroup] = useState('Millennial Icon');
  const [selectedAestheticMood, setSelectedAestheticMood] = useState('Silent Luxury Minimalist');
  const [selectedWeatherLocation, setSelectedWeatherLocation] = useState('Brisk Winter in New Delhi');
  const [selectedBudgetTier, setSelectedBudgetTier] = useState('Premium Designer');

  // Interactive control toggles for onboarding, guidance, and speech
  const [showOnboarding, setShowOnboarding] = useState(true);
  const [isVoiceOn, setIsVoiceOn] = useState(true);
  const [isTextGuidanceOn, setIsTextGuidanceOn] = useState(true);
  const [showAdvancedParams, setShowAdvancedParams] = useState(false);
  const [selectedLookIndex, setSelectedLookIndex] = useState(0);

  // Memory history system
  const [recentlySuggestedOutfits, setRecentlySuggestedOutfits] = useState<string[]>([]);

  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [analysisResult, setAnalysisResult] = useState<AIStudioAnalysis | null>(null);
  const [recommendedProductItems, setRecommendedProductItems] = useState<Product[]>([]);

  // List options
  const skinTones = ['Fair/Ivory', 'Peachy Warm', 'Golden Olive', 'Deep Bronze', 'Warm Espresso'];
  const faceShapes = ['Oval', 'Heart', 'Square', 'Round', 'Diamond'];
  const bodyTypes = ['Hourglass', 'Pear', 'Athletic/Rectangle', 'Apple', 'Inverted Triangle'];
  const occasions = ['Wedding Gala', 'Cocktail Soirée', 'Executive Summit', 'Casual Sunday Brunch', 'Festive Diwali Puja'];
  
  const hairColors = ['Ravishing Obsidian', 'Golden Caramel', 'Chestnut Brown', 'Ice Platinum', 'Cinnamon Copper'];
  const eyeColors = ['Deep Charcoal', 'Golden Hazel', 'Jade Green', 'Sapphire Blue', 'Velvet Amber'];
  const heights = ["Petite (< 5'3\")", "Standard (5'4\" - 5'7\")", "Tall (> 5'8\")"];
  const ageGroups = ['Gen-Z Visionary', 'Millennial Icon', 'Timeless Classicist'];
  const aestheticMoods = ['Royal & Avant-Garde', 'Silent Luxury Minimalist', 'Bohemian Dreamer', 'Sharp Executive', 'Cosmopolitan Chic'];
  const weatherLocations = ['Balmy Monsoon in Mumbai', 'Brisk Winter in New Delhi', 'Sunny Summer in Goa', 'Pleasant Autumn in Paris'];
  const budgetTiers = ['Affordable Luxury', 'Premium Designer', 'Haute Couture Bespoke'];

  const prevStatusRef = useRef<string>("");

  const announceStatusChange = (newStatus: string) => {
    if (prevStatusRef.current !== newStatus) {
      prevStatusRef.current = newStatus;
      speakMessage(newStatus);
    }
  };

  const applyVisionResult = (result: HumanVisionResult, isStaticImage: boolean) => {
    setDetectedBrightness(result.brightness);
    setLightingStatus(result.lightingStatus);
    setIsHumanDetected(result.humanDetected);
    setIsFaceDetectedState(result.faceDetected);
    setFaceDetected(result.faceDetected);
    setLeftEyeDetected(result.leftEyeDetected);
    setRightEyeDetected(result.rightEyeDetected);
    setNoseDetected(result.noseDetected);
    setMouthDetected(result.mouthDetected);
    setEarsDetected(result.earsDetected);
    setContourDetected(result.contourDetected);
    setConfidenceScore(result.confidenceScore);
    setMlStatusMessage(result.statusMessage);

    if (result.humanDetected && result.faceDetected) {
      setValidationError(null);
      if (result.estimatedSkinTone) {
        setEstimatedTone(result.estimatedSkinTone);
        setSelectedSkinTone(result.estimatedSkinTone);
      }
      if (result.estimatedUndertone) {
        setEstimatedUndertone(result.estimatedUndertone);
      }
      if (result.estimatedFaceShape) {
        setEstimatedFaceShape(result.estimatedFaceShape);
        setSelectedFaceShape(result.estimatedFaceShape);
      }
      announceStatusChange('Human detected. Face detected. Analysis ready.');
    } else {
      setEstimatedTone(null);
      setEstimatedUndertone(null);
      setEstimatedFaceShape(null);
      if (isStaticImage) {
        setValidationError(result.statusMessage);
      } else {
        setValidationError(null);
      }
      announceStatusChange(result.statusMessage);
    }
  };

  const analyzeImageFromSource = async (src: string) => {
    setIsModelLoading(true);
    try {
      const img = new Image();
      img.crossOrigin = 'anonymous';
      await new Promise<void>((resolve, reject) => {
        img.onload = () => resolve();
        img.onerror = () => reject(new Error('Image load failed'));
        img.src = src;
      });
      const result = await analyzeImageWithML(img, overlayCanvasRef.current);
      applyVisionResult(result, true);
    } catch (err) {
      console.warn('ML image analysis failed:', err);
      setIsHumanDetected(false);
      setIsFaceDetectedState(false);
      setConfidenceScore(0);
      setValidationError('Could not process image. Please upload a clear portrait photo.');
    } finally {
      setIsModelLoading(false);
    }
  };

  const speakMessage = (text: string) => {
    if (isVoiceOn && typeof window !== 'undefined' && window.speechSynthesis) {
      window.speechSynthesis.cancel();
      const utterance = new SpeechSynthesisUtterance(text);
      utterance.rate = 0.95;
      window.speechSynthesis.speak(utterance);
    }
  };

  // Start Webcam
  const startCamera = async () => {
    setIsCameraLoading(true);
    setFaceDetected(false);
    setLightingStatus('analyzing');
    setValidationError(null);
    try {
      if (streamRef.current) {
        streamRef.current.getTracks().forEach((track) => track.stop());
      }
      const stream = await navigator.mediaDevices.getUserMedia({
        video: {
          width: { ideal: 640 },
          height: { ideal: 480 },
          facingMode: "user"
        }
      });
      streamRef.current = stream;
      setHasCameraAccess(true);
      setIsCameraOn(true);
      setCapturedImage(null);
    } catch (err) {
      console.warn('Webcam permission withheld or device unavailable.', err);
      setHasCameraAccess(false);
      setIsCameraOn(false);
    } finally {
      setIsCameraLoading(false);
    }
  };

  // Safe Stream Binding and Real-Time MediaPipe ML Frame Analysis
  useEffect(() => {
    let active = true;
    let timerId: ReturnType<typeof setTimeout> | null = null;

    if (isCameraOn && videoRef.current && streamRef.current) {
      videoRef.current.srcObject = streamRef.current;
      videoRef.current.play().catch(e => console.log("Video playback interrupted:", e));

      setIsModelLoading(true);
      ensureVideoVisionModels()
        .then(() => {
          if (!active) return;
          setIsModelLoading(false);

          const loop = async () => {
            if (!active) return;
            if (videoRef.current && !videoRef.current.paused && !videoRef.current.ended) {
              try {
                const res = await analyzeVideoFrameWithML(videoRef.current, overlayCanvasRef.current);
                if (res && active) {
                  applyVisionResult(res, false);
                }
              } catch (e) {
                console.warn('MediaPipe frame inference error:', e);
              }
            }
            if (active) {
              timerId = setTimeout(loop, 180);
            }
          };

          loop();
        })
        .catch((err) => {
          console.warn('Failed to initialize MediaPipe models:', err);
          if (active) {
            setIsModelLoading(false);
            setMlStatusMessage('Vision engine failed to initialize. Please refresh or upload a photo.');
          }
        });

      return () => {
        active = false;
        if (timerId) clearTimeout(timerId);
      };
    } else {
      setIsModelLoading(false);
    }
  }, [isCameraOn]);

  // Analyze captured/uploaded snapshot image automatically when camera is off
  useEffect(() => {
    if (capturedImage && !isCameraOn) {
      analyzeImageFromSource(capturedImage);
    }
  }, [capturedImage, isCameraOn]);

  // Stop Webcam
  const stopCamera = () => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((track) => track.stop());
      streamRef.current = null;
    }
    setIsCameraOn(false);
  };

  // Capture Image Snapshot
  const captureSnapshot = () => {
    if (videoRef.current) {
      const canvas = document.createElement('canvas');
      canvas.width = videoRef.current.videoWidth || 640;
      canvas.height = videoRef.current.videoHeight || 480;
      const ctx = canvas.getContext('2d');
      if (ctx) {
        ctx.drawImage(videoRef.current, 0, 0, canvas.width, canvas.height);
        const dataUrl = canvas.toDataURL('image/jpeg');
        setCapturedImage(dataUrl);
        setValidationError(null);
        speakMessage("Capturing your signature elegance.");
        stopCamera();
      }
    }
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        const base64Str = reader.result as string;
        setCapturedImage(base64Str);
        setValidationError(null);
        speakMessage("Uploaded your elegance profile. Ready to analyze style.");
      };
      reader.readAsDataURL(file);
    }
  };

  // Submit for Real Server-Side Gemini Analysis
  const runCoutureAnalysis = async () => {
    setIsAnalyzing(true);
    setAnalysisResult(null);
    setValidationError(null); // Clear previous validation errors
    setRecommendedProductItems([]);
    setSelectedLookIndex(0);

    let activeImage = capturedImage;

    // Auto-capture snapshot if live camera is active and ML human/face detection passed
    if (!activeImage && isCameraOn && videoRef.current && isAnalysisReady) {
      const canvas = document.createElement('canvas');
      canvas.width = videoRef.current.videoWidth || 640;
      canvas.height = videoRef.current.videoHeight || 480;
      const ctx = canvas.getContext('2d');
      if (ctx) {
        ctx.drawImage(videoRef.current, 0, 0, canvas.width, canvas.height);
        activeImage = canvas.toDataURL('image/jpeg', 0.92);
        setCapturedImage(activeImage);
        stopCamera();
      }
    }

    if (!activeImage) {
      const customErr = "No human face detected. Please stand in front of the camera.";
      setValidationError(customErr);
      speakMessage(customErr);
      setIsAnalyzing(false);
      return;
    }

    // Enforce real ML facial feature validation (Eyes, Nose, Ears, Mouth, Contour)
    if (!isHumanDetected || !isFaceDetectedState || confidenceScore < 55) {
      let customErr = "🔒 Analysis Locked. Please position your face clearly in frame.";
      if (!isHumanDetected) {
        customErr = "❌ No Human Detected. Please position your face in front of the camera.";
      } else if (!isFaceDetectedState) {
        customErr = "❌ Face Not Detected. Eyes, nose, ears, and mouth must be visible.";
      }
      setValidationError(customErr);
      speakMessage(customErr);
      setIsAnalyzing(false);
      return;
    }

    if (!isLightingAcceptable) {
      const customErr = "Improve lighting. Please move to a brighter area.";
      setValidationError(customErr);
      speakMessage(customErr);
      setIsAnalyzing(false);
      return;
    }

    speakMessage("Preparing your personalized fashion experience. Elevating lookbook coordinates.");

    // Prepare payload
    const payload = {
      skinTone: selectedSkinTone,
      faceShape: selectedFaceShape,
      bodyType: selectedBodyType,
      occasion: selectedOccasion,
      capturedImage: activeImage ? 'Included' : 'None',
      base64Image: activeImage, // Send actual image
      lightingStatus: lightingStatus,
      detectedBrightness: detectedBrightness,
      estimatedTone: estimatedTone || selectedSkinTone,
      estimatedUndertone: estimatedUndertone || 'Luminous',
      hairColor: selectedHairColor,
      eyeColor: selectedEyeColor,
      height: selectedHeight,
      ageGroup: selectedAgeGroup,
      aestheticMood: selectedAestheticMood,
      weatherLocation: selectedWeatherLocation,
      budgetTier: selectedBudgetTier,
      recentlySuggestedOutfits: recentlySuggestedOutfits
    };

    try {
      const res = await fetch('/api/ai/studio-analysis', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });

      if (!res.ok) {
        const errorData = await res.json().catch(() => ({}));
        throw new Error(errorData.error || 'The couture server encountered a validation error.');
      }
      
      const data = await res.json();
      
      const analysisData = data.analysis;
      const completeAnalysis: AIStudioAnalysis = {
        ...analysisData,
        accessories: {
          watch: 'Cartier Tank watch in 18K gold casing.',
          sandals: 'Premium strappy velvet sandals.',
          heels: 'Elegant champagne gold stiletto heels.',
          jewelry: 'Fine gold-plated temple jewelry wrist bands.',
          ...analysisData.accessories
        },
        makeupShades: {
          nailColors: 'Glazed ivory pearl tips.',
          ...analysisData.makeupShades
        },
        hairstyles: analysisData.hairstyles || 'Elegantly cascading vintage Hollywood waves.'
      };

      // Set new analysis results
      setAnalysisResult(completeAnalysis);

      // Track suggested outfits for memory
      if (completeAnalysis.looks && completeAnalysis.looks.length > 0) {
        const outfitNames = completeAnalysis.looks.map(l => l.outfit.split(' by ')[0]);
        setRecentlySuggestedOutfits(prev => [...new Set([...prev, ...outfitNames])].slice(-40));
      }

      // Match products based on recommendation keywords
      const outfitKeywords = completeAnalysis.suggestedOutfits || [];
      const match = FASHION_CATALOG.filter((prod) => {
        const titleMatch = outfitKeywords.some((keyword: string) => 
          prod.name.toLowerCase().includes(keyword.toLowerCase()) ||
          prod.collection.toLowerCase().includes(keyword.toLowerCase()) ||
          prod.description.toLowerCase().includes(keyword.toLowerCase())
        );
        // Fallback: match by occasion similarity
        const occasionMatch = selectedOccasion.toLowerCase().includes('wedding') && prod.collection === 'Wedding collections' ||
          selectedOccasion.toLowerCase().includes('brunch') && prod.collection === 'Casual wear' ||
          selectedOccasion.toLowerCase().includes('cocktail') && prod.collection === 'Evening gowns' ||
          selectedOccasion.toLowerCase().includes('executive') && prod.collection === 'Office wear' ||
          selectedOccasion.toLowerCase().includes('diwali') && prod.collection === 'Festival collections';

        return titleMatch || occasionMatch;
      });

      // Show up to 3 matched products or fallback products
      setRecommendedProductItems(match.length > 0 ? match.slice(0, 3) : FASHION_CATALOG.slice(0, 3));
      speakMessage("Bespoke lookbook compiled beautifully.");

    } catch (err: any) {
      const errMsg = err.message || '';
      console.warn('Real LLM failed or validation error:', errMsg);

      if (errMsg.toLowerCase().includes('person') || errMsg.toLowerCase().includes('detected') || errMsg.toLowerCase().includes('image') || errMsg.toLowerCase().includes('photo') || errMsg.toLowerCase().includes('clear')) {
        setValidationError(errMsg);
        speakMessage(errMsg);
        return;
      }
      
      // Generate 10 fully customized looks on the fly!
      const generatedLooks = generatePersonalizedLooks({
        skinTone: estimatedTone || selectedSkinTone,
        faceShape: selectedFaceShape,
        bodyType: selectedBodyType,
        occasion: selectedOccasion,
        hairColor: selectedHairColor,
        eyeColor: selectedEyeColor,
        height: selectedHeight,
        ageGroup: selectedAgeGroup,
        aestheticMood: selectedAestheticMood,
        weatherLocation: selectedWeatherLocation,
        budgetTier: selectedBudgetTier,
        recentlySuggestedOutfits: recentlySuggestedOutfits
      });

      const primaryLook = generatedLooks[0];

      // Local premium backup analysis
      const localResult: AIStudioAnalysis = {
        skinTone: selectedSkinTone,
        faceShape: selectedFaceShape,
        bodyType: selectedBodyType,
        recommendedColors: primaryLook.colorPalette,
        colorPhilosophy: primaryLook.colorExplanation,
        suggestedOutfits: generatedLooks.map(look => look.outfit.split(' by ')[0]),
        accessories: {
          handbag: primaryLook.accessories.handbag,
          footwear: primaryLook.accessories.footwear,
          earrings: primaryLook.accessories.earrings,
          necklace: primaryLook.accessories.necklace,
          bangles: primaryLook.accessories.bangles || 'Filigree gold cuffs',
          bracelet: primaryLook.accessories.bracelet || 'Sleek link chain',
          ring: primaryLook.accessories.ring || 'Classic halo pearl ring',
          watch: 'Cartier Baignoire watch with a 18K rose gold bead-set dial.',
          sandals: 'Satin strappy sandals with hand-woven gold borders.',
          heels: 'Manolo Blahnik champagne silk pump heels.',
          jewelry: 'Matching tanzanite temple-carved gold wrist cuffs.'
        },
        makeupShades: {
          lipstick: primaryLook.makeup.lipstick,
          blush: primaryLook.makeup.blush,
          eyeshadow: primaryLook.makeup.eyeshadow,
          nailColors: primaryLook.makeup.nailColors
        },
        hairstyles: primaryLook.hairstyle,
        looks: generatedLooks
      };

      setAnalysisResult(localResult);

      // Track suggested outfits for memory
      const outfitNames = generatedLooks.map(l => l.outfit.split(' by ')[0]);
      setRecentlySuggestedOutfits(prev => [...new Set([...prev, ...outfitNames])].slice(-40));

      // Match products based on catalog
      const matchedCatalog = FASHION_CATALOG.filter(prod => {
        return generatedLooks.some(l => l.outfit.toLowerCase().includes(prod.name.toLowerCase())) ||
               (selectedOccasion.toLowerCase().includes('wedding') && prod.collection === 'Wedding collections') ||
               (selectedOccasion.toLowerCase().includes('brunch') && prod.collection === 'Casual wear') ||
               (selectedOccasion.toLowerCase().includes('cocktail') && prod.collection === 'Evening gowns');
      });

      setRecommendedProductItems(matchedCatalog.length > 0 ? matchedCatalog.slice(0, 3) : FASHION_CATALOG.slice(0, 3));
      speakMessage("Couture recommendations generated locally with true color science parameters.");
    } finally {
      setIsAnalyzing(false);
    }
  };

  useEffect(() => {
    return () => {
      if (streamRef.current) {
        streamRef.current.getTracks().forEach((track) => track.stop());
      }
    };
  }, []);

  // Compute active look coordinates at component level for pristine JSX parsing and zero IIFE nesting issues
  const activeLook = (analysisResult?.looks && analysisResult.looks[selectedLookIndex]) 
    ? analysisResult.looks[selectedLookIndex] 
    : null;

  const displayOutfit = activeLook ? activeLook.outfit : (analysisResult?.suggestedOutfits?.[selectedLookIndex] || analysisResult?.suggestedOutfits?.[0] || 'Luxury Ensemble');
  const displayColors = activeLook ? activeLook.colorPalette : (analysisResult?.recommendedColors || []);
  const displayPhilosophy = activeLook ? activeLook.colorExplanation : analysisResult?.colorPhilosophy;
  const displayAccessories = activeLook ? activeLook.accessories : analysisResult?.accessories;
  const displayMakeup = activeLook ? {
    lipstick: activeLook.makeup.lipstick,
    blush: activeLook.makeup.blush,
    eyeshadow: activeLook.makeup.eyeshadow,
    nailColors: activeLook.makeup.nailColors
  } : analysisResult?.makeupShades;
  const displayHairstyle = activeLook ? activeLook.hairstyle : analysisResult?.hairstyles;
  const displayMatchScore = activeLook ? activeLook.matchScore : (100 - selectedLookIndex * 2);
  const displayReasoning = activeLook ? activeLook.reasoning : "Curated coordinate calibrated meticulously for skin depth contrast, undertone lighting, and event theme.";

  return (
    <div className="w-full max-w-7xl mx-auto space-y-8 py-4">
      
      {/* Visual Header with Luxury Controls Strip */}
      <div className="flex flex-col md:flex-row justify-between items-center gap-4 pb-4 border-b border-zinc-200 dark:border-zinc-800">
        <div className="text-left space-y-1">
          <span className="text-[10px] uppercase font-mono tracking-[0.3em] text-amber-600 dark:text-amber-450 block font-semibold">
            L'Atelier d'Analyse Intelligente
          </span>
          <h2 className="font-serif text-3xl font-bold tracking-tight text-zinc-950 dark:text-zinc-50">
            AI Fashion Studio
          </h2>
          <p className="text-xs text-zinc-550 dark:text-zinc-400 max-w-lg leading-relaxed font-light">
            Calibrate biometric markers and receive customized Dior, Chanel & Vogue-inspired haute couture suggestions.
          </p>
        </div>

        {/* VOICE CONCIERGE & GUIDANCE SWITCHES (Luxury Panel) */}
        <div className="flex flex-wrap items-center gap-2 bg-zinc-50 dark:bg-zinc-950 p-2 rounded-2xl border border-zinc-200 dark:border-zinc-800">
          {/* Voice concierge button */}
          <button
            onClick={() => {
              const newState = !isVoiceOn;
              setIsVoiceOn(newState);
              if (newState) {
                speakMessage("Maison concierge active. Bonjour, how may I assist you today?");
              }
            }}
            className={`px-3 py-1.5 rounded-xl text-[10px] font-mono font-bold uppercase flex items-center gap-1.5 transition-all cursor-pointer ${
              isVoiceOn
                ? 'bg-amber-500 text-zinc-950 shadow-md'
                : 'bg-zinc-200 dark:bg-zinc-900 text-zinc-550'
            }`}
            title="Toggle Voice Assistance"
          >
            {isVoiceOn ? <Volume2 className="w-3.5 h-3.5" /> : <VolumeX className="w-3.5 h-3.5" />}
            <span>Voice Assistant: {isVoiceOn ? 'ON' : 'OFF'}</span>
          </button>

          {/* Text Guidance button */}
          <button
            onClick={() => setIsTextGuidanceOn(!isTextGuidanceOn)}
            className={`px-3 py-1.5 rounded-xl text-[10px] font-mono font-bold uppercase flex items-center gap-1.5 transition-all cursor-pointer ${
              isTextGuidanceOn
                ? 'bg-zinc-900 text-white dark:bg-zinc-100 dark:text-zinc-950'
                : 'bg-zinc-200 dark:bg-zinc-900 text-zinc-550'
            }`}
          >
            <HelpCircle className="w-3.5 h-3.5" />
            <span>Guides: {isTextGuidanceOn ? 'ON' : 'OFF'}</span>
          </button>

          {/* Onboarding Restart button */}
          <button
            onClick={() => {
              setShowOnboarding(true);
              speakMessage("Opening our Maison Studio guidance tour.");
            }}
            className="px-3 py-1.5 bg-zinc-100 dark:bg-zinc-900 text-zinc-650 dark:text-zinc-300 rounded-xl text-[10px] font-mono hover:opacity-85 active:scale-95 transition-all cursor-pointer border border-zinc-200/50 dark:border-zinc-800/50"
          >
            Show Onboarding
          </button>
        </div>
      </div>

      {/* LUXURY ONBOARDING / TEXT GUIDANCE TOUR PANELS */}
      <AnimatePresence>
        {showOnboarding && (
          <motion.div
            initial={{ opacity: 0, y: -12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -12 }}
            className="p-6 rounded-3xl bg-[#FCFAF7] dark:bg-zinc-950 border border-amber-500/20 text-left space-y-4 relative overflow-hidden shadow-md"
          >
            {/* Gold atmospheric circles */}
            <div className="absolute top-0 right-0 w-32 h-32 bg-amber-500/5 rounded-full blur-2xl pointer-events-none" />
            
            <div className="flex justify-between items-start gap-4">
              <div className="space-y-1">
                <span className="text-[10px] font-mono tracking-widest text-amber-600 dark:text-amber-450 uppercase font-bold flex items-center gap-1">
                  <Sparkles className="w-3.5 h-3.5" /> Maison Élysée Studio Guide
                </span>
                <h3 className="font-serif text-lg font-black text-zinc-900 dark:text-zinc-100">
                  Welcome to Your Bespoke AI Styling Experience
                </h3>
              </div>
              <button
                onClick={() => {
                  setShowOnboarding(false);
                  speakMessage("Excellent. Let's begin customizing your wardrobe looks.");
                }}
                className="text-xs font-mono px-3 py-1.5 bg-zinc-950 text-white dark:bg-zinc-100 dark:text-zinc-950 rounded-xl hover:opacity-90 active:scale-95 transition-all cursor-pointer font-bold"
              >
                Dismiss Guide
              </button>
            </div>

            <p className="text-xs text-zinc-600 dark:text-zinc-300 font-serif leading-relaxed max-w-4xl">
              Our fashion consultant engine acts as a luxury curatorial board. To analyze your physical metrics:
              first, enable the **Live Feed Camera** to scan localized color contrasts and calculate skin tones. Or, refine the manual dropdown controllers like body shape and hairstyle to guide the curation. We execute **color science rules** to coordinate precisely ten looks with matching shoes, handbags, makeup, and designer labels.
            </p>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 pt-2">
              <div className="p-3 bg-white dark:bg-zinc-900 rounded-2xl border border-zinc-150 dark:border-zinc-800 space-y-1">
                <h4 className="font-serif font-bold text-xs text-amber-700 dark:text-amber-400">1. Real Biometric Sensing</h4>
                <p className="text-[11px] text-zinc-500 leading-normal">Our center-pixel analysis maps highlights and undertone levels. For best precision, operate in clear daylight.</p>
              </div>
              <div className="p-3 bg-white dark:bg-zinc-900 rounded-2xl border border-zinc-150 dark:border-zinc-800 space-y-1">
                <h4 className="font-serif font-bold text-xs text-amber-700 dark:text-amber-400">2. True Color Matching</h4>
                <p className="text-[11px] text-zinc-500 leading-normal">Warm complexions match Olive, Mustard Gold, and Burgundy, while Cool tones match Sapphire, Lavender, and Platinum Silver.</p>
              </div>
              <div className="p-3 bg-white dark:bg-zinc-900 rounded-2xl border border-zinc-150 dark:border-zinc-800 space-y-1">
                <h4 className="font-serif font-bold text-xs text-amber-700 dark:text-amber-400">3. Match Score & Coordinates</h4>
                <p className="text-[11px] text-zinc-500 leading-normal">We calculate a strict AI Confidence Match Score for each ensemble and supply detailed fine jeweler chokers and watch picks.</p>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        
        {/* Left Interactive Column (Camera + Settings) */}
        <div className="lg:col-span-5 space-y-6">
          <div className="p-6 rounded-3xl border border-zinc-200/80 dark:border-zinc-850 bg-white dark:bg-zinc-900/40 backdrop-blur-md shadow-lg space-y-6">
            
            <h3 className="font-serif font-bold text-lg text-zinc-900 dark:text-zinc-100 flex items-center gap-2">
              <Camera className="w-5 h-5 text-amber-500" />
              <span>Studio Capture</span>
            </h3>

            {/* Webcam / Snapshot Canvas */}
            <div className="relative w-full aspect-square rounded-2xl bg-zinc-100 dark:bg-zinc-950 border-2 border-dashed border-zinc-200 dark:border-zinc-800 overflow-hidden flex flex-col items-center justify-center">
              {isCameraLoading ? (
                <div className="p-8 text-center space-y-4">
                  <div className="relative w-14 h-14 rounded-full border border-amber-500/20 flex items-center justify-center mx-auto">
                    <RefreshCw className="w-6 h-6 text-amber-500 animate-spin" />
                  </div>
                  <p className="text-[10px] font-mono text-zinc-400 uppercase tracking-widest animate-pulse">
                    ✦ REQUESTING SECURE MEDIA TOKEN...
                  </p>
                </div>
              ) : isCameraOn ? (
                <>
                  <video
                    ref={videoRef}
                    autoPlay
                    playsInline
                    muted
                    className="w-full h-full object-cover scale-x-[-1]"
                  />
                  {/* Real-time MediaPipe 478-Point Face Mesh Overlay */}
                  <canvas
                    ref={overlayCanvasRef}
                    className="absolute inset-0 w-full h-full object-cover scale-x-[-1] pointer-events-none z-15"
                  />
                  {isModelLoading ? (
                    <div className="absolute bottom-3 left-1/2 -translate-x-1/2 px-3 py-1.5 rounded-full bg-zinc-950/80 text-amber-400 text-[10px] font-mono uppercase tracking-wider flex items-center gap-1.5 z-20 whitespace-nowrap">
                      <RefreshCw className="w-3 h-3 animate-spin" /> Loading ML Vision Models...
                    </div>
                  ) : !isFaceDetectedState && (
                    <div className="absolute bottom-3 left-1/2 -translate-x-1/2 px-3 py-1.5 rounded-full bg-red-950/85 border border-red-500/40 text-red-200 text-[10px] font-mono uppercase tracking-wider z-20 whitespace-nowrap">
                      ❌ No Human Detected • 🔒 Analysis Locked
                    </div>
                  )}
                </>
              ) : capturedImage ? (
                <div className="relative w-full h-full">
                  <img
                    ref={imgRef}
                    src={capturedImage}
                    alt="Captured Profile"
                    className="w-full h-full object-cover"
                    referrerPolicy="no-referrer"
                  />
                  <canvas
                    ref={overlayCanvasRef}
                    className="absolute inset-0 w-full h-full object-cover pointer-events-none z-15"
                  />
                  {!isModelLoading && !isFaceDetectedState && (
                    <div className="absolute bottom-3 left-1/2 -translate-x-1/2 px-3 py-1.5 rounded-full bg-red-950/85 border border-red-500/40 text-red-200 text-[10px] font-mono uppercase tracking-wider z-20 whitespace-nowrap">
                      ❌ No Human Face Detected
                    </div>
                  )}
                </div>
              ) : (
                <div className="p-8 text-center space-y-4">
                  <div className="w-16 h-16 rounded-full bg-amber-500/10 flex items-center justify-center mx-auto">
                    <Camera className="w-8 h-8 text-amber-600" />
                  </div>
                  <div className="space-y-1">
                    <p className="text-xs font-bold text-zinc-800 dark:text-zinc-300">Live Camera Stream</p>
                    <p className="text-[10px] text-zinc-500 leading-normal px-4">
                      Enable your web camera to analyze localized lighting, skin tone depth, and hair reflections in real-time.
                    </p>
                  </div>
                </div>
              )}

              {/* Absolute status indicators */}
              {isCameraOn && !isCameraLoading && (
                <div className="absolute top-4 left-4 px-3 py-1 bg-rose-500 text-white rounded-full text-[9px] font-mono tracking-widest uppercase animate-pulse z-20">
                  ● Live Feed
                </div>
              )}

              {capturedImage && (
                <div className="absolute top-4 left-4 px-3 py-1 bg-emerald-500 text-white rounded-full text-[9px] font-mono tracking-widest uppercase flex items-center gap-1 z-20">
                  <CheckCircle className="w-3 h-3" /> Snapshot Captured
                </div>
              )}
            </div>

            {/* REAL-TIME ML VISION DIAGNOSTIC HUD & LIVE CAMERA GUIDANCE CHECKLIST */}
            {(isCameraOn || capturedImage) && (
              <div className="space-y-4 p-4 rounded-2xl bg-zinc-50 dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 text-left">
                {/* Camera Guidance Status Block */}
                <div className="space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="text-[10px] font-mono uppercase text-zinc-400 block font-bold">ML Vision Guidance</span>
                    <span className="text-[9px] font-mono text-amber-600 dark:text-amber-400 font-bold">
                      {isModelLoading ? 'Loading MediaPipe...' : 'MediaPipe BlazeFace + Mesh'}
                    </span>
                  </div>
                  <div className="space-y-3 text-xs">
                    {/* Human Detection */}
                    <div className="flex items-center gap-2">
                      <span className={isHumanDetected ? "w-2 h-2 rounded-full bg-emerald-500 animate-pulse" : "w-2 h-2 rounded-full bg-red-500 animate-pulse"}></span>
                      <span className="font-mono text-[11px] text-zinc-400">Human Presence:</span>
                      <span className={isHumanDetected ? "text-emerald-600 dark:text-emerald-400 font-bold" : "text-red-500 font-mono font-bold"}>
                        {isHumanDetected ? "✓ Human Detected" : "❌ No Human Detected"}
                      </span>
                    </div>

                    {/* Face Detection Validation Checklist */}
                    <div className="pl-3.5 space-y-1.5 border-l-2 border-zinc-200 dark:border-zinc-800">
                      <div className="flex items-center gap-1.5 text-[11px]">
                        <span className={isFaceDetectedState ? "text-emerald-500 font-bold" : "text-red-500 font-bold"}>
                          {isFaceDetectedState ? "✓" : "❌"}
                        </span>
                        <span className="text-zinc-500 font-medium">Face Detection:</span>
                        <span className={isFaceDetectedState ? "text-emerald-600 dark:text-emerald-400 font-bold" : "text-red-500 font-bold"}>
                          {isFaceDetectedState ? "✓ Face Detected" : "❌ Face Not Detected"}
                        </span>
                      </div>
                      <div className="grid grid-cols-2 gap-x-2 gap-y-1 text-[10px] font-mono pl-3 text-zinc-500 dark:text-zinc-400">
                        <div className="flex items-center gap-1">
                          <span className={leftEyeDetected ? "text-emerald-500 font-bold" : "text-zinc-400 dark:text-zinc-600"}>{leftEyeDetected ? "✓" : "○"}</span>
                          <span>Left Eye</span>
                        </div>
                        <div className="flex items-center gap-1">
                          <span className={rightEyeDetected ? "text-emerald-500 font-bold" : "text-zinc-400 dark:text-zinc-600"}>{rightEyeDetected ? "✓" : "○"}</span>
                          <span>Right Eye</span>
                        </div>
                        <div className="flex items-center gap-1">
                          <span className={noseDetected ? "text-emerald-500 font-bold" : "text-zinc-400 dark:text-zinc-600"}>{noseDetected ? "✓" : "○"}</span>
                          <span>Nose</span>
                        </div>
                        <div className="flex items-center gap-1">
                          <span className={mouthDetected ? "text-emerald-500 font-bold" : "text-zinc-400 dark:text-zinc-600"}>{mouthDetected ? "✓" : "○"}</span>
                          <span>Mouth</span>
                        </div>
                        <div className="flex items-center gap-1">
                          <span className={earsDetected ? "text-emerald-500 font-bold" : "text-zinc-400 dark:text-zinc-600"}>{earsDetected ? "✓" : "○"}</span>
                          <span>Ears</span>
                        </div>
                        <div className="flex items-center gap-1">
                          <span className={contourDetected ? "text-emerald-500 font-bold" : "text-zinc-400 dark:text-zinc-600"}>{contourDetected ? "✓" : "○"}</span>
                          <span>Facial Contour</span>
                        </div>
                      </div>
                    </div>

                    {/* Lighting */}
                    <div className="flex items-center gap-2 pt-1.5 border-t border-zinc-200/50 dark:border-zinc-800/50">
                      <span className={isLightingAcceptable ? "w-2 h-2 rounded-full bg-emerald-500 animate-pulse" : "w-2 h-2 rounded-full bg-red-500 animate-pulse"}></span>
                      <span className="font-mono text-[11px] text-zinc-400">Lighting:</span>
                      <span className={isLightingAcceptable ? "text-emerald-600 dark:text-emerald-400 font-bold" : "text-red-500 font-mono font-bold"}>
                        {lightingStatus === 'analyzing' ? 'Checking...' : isLightingAcceptable ? "Acceptable" : "Improve lighting."}
                      </span>
                    </div>

                    {/* Analysis Lock status */}
                    <div className="flex items-center gap-2">
                      <span className={isAnalysisReady ? "w-2 h-2 rounded-full bg-emerald-500 animate-pulse" : "w-2 h-2 rounded-full bg-red-500 animate-pulse"}></span>
                      <span className="font-mono text-[11px] text-zinc-400">Analysis:</span>
                      <span className={isAnalysisReady ? "text-emerald-600 dark:text-emerald-400 font-bold" : "text-red-500 font-semibold"}>
                        {isAnalysisReady ? "✓ Analysis Ready" : "🔒 Analysis Locked"}
                      </span>
                    </div>
                  </div>
                </div>

                {/* 6-Step ML Vision Flow Pipeline */}
                <div className="space-y-2 border-t border-zinc-200 dark:border-zinc-800 pt-3">
                  <span className="text-[10px] font-mono uppercase text-zinc-400 block font-bold">ML Verification Pipeline</span>
                  <div className="space-y-1.5 font-mono text-[11px]">
                    {[
                      { num: 1, name: "Detect Human Subject", status: isHumanDetected ? 'success' : 'failed' },
                      { num: 2, name: "Detect Face (BlazeFace ML)", status: isFaceDetectedState ? 'success' : 'failed' },
                      { num: 3, name: "Verify Eyes, Nose, Ears & Mouth", status: (leftEyeDetected && rightEyeDetected && noseDetected && mouthDetected && earsDetected) ? 'success' : 'locked' },
                      { num: 4, name: "Verify Facial Contour (478 Mesh)", status: contourDetected ? 'success' : 'locked' },
                      { num: 5, name: "Analyze Face Shape & Skin Tone", status: isAnalysisReady ? 'success' : 'locked' },
                      { num: 6, name: "Generate Personalized Outfits", status: (isAnalysisReady && analysisResult) ? 'success' : 'locked' }
                    ].map((step) => (
                      <div key={step.num} className="flex items-center justify-between py-0.5 border-b border-zinc-150/50 dark:border-zinc-850/30 last:border-0">
                        <div className="flex items-center gap-2">
                          <span className={`w-4 h-4 rounded-full flex items-center justify-center text-[9px] font-bold ${
                            step.status === 'success' 
                              ? 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400' 
                              : step.status === 'failed' 
                                ? 'bg-red-500/10 text-red-600 dark:text-red-400' 
                                : 'bg-zinc-100 dark:bg-zinc-800 text-zinc-400'
                          }`}>
                            {step.num}
                          </span>
                          <span className={step.status === 'success' ? 'text-zinc-800 dark:text-zinc-200' : step.status === 'failed' ? 'text-red-600 dark:text-red-400 font-semibold' : 'text-zinc-400'}>
                            {step.name}
                          </span>
                        </div>
                        <span className={`text-[9px] px-1.5 py-0.5 rounded font-bold uppercase tracking-wider ${
                          step.status === 'success' 
                            ? 'bg-emerald-100 dark:bg-emerald-950/40 text-emerald-600 dark:text-emerald-400' 
                            : step.status === 'failed' 
                              ? 'bg-red-100 dark:bg-red-950/40 text-red-600 dark:text-red-400 animate-pulse' 
                              : 'bg-zinc-100 dark:bg-zinc-800 text-zinc-400'
                        }`}>
                          {step.status === 'success' ? 'Passed' : step.status === 'failed' ? 'Waiting' : 'Locked'}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Confidence Meter HUD (Never display scores unless a real human face has been detected) */}
                <div className="border-t border-zinc-200 dark:border-zinc-800 pt-3 space-y-1.5">
                  <div className="flex justify-between items-center text-[10px] font-mono">
                    <span className="text-zinc-400 font-bold">ML Face Confidence</span>
                    {isFaceDetectedState ? (
                      <span className="text-emerald-500 font-bold">
                        {confidenceScore}% • READY
                      </span>
                    ) : (
                      <span className="text-red-500 font-bold animate-pulse">
                        LOCKED • NO FACE DETECTED
                      </span>
                    )}
                  </div>
                  <div className="w-full h-2 bg-zinc-200 dark:bg-zinc-800 rounded-full overflow-hidden">
                    <div 
                      className={`h-full transition-all duration-500 ${
                        isFaceDetectedState 
                          ? "bg-gradient-to-r from-emerald-500 to-teal-400" 
                          : "bg-red-500"
                      }`}
                      style={{ width: isFaceDetectedState ? `${confidenceScore}%` : '0%' }}
                    />
                  </div>
                </div>

                {/* Biometric HUD Stats */}
                <div className="grid grid-cols-3 gap-2 text-center pt-1 border-t border-zinc-200 dark:border-zinc-800 pt-3">
                  <div className="p-2 bg-white dark:bg-zinc-900 rounded-xl border border-zinc-150 dark:border-zinc-850">
                    <span className="text-[8px] font-mono uppercase text-zinc-400 block">Face Shape</span>
                    <span className="text-[10px] font-serif font-black text-amber-500 truncate block">{estimatedFaceShape || 'Scanning...'}</span>
                  </div>
                  <div className="p-2 bg-white dark:bg-zinc-900 rounded-xl border border-zinc-150 dark:border-zinc-850">
                    <span className="text-[8px] font-mono uppercase text-zinc-400 block">Est. Tone</span>
                    <span className="text-[10px] font-serif font-black text-zinc-800 dark:text-zinc-200 truncate block">{estimatedTone || 'Scanning...'}</span>
                  </div>
                  <div className="p-2 bg-white dark:bg-zinc-900 rounded-xl border border-zinc-150 dark:border-zinc-850">
                    <span className="text-[8px] font-mono uppercase text-zinc-400 block">Undertone</span>
                    <span className="text-[10px] font-serif font-black text-zinc-850 dark:text-zinc-150 truncate block">{estimatedUndertone || 'Scanning...'}</span>
                  </div>
                </div>
              </div>
            )}

            {/* Camera Controls */}
            <div className="flex gap-3">
              {!isCameraOn ? (
                <>
                  <button
                    onClick={startCamera}
                    className="flex-1 py-2.5 bg-zinc-900 text-white dark:bg-zinc-100 dark:text-zinc-900 font-mono text-xs font-bold rounded-xl flex items-center justify-center gap-2 hover:opacity-95 active:scale-95 transition-all cursor-pointer"
                  >
                    <Camera className="w-4 h-4" /> Live Camera
                  </button>
                  <button
                    onClick={() => document.getElementById('studio-photo-upload')?.click()}
                    className="flex-1 py-2.5 bg-amber-500 text-zinc-950 font-mono text-xs font-bold rounded-xl flex items-center justify-center gap-2 hover:opacity-95 active:scale-95 transition-all cursor-pointer"
                  >
                    <Sparkles className="w-4 h-4" /> Upload Photo
                  </button>
                  <input
                    type="file"
                    id="studio-photo-upload"
                    accept="image/*"
                    onChange={handleFileUpload}
                    className="hidden"
                  />
                </>
              ) : (
                <button
                  onClick={captureSnapshot}
                  className="flex-1 py-2.5 bg-amber-500 text-zinc-950 font-mono text-xs font-black rounded-xl flex items-center justify-center gap-2 hover:opacity-95 active:scale-95 transition-all cursor-pointer shadow-[0_0_15px_rgba(245,158,11,0.3)]"
                >
                  <Sparkles className="w-4 h-4" /> Capture Snapshot
                </button>
              )}

              {(isCameraOn || capturedImage) && (
                <button
                  onClick={() => {
                    stopCamera();
                    setCapturedImage(null);
                    setValidationError(null);
                  }}
                  className="px-3.5 bg-zinc-100 dark:bg-zinc-800 text-zinc-600 dark:text-zinc-300 rounded-xl flex items-center justify-center hover:opacity-85 active:scale-95 transition-all cursor-pointer"
                  title="Clear Snapshot"
                >
                  <RefreshCw className="w-4 h-4" />
                </button>
              )}
            </div>

            {/* Manual Selection Parameters (Highly detailed) */}
            <div className="space-y-4 pt-4 border-t border-zinc-150 dark:border-zinc-800">
              <span className="text-[10px] font-mono tracking-widest uppercase text-zinc-400 block font-bold">
                Refine Parameters (Webcam Overrides)
              </span>

              <div className="grid grid-cols-2 gap-4 text-left">
                {/* Skin Tone */}
                <div className="space-y-1">
                  <div className="flex items-center gap-1">
                    <label className="text-[10px] font-mono uppercase text-zinc-500 font-bold">Skin Tone</label>
                    <span className="text-[9px] text-amber-500 font-bold cursor-help" title="Color science matching matches specific undertones">ⓘ</span>
                  </div>
                  <select
                    value={selectedSkinTone}
                    onChange={(e) => {
                      setSelectedSkinTone(e.target.value);
                      speakMessage(`Selected ${e.target.value} complexion shade.`);
                    }}
                    className="w-full px-3 py-2 bg-zinc-50 dark:bg-zinc-950 text-xs text-zinc-800 dark:text-zinc-200 rounded-xl border border-zinc-200 dark:border-zinc-800 focus:outline-none focus:border-amber-500 cursor-pointer transition-all hover:bg-zinc-100/50"
                  >
                    {skinTones.map((t) => <option key={t} value={t}>{t}</option>)}
                  </select>
                  {isTextGuidanceOn && (
                    <span className="text-[9px] text-zinc-400 block font-serif leading-none italic">
                      Determines primary palette matching.
                    </span>
                  )}
                </div>

                {/* Face Shape */}
                <div className="space-y-1">
                  <div className="flex items-center gap-1">
                    <label className="text-[10px] font-mono uppercase text-zinc-500 font-bold">Face Shape</label>
                    <span className="text-[9px] text-amber-500 font-bold cursor-help" title="Guides hairstyle contouring and neckpiece geometries">ⓘ</span>
                  </div>
                  <select
                    value={selectedFaceShape}
                    onChange={(e) => {
                      setSelectedFaceShape(e.target.value);
                      speakMessage(`Selected ${e.target.value} face geometry.`);
                    }}
                    className="w-full px-3 py-2 bg-zinc-50 dark:bg-zinc-950 text-xs text-zinc-800 dark:text-zinc-200 rounded-xl border border-zinc-200 dark:border-zinc-800 focus:outline-none focus:border-amber-500 cursor-pointer transition-all hover:bg-zinc-100/50"
                  >
                    {faceShapes.map((f) => <option key={f} value={f}>{f}</option>)}
                  </select>
                  {isTextGuidanceOn && (
                    <span className="text-[9px] text-zinc-400 block font-serif leading-none italic">
                      Flatters necklines & luxury hairstyles.
                    </span>
                  )}
                </div>

                {/* Body Type */}
                <div className="space-y-1">
                  <div className="flex items-center gap-1">
                    <label className="text-[10px] font-mono uppercase text-zinc-500 font-bold">Body Type</label>
                    <span className="text-[9px] text-amber-500 font-bold cursor-help" title="Balances apparel volume structure and draping cuts">ⓘ</span>
                  </div>
                  <select
                    value={selectedBodyType}
                    onChange={(e) => {
                      setSelectedBodyType(e.target.value);
                      speakMessage(`Configured ${e.target.value} silhouette pattern.`);
                    }}
                    className="w-full px-3 py-2 bg-zinc-50 dark:bg-zinc-950 text-xs text-zinc-800 dark:text-zinc-200 rounded-xl border border-zinc-200 dark:border-zinc-800 focus:outline-none focus:border-amber-500 cursor-pointer transition-all hover:bg-zinc-100/50"
                  >
                    {bodyTypes.map((b) => <option key={b} value={b}>{b}</option>)}
                  </select>
                  {isTextGuidanceOn && (
                    <span className="text-[9px] text-zinc-400 block font-serif leading-none italic">
                      Drapes and silhouettes balance.
                    </span>
                  )}
                </div>

                {/* Occasion */}
                <div className="space-y-1">
                  <div className="flex items-center gap-1">
                    <label className="text-[10px] font-mono uppercase text-zinc-500 font-bold">Occasion Target</label>
                    <span className="text-[9px] text-amber-500 font-bold cursor-help" title="Adapts styles from high-formality wedding luxury to comfortable brunch elegance">ⓘ</span>
                  </div>
                  <select
                    value={selectedOccasion}
                    onChange={(e) => {
                      setSelectedOccasion(e.target.value);
                      speakMessage(`Targeting dress code for ${e.target.value}.`);
                    }}
                    className="w-full px-3 py-2 bg-zinc-50 dark:bg-zinc-950 text-xs text-zinc-800 dark:text-zinc-200 rounded-xl border border-zinc-200 dark:border-zinc-800 focus:outline-none focus:border-amber-500 cursor-pointer transition-all hover:bg-zinc-100/50"
                  >
                    {occasions.map((o) => <option key={o} value={o}>{o}</option>)}
                  </select>
                  {isTextGuidanceOn && (
                    <span className="text-[9px] text-zinc-400 block font-serif leading-none italic">
                      Guides overall theme, labels and motifs.
                    </span>
                  )}
                </div>
              </div>

              {/* ADVANCED LUXURY ACCORDION TRIGGER */}
              <div className="pt-2">
                <button
                  onClick={() => {
                    const nextVal = !showAdvancedParams;
                    setShowAdvancedParams(nextVal);
                    if (nextVal) speakMessage("Revealing advanced high-fashion parameters.");
                  }}
                  className="w-full py-2 bg-zinc-100 dark:bg-zinc-950 text-zinc-850 dark:text-zinc-300 font-mono text-[10px] font-black uppercase rounded-xl flex items-center justify-center gap-2 border border-zinc-200 dark:border-zinc-800 hover:border-amber-500 transition-all cursor-pointer"
                >
                  <Sliders className="w-3.5 h-3.5 text-amber-500" />
                  <span>{showAdvancedParams ? "Hide Advanced Calibration" : "Expand Advanced Calibration (Hair, Eyes, Mood)"}</span>
                </button>
              </div>

              {/* ADVANCED PARAMETERS PANEL */}
              <AnimatePresence>
                {showAdvancedParams && (
                  <motion.div
                    initial={{ opacity: 0, height: 0 }}
                    animate={{ opacity: 1, height: 'auto' }}
                    exit={{ opacity: 0, height: 0 }}
                    className="overflow-hidden space-y-4 pt-2 text-left"
                  >
                    <div className="grid grid-cols-2 gap-4 p-4 rounded-2xl bg-zinc-50 dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-850">
                      
                      {/* Hair Color */}
                      <div className="space-y-1">
                        <label className="text-[9px] font-mono uppercase text-zinc-550 font-bold block">Hair Color</label>
                        <select
                          value={selectedHairColor}
                          onChange={(e) => setSelectedHairColor(e.target.value)}
                          className="w-full px-2.5 py-1.5 bg-white dark:bg-zinc-900 text-[11px] rounded-lg border border-zinc-200 dark:border-zinc-800 focus:outline-none focus:border-amber-500 cursor-pointer text-zinc-800 dark:text-zinc-250"
                        >
                          {hairColors.map(c => <option key={c} value={c}>{c}</option>)}
                        </select>
                      </div>

                      {/* Eye Color */}
                      <div className="space-y-1">
                        <label className="text-[9px] font-mono uppercase text-zinc-550 font-bold block">Eye Color</label>
                        <select
                          value={selectedEyeColor}
                          onChange={(e) => setSelectedEyeColor(e.target.value)}
                          className="w-full px-2.5 py-1.5 bg-white dark:bg-zinc-900 text-[11px] rounded-lg border border-zinc-200 dark:border-zinc-800 focus:outline-none focus:border-amber-500 cursor-pointer text-zinc-800 dark:text-zinc-250"
                        >
                          {eyeColors.map(c => <option key={c} value={c}>{c}</option>)}
                        </select>
                      </div>

                      {/* Height Segment */}
                      <div className="space-y-1">
                        <label className="text-[9px] font-mono uppercase text-zinc-550 font-bold block">Height Segment</label>
                        <select
                          value={selectedHeight}
                          onChange={(e) => setSelectedHeight(e.target.value)}
                          className="w-full px-2.5 py-1.5 bg-white dark:bg-zinc-900 text-[11px] rounded-lg border border-zinc-200 dark:border-zinc-800 focus:outline-none focus:border-amber-500 cursor-pointer text-zinc-800 dark:text-zinc-250"
                        >
                          {heights.map(h => <option key={h} value={h}>{h}</option>)}
                        </select>
                      </div>

                      {/* Age Group */}
                      <div className="space-y-1">
                        <label className="text-[9px] font-mono uppercase text-zinc-550 font-bold block">Age Group</label>
                        <select
                          value={selectedAgeGroup}
                          onChange={(e) => setSelectedAgeGroup(e.target.value)}
                          className="w-full px-2.5 py-1.5 bg-white dark:bg-zinc-900 text-[11px] rounded-lg border border-zinc-200 dark:border-zinc-800 focus:outline-none focus:border-amber-500 cursor-pointer text-zinc-800 dark:text-zinc-250"
                        >
                          {ageGroups.map(a => <option key={a} value={a}>{a}</option>)}
                        </select>
                      </div>

                      {/* Aesthetic Mood */}
                      <div className="space-y-1">
                        <label className="text-[9px] font-mono uppercase text-zinc-550 font-bold block">Aesthetic Mood</label>
                        <select
                          value={selectedAestheticMood}
                          onChange={(e) => setSelectedAestheticMood(e.target.value)}
                          className="w-full px-2.5 py-1.5 bg-white dark:bg-zinc-900 text-[11px] rounded-lg border border-zinc-200 dark:border-zinc-800 focus:outline-none focus:border-amber-500 cursor-pointer text-zinc-800 dark:text-zinc-250"
                        >
                          {aestheticMoods.map(m => <option key={m} value={m}>{m}</option>)}
                        </select>
                      </div>

                      {/* Weather / Location */}
                      <div className="space-y-1">
                        <label className="text-[9px] font-mono uppercase text-zinc-550 font-bold block">Weather Context</label>
                        <select
                          value={selectedWeatherLocation}
                          onChange={(e) => setSelectedWeatherLocation(e.target.value)}
                          className="w-full px-2.5 py-1.5 bg-white dark:bg-zinc-900 text-[11px] rounded-lg border border-zinc-200 dark:border-zinc-800 focus:outline-none focus:border-amber-500 cursor-pointer text-zinc-800 dark:text-zinc-250"
                        >
                          {weatherLocations.map(w => <option key={w} value={w}>{w}</option>)}
                        </select>
                      </div>

                      {/* Budget Tier */}
                      <div className="col-span-2 space-y-1">
                        <label className="text-[9px] font-mono uppercase text-zinc-550 font-bold block">Budget Segment</label>
                        <select
                          value={selectedBudgetTier}
                          onChange={(e) => setSelectedBudgetTier(e.target.value)}
                          className="w-full px-2.5 py-1.5 bg-white dark:bg-zinc-900 text-[11px] rounded-lg border border-zinc-200 dark:border-zinc-800 focus:outline-none focus:border-amber-500 cursor-pointer text-zinc-850 dark:text-zinc-250"
                        >
                          {budgetTiers.map(b => <option key={b} value={b}>{b}</option>)}
                        </select>
                      </div>

                    </div>
                  </motion.div>
                )}
              </AnimatePresence>

              {/* Action trigger button */}
              <button
                onClick={runCoutureAnalysis}
                disabled={isAnalyzing || !isAnalysisReady}
                className="w-full py-3.5 bg-gradient-to-r from-amber-600 via-rose-500 to-amber-550 text-zinc-950 dark:text-zinc-950 font-mono text-xs font-black uppercase rounded-xl tracking-widest hover:opacity-95 active:scale-95 transition-all cursor-pointer disabled:opacity-40"
              >
                {isAnalyzing 
                  ? 'Analyzing Features with Gemini...' 
                  : isAnalysisReady
                    ? 'Start AI Analysis'
                    : '🔒 Analysis Locked'
                }
              </button>

            </div>

          </div>
        </div>

        {/* Right Output Column (Couture Recommendations / Results) */}
        <div className="lg:col-span-7 space-y-6">
          <AnimatePresence mode="wait">
            {validationError ? (
              <motion.div
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                className="p-10 rounded-3xl border border-red-500/20 bg-red-500/5 dark:bg-red-950/10 flex flex-col items-center justify-center text-center space-y-6 h-full min-h-[450px]"
              >
                <div className="w-16 h-16 rounded-full bg-red-500/10 flex items-center justify-center mx-auto text-red-500">
                  <AlertCircle className="w-8 h-8" />
                </div>
                <div className="space-y-3">
                  <h4 className="font-serif text-lg font-bold text-red-700 dark:text-red-400">Analysis Halted</h4>
                  <p className="text-sm text-zinc-700 dark:text-zinc-300 font-serif max-w-md mx-auto leading-relaxed">
                    {validationError}
                  </p>
                  <p className="text-xs text-zinc-400 font-mono">
                    Maison Face Mesh HUD: [REJECTED_NON_PERSON_IMAGE]
                  </p>
                </div>
              </motion.div>
            ) : isAnalyzing ? (
              <motion.div
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                className="p-10 rounded-3xl border border-zinc-200/80 dark:border-zinc-850 bg-white dark:bg-zinc-900/40 flex flex-col items-center justify-center text-center space-y-6 h-full min-h-[450px]"
              >
                <div className="relative w-16 h-16 rounded-full border border-amber-500/30 flex items-center justify-center">
                  <RefreshCw className="w-8 h-8 text-amber-500 animate-spin" />
                </div>
                <div className="space-y-2">
                  <h4 className="font-serif text-lg font-bold text-zinc-900 dark:text-zinc-150">Fitting Couture Guidelines...</h4>
                  <p className="text-xs text-zinc-500 font-mono max-w-sm mx-auto">
                    Sending parameters to Gemini AI model. Scanning the luxury catalog to find perfect matching coordinates, jewelry ornaments, and lipstick shades.
                  </p>
                </div>
              </motion.div>
            ) : analysisResult ? (
              <motion.div
                initial={{ opacity: 0, scale: 0.98 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0 }}
                className="space-y-6 text-left"
              >
                    {/* TEN BESPOKE LOOKS TABS SWITCHER (Horizontal interactive gallery) */}
                    {analysisResult.looks && (
                      <div className="space-y-2">
                        <div className="flex justify-between items-center px-1">
                          <span className="text-[10px] font-mono uppercase tracking-widest text-zinc-400 font-bold block">
                            Choose Bespoke Coordinates (10 Master Combinations)
                          </span>
                          <span className="text-[10px] font-mono text-amber-500 font-bold">
                            Memory Active: {recentlySuggestedOutfits.length} Suggested
                          </span>
                        </div>
                        
                        <div className="flex gap-2.5 overflow-x-auto pb-2 scrollbar-thin scrollbar-thumb-zinc-200 scroll-smooth snap-x">
                          {analysisResult.looks.map((look, idx) => {
                            const isSelected = selectedLookIndex === idx;
                            return (
                              <button
                                key={look.id}
                                onClick={() => {
                                  setSelectedLookIndex(idx);
                                  speakMessage(`Displaying look ${idx + 1}. ${look.title}. Match confidence: ${look.matchScore} percent.`);
                                }}
                                className={`snap-start shrink-0 p-3.5 rounded-2xl text-left border transition-all cursor-pointer select-none max-w-[170px] ${
                                  isSelected
                                    ? 'bg-amber-500/10 border-amber-500/80 shadow-[0_4px_12px_rgba(245,158,11,0.15)] ring-1 ring-amber-500/25'
                                    : 'bg-white dark:bg-zinc-900 border-zinc-200 dark:border-zinc-800 hover:border-amber-500/50'
                                }`}
                              >
                                <div className="flex items-center justify-between gap-2 mb-1.5">
                                  <span className="text-[9px] font-mono font-bold uppercase tracking-widest text-amber-600 dark:text-amber-450">
                                    Look {idx + 1}
                                  </span>
                                  <span className="px-1.5 py-0.5 bg-zinc-950/80 dark:bg-zinc-100/15 text-amber-400 dark:text-amber-300 font-mono text-[8px] font-bold rounded">
                                    {look.matchScore}% Match
                                  </span>
                                </div>
                                <h4 className="font-serif font-black text-xs text-zinc-900 dark:text-zinc-50 line-clamp-1 leading-snug">
                                  {look.title}
                                </h4>
                                <p className="text-[9px] text-zinc-400 line-clamp-2 mt-0.5 font-light leading-snug">
                                  {look.outfit.split(' - ')[0]}
                                </p>
                              </button>
                            );
                          })}
                        </div>
                      </div>
                    )}

                    {/* Main active analysis lookbook card */}
                    <div className="p-6 md:p-8 rounded-3xl border border-amber-500/20 bg-[#FCFAF7] dark:bg-zinc-950 shadow-xl relative overflow-hidden space-y-6">
                      
                      {/* Gold ribbon */}
                      <div className="absolute top-0 right-0 w-24 h-24 bg-gradient-to-bl from-amber-500/10 via-transparent to-transparent pointer-events-none" />

                      <div className="flex justify-between items-center pb-4 border-b border-amber-500/15">
                        <div className="space-y-0.5 text-left">
                          <span className="text-[10px] font-mono tracking-widest text-amber-655 dark:text-amber-400 font-bold uppercase block">
                            Couture Profile Report • Look {selectedLookIndex + 1}
                          </span>
                          <h3 className="font-serif text-2xl font-black text-zinc-950 dark:text-zinc-50">
                            {activeLook ? activeLook.title : 'Recommended Lookbook'}
                          </h3>
                        </div>
                        <div className="flex items-center gap-2">
                          <div className="px-3 py-1 bg-amber-500 text-zinc-950 text-[10px] font-mono border border-amber-500/20 rounded-lg flex items-center gap-1 font-bold">
                            <Sparkles className="w-3.5 h-3.5" /> {displayMatchScore}% Match Confidence
                          </div>
                          <div className="px-3 py-1 bg-amber-500/10 text-amber-600 dark:text-amber-450 text-[10px] font-mono border border-amber-500/20 rounded-lg flex items-center gap-1">
                            <Shield className="w-3.5 h-3.5" /> AI Calibrated
                          </div>
                        </div>
                      </div>

                      {/* Summary row */}
                      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 p-3.5 rounded-2xl bg-white dark:bg-zinc-900/60 border border-zinc-150 dark:border-zinc-800 font-mono text-[11px] text-zinc-600 dark:text-zinc-350">
                        <div>
                          <span className="text-[9px] text-zinc-400 block uppercase">Tone Contrast</span>
                          <span className="font-bold text-zinc-850 dark:text-zinc-150">{analysisResult.skinTone}</span>
                        </div>
                        <div>
                          <span className="text-[9px] text-zinc-400 block uppercase">Facial Geometry</span>
                          <span className="font-bold text-zinc-850 dark:text-zinc-150">{analysisResult.faceShape}</span>
                        </div>
                        <div>
                          <span className="text-[9px] text-zinc-400 block uppercase">Silhouette Line</span>
                          <span className="font-bold text-zinc-850 dark:text-zinc-150">{analysisResult.bodyType}</span>
                        </div>
                        <div>
                          <span className="text-[9px] text-zinc-400 block uppercase">Target Event</span>
                          <span className="font-bold text-zinc-850 dark:text-zinc-150">{selectedOccasion}</span>
                        </div>
                      </div>

                      {/* ACTIVE SUIT OUTLINE */}
                      <div className="p-4 rounded-2xl bg-zinc-900 text-zinc-100 space-y-1.5 text-left border border-zinc-800">
                        <span className="text-[9px] font-mono uppercase text-amber-500 font-bold block tracking-widest">
                          👗 ACTIVE ENSEMBLE SELECTION
                        </span>
                        <h4 className="font-serif text-lg font-black tracking-wide text-white">
                          {displayOutfit}
                        </h4>
                        <p className="text-xs text-zinc-300 font-serif leading-relaxed font-light">
                          {displayReasoning}
                        </p>
                      </div>

                      {/* Beautiful color blocks */}
                      <div className="space-y-3">
                        <span className="text-[10px] font-mono uppercase text-zinc-550 dark:text-zinc-400 tracking-wider font-bold block">
                          Bespoke Recommended Palette
                        </span>
                        <div className="flex flex-wrap gap-2">
                          {displayColors.map((col) => (
                            <span
                              key={col}
                              className="px-3.5 py-1.5 bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-full text-xs font-serif text-zinc-800 dark:text-zinc-100 shadow-sm flex items-center gap-2"
                            >
                              <span
                                className="w-3 h-3 rounded-full border border-zinc-300 dark:border-zinc-700"
                                style={{
                                  backgroundColor:
                                    col.toLowerCase().includes('gold') ? '#f59e0b' :
                                    col.toLowerCase().includes('emerald') ? '#10b981' :
                                    col.toLowerCase().includes('ivory') ? '#fffff0' :
                                    col.toLowerCase().includes('rose') ? '#fda4af' :
                                    col.toLowerCase().includes('crimson') ? '#e11d48' :
                                    col.toLowerCase().includes('black') ? '#18181b' :
                                    col.toLowerCase().includes('lavender') ? '#c084fc' :
                                    col.toLowerCase().includes('blue') ? '#3b82f6' :
                                    col.toLowerCase().includes('teal') ? '#0d9488' :
                                    col.toLowerCase().includes('coral') ? '#f43f5e' :
                                    col.toLowerCase().includes('burgundy') ? '#881337' :
                                    col.toLowerCase().includes('peach') ? '#fed7aa' : '#3f3f46'
                                }}
                              />
                              <span>{col}</span>
                            </span>
                          ))}
                        </div>

                        {displayPhilosophy && (
                          <div className="p-4 rounded-2xl bg-amber-500/5 border border-amber-500/10 text-left space-y-1">
                            <span className="text-[9px] font-mono uppercase text-amber-600 dark:text-amber-450 block font-black tracking-widest">
                              🎨 Color Science Philosophy & Undertone Alignment
                            </span>
                            <p className="text-xs text-zinc-750 dark:text-zinc-300 font-serif leading-relaxed font-light">
                              {displayPhilosophy}
                            </p>
                          </div>
                        )}
                      </div>

                      {/* Curated Jewelry & Accessories Details */}
                      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 pt-6 border-t border-amber-500/10 text-left">
                        
                        {/* Accessories & Footwear */}
                        <div className="space-y-4">
                          <div className="flex items-center gap-1.5 text-amber-700 dark:text-amber-450">
                            <ShoppingBag className="w-4 h-4" />
                            <h4 className="font-serif font-black text-xs uppercase tracking-wider">
                              Curated Leather & Footwear
                            </h4>
                          </div>
                          <ul className="space-y-3.5 text-xs text-zinc-650 dark:text-zinc-350 font-light leading-relaxed">
                            <li>
                              <strong className="font-mono text-[9px] text-zinc-400 block uppercase tracking-wider">Handbag Accents</strong>
                              <span className="font-serif block">{displayAccessories.handbag}</span>
                            </li>
                            <li>
                              <strong className="font-mono text-[9px] text-zinc-400 block uppercase tracking-wider">Heels & Pumps</strong>
                              <span className="font-serif block">{displayAccessories.heels || displayAccessories.footwear || "Manolo Blahnik champagne silk pump heels."}</span>
                            </li>
                            <li>
                              <strong className="font-mono text-[9px] text-zinc-400 block uppercase tracking-wider">Sandals & Flats</strong>
                              <span className="font-serif block">{displayAccessories.sandals || displayAccessories.footwear || "Fine satin-lined metallic slingback strap sandals."}</span>
                            </li>
                          </ul>
                        </div>

                        {/* Fine Jewelry & Chronographs */}
                        <div className="space-y-4">
                          <div className="flex items-center gap-1.5 text-amber-700 dark:text-amber-450">
                            <Gem className="w-4 h-4" />
                            <h4 className="font-serif font-black text-xs uppercase tracking-wider">
                              Fine Jewellery & Watches
                            </h4>
                          </div>
                          <ul className="space-y-3.5 text-xs text-zinc-650 dark:text-zinc-350 font-light leading-relaxed">
                            <li>
                              <strong className="font-mono text-[9px] text-zinc-400 block uppercase tracking-wider">Neckpieces & Collars</strong>
                              <span className="font-serif block">{displayAccessories.necklace}</span>
                            </li>
                            <li>
                              <strong className="font-mono text-[9px] text-zinc-400 block uppercase tracking-wider">Earrings</strong>
                              <span className="font-serif block">{displayAccessories.earrings}</span>
                            </li>
                            <li>
                              <strong className="font-mono text-[9px] text-zinc-400 block uppercase tracking-wider">Wrist Jewelry & Chronos</strong>
                              <span className="font-serif block">
                                Watch: {displayAccessories.watch || "Cartier Baignoire Rose Gold Chrono."} <br />
                                Jewel: {displayAccessories.jewelry || displayAccessories.bracelet || displayAccessories.bangles || "Gold-plated filigree cuff rings."}
                              </span>
                            </li>
                          </ul>
                        </div>

                        {/* Cosmetics & Hairstyling */}
                        <div className="space-y-4">
                          <div className="flex items-center gap-1.5 text-amber-700 dark:text-amber-450">
                            <Sparkles className="w-4 h-4" />
                            <h4 className="font-serif font-black text-xs uppercase tracking-wider">
                              Maison Beauty & Hair
                            </h4>
                          </div>
                          <ul className="space-y-3.5 text-xs text-zinc-650 dark:text-zinc-350 font-light leading-relaxed">
                            <li>
                              <strong className="font-mono text-[9px] text-zinc-400 block uppercase tracking-wider">Hairstyle Contour</strong>
                              <span className="font-serif block">{displayHairstyle || "Soft french twist with a floating gold leaf barette."}</span>
                            </li>
                            <li>
                              <strong className="font-mono text-[9px] text-zinc-400 block uppercase tracking-wider">Cosmetics Palette</strong>
                              <span className="font-serif block text-zinc-550 dark:text-zinc-350">
                                Lip: {displayMakeup.lipstick} <br />
                                Blush: {displayMakeup.blush} <br />
                                Eye: {displayMakeup.eyeshadow}
                              </span>
                            </li>
                            <li>
                              <strong className="font-mono text-[9px] text-zinc-400 block uppercase tracking-wider">Nail Polish Tone</strong>
                              <span className="font-serif block">{displayMakeup.nailColors || "Glazed donut ivory pearl tips."}</span>
                            </li>
                          </ul>
                        </div>

                      </div>

                    </div>

                    {/* Direct matching catalog suggestions */}
                    <div className="space-y-4">
                      <h3 className="font-serif font-bold text-lg text-zinc-900 dark:text-zinc-100 px-1">
                        Matched Creations for Your Profile
                      </h3>

                      <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
                        {recommendedProductItems.map((prod) => (
                          <div
                            key={prod.id}
                            className="rounded-2xl border border-zinc-200 dark:border-zinc-850 bg-white dark:bg-zinc-900 overflow-hidden shadow-md flex flex-col justify-between"
                          >
                            <div className="relative aspect-[3/4] bg-zinc-100 overflow-hidden">
                              <img
                                src={prod.image}
                                alt={prod.name}
                                className="w-full h-full object-cover"
                                referrerPolicy="no-referrer"
                              />
                              <div className="absolute top-2 left-2 px-2 py-1 bg-amber-500/95 text-zinc-950 font-mono text-[8px] font-bold rounded">
                                {prod.collection}
                              </div>
                            </div>

                            <div className="p-4 space-y-2 flex-1 flex flex-col justify-between">
                              <div className="space-y-1 text-left">
                                <span className="text-[9px] font-mono text-zinc-400 uppercase tracking-widest">{prod.designer}</span>
                                <h4 className="font-serif font-bold text-xs text-zinc-900 dark:text-zinc-100 leading-snug line-clamp-2">
                                  {prod.name}
                                </h4>
                                <p className="font-serif font-black text-sm text-zinc-900 dark:text-zinc-100">
                                  ₹{prod.price.toLocaleString('en-IN')}
                                </p>
                              </div>

                              <button
                                onClick={() => onAddProductToCart(prod, 'S', prod.colors[0])}
                                className="w-full py-2 bg-zinc-950 text-white dark:bg-zinc-800 dark:text-white font-mono text-[10px] font-bold rounded-xl flex items-center justify-center gap-1.5 hover:bg-amber-500 hover:text-zinc-950 transition-all cursor-pointer"
                              >
                                <ShoppingBag className="w-3.5 h-3.5" /> Order Complete Set
                              </button>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>

                  </motion.div>
            ) : (
              <div className="p-10 rounded-3xl border border-zinc-200/80 dark:border-zinc-850 bg-white dark:bg-zinc-900/40 text-center space-y-4 h-full min-h-[400px] flex flex-col items-center justify-center text-zinc-550">
                <Layers className="w-12 h-12 text-zinc-300 dark:text-zinc-700" />
                <div className="space-y-1">
                  <h4 className="font-serif text-base font-bold text-zinc-900 dark:text-zinc-150">Awaiting Human Face Detection</h4>
                  <p className="text-xs text-zinc-500 max-w-sm mx-auto">
                    Enable Live Camera or upload a portrait photo. Once MediaPipe ML verifies your eyes, nose, ears, mouth, and facial contour, click "Start AI Analysis".
                  </p>
                </div>
              </div>
            )}
          </AnimatePresence>
        </div>

      </div>

    </div>
  );
}
