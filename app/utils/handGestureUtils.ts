import { Results, NormalizedLandmark } from "@mediapipe/hands";
import { DetectedGesture, GestureMode } from "@/app/types";
import { MODES } from "@/app/config";

// --- Types ---
export interface HandMetrics {
  rotation: { x: number; y: number };
  handDistance: number;
  openness: number;
  handedness: "Left" | "Right" | "Both" | "None";
  dualHandScale?: number;
}

export interface GestureAnalysis {
  detectedGesture: DetectedGesture;
  targetMode?: GestureMode; // Only defined if a mode-switching gesture is detected
  shouldPlayMusic?: boolean; // Only defined if music control gesture is detected
  targetScale?: number;
  noelState: { burst: boolean; spin: boolean };
  shouldShowModule?: boolean;
}

// --- Helpers ---
const getDist = (landmarks: NormalizedLandmark[], i: number, j: number) => {
  return Math.sqrt(
    Math.pow(landmarks[i].x - landmarks[j].x, 2) + 
    Math.pow(landmarks[i].y - landmarks[j].y, 2)
  );
};

const isFingerUp = (landmarks: NormalizedLandmark[], tipId: number, pipId: number) => 
    landmarks[tipId].y < landmarks[pipId].y;

// --- Main Functions ---

export const calculateHandMetrics = (results: Results): HandMetrics => {
  const metrics: HandMetrics = {
    rotation: { x: 0, y: 0 },
    handDistance: 0,
    openness: 0,
    handedness: "None",
  };

  if (!results.multiHandLandmarks || results.multiHandLandmarks.length === 0) return metrics;

  // 1. Handedness
  if (results.multiHandedness) {
      if (results.multiHandedness.length === 1) {
          const label = results.multiHandedness[0].label;
          metrics.handedness = label === "Left" ? "Left" : "Right";
      } else if (results.multiHandedness.length >= 2) {
          metrics.handedness = "Both";
      }
  }

  const landmarks = results.multiHandLandmarks[0];

  // 2. Rotation (First Hand)
  // Use Right Hand if available, otherwise first hand
  let rotLandmarks = landmarks;
  if (results.multiHandLandmarks.length === 2 && results.multiHandedness) {
      const rightIndex = results.multiHandedness.findIndex(h => h.label === "Right");
      if (rightIndex !== -1) rotLandmarks = results.multiHandLandmarks[rightIndex];
  }
  
  metrics.rotation.x = (rotLandmarks[9].x - 0.5) * 2;
  metrics.rotation.y = (rotLandmarks[9].y - 0.5) * 2;

  // 3. Hand Distance (Between two hands)
  if (results.multiHandLandmarks.length === 2) {
     const lm1 = results.multiHandLandmarks[0];
     const lm2 = results.multiHandLandmarks[1];
     metrics.handDistance = Math.hypot(lm1[9].x - lm2[9].x, lm1[9].y - lm2[9].y);

     // Dual Hand Scale
     metrics.dualHandScale = 1 + Math.max(0, metrics.handDistance - 0.1) * 6;
  }

  // 4. Openness (First Hand)
  const scale = getDist(landmarks, 0, 9);
  if (scale > 0) {
     const tipIds = [4, 8, 12, 16, 20];
     let totalTipDist = 0;
     tipIds.forEach(id => totalTipDist += getDist(landmarks, 0, id));
     const avgTipDist = totalTipDist / 5;
     const ratio = avgTipDist / scale;
     const rawOpenness = (ratio - 0.8) / (2.2 - 0.8);
     metrics.openness = Math.round(Math.max(0, Math.min(1, rawOpenness)) * 100) / 100;
  }

  return metrics;
};

export const analyzeGestures = (results: Results): GestureAnalysis => {
  const analysis: GestureAnalysis = {
    detectedGesture: DetectedGesture.None,
    noelState: { burst: false, spin: false },
  };

  if (!results.multiHandLandmarks || results.multiHandLandmarks.length === 0) return analysis;

  let thumbUpCount = 0;
  let thumbDownCount = 0;

  for (let i = 0; i < results.multiHandLandmarks.length; i++) {
    const landmarks = results.multiHandLandmarks[i];
    const label = results.multiHandedness ? results.multiHandedness[i].label : (i === 0 ? "Right" : "Left");

    // Finger States
    const indexUp = isFingerUp(landmarks, 8, 6);
    const middleUp = isFingerUp(landmarks, 12, 10);
    const ringUp = isFingerUp(landmarks, 16, 14);
    const pinkyUp = isFingerUp(landmarks, 20, 18);
    
    // Thumb Logic
    const thumbTip = landmarks[4];
    const thumbIP = landmarks[3];
    const isThumbUp = thumbTip.y < thumbIP.y;
    const isThumbDown = thumbTip.y > thumbIP.y;
    
    const isStrictThumbUp = isThumbUp && !indexUp && !middleUp && !ringUp && !pinkyUp;
    const isStrictThumbDown = isThumbDown && !indexUp && !middleUp && !ringUp && !pinkyUp;

    if (isStrictThumbUp) thumbUpCount++;
    if (isStrictThumbDown) thumbDownCount++;
    
    if (label === "Right") {
       if (indexUp && !middleUp && !ringUp && !pinkyUp) {
           analysis.targetMode = MODES.HEART;
           analysis.detectedGesture = DetectedGesture.RightIndexHeart;
       } else if (indexUp && middleUp && !ringUp && !pinkyUp) {
           analysis.targetMode = MODES.EARTH;
           analysis.detectedGesture = DetectedGesture.RightIndexMiddleEarth;
       } else if (indexUp && middleUp && ringUp && !pinkyUp) {
           analysis.targetMode = MODES.TEXT;
           analysis.detectedGesture = DetectedGesture.RightThreeText;
       } else if (indexUp && middleUp && ringUp && pinkyUp) {
           analysis.targetMode = MODES.NOEL;
           if (isThumbUp) {
              analysis.noelState.burst = true;
              analysis.detectedGesture = DetectedGesture.RightOpenBurst;
           } else {
              analysis.detectedGesture = DetectedGesture.RightFourNoel;
           }
       }
    } 
    else if (label === "Left") {
       if (indexUp && middleUp && !ringUp && !pinkyUp) {
           analysis.shouldPlayMusic = true;
           analysis.detectedGesture = DetectedGesture.LeftVictorPlay;
           analysis.targetScale = 1.0;
       } else if (!indexUp && !middleUp && ringUp && !pinkyUp) {
           analysis.shouldPlayMusic = false;
           analysis.detectedGesture = DetectedGesture.LeftRingStop;
           analysis.targetScale = 1.0;
       } else if (indexUp && middleUp && ringUp && pinkyUp && isThumbUp) {
           analysis.targetScale = 1.5;
           analysis.detectedGesture = DetectedGesture.LeftOpenZoomIn;
       } else if (!indexUp && !middleUp && !ringUp && !pinkyUp && !isThumbUp) {
           analysis.targetScale = 0.5;
           analysis.noelState.spin = true;
           analysis.detectedGesture = DetectedGesture.LeftFistZoomOutSpin;
       } else if (isThumbUp && !indexUp && !middleUp && !ringUp && pinkyUp) {
           // Shaka: Thumb + Pinky (+ maybe others down)
           analysis.detectedGesture = DetectedGesture.LeftThumbPinkyNext;
           analysis.targetScale = 1.0;
       } else if (!isThumbUp && indexUp && !middleUp && !ringUp && pinkyUp) {
           // Rock: Index + Pinky
           analysis.detectedGesture = DetectedGesture.LeftIndexPinkyPrev;
           analysis.targetScale = 1.0;
       } else {
           analysis.targetScale = 1.0;
       }
    }
  }

  // Global Two-Hand Gestures
  if (thumbUpCount === 2) {
      analysis.shouldShowModule = true;
      analysis.detectedGesture = DetectedGesture.DoubleThumbsUpShow;
  } else if (thumbDownCount === 2) {
      analysis.shouldShowModule = false;
      analysis.detectedGesture = DetectedGesture.DoubleThumbsDownHide;
  }

  return analysis;
};
