import React, { FC } from "react";
import { UIControlsProps } from "@/app/types";
import GestureStatus from "./ui/GestureStatus";
import ModeMenu from "./ui/ModeMenu";
import SystemPanel from "./ui/SystemPanel";

const UIControls: FC<UIControlsProps> = ({ color, setColor, status, isActive, gestureMode, setGestureMode, detectedGesture, handOpenness }) => {
  return (
    <div className="absolute top-0 left-0 w-full h-full pointer-events-none flex flex-col items-center pt-10 z-10">
      <GestureStatus 
        detectedGesture={detectedGesture} 
        handOpenness={handOpenness} 
        isActive={isActive} 
      />
      
      <ModeMenu 
        gestureMode={gestureMode} 
        setGestureMode={setGestureMode} 
      />
      
      <SystemPanel 
        color={color} 
        setColor={setColor} 
        status={status} 
        isActive={isActive} 
      />
    </div>
  );
};

export default UIControls;