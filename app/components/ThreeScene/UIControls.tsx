import React, { FC } from "react";

interface Props {
  color: string;
  setColor: (color: string) => void;
  status: string;
  isActive: boolean;
  gestureMode: "HEART" | "EARTH" | "TEXT";
  setGestureMode: (mode: "HEART" | "EARTH" | "TEXT") => void;
  detectedGesture: string;
}

const UIControls: FC<Props> = ({ color, setColor, status, isActive, gestureMode, setGestureMode, detectedGesture }) => {
  return (
    <div className="absolute top-6 left-6 z-10 bg-white/10 backdrop-blur-md p-6 rounded-2xl border border-white/20 shadow-xl text-white w-80">
      <h1 className="text-xl font-bold uppercase tracking-wider mb-2">Gesture Magic</h1>
      
      <div className="mb-6 p-3 bg-black/30 rounded-lg">
        <p className="text-xs text-gray-400 uppercase font-bold mb-1">Detected Gesture:</p>
        <p className="text-lg font-mono text-green-400 animate-pulse">{detectedGesture}</p>
      </div>

      <div className="grid grid-cols-3 gap-2 mb-6">
        {(["HEART", "EARTH", "TEXT"] as const).map((mode) => (
          <button
            key={mode}
            onClick={() => setGestureMode(mode)}
            className={`py-2 px-1 text-xs font-bold rounded border transition-all ${
              gestureMode === mode
                ? "bg-white text-black border-white scale-105"
                : "bg-transparent text-gray-400 border-gray-600 hover:border-white hover:text-white"
            }`}
          >
            {mode}
          </button>
        ))}
      </div>

      <div className="flex items-center justify-between mb-4">
        <label className="text-sm font-medium">Color</label>
        <div className="relative w-10 h-10 rounded-full overflow-hidden border-2 border-white cursor-pointer hover:scale-110 transition-transform">
          <input
            type="color"
            value={color}
            onChange={(e) => setColor(e.target.value)}
            className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[150%] h-[150%] p-0 border-0 cursor-pointer"
          />
        </div>
      </div>

      <div className="pt-4 border-t border-white/10">
        <div className={`text-xs font-bold transition-colors duration-300 ${isActive ? "text-green-400" : "text-yellow-400"}`}>
          SYSTEM: {status}
        </div>
      </div>
    </div>
  );
};

export default UIControls;