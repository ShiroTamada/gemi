import { useEffect, useRef } from "react";
import { Hands, Results } from "@mediapipe/hands";
import { env } from "@/app/config/env";

export const useHandDetection = (
  onResults: (results: Results) => void
) => {
  const handsRef = useRef<Hands | null>(null);

  useEffect(() => {
    let handsInstance: Hands | null = null;

    const loadHands = async () => {
      const { Hands } = await import("@mediapipe/hands");
      
      handsInstance = new Hands({
        locateFile: (file) => `${env.MEDIAPIPE_HANDS_URL}/${file}`,
      });

      handsInstance.setOptions({
        maxNumHands: 2,
        modelComplexity: 1,
        minDetectionConfidence: 0.5,
        minTrackingConfidence: 0.5,
      });

      handsInstance.onResults(onResults);
      handsRef.current = handsInstance;
    };

    loadHands();

    return () => {
      if (handsInstance) {
        handsInstance.close();
      }
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []); 

  useEffect(() => {
     if (handsRef.current) {
         handsRef.current.onResults(onResults);
     }
  }, [onResults]);


  return handsRef;
};
