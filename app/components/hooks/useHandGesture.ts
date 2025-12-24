import { useRef, useState, type RefObject, useCallback } from "react";
import { GestureMode, DetectedGesture } from "@/app/types";
import { MODES, DEFAULT_TEXT_CONTENT } from "@/app/config";

import type { Results } from "@mediapipe/hands";
import { useCamera } from "@/app/components/hooks/useCamera";
import { useHandDetection } from "@/app/components/hooks/useHandDetection";
import { calculateHandMetrics, analyzeGestures } from "@/app/utils/handGestureUtils";

export const useHandGesture = (videoRef: RefObject<HTMLVideoElement | null>) => {
  const targetScaleRef = useRef<number>(1.0);
  const [status, setStatus] = useState("Tình yêu đang tới...");
  const [isHandDetected, setIsHandDetected] = useState(false);
  const [gestureMode, setGestureMode] = useState<GestureMode>(MODES.HEART);
  const [detectedGesture, setDetectedGesture] = useState<DetectedGesture>(DetectedGesture.None);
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

  // Debounce Refs
  const lastGestureRef = useRef<{ gesture: DetectedGesture, timestamp: number }>({ gesture: DetectedGesture.None, timestamp: 0 });
  const DEBOUNCE_DELAY = 100; // ms

  const onResults = useCallback((results: Results) => {
    // 1. Calculate Metrics (Handedness, Rotation, Openness, Distance)
    const metrics = calculateHandMetrics(results);

    // Update Metric States (Optimized with refs)
    if (metrics.handedness !== prevHandedness.current) {
        setHandedness(metrics.handedness);
        prevHandedness.current = metrics.handedness;
    }

    if (Math.abs(metrics.rotation.x - prevRotationCoords.current.x) > 0.01 || Math.abs(metrics.rotation.y - prevRotationCoords.current.y) > 0.01) {
        setRotationCoords(metrics.rotation);
        prevRotationCoords.current = metrics.rotation;
    }

    if (Math.abs(metrics.handDistance - prevHandDistance.current) > 0.01) {
        setHandDistance(metrics.handDistance);
        prevHandDistance.current = metrics.handDistance;
    }

    setHandOpenness(metrics.openness);

    // 2. Hand Detection & Status
    if (results.multiHandLandmarks && results.multiHandLandmarks.length > 0) {
      setIsHandDetected(true);
      setStatus(`Đang điều khiển bằng tay (${metrics.handedness})`);

      // 3. Analyze Gestures (Pure Logic)
      const analysis = analyzeGestures(results);
      const candidateDetectedGesture = analysis.detectedGesture;

      // 4. Debouncing Logic
      const now = Date.now();
      
      // If candidate is different from LAST candidate, reset timer
      if (candidateDetectedGesture !== lastGestureRef.current.gesture) {
          lastGestureRef.current = { gesture: candidateDetectedGesture, timestamp: now };
      } else {
          // If consistent for DEBOUNCE_DELAY, apply changes to State
          if (now - lastGestureRef.current.timestamp > DEBOUNCE_DELAY) {
               
               if (detectedGesture !== candidateDetectedGesture) setDetectedGesture(candidateDetectedGesture);
               
               // Only update undefined values if they are present in analysis (meaning a gesture explicitly changed them)
               if (analysis.targetMode) setGestureMode(analysis.targetMode);
               if (analysis.shouldPlayMusic !== undefined) setIsPlayingMusic(analysis.shouldPlayMusic);
               if (analysis.shouldShowModule !== undefined) setIsModuleVisible(analysis.shouldShowModule);
               
               if (analysis.targetScale !== undefined) targetScaleRef.current = analysis.targetScale;
               
               setNoelState(analysis.noelState);
          }
      }

      // Dual Hand Scale Override (Analog, non-debounced)
      if (metrics.dualHandScale) {
         targetScaleRef.current = metrics.dualHandScale;
      }

    } else {
      // 5. Reset Logic (No hands)
      setIsHandDetected(false);
      setStatus("Giơ tay lên để điều khiển");
      setDetectedGesture(DetectedGesture.None);
      setHandOpenness(0);
      setRotationCoords({x: 0, y: 0});
      setHandedness("None");
      prevHandedness.current = "None";
      setNoelState({ burst: false, spin: false });
      
      // Reset debounce
      lastGestureRef.current = { gesture: DetectedGesture.None, timestamp: Date.now() };
    }
  }, [detectedGesture]);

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