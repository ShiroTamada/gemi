import React, { FC } from "react";
import { MENU_ITEMS } from "@/app/config/menu";
import { UIControlsProps } from "@/app/types";

const UIControls: FC<UIControlsProps> = ({ color, setColor, status, isActive, gestureMode, setGestureMode, detectedGesture }) => {
  return (
    <div className="absolute top-0 left-0 w-full h-full pointer-events-none flex flex-col items-center pt-10 z-10">
      {/* Title */}
      
      {/* Gesture Status */}
      <div className="mb-8 pointer-events-auto bg-black/40 backdrop-blur-sm px-6 py-2 rounded-full border border-yellow-500/30">
        <p className="text-sm md:text-base font-cinzel text-yellow-100 uppercase tracking-widest text-center">
          {detectedGesture || "Waiting for Hand..."}
        </p>
      </div>

      {/* Menu Buttons */}
      <div className="pointer-events-auto grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
        {MENU_ITEMS.map((mode) => (
          <button
            key={mode.id}
            onClick={() => setGestureMode(mode.id)}
            className={`ui-glass px-6 py-3 text-xs md:text-sm font-bold rounded-lg transition-all duration-300 uppercase tracking-wider ${
              gestureMode === mode.id
                ? "bg-[#d4af37] text-black border-[#d4af37] shadow-[0_0_20px_rgba(212,175,55,0.6)]"
                : "hover:scale-105"
            }`}
          >
            {mode.label}
          </button>
        ))}
      </div>

      {/* Color Picker & Status */}
      <div className="pointer-events-auto flex flex-col items-center gap-4">
        <div className="relative w-12 h-12 rounded-full overflow-hidden border-2 border-[#d4af37] cursor-pointer hover:scale-110 transition-transform shadow-[0_0_15px_rgba(212,175,55,0.4)]">
          <input
            type="color"
            value={color}
            onChange={(e) => setColor(e.target.value)}
            className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[150%] h-[150%] p-0 border-0 cursor-pointer"
          />
        </div>
        
        <div className={`text-xs font-cinzel font-bold tracking-widest transition-colors duration-300 ${isActive ? "text-green-400" : "text-yellow-600/70"}`}>
          SYSTEM STATUS: {status}
        </div>
      </div>
    </div>
  );
};

export default UIControls;