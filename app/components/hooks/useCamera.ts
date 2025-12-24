import { RefObject, useEffect, useRef } from "react";
import type { Camera } from "@mediapipe/camera_utils";

export const useCamera = (
  videoRef: RefObject<HTMLVideoElement | null>,
  onFrame: () => Promise<void>
) => {
  const cameraRef = useRef<Camera | null>(null);

  useEffect(() => {
    if (!videoRef.current) return;

    let cameraInstance: Camera | null = null;

    const loadCamera = async () => {
       const { Camera } = await import("@mediapipe/camera_utils");
       
       cameraInstance = new Camera(videoRef.current!, {
        onFrame: async () => {
          await onFrame();
        },
        width: 640,
        height: 480,
      });

      cameraInstance.start();
      cameraRef.current = cameraInstance;
    };

    loadCamera();

    return () => {
      if (cameraInstance) {
        cameraInstance.stop();
      }
    };
  }, [videoRef, onFrame]); 

  return cameraRef;
};
