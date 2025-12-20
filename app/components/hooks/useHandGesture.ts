import { useRef, useState, type RefObject, useCallback } from "react";
import { GestureMode } from "@/app/types";
import { MODES } from "@/app/config/menu";
import { DEFAULT_TEXT_CONTENT } from "@/app/config/content";
import type { Results } from "@mediapipe/hands";
import { useCamera } from "@/app/components/hooks/useCamera";
import { useHandDetection } from "@/app/components/hooks/useHandDetection";

export const useHandGesture = (videoRef: RefObject<HTMLVideoElement | null>) => {
  const targetScaleRef = useRef<number>(1.0);
  const [status, setStatus] = useState("Tình yêu đang tới...");
  const [isHandDetected, setIsHandDetected] = useState(false);
  const [gestureMode, setGestureMode] = useState<GestureMode>(MODES.HEART);
  const [detectedGesture, setDetectedGesture] = useState<string>("None");
  const [handOpenness, setHandOpenness] = useState<number>(0);
  const [rotationCoords, setRotationCoords] = useState<{x: number, y: number}>({x: 0, y: 0});
  const [handDistance, setHandDistance] = useState<number>(0);

  const [handedness, setHandedness] = useState<"Left" | "Right" | "Both" | "None">("None");
  const [isPlayingMusic, setIsPlayingMusic] = useState(false);
  const [isModuleVisible, setIsModuleVisible] = useState(true);
  const [noelState, setNoelState] = useState({ burst: false, spin: false });

  const [textContent] = useState<string[]>([DEFAULT_TEXT_CONTENT.line1, DEFAULT_TEXT_CONTENT.line2]);

  // Refs for optimization (prevent frequent re-renders)
  const prevRotationCoords = useRef({ x: 0, y: 0 });
  const prevHandDistance = useRef(0);
  const prevHandedness = useRef<"Left" | "Right" | "Both" | "None">("None");

  const onResults = useCallback((results: Results) => {
    if (results.multiHandLandmarks && results.multiHandLandmarks.length > 0) {
      setIsHandDetected(true);
      
      // --- Handedness Logic ---
      let currentHandedness: "Left" | "Right" | "Both" | "None" = "None";
      if (results.multiHandedness) {
          if (results.multiHandedness.length === 1) {
              // MediaPipe Labels: "Left" implies user's left hand (if mirrored)
              const label = results.multiHandedness[0].label;
              currentHandedness = label === "Left" ? "Left" : "Right";
          } else if (results.multiHandedness.length >= 2) {
              currentHandedness = "Both";
          }
      }

      if (currentHandedness !== prevHandedness.current) {
          setHandedness(currentHandedness);
          prevHandedness.current = currentHandedness;
      }

      // --- Process Each Hand ---
      let newGestureMode = gestureMode;
      let newDetectedGesture = detectedGesture;
      let thumbUpCount = 0;
      let thumbDownCount = 0;
      let burst = false;
      let spin = false;

      // We process all hands to find commands
      for (let i = 0; i < results.multiHandLandmarks.length; i++) {
        const landmarks = results.multiHandLandmarks[i];
        const label = results.multiHandedness ? results.multiHandedness[i].label : (i === 0 ? "Right" : "Left"); // Fallback

        // Finger States
        const isFingerUp = (tipId: number, pipId: number) => landmarks[tipId].y < landmarks[pipId].y;
        
        const indexUp = isFingerUp(8, 6);
        const middleUp = isFingerUp(12, 10);
        const ringUp = isFingerUp(16, 14);
        const pinkyUp = isFingerUp(20, 18);
        
        // Thumb Logic
        const thumbTip = landmarks[4];
        const thumbIP = landmarks[3];
        const isThumbUp = thumbTip.y < thumbIP.y;
        const isThumbDown = thumbTip.y > thumbIP.y;
        
        // Strict Gestures for Global Control
        const isStrictThumbUp = isThumbUp && !indexUp && !middleUp && !ringUp && !pinkyUp;
        // Strict Thumb Down: Thumb pointing down, others folded
        const isStrictThumbDown = isThumbDown && !indexUp && !middleUp && !ringUp && !pinkyUp;

        if (isStrictThumbUp) thumbUpCount++;
        if (isStrictThumbDown) thumbDownCount++;
        
        if (label === "Right") {
           // --- Right Hand: Menu Selection (Cumulative Fingers) ---
           // Index finger up → select menu heart 
           if (indexUp && !middleUp && !ringUp && !pinkyUp) {
               newGestureMode = MODES.HEART;
               newDetectedGesture = "Right: Index (Heart)";
           }
           // Index + Middle fingers up → choose earth
           else if (indexUp && middleUp && !ringUp && !pinkyUp) {
               newGestureMode = MODES.EARTH;
               newDetectedGesture = "Right: Index+Middle (Earth)";
           }
           // Index + Middle + Ring fingers up → choose text
           else if (indexUp && middleUp && ringUp && !pinkyUp) {
               newGestureMode = MODES.TEXT;
               newDetectedGesture = "Right: 3 Fingers (Text)";
           }
           // All 4 fingers up → choose noel
           else if (indexUp && middleUp && ringUp && pinkyUp) {
               newGestureMode = MODES.NOEL;
               if (isThumbUp) {
                  // 5 Fingers (Thumb Up) -> Burst
                  burst = true;
                  newDetectedGesture = "Right: Open (Burst)";
               } else {
                  // 4 Fingers (Thumb Tucked/Neutral) -> Normal Noel
                  newDetectedGesture = "Right: 4 Fingers (Noel)";
               }
           }
        } 
        else if (label === "Left") {
           // --- Left Hand: Music & Zoom Control ---
           // Victor finger up (Index + Middle) → play music
           if (indexUp && middleUp && !ringUp && !pinkyUp) {
               setIsPlayingMusic(true);
               newDetectedGesture = "Left: Victor (Play Music)";
               targetScaleRef.current = 1.0;
           }
           // Ring finger up → stop music
           else if (!indexUp && !middleUp && ringUp && !pinkyUp) {
               setIsPlayingMusic(false);
               newDetectedGesture = "Left: Ring Up (Stop Music)";
               targetScaleRef.current = 1.0;
           }
           // Left fully open → zoom IN (Expand)
           else if (indexUp && middleUp && ringUp && pinkyUp && isThumbUp) {
               targetScaleRef.current = 1.5; // Zoom In Scale
               newDetectedGesture = "Left Open: Zoom In";
           }
           // Left fist/closed → zoom OUT (Shrink) AND Spin
           else if (!indexUp && !middleUp && !ringUp && !pinkyUp) {
               targetScaleRef.current = 0.5; // Zoom Out Scale
               spin = true; // Enable Spin
               newDetectedGesture = "Left Fist: Zoom Out / Spin";
           } else {
               // Default scale
               targetScaleRef.current = 1.0;
           }
        }
      }

      // --- Global Two-Hand Gestures ---
      if (thumbUpCount === 2) {
          setIsModuleVisible(true);
          newDetectedGesture = "Double Thumbs Up: Show Module";
      } else if (thumbDownCount === 2) {
          setIsModuleVisible(false);
          newDetectedGesture = "Double Thumbs Down: Hide Module";
      }
      
      setNoelState({ burst, spin });

      // Preserve old logic for Rotation / Distance / Openness using the first hand (usually primary)
      // or average? Let's stick to first hand for basic interactions like rotation
      const landmarks = results.multiHandLandmarks[0];
      
      // --- Hand Coords & Rotation Logic ---
      let rx = (landmarks[9].x - 0.5) * 2;
      let ry = (landmarks[9].y - 0.5) * 2;
      let hDist = 0;

      if (results.multiHandLandmarks.length === 2) {
         const lm2 = results.multiHandLandmarks[1];
         hDist = Math.hypot(landmarks[9].x - lm2[9].x, landmarks[9].y - lm2[9].y);
         
         const rightHandIndex = results.multiHandedness && results.multiHandedness.findIndex(h => h.label === "Right");
         if (rightHandIndex !== -1 && rightHandIndex !== undefined) {
             const rhLandmarks = results.multiHandLandmarks[rightHandIndex];
             rx = (rhLandmarks[9].x - 0.5) * 2;
             ry = (rhLandmarks[9].y - 0.5) * 2;
         }
      }
      
      // Update Coords
      if (Math.abs(rx - prevRotationCoords.current.x) > 0.01 || Math.abs(ry - prevRotationCoords.current.y) > 0.01) {
          setRotationCoords({ x: rx, y: ry });
          prevRotationCoords.current = { x: rx, y: ry };
      }

      if (Math.abs(hDist - prevHandDistance.current) > 0.01) {
          setHandDistance(hDist);
          prevHandDistance.current = hDist;
      }

      // Update States
      if (newGestureMode !== gestureMode) setGestureMode(newGestureMode);
      if (newDetectedGesture !== detectedGesture) setDetectedGesture(newDetectedGesture);


      // --- Hand Openness Calculation (First Hand) ---
      const getDist = (i: number, j: number) => {
         return Math.sqrt(
           Math.pow(landmarks[i].x - landmarks[j].x, 2) + 
           Math.pow(landmarks[i].y - landmarks[j].y, 2)
         );
      };
      
      const scale = getDist(0, 9);
      if (scale > 0) {
         const tipIds = [4, 8, 12, 16, 20];
         let totalTipDist = 0;
         tipIds.forEach(id => totalTipDist += getDist(0, id));
         const avgTipDist = totalTipDist / 5;
         const ratio = avgTipDist / scale;
         const rawOpenness = (ratio - 0.8) / (2.2 - 0.8);
         const clampedOpenness = Math.max(0, Math.min(1, rawOpenness));
         setHandOpenness(Math.round(clampedOpenness * 100) / 100);
      }

      setStatus("Đang điều khiển bằng tay (" + currentHandedness + ")");

      // Dual hand scale logic
      if (results.multiHandLandmarks.length === 2) {
         const hand1 = results.multiHandLandmarks[0][9];
         const hand2 = results.multiHandLandmarks[1][9];
         const dist = Math.sqrt(Math.pow(hand1.x - hand2.x, 2) + Math.pow(hand1.y - hand2.y, 2));
         targetScaleRef.current = 1 + Math.max(0, dist - 0.1) * 6;
      }

    } else {
      setIsHandDetected(false);
      setStatus("Giơ tay lên để điều khiển");
      setDetectedGesture("None");
      setHandOpenness(0);
      setRotationCoords({x: 0, y: 0});
      setHandedness("None");
      prevHandedness.current = "None";
      setNoelState({ burst: false, spin: false });
    }
  }, [gestureMode, detectedGesture]); // Adding gestureMode and detectedGesture to deps

  // Initialize Hands
  const handsRef = useHandDetection(onResults);

  // Initialize Camera
  const onFrame = useCallback(async () => {
      if (videoRef.current && handsRef.current) {
          await handsRef.current.send({ image: videoRef.current });
      }
  }, [videoRef, handsRef]);

  useCamera(videoRef, onFrame);

  return { targetScaleRef, status, isHandDetected, gestureMode, detectedGesture, setGestureMode, handOpenness, textContent, rotationCoords, handDistance, handedness, isPlayingMusic, isModuleVisible, noelState };
};