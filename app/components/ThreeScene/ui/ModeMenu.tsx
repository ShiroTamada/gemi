import React, { FC } from "react";
import { MENU_ITEMS } from "@/app/config";
import { GestureMode } from "@/app/types";

interface ModeMenuProps {
  gestureMode: GestureMode;
  setGestureMode: (mode: GestureMode) => void;
}

const ModeMenu: FC<ModeMenuProps> = ({ gestureMode, setGestureMode }) => {
  return (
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
  );
};

export default ModeMenu;
