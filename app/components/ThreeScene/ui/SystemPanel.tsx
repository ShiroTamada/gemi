import React, { FC } from "react";

interface SystemPanelProps {
  color: string;
  setColor: (color: string) => void;
  status: string;
  isActive: boolean;
}

const SystemPanel: FC<SystemPanelProps> = ({ color, setColor, status, isActive }) => {
  return (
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
  );
};

export default SystemPanel;
