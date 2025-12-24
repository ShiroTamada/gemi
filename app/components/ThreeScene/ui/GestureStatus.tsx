import React, { FC } from "react";
import { DetectedGesture } from "@/app/types";

interface GestureStatusProps {
  detectedGesture: DetectedGesture;
  handOpenness: number;
  isActive: boolean;
}

const GestureStatus: FC<GestureStatusProps> = ({ detectedGesture, handOpenness, isActive }) => {
  return (
    <div 
      key={detectedGesture} // Force re-render animation on change
      className="mb-8 pointer-events-auto bg-black/40 backdrop-blur-sm px-6 py-2 rounded-full border border-yellow-500/30 animate-[pulse_0.5s_ease-out]"
    >
      <p className="text-sm md:text-base font-cinzel text-yellow-100 uppercase tracking-widest text-center">
        {detectedGesture} {isActive ? `(${Math.round(handOpenness * 100)}%)` : ""}
      </p>
    </div>
  );
};

export default GestureStatus;
