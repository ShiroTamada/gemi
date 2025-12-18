import { useEffect, useRef, useState, type RefObject } from "react";
import { env } from "@/app/config/env";
/* eslint-disable @typescript-eslint/no-explicit-any */
// import { Hands, Results } from "@mediapipe/hands";
// import { Camera } from "@mediapipe/camera_utils";

export const useHandGesture = (videoRef: RefObject<HTMLVideoElement | null>) => {
  const targetScaleRef = useRef<number>(1.0);
  const [status, setStatus] = useState("Tình yêu đang tới...");
  const [isHandDetected, setIsHandDetected] = useState(false);
  const [gestureMode, setGestureMode] = useState<"HEART" | "EARTH" | "TEXT">("HEART");
  const [detectedGesture, setDetectedGesture] = useState<string>("None");
  const [handOpenness, setHandOpenness] = useState<number>(0);

  const [textContent, setTextContent] = useState<string[]>(["Thu Thu", "I Love You"]);

  useEffect(() => {
    if (!videoRef.current) return;

    let hands: any;
    let camera: any;

    const loadMediaPipe = async () => {
      const { Hands } = await import("@mediapipe/hands");
      const { Camera } = await import("@mediapipe/camera_utils");

      hands = new Hands({
        locateFile: (file) => `${env.MEDIAPIPE_HANDS_URL}/${file}`,
      });

      hands.setOptions({
        maxNumHands: 2,
        modelComplexity: 1,
        minDetectionConfidence: 0.5,
        minTrackingConfidence: 0.5,
      });

      hands.onResults((results: any) => {
        if (results.multiHandLandmarks && results.multiHandLandmarks.length > 0) {
          setIsHandDetected(true);
          
          const landmarks = results.multiHandLandmarks[0];
          
          // --- Finger Detection Helpers ---
          const isFingerUp = (tipId: number, pipId: number) => landmarks[tipId].y < landmarks[pipId].y;
          const isFingerDown = (tipId: number, pipId: number) => landmarks[tipId].y > landmarks[pipId].y;
          
          // Check 4 fingers (Index, Middle, Ring, Pinky)
          const indexUp = isFingerUp(8, 6);
          const middleUp = isFingerUp(12, 10);
          const ringUp = isFingerUp(16, 14);
          const pinkyUp = isFingerUp(20, 18);
          
          const fingersUpCount = [indexUp, middleUp, ringUp, pinkyUp].filter(Boolean).length;
          const fourFingersFolded = fingersUpCount === 0;

          // Thumb Logic (Tip vs IP)
          // Thumbs Up: Tip is above IP (y is smaller)
          const thumbUp = landmarks[4].y < landmarks[3].y; 
          // Thumbs Down: Tip is below IP (y is larger)
          const thumbDown = landmarks[4].y > landmarks[3].y;

          // --- Gesture Mode Switching ---
          
          // Priority 1: LIKE (Thumb Up + 4 fingers folded)
          if (thumbUp && fourFingersFolded) {
             setGestureMode("TEXT");
             setDetectedGesture("👍 Thumbs Up (Like)");
             setTextContent(["Thu Thu", "I Love You"]);
          
          // Priority 2: DISLIKE (Thumb Down + 4 fingers folded)
          } else if (thumbDown && fourFingersFolded) {
             setGestureMode("TEXT");
             setDetectedGesture("👎 Thumbs Down (Dislike)");
             setTextContent(["Kệ em"]); // "Whatever" / "Ignore you"
          
          // Priority 3: Standard Modes
          } else if (fingersUpCount === 1) { 
             setGestureMode("HEART");
             setDetectedGesture("1 Finger (Heart)");
          } else if (fingersUpCount === 2) { 
             setGestureMode("EARTH");
             setDetectedGesture("2 Fingers (Earth)");
          } else if (fingersUpCount >= 3) { 
             setGestureMode("TEXT");
             setDetectedGesture("3+ Fingers (Text)");
             setTextContent(["Thu Thu", "I Love You"]); // Default text for open hand
          } else {
             setDetectedGesture("Fist / None");
          }

          // --- Hand Openness Calculation ---
          // Wrist: 0, Middle Finger MCP (Palm base): 9
          // Tips: 4, 8, 12, 16, 20
          
          const getDist = (i: number, j: number) => {
             return Math.sqrt(
               Math.pow(landmarks[i].x - landmarks[j].x, 2) + 
               Math.pow(landmarks[i].y - landmarks[j].y, 2)
             );
          };

          const scale = getDist(0, 9); // Wrist to Middle Knuckle (Baseline)
          if (scale > 0) {
             const tipIds = [4, 8, 12, 16, 20];
             let totalTipDist = 0;
             tipIds.forEach(id => totalTipDist += getDist(0, id));
             const avgTipDist = totalTipDist / 5;
             
             // Normalize: Ratio of Tip Distance to Palm Scale
             // Fist approx ratio: ~0.8 - 1.2
             // Open approx ratio: ~1.8 - 2.5
             const ratio = avgTipDist / scale;
             
             // Map ratio to 0-1 range
             // Min expected ~1.0, Max expected ~2.2
             const rawOpenness = (ratio - 0.8) / (2.2 - 0.8);
             const clampedOpenness = Math.max(0, Math.min(1, rawOpenness));
             
             setHandOpenness(Math.round(clampedOpenness * 100) / 100);
          }

          setStatus("Đang điều khiển bằng tay");

          // Keep dual-hand scale logic if needed
          if (results.multiHandLandmarks.length === 2) {
             const hand1 = results.multiHandLandmarks[0][9];
             const hand2 = results.multiHandLandmarks[1][9];
             const dist = Math.sqrt(Math.pow(hand1.x - hand2.x, 2) + Math.pow(hand1.y - hand2.y, 2));
             targetScaleRef.current = 1 + Math.max(0, dist - 0.1) * 6;
          }

        } else {
          setIsHandDetected(false);
          setStatus("Tay em đâu rồi...");
          setDetectedGesture("None");
          setHandOpenness(0);
        }
      });

      camera = new Camera(videoRef.current!, {
        onFrame: async () => {
          if (videoRef.current) await hands.send({ image: videoRef.current });
        },
        width: 640,
        height: 480,
      });

      camera.start();
    };

    loadMediaPipe();

    return () => {
       if (camera) camera.stop(); 
       if (hands) hands.close();
    };
  }, [videoRef]);

  return { targetScaleRef, status, isHandDetected, gestureMode, detectedGesture, setGestureMode, handOpenness, textContent };
};