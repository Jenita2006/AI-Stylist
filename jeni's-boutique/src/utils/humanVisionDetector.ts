import {
  DrawingUtils,
  FaceDetector,
  FaceDetectorResult,
  FaceLandmarker,
  FaceLandmarkerResult,
  FilesetResolver,
  NormalizedLandmark
} from '@mediapipe/tasks-vision';

export interface HumanVisionResult {
  humanDetected: boolean;
  faceDetected: boolean;
  leftEyeDetected: boolean;
  rightEyeDetected: boolean;
  noseDetected: boolean;
  mouthDetected: boolean;
  earsDetected: boolean;
  contourDetected: boolean;
  confidenceScore: number; // 0 if no face detected, else genuine ML probability %
  lightingStatus: 'perfect' | 'poor';
  brightness: number; // 0-100 scale
  estimatedSkinTone: string | null;
  estimatedUndertone: string | null;
  estimatedFaceShape: string | null;
  statusMessage: string;
}

const WASM_PATH = '/mediapipe/wasm';
const FACE_DETECTOR_MODEL = '/mediapipe/models/blaze_face_short_range.tflite';
const FACE_LANDMARKER_MODEL = '/mediapipe/models/face_landmarker.task';

let wasmFilesetPromise: Promise<any> | null = null;
let videoDetectorPromise: Promise<FaceDetector> | null = null;
let videoLandmarkerPromise: Promise<FaceLandmarker> | null = null;
let imageDetectorPromise: Promise<FaceDetector> | null = null;
let imageLandmarkerPromise: Promise<FaceLandmarker> | null = null;

let lastVideoTimestamp = 0;

function getWasmFileset() {
  if (!wasmFilesetPromise) {
    wasmFilesetPromise = FilesetResolver.forVisionTasks(WASM_PATH);
  }
  return wasmFilesetPromise;
}

async function createFaceDetectorWithFallback(runningMode: 'VIDEO' | 'IMAGE'): Promise<FaceDetector> {
  const vision = await getWasmFileset();
  try {
    return await FaceDetector.createFromOptions(vision, {
      baseOptions: {
        modelAssetPath: FACE_DETECTOR_MODEL,
        delegate: 'GPU'
      },
      runningMode,
      minDetectionConfidence: 0.55,
      minSuppressionThreshold: 0.3
    });
  } catch {
    return await FaceDetector.createFromOptions(vision, {
      baseOptions: {
        modelAssetPath: FACE_DETECTOR_MODEL,
        delegate: 'CPU'
      },
      runningMode,
      minDetectionConfidence: 0.55,
      minSuppressionThreshold: 0.3
    });
  }
}

async function createFaceLandmarkerWithFallback(runningMode: 'VIDEO' | 'IMAGE'): Promise<FaceLandmarker> {
  const vision = await getWasmFileset();
  try {
    return await FaceLandmarker.createFromOptions(vision, {
      baseOptions: {
        modelAssetPath: FACE_LANDMARKER_MODEL,
        delegate: 'GPU'
      },
      runningMode,
      numFaces: 1,
      minFaceDetectionConfidence: 0.5,
      minFacePresenceConfidence: 0.5,
      minTrackingConfidence: 0.5,
      outputFaceBlendshapes: false,
      outputFacialTransformationMatrixes: false
    });
  } catch {
    return await FaceLandmarker.createFromOptions(vision, {
      baseOptions: {
        modelAssetPath: FACE_LANDMARKER_MODEL,
        delegate: 'CPU'
      },
      runningMode,
      numFaces: 1,
      minFaceDetectionConfidence: 0.5,
      minFacePresenceConfidence: 0.5,
      minTrackingConfidence: 0.5,
      outputFaceBlendshapes: false,
      outputFacialTransformationMatrixes: false
    });
  }
}

export async function ensureVideoVisionModels(): Promise<{
  detector: FaceDetector;
  landmarker: FaceLandmarker;
}> {
  if (!videoDetectorPromise) {
    videoDetectorPromise = createFaceDetectorWithFallback('VIDEO');
  }
  if (!videoLandmarkerPromise) {
    videoLandmarkerPromise = createFaceLandmarkerWithFallback('VIDEO');
  }
  const [detector, landmarker] = await Promise.all([
    videoDetectorPromise,
    videoLandmarkerPromise
  ]);
  return { detector, landmarker };
}

export async function ensureImageVisionModels(): Promise<{
  detector: FaceDetector;
  landmarker: FaceLandmarker;
}> {
  if (!imageDetectorPromise) {
    imageDetectorPromise = createFaceDetectorWithFallback('IMAGE');
  }
  if (!imageLandmarkerPromise) {
    imageLandmarkerPromise = createFaceLandmarkerWithFallback('IMAGE');
  }
  const [detector, landmarker] = await Promise.all([
    imageDetectorPromise,
    imageLandmarkerPromise
  ]);
  return { detector, landmarker };
}

function isInFrame(lm: NormalizedLandmark | { x: number; y: number } | undefined, margin = 0.02): boolean {
  if (!lm) return false;
  return lm.x >= -margin && lm.x <= 1 + margin && lm.y >= -margin && lm.y <= 1 + margin;
}

function dist2D(a: { x: number; y: number }, b: { x: number; y: number }): number {
  return Math.hypot(a.x - b.x, a.y - b.y);
}

function classifyFaceShape(landmarks: NormalizedLandmark[]): string {
  const topForehead = landmarks[10];
  const chin = landmarks[152];
  const leftCheek = landmarks[234];
  const rightCheek = landmarks[454];
  const leftForehead = landmarks[103];
  const rightForehead = landmarks[332];
  const leftJaw = landmarks[172];
  const rightJaw = landmarks[397];

  if (!topForehead || !chin || !leftCheek || !rightCheek || !leftForehead || !rightForehead || !leftJaw || !rightJaw) {
    return 'Oval';
  }

  const faceHeight = dist2D(topForehead, chin);
  const cheekWidth = dist2D(leftCheek, rightCheek);
  const foreheadWidth = dist2D(leftForehead, rightForehead);
  const jawWidth = dist2D(leftJaw, rightJaw);

  if (cheekWidth === 0) return 'Oval';

  const lengthToWidth = faceHeight / cheekWidth;

  if (foreheadWidth > jawWidth * 1.15 && cheekWidth >= foreheadWidth * 0.92) {
    return 'Heart';
  }
  if (cheekWidth > foreheadWidth * 1.12 && cheekWidth > jawWidth * 1.15) {
    return 'Diamond';
  }
  if (lengthToWidth < 1.18 && Math.abs(cheekWidth - jawWidth) < cheekWidth * 0.16) {
    return jawWidth / cheekWidth > 0.86 ? 'Square' : 'Round';
  }
  if (Math.abs(foreheadWidth - jawWidth) < cheekWidth * 0.14 && lengthToWidth <= 1.25 && jawWidth / cheekWidth > 0.84) {
    return 'Square';
  }
  return 'Oval';
}

function sampleBrightnessAndSkinTone(
  source: HTMLVideoElement | HTMLImageElement,
  landmarks?: NormalizedLandmark[]
): {
  brightnessPercent: number;
  skinTone: string | null;
  undertone: string | null;
} {
  const sampleCanvas = document.createElement('canvas');
  const sw = 120;
  const sh = 120;
  sampleCanvas.width = sw;
  sampleCanvas.height = sh;
  const ctx = sampleCanvas.getContext('2d', { willReadFrequently: true });
  if (!ctx) {
    return { brightnessPercent: 60, skinTone: null, undertone: null };
  }

  ctx.drawImage(source, 0, 0, sw, sh);
  const imgData = ctx.getImageData(0, 0, sw, sh).data;

  // Overall frame brightness
  let frameLumSum = 0;
  const totalPixels = sw * sh;
  for (let i = 0; i < imgData.length; i += 4) {
    frameLumSum += 0.299 * imgData[i] + 0.587 * imgData[i + 1] + 0.114 * imgData[i + 2];
  }
  const frameBrightness = Math.round(((frameLumSum / totalPixels) / 255) * 100);

  if (!landmarks || landmarks.length < 468) {
    return { brightnessPercent: frameBrightness, skinTone: null, undertone: null };
  }

  // Sample skin directly from left cheek (117, 118, 50), right cheek (346, 347, 280), and forehead (151)
  const sampleIndices = [117, 118, 50, 346, 347, 280, 151, 9];
  let rSum = 0;
  let gSum = 0;
  let bSum = 0;
  let count = 0;

  for (const idx of sampleIndices) {
    const lm = landmarks[idx];
    if (!lm) continue;
    const cx = Math.min(sw - 2, Math.max(1, Math.round(lm.x * sw)));
    const cy = Math.min(sh - 2, Math.max(1, Math.round(lm.y * sh)));

    for (let dy = -1; dy <= 1; dy++) {
      for (let dx = -1; dx <= 1; dx++) {
        const pIdx = ((cy + dy) * sw + (cx + dx)) * 4;
        rSum += imgData[pIdx];
        gSum += imgData[pIdx + 1];
        bSum += imgData[pIdx + 2];
        count++;
      }
    }
  }

  if (count === 0) {
    return { brightnessPercent: frameBrightness, skinTone: null, undertone: null };
  }

  const avgR = rSum / count;
  const avgG = gSum / count;
  const avgB = bSum / count;
  const skinLum = 0.299 * avgR + 0.587 * avgG + 0.114 * avgB;
  const skinBrightness = Math.round((skinLum / 255) * 100);
  const warmth = avgR - avgB;

  let skinTone = 'Golden Olive';
  let undertone = 'Neutral Golden';

  if (skinLum > 195) {
    skinTone = 'Fair/Ivory';
    undertone = warmth > 28 ? 'Warm Ivory' : 'Rosy Cool';
  } else if (skinLum > 160) {
    skinTone = 'Peachy Warm';
    undertone = warmth > 32 ? 'Warm Peach' : 'Neutral Soft Peach';
  } else if (skinLum > 120) {
    skinTone = 'Golden Olive';
    undertone = warmth > 30 ? 'Golden Olive' : 'Neutral Olive';
  } else if (skinLum > 82) {
    skinTone = 'Deep Bronze';
    undertone = warmth > 26 ? 'Rich Warm Golden' : 'Neutral Deep Bronze';
  } else {
    skinTone = 'Warm Espresso';
    undertone = warmth > 20 ? 'Warm Espresso' : 'Deep Cool Espresso';
  }

  return {
    brightnessPercent: Math.max(frameBrightness, skinBrightness),
    skinTone,
    undertone
  };
}

function drawDetectedFaceOverlay(
  overlayCanvas: HTMLCanvasElement | null | undefined,
  sourceWidth: number,
  sourceHeight: number,
  landmarks?: NormalizedLandmark[],
  keypoints?: { x: number; y: number }[]
) {
  if (!overlayCanvas) return;

  if (overlayCanvas.width !== sourceWidth || overlayCanvas.height !== sourceHeight) {
    overlayCanvas.width = sourceWidth;
    overlayCanvas.height = sourceHeight;
  }

  const ctx = overlayCanvas.getContext('2d');
  if (!ctx) return;

  ctx.clearRect(0, 0, overlayCanvas.width, overlayCanvas.height);

  if (!landmarks || landmarks.length === 0) {
    return;
  }

  const drawingUtils = new DrawingUtils(ctx);

  // Subtle translucent mesh tesselation
  drawingUtils.drawConnectors(landmarks, FaceLandmarker.FACE_LANDMARKS_TESSELATION, {
    color: 'rgba(16, 185, 129, 0.16)',
    lineWidth: 0.7
  });

  // Outer facial contour & jawline
  drawingUtils.drawConnectors(landmarks, FaceLandmarker.FACE_LANDMARKS_FACE_OVAL, {
    color: 'rgba(16, 185, 129, 0.85)',
    lineWidth: 1.5
  });

  // Eyes & eyebrows
  drawingUtils.drawConnectors(landmarks, FaceLandmarker.FACE_LANDMARKS_LEFT_EYE, {
    color: '#34d399',
    lineWidth: 1.5
  });
  drawingUtils.drawConnectors(landmarks, FaceLandmarker.FACE_LANDMARKS_RIGHT_EYE, {
    color: '#34d399',
    lineWidth: 1.5
  });
  drawingUtils.drawConnectors(landmarks, FaceLandmarker.FACE_LANDMARKS_LEFT_EYEBROW, {
    color: 'rgba(245, 158, 11, 0.8)',
    lineWidth: 1.2
  });
  drawingUtils.drawConnectors(landmarks, FaceLandmarker.FACE_LANDMARKS_RIGHT_EYEBROW, {
    color: 'rgba(245, 158, 11, 0.8)',
    lineWidth: 1.2
  });

  // Lips / Mouth
  drawingUtils.drawConnectors(landmarks, FaceLandmarker.FACE_LANDMARKS_LIPS, {
    color: '#fbbf24',
    lineWidth: 1.4
  });

  // Highlight Nose Tip (1), Left Eye (468/159), Right Eye (473/386), Mouth (13), Left/Right Ear Edges (234, 454)
  const keyIndices = [1, 13, 159, 386, 234, 454];
  for (const idx of keyIndices) {
    const pt = landmarks[idx];
    if (!pt) continue;
    ctx.beginPath();
    ctx.arc(pt.x * overlayCanvas.width, pt.y * overlayCanvas.height, 3.2, 0, Math.PI * 2);
    ctx.fillStyle = idx === 234 || idx === 454 ? '#f59e0b' : '#10b981';
    ctx.fill();
  }

  // Also draw BlazeFace ear tragion keypoints if available
  if (keypoints && keypoints.length >= 6) {
    for (const earIdx of [4, 5]) {
      const kp = keypoints[earIdx];
      if (kp && kp.x >= 0 && kp.x <= 1 && kp.y >= 0 && kp.y <= 1) {
        ctx.beginPath();
        ctx.arc(kp.x * overlayCanvas.width, kp.y * overlayCanvas.height, 3.5, 0, Math.PI * 2);
        ctx.fillStyle = '#f59e0b';
        ctx.fill();
      }
    }
  }
}

function evaluateDetectionResults(
  detectorResult: FaceDetectorResult,
  landmarkerResult: FaceLandmarkerResult,
  source: HTMLVideoElement | HTMLImageElement,
  overlayCanvas?: HTMLCanvasElement | null
): HumanVisionResult {
  const sourceW =
    source instanceof HTMLVideoElement
      ? source.videoWidth || 640
      : source.naturalWidth || source.width || 640;
  const sourceH =
    source instanceof HTMLVideoElement
      ? source.videoHeight || 480
      : source.naturalHeight || source.height || 480;

  const detection = detectorResult.detections?.[0];
  const landmarks = landmarkerResult.faceLandmarks?.[0];

  if (!detection || !landmarks || landmarks.length < 468) {
    drawDetectedFaceOverlay(overlayCanvas, sourceW, sourceH);
    const { brightnessPercent } = sampleBrightnessAndSkinTone(source);
    const lightingStatus = brightnessPercent < 12 ? 'poor' : 'perfect';

    return {
      humanDetected: false,
      faceDetected: false,
      leftEyeDetected: false,
      rightEyeDetected: false,
      noseDetected: false,
      mouthDetected: false,
      earsDetected: false,
      contourDetected: false,
      confidenceScore: 0,
      lightingStatus,
      brightness: brightnessPercent,
      estimatedSkinTone: null,
      estimatedUndertone: null,
      estimatedFaceShape: null,
      statusMessage:
        lightingStatus === 'poor'
          ? 'Improve lighting. Camera feed is too dark.'
          : 'No human face detected. Please position your face in front of the camera.'
    };
  }

  const mlScore = detection.categories?.[0]?.score ?? 0;
  const keypoints = detection.keypoints || [];

  // Keypoints from BlazeFace: 0=rightEye, 1=leftEye, 2=noseTip, 3=mouthCenter, 4=rightEarTragion, 5=leftEarTragion
  const kpRightEye = keypoints[0];
  const kpLeftEye = keypoints[1];
  const kpNose = keypoints[2];
  const kpMouth = keypoints[3];
  const kpRightEar = keypoints[4];
  const kpLeftEar = keypoints[5];

  // Landmarks from 478-point Face Mesh
  const lmLeftEyeOuter = landmarks[33];
  const lmLeftEyeInner = landmarks[133];
  const lmRightEyeInner = landmarks[362];
  const lmRightEyeOuter = landmarks[263];
  const lmNoseTip = landmarks[1];
  const lmNoseBridge = landmarks[168];
  const lmUpperLip = landmarks[13];
  const lmLowerLip = landmarks[14];
  const lmLeftMouth = landmarks[61];
  const lmRightMouth = landmarks[291];
  const lmForehead = landmarks[10];
  const lmChin = landmarks[152];
  const lmLeftEarEdge = landmarks[234];
  const lmRightEarEdge = landmarks[454];

  const leftEyeDetected =
    isInFrame(lmLeftEyeOuter) &&
    isInFrame(lmLeftEyeInner) &&
    (kpLeftEye ? isInFrame(kpLeftEye, 0.05) : true);

  const rightEyeDetected =
    isInFrame(lmRightEyeOuter) &&
    isInFrame(lmRightEyeInner) &&
    (kpRightEye ? isInFrame(kpRightEye, 0.05) : true);

  const eyeMidY =
    lmLeftEyeInner && lmRightEyeInner
      ? (lmLeftEyeInner.y + lmRightEyeInner.y) / 2
      : 0;

  const noseDetected =
    isInFrame(lmNoseTip) &&
    isInFrame(lmNoseBridge) &&
    (kpNose ? isInFrame(kpNose, 0.05) : true) &&
    lmNoseTip.y > eyeMidY;

  const mouthDetected =
    isInFrame(lmUpperLip) &&
    isInFrame(lmLowerLip) &&
    isInFrame(lmLeftMouth) &&
    isInFrame(lmRightMouth) &&
    (kpMouth ? isInFrame(kpMouth, 0.05) : true) &&
    lmUpperLip.y > lmNoseTip.y;

  // Check ears / pre-auricular landmarks from BlazeFace ear tragion keypoints + FaceMesh side edges
  const leftEarVisible = isInFrame(lmLeftEarEdge, 0.06) && (kpLeftEar ? isInFrame(kpLeftEar, 0.12) : true);
  const rightEarVisible = isInFrame(lmRightEarEdge, 0.06) && (kpRightEar ? isInFrame(kpRightEar, 0.12) : true);
  const earsDetected = (leftEarVisible || rightEarVisible) && keypoints.length >= 6;

  // Facial contour geometry sanity check
  const faceWidth = dist2D(lmLeftEarEdge, lmRightEarEdge);
  const faceHeight = dist2D(lmForehead, lmChin);
  const interOcularDist = dist2D(lmLeftEyeInner, lmRightEyeInner);
  const aspectRatio = faceWidth > 0 ? faceHeight / faceWidth : 0;

  const contourDetected =
    isInFrame(lmForehead, 0.05) &&
    isInFrame(lmChin, 0.05) &&
    faceWidth >= 0.08 &&
    faceHeight >= 0.1 &&
    aspectRatio >= 0.75 &&
    aspectRatio <= 2.3 &&
    interOcularDist >= faceWidth * 0.12;

  const allFeaturesValid =
    mlScore >= 0.55 &&
    leftEyeDetected &&
    rightEyeDetected &&
    noseDetected &&
    mouthDetected &&
    earsDetected &&
    contourDetected;

  const { brightnessPercent, skinTone, undertone } = sampleBrightnessAndSkinTone(
    source,
    allFeaturesValid ? landmarks : undefined
  );
  const lightingStatus = brightnessPercent < 12 ? 'poor' : 'perfect';

  if (!allFeaturesValid) {
    drawDetectedFaceOverlay(overlayCanvas, sourceW, sourceH);
    return {
      humanDetected: false,
      faceDetected: false,
      leftEyeDetected,
      rightEyeDetected,
      noseDetected,
      mouthDetected,
      earsDetected,
      contourDetected,
      confidenceScore: 0,
      lightingStatus,
      brightness: brightnessPercent,
      estimatedSkinTone: null,
      estimatedUndertone: null,
      estimatedFaceShape: null,
      statusMessage: 'Please center your full face inside the frame.'
    };
  }

  // Real face confirmed by ML models! Draw actual landmarks
  drawDetectedFaceOverlay(overlayCanvas, sourceW, sourceH, landmarks, keypoints);

  const faceShape = classifyFaceShape(landmarks);
  const confidenceScore = Math.min(99, Math.max(60, Math.round(mlScore * 100)));

  return {
    humanDetected: true,
    faceDetected: true,
    leftEyeDetected: true,
    rightEyeDetected: true,
    noseDetected: true,
    mouthDetected: true,
    earsDetected: true,
    contourDetected: true,
    confidenceScore,
    lightingStatus,
    brightness: brightnessPercent,
    estimatedSkinTone: skinTone,
    estimatedUndertone: undertone,
    estimatedFaceShape: faceShape,
    statusMessage: 'Human & face features verified. Ready for AI analysis.'
  };
}

export async function analyzeVideoFrameWithML(
  video: HTMLVideoElement,
  overlayCanvas?: HTMLCanvasElement | null
): Promise<HumanVisionResult | null> {
  if (!video.videoWidth || !video.videoHeight || video.readyState < 2) {
    return null;
  }

  const { detector, landmarker } = await ensureVideoVisionModels();
  const now = performance.now();
  const ts = now > lastVideoTimestamp ? now : lastVideoTimestamp + 1;
  lastVideoTimestamp = ts;

  const detectorResult = detector.detectForVideo(video, ts);
  const landmarkerResult = landmarker.detectForVideo(video, ts);

  return evaluateDetectionResults(detectorResult, landmarkerResult, video, overlayCanvas);
}

export async function analyzeImageWithML(
  image: HTMLImageElement,
  overlayCanvas?: HTMLCanvasElement | null
): Promise<HumanVisionResult> {
  const { detector, landmarker } = await ensureImageVisionModels();
  const detectorResult = detector.detect(image);
  const landmarkerResult = landmarker.detect(image);

  return evaluateDetectionResults(detectorResult, landmarkerResult, image, overlayCanvas);
}
