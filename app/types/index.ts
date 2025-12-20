import { ChangeEvent, RefObject } from "react";

import { MENU_ITEMS } from "@/app/config/menu";

export type GestureMode = (typeof MENU_ITEMS)[number]["id"];

export interface HandGestureState {
  targetScaleRef: RefObject<number>;
  status: string;
  isHandDetected: boolean;
  gestureMode: GestureMode;
  detectedGesture: string;
  setGestureMode: (mode: GestureMode) => void;
  handOpenness: number;
  textContent: string[];
  rotationCoords: { x: number; y: number };
  handDistance: number;
  handedness: "Left" | "Right" | "Both" | "None";
}

export interface UIControlsProps {
  color: string;
  setColor: (color: string) => void;
  status: string;
  isActive: boolean;
  gestureMode: GestureMode;
  setGestureMode: (mode: GestureMode) => void;
  detectedGesture: string;
}

export interface IParticleTextProps {
  lines: string[];
  rotationCoords?: { x: number; y: number };
}

export interface INoelSceneProps {
  rotationCoords: { x: number; y: number };
  handDistance: number;
  isHandDetected: boolean;
  noelState: { burst: boolean; spin: boolean };
}
export interface InteractiveHeartProps {
  handOpenness: number;
  color: string;
}

