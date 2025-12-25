"use client";

import { useRef, useState, useEffect, Suspense, RefObject, ReactNode} from "react";
import { Canvas } from "@react-three/fiber";
import { Center, OrbitControls } from "@react-three/drei";
import { useHandGesture } from "@/app/components/hooks/useHandGesture";
import UIControls from "@/app/components/ThreeScene/UIControls";
import { MODES, API_ROUTES } from "@/app/config";
import { DetectedGesture } from "@/app/types";
import InteractiveHeartScene from "@/app/components/ThreeScene/InteractiveHeartScene";
import CyberEarthScene from "@/app/components/ThreeScene/CyberEarthScene";
import NoelScene from "@/app/components/ThreeScene/NoelScene";
import ParticleText from "@/app/components/ThreeScene/ParticleText";
import * as THREE from "three";
import { useFrame } from "@react-three/fiber";
import NoelResourcesPreloader from "@/app/components/ThreeScene/NoelResourcesPreloader";

const ZoomGroup = ({ targetScaleRef, children }: { targetScaleRef: RefObject<number>, children: ReactNode }) => {
  const groupRef = useRef<THREE.Group>(null!);
  useFrame((state, delta) => {
    if (groupRef.current && targetScaleRef.current !== null) {
        const s = targetScaleRef.current ?? 1.0;
        groupRef.current.scale.lerp(new THREE.Vector3(s, s, s), delta * 2);
    }
  });
  return <group ref={groupRef}>{children}</group>;
};


export default function Scene() {
  const videoRef = useRef<HTMLVideoElement>(null);
  const gestureState = useHandGesture(videoRef);
  const [color, setColor] = useState("#ff0000");
  const audioRef = useRef<HTMLAudioElement | null>(null);

  const [songs, setSongs] = useState<string[]>([]);
  const [currentSongIndex, setCurrentSongIndex] = useState(0);

  // Fetch songs on mount
  useEffect(() => {
    fetch(API_ROUTES.SONGS)
      .then((res) => res.json())
      .then((data) => {
        if (data.songs && data.songs.length > 0) {
          setSongs(data.songs);
        }
      })
      .catch((err) => console.error("Failed to fetch songs:", err));
  }, []);

  useEffect(() => {
    if (!audioRef.current) return;

    if (gestureState.isPlayingMusic) {
      audioRef.current.volume = 1.0;
      const playPromise = audioRef.current.play();
      if (playPromise !== undefined) {
        playPromise.catch((e) => console.warn("Audio play failed:", e));
      }
    } else {
      audioRef.current.pause();
      audioRef.current.currentTime = 0;
    }
  }, [gestureState.isPlayingMusic, currentSongIndex]); // Re-trigger play when song changes if active

  // Handle Music Navigation Gestures
  useEffect(() => {
     if (songs.length <= 1) return;

     if (gestureState.detectedGesture === DetectedGesture.LeftThumbPinkyNext) {
        // Wrap in setTimeout to avoid "setState synchronously in effect" warning
        setTimeout(() => setCurrentSongIndex(prev => (prev + 1) % songs.length), 0);
     } else if (gestureState.detectedGesture === DetectedGesture.LeftIndexPinkyPrev) {
        setTimeout(() => setCurrentSongIndex(prev => (prev - 1 + songs.length) % songs.length), 0);
     }
  }, [gestureState.detectedGesture, songs.length]);

  return (
    <div className="relative w-full h-screen bg-black overflow-hidden">
      {/* Hidden Video Element for MediaPipe */}
      <video
        ref={videoRef}
        className="absolute top-0 left-0 w-0 h-0 opacity-0 pointer-events-none"
        playsInline
        muted // Needed for autoplay
      />
      
      {/* Background Music */}
      <audio
        ref={audioRef}
        src={songs.length > 0 ? `/sounds/${songs[currentSongIndex]}` : ""}
        onEnded={() => {
           if (songs.length > 1) {
             setCurrentSongIndex((prev) => (prev + 1) % songs.length);
           } else {
             // If only one song, loop is better handled manually or by attribute if fixed
             // But here we can just replay
             audioRef.current?.play().catch(e => console.warn("Replay failed:", e));
           }
        }}
      />
      
      {/* UI Controls Overlay - Controlled by Visibility Gesture */}
      {gestureState.isModuleVisible && (
        <UIControls 
          color={color} 
          setColor={setColor} 
          status={gestureState.status} 
          isActive={gestureState.isHandDetected}
          gestureMode={gestureState.gestureMode}
          setGestureMode={gestureState.setGestureMode}
          detectedGesture={gestureState.detectedGesture}
          handOpenness={gestureState.handOpenness}
        />
      )}

      {/* 3D Scene */}
      <NoelResourcesPreloader />
      <Canvas camera={{ position: [0, 0, 5], fov: 60 }}>
        {gestureState.gestureMode !== MODES.NOEL && (
           <>
              <color attach="background" args={['#050505']} />
              <ambientLight intensity={0.5} />
              <pointLight position={[10, 10, 10]} />
           </>
        )}
        
        {gestureState.gestureMode === MODES.HEART && (
          <ZoomGroup targetScaleRef={gestureState.targetScaleRef}>
             <InteractiveHeartScene handOpenness={gestureState.handOpenness} color={color} />
          </ZoomGroup>
        )}
        
        {gestureState.gestureMode === MODES.EARTH && <CyberEarthScene targetScaleRef={gestureState.targetScaleRef} />}
        
        {gestureState.gestureMode === MODES.NOEL && (
          <ZoomGroup targetScaleRef={gestureState.targetScaleRef}>
             <NoelScene rotationCoords={gestureState.rotationCoords} handDistance={gestureState.handDistance} isHandDetected={gestureState.isHandDetected} noelState={gestureState.noelState} />
          </ZoomGroup>
        )}
        
        {gestureState.gestureMode === MODES.TEXT && (
          <ZoomGroup targetScaleRef={gestureState.targetScaleRef}>
            <Center>
              <Suspense fallback={null}>
                  <ParticleText lines={gestureState.textContent} rotationCoords={gestureState.rotationCoords} />
              </Suspense>
            </Center>
          </ZoomGroup>
        )}
        
        <OrbitControls enableZoom={false} />
      </Canvas>
    </div>
  );
}