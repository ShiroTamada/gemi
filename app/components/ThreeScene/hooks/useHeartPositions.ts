import { useMemo } from "react";
import { createHeartParticles, createSphereParticles } from "@/app/components/utils/geometry";

export const useHeartPositions = (count: number) => {
  return useMemo(() => {
    // Heart Shape
    const heartData = createHeartParticles(count, 1.5);
    
    // Explosion Shape (Sphere/Random Cloud)
    // We use sphere particles but with larger radius for "explosion" effect
    const explosionData = createSphereParticles(count, 4.0);
    
    return {
      heartPositions: heartData.positions,
      explosionPositions: explosionData
    };
  }, [count]);
};
