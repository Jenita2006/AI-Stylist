import express from 'express';
import path from 'path';
import { fileURLToPath } from 'url';
import { createServer as createViteServer } from 'vite';
import dotenv from 'dotenv';
import { GoogleGenAI } from '@google/genai';
import { generatePersonalizedLooks } from './src/utils/fashionEngine.ts';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const port = 3000;

app.use(express.json({ limit: '15mb' }));

// Initialize Google GenAI
const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });

// Endpoint 1: AI Silhouette & Tone Studio Analysis with Strict Face Detection
app.post('/api/ai/studio-analysis', async (req, res) => {
  const {
    skinTone,
    faceShape,
    bodyType,
    occasion,
    lightingStatus,
    detectedBrightness,
    estimatedTone,
    hairColor,
    eyeColor,
    height,
    ageGroup,
    aestheticMood,
    weatherLocation,
    budgetTier,
    recentlySuggestedOutfits,
    base64Image
  } = req.body;

  // Generate 10 customized looks locally using our high-fashion engine as a base or fallback
  const generatedLooks = generatePersonalizedLooks({
    skinTone: estimatedTone || skinTone || 'Golden Olive',
    faceShape: faceShape || 'Oval',
    bodyType: bodyType || 'Hourglass',
    occasion: occasion || 'Wedding Gala',
    hairColor,
    eyeColor,
    height,
    ageGroup,
    aestheticMood,
    weatherLocation,
    budgetTier,
    recentlySuggestedOutfits
  });

  try {
    if (!process.env.GEMINI_API_KEY) {
      throw new Error('API key missing');
    }

    if (!base64Image || base64Image === 'None') {
      return res.status(400).json({
        error: 'No image detected. Please capture a live snapshot or upload a clear photo of yourself to begin your bespoke styling analysis.'
      });
    }

    // Extract base64 details
    let imagePart = null;
    if (base64Image.includes(';base64,')) {
      const parts = base64Image.split(';base64,');
      const mimeType = parts[0].split(':')[1];
      const base64Data = parts[1];
      imagePart = {
        inlineData: {
          mimeType: mimeType,
          data: base64Data
        }
      };
    } else {
      return res.status(400).json({
        error: 'Invalid image format. Please capture a live snapshot or upload a clear photo of yourself.'
      });
    }

    // High-fashion curator prompt with strict human & face validation (full body optional)
    const prompt = `Act as an elite high-fashion chief AI curator at OVIRA COUTURE.
    Your first and most CRITICAL task is to validate the uploaded image.
    
    STEP 1: HUMAN & FACE VALIDATION REQUIREMENTS
    
    1. HUMAN PRESENCE DETECTION
    - You must verify that a real human subject is visible. Ignore walls and background objects. Separate the human subject from the background before processing.
    - Do NOT analyze: Walls, Furniture, Empty rooms, Clothing placed on beds, Objects, Posters, Drawings, Screenshots without a visible person.
    - If no human is detected, you MUST return valid as false and this exact errorMessage: "No human detected. Please stand in front of the camera."
    
    2. FACE DETECTION VALIDATION
    - Verify human facial features are visible: Eyes, Nose, Mouth, Jawline, Forehead, and Ears/side facial contour.
    - Require a clear visible human face before analysis. Do NOT require full-body visibility — a webcam portrait, selfie, or head-and-shoulders view is completely valid!
    - If facial features are missing, obscured, or not clearly visible, you MUST return valid as false and this exact errorMessage: "Face not clearly visible. Please face the camera."
    
    3. CONFIDENCE SCORE
    - Calculate a confidence score (0-100) that this is a real human with clear facial features.
    - If confidence score is below 80%, return valid as false and the most appropriate errorMessage from above.
    
    If validation fails (valid: false), return ONLY this JSON structure and absolutely nothing else:
    {
      "valid": false,
      "humanDetected": false,
      "faceDetected": false,
      "confidenceScore": 25,
      "errorMessage": "No human detected. Please stand in front of the camera."
    }
    
    STEP 2: REAL STYLE ANALYSIS (Only if valid is true)
    - If the image contains a real human face, set "valid" to true, and set "humanDetected" and "faceDetected" to true.
    - Analyze their actual detected face shape, skin tone, undertone, hair, and facial proportions, combined with their stated preferences (Occasion: ${occasion}, Body Type: ${bodyType || 'Hourglass'}, Mood: ${aestheticMood || 'Luxury'}).
    - Avoid recommending any outfits listed in recentlySuggestedOutfits: ${JSON.stringify(recentlySuggestedOutfits || [])}.
    - No random generic recommendations! Explain why each look complements their detected facial features, skin tone, and selected preferences.
    
    STEP 3: DYNAMIC COORDINATED RECOMMENDATIONS
    - Generate exactly 10 high-end, completely unique fashion looks tailored directly to this person's attributes and occasion: ${occasion}.
    - Ensure names of outfits are luxurious, beautiful, and completely custom (e.g., "Mebaz-esque Ivory Silk Floral Anarkali Set", "Tarun Tahiliani Antique Gold Concept Saree", "Gaurav Gupta Sculpted Midnight Blue Gown", "Sabyasachi Heritage Crimson Bridal Lehenga"). Do NOT use hardcoded dresses. Let the looks be intensely diverse and varied! No blue skirts on everyone.
    - Provide 10 distinct, customized looks in the "looks" array. Ensure each look contains:
      - title
      - outfit (elegant, detailed name of the apparel)
      - designer (creative high-fashion brand, e.g. "Ovira Atelier", "Sabyasachi", "Manish Malhotra")
      - colorPalette
      - colorExplanation
      - accessories (earrings, necklace, handbag, footwear, bangles, bracelet, ring)
      - makeup (lipstick, blush, eyeshadow, nailColors)
      - hairstyle
      
    You MUST respond ONLY with a raw JSON object matching this exact schema:
    {
      "valid": true,
      "humanDetected": true,
      "faceDetected": true,
      "bodyDetected": true,
      "confidenceScore": 96,
      "skinTone": "Detailed description of the complexion (e.g., Luminous Deep Warm Cocoa with rich golden undertones)",
      "faceShape": "Detailed description of face geometry and hairstyle fit",
      "bodyType": "Description of silhouette harmony",
      "recommendedColors": ["Color 1", "Color 2", "Color 3", "Color 4", "Color 5"],
      "colorPhilosophy": "Explain WHY these specific colors suit their undertone based on high-fashion color science.",
      "suggestedOutfits": ["Outfit Name 1", "Outfit Name 2"],
      "accessories": {
        "handbag": "Specific premium luxury bag advice",
        "footwear": "Specific footwear/heels advice",
        "earrings": "Specific high-jewelry earrings",
        "necklace": "Specific necklace design",
        "bangles": "Suggested bracelets or bangles",
        "bracelet": "Suggested bracelet",
        "ring": "Suggested statement ring"
      },
      "makeupShades": {
        "lipstick": "Lipstick shade and finish",
        "blush": "Blush shade",
        "eyeshadow": "Eyeshadow palette and technique"
      },
      "hairstyles": "Hairstyle recommendation",
      "nailColors": "Nail polish and finish",
      "looks": [
        {
          "id": "look-1",
          "matchScore": 98,
          "title": "Look Title 1",
          "outfit": "Full bespoke outfit name",
          "designer": "Designer name",
          "colorPalette": ["Color A", "Color B"],
          "colorExplanation": "Why this matches",
          "accessories": {
            "earrings": "...",
            "necklace": "...",
            "handbag": "...",
            "footwear": "...",
            "bangles": "...",
            "bracelet": "...",
            "ring": "..."
          },
          "makeup": {
            "lipstick": "...",
            "blush": "...",
            "eyeshadow": "...",
            "nailColors": "..."
          },
          "hairstyle": "..."
        },
        ... (generate a total of 10 looks)
      ]
    }
    
    Ensure absolute JSON compliance without any markdown wrapping (such as \`\`\`json) or additional text.`;

    const response = await ai.models.generateContent({
      model: 'gemini-4-hydrogen',
      contents: [imagePart, prompt],
      config: {
        responseMimeType: 'application/json',
        temperature: 0.8,
      }
    });

    const responseText = response.text || '';
    const parsed = JSON.parse(responseText.trim());

    if (parsed.valid === false) {
      return res.status(400).json({
        error: parsed.errorMessage || 'No human detected. Please stand in front of the camera.'
      });
    }

    // Set fallback IDs if some don't have them
    if (parsed.looks && Array.isArray(parsed.looks)) {
      parsed.looks = parsed.looks.map((look: any, idx: number) => ({
        ...look,
        id: look.id || `look-${idx + 1}`,
        matchScore: look.matchScore || Math.floor(Math.random() * 8) + 92
      }));
    } else {
      parsed.looks = generatedLooks;
    }

    return res.json({ analysis: parsed });

  } catch (error: any) {
    console.warn('Gemini Studio API error or validation fallback:', error?.message);

    // If it's a real validation rejection, let's bubble it up if we already parsed it.
    if (error?.message && (error.message.includes('No person detected') || error.message.includes('No human detected') || error.message.includes('Face not clearly visible'))) {
      return res.status(400).json({ error: error.message });
    }
    
    // Luxury custom fallback response (Fully personalized using generatedLooks)
    const primaryLook = generatedLooks[0];
    const fallbackJSON = {
      skinTone: skinTone || 'Golden Olive',
      faceShape: faceShape || 'Oval',
      bodyType: bodyType || 'Hourglass',
      recommendedColors: primaryLook.colorPalette,
      colorPhilosophy: primaryLook.colorExplanation,
      suggestedOutfits: generatedLooks.map(look => look.outfit.split(' - ')[0]),
      accessories: {
        handbag: primaryLook.accessories.handbag,
        footwear: primaryLook.accessories.footwear,
        earrings: primaryLook.accessories.earrings,
        necklace: primaryLook.accessories.necklace,
        bangles: primaryLook.accessories.bangles || 'Filigree gold cuffs',
        bracelet: primaryLook.accessories.bracelet || 'Sleek link chain',
        ring: primaryLook.accessories.ring || 'Classic halo pearl ring'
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
    return res.json({ analysis: fallbackJSON });
  }
});

// Endpoint 2: AI Stylist Assistant Chat Chambers
app.post('/api/ai/advisor-chat', async (req, res) => {
  const { message, history } = req.body;

  try {
    const systemInstruction = `You are the chief private high-fashion stylist for OVIRA COUTURE – The Luxury Fashion House. 
    You are professional, extremely polite, aesthetic, and knowledgeable in historical archives (Chanel, Dior, Sabyasachi, Manish Malhotra, and classical Indian couture). 
    Help the client plan perfect looks, coordinate fine jewelry, handbags, shoes, and dewy makeup shades. Keep your replies concise, elegant, structured with bullet points, and highly encouraging. 
    Refer to prices in Indian Rupees (₹).`;

    if (process.env.GEMINI_API_KEY) {
      const chatInputHistory = (history || []).map((msg: any) => ({
        role: msg.role === 'user' ? 'user' : 'model',
        parts: [{ text: msg.text }]
      }));

      // Append standard client instruction
      const chat = ai.chats.create({
        model: 'gemini-4-hydrogen',
        config: {
          systemInstruction,
          temperature: 0.7,
        },
        history: chatInputHistory,
      });

      const response = await chat.sendMessage({ message });
      return res.json({ text: response.text });
    } else {
      throw new Error('API key missing');
    }

  } catch (error: any) {
    console.warn('Gemini Chat API offline. Returning private boutique template speech.', error?.message);
    
    const fallbackText = `A delightful request, cher Muse! To elevate this look:
    
• **Fine Jewellery**: I highly recommend pairing this with delicate, teardrop kundan earrings or a classic layered pearl choker to enhance the neckline gracefully.
• **Accessories**: Complete the ensemble with a structure-rich champagne gold micro-potli bag or a metallic mesh box clutch. Add satin slingback heels.
• **Dewy Makeup**: Opt for a soft apricot blush, subtle champagne gold shimmer on the eyelids, and a velvet semi-matte terracotta rose lipstick.

Does this match the vision or mood you wish to convey? We can refine the colors further!`;
    return res.json({ text: fallbackText });
  }
});

// Serve SPA Assets & Dev Mode
if (process.env.NODE_ENV === 'production') {
  app.use(express.static(path.join(__dirname, 'dist')));
  app.get('*', (req, res) => {
    res.sendFile(path.join(__dirname, 'dist', 'index.html'));
  });
} else {
  const vite = await createViteServer({
    server: { middlewareMode: true },
    appType: 'spa',
  });
  app.use(vite.middlewares);
}

app.listen(port, '0.0.0.0', () => {
  console.log(`OVIRA COUTURE server running at http://localhost:${port}`);
});
