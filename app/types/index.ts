import { RefObject } from "react";

import { MENU_ITEMS } from "@/app/config";

export type GestureMode = (typeof MENU_ITEMS)[number]["id"];

export enum DetectedGesture {
  None = "None",
  RightIndexHeart = "Right: Index (Heart)",
  RightIndexMiddleEarth = "Right: Index+Middle (Earth)",
  RightThreeText = "Right: 3 Fingers (Text)",
  RightFourNoel = "Right: 4 Fingers (Noel)",
  RightOpenBurst = "Right: Open (Burst)",
  LeftVictorPlay = "Left: Victor (Play Music)",
  LeftRingStop = "Left: Ring Up (Stop Music)",
  LeftOpenZoomIn = "Left Open: Zoom In",
  LeftFistZoomOutSpin = "Left Fist: Zoom Out / Spin",
  LeftThumbPinkyNext = "Left: Shaka (Next Song)",
  LeftIndexPinkyPrev = "Left: Rock (Prev Song)",
  DoubleThumbsUpShow = "Double Thumbs Up: Show Module",
  DoubleThumbsDownHide = "Double Thumbs Down: Hide Module",
}

export interface HandGestureState {
  targetScaleRef: RefObject<number>;
  status: string;
  isHandDetected: boolean;
  gestureMode: GestureMode;
  detectedGesture: DetectedGesture;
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
  detectedGesture: DetectedGesture;
  handOpenness: number;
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

