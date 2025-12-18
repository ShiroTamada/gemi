"use client";

import { useRef, useMemo, useState, useEffect, Suspense, type RefObject } from "react";
import { Canvas, useFrame, extend, useLoader } from "@react-three/fiber";
import { Center, OrbitControls } from "@react-three/drei";
import { useHandGesture } from "@/app/components/hooks/useHandGesture";
import UIControls from "@/app/components/ThreeScene/UIControls";
import * as THREE from "three";
import InteractiveHeartScene from "@/app/components/ThreeScene/InteractiveHeartScene";
import CyberEarthScene from "@/app/components/ThreeScene/CyberEarthScene";
import { FontLoader } from "three/examples/jsm/loaders/FontLoader.js";
import { TextGeometry } from "three/examples/jsm/geometries/TextGeometry.js";
// Seeded random for deterministic particles
const seededRandom = (seed: number) => {
  let s = seed % 2147483647;
  if (s <= 0) s += 2147483646;
  return () => {
    s = (s * 16807) % 2147483647;
    return (s - 1) / 2147483646;
  };
};

extend({ TextGeometry });

const ParticleText = ({ lines }: { lines: string[] }) => {
  const fontUrl = "https://cdn.jsdelivr.net/npm/three/examples/fonts/helvetiker_regular.typeface.json";
  const font = useLoader(FontLoader, fontUrl);
  const pointsRef = useRef<THREE.Points>(null!);

  console.log(lines)
  
  useFrame((state) => {
      if (!pointsRef.current) return;
      pointsRef.current.position.y = Math.sin(state.clock.elapsedTime) * 0.1;
      pointsRef.current.rotation.y = Math.sin(state.clock.elapsedTime * 0.5) * 0.1;
  });

  return (
    <group>
      <points ref={pointsRef}>
        <bufferGeometry>
        </bufferGeometry>
         <pointsMaterial 
            size={0.05} 
            vertexColors 
            transparent 
            opacity={1} 
            sizeAttenuation 
            blending={THREE.AdditiveBlending} 
            depthWrite={false}
         />
      </points>

      {/* Fallback: Wireframe Text for confirmation */}
      <mesh position={[0, 0.5, -0.1]}>
         {/* @ts-expect-error - textGeometry is standard JSX intrinsic in R3F but TS may not acknowledge definition without augmentation */}
        <textGeometry args={["Thu Thu", { font, size: 0.8, depth: 0.2, curveSegments: 12, bevelEnabled: true, bevelThickness: 0.02, bevelSize: 0.02, bevelOffset: 0, bevelSegments: 5 }]} />
         {/* Center offset approximation for wireframe: translate manually or just leave aligned left? 
             TextGeometry in R3F <textGeometry> doesn't auto-center. 
             Ideally we computed bbox but that's in JS. 
             Given the user sees wireframe offset, let's try to center strictly via the 'center' prop on <Text3D> if we used it, 
             but we are using raw <textGeometry>. 
             Let's just leave the wireframe as is or accept it might be off-center compared to particles which ARE centered.
             Actually, let's remove the wireframe fallbacks now that particles are restored, to avoid confusion.
             Wait, user ASKED for them essentially by editing code. I will keep them but try to position them same as particles.
          */}
        <meshBasicMaterial color="green" wireframe opacity={0.1} transparent />
      </mesh>
      <mesh position={[0, -0.8, -0.1]}>
         {/* @ts-expect-error - intrinsic */}
        <textGeometry args={["I Love You", { font, size: 0.6, depth: 0.2, curveSegments: 12, bevelEnabled: true, bevelThickness: 0.02, bevelSize: 0.02, bevelOffset: 0, bevelSegments: 5 }]} />
        <meshBasicMaterial color="red" wireframe opacity={0.1} transparent />
      </mesh>
    </group>
  );
};


export default function Scene() {
  const videoRef = useRef<HTMLVideoElement>(null);
  const { targetScaleRef, status, isHandDetected, gestureMode, detectedGesture, setGestureMode, handOpenness, textContent } = useHandGesture(videoRef);
  const [color, setColor] = useState("#ff0000");

  const audioRef = useRef<HTMLAudioElement | null>(null);


  // Optional: Gesture to Unmute/Play if paused? 
  // For now, let's keep the specific 'Kệ em' trigger as a "Ensure Play" logic
  // Auto-play music when in HEART mode
  useEffect(() => {
    if (!audioRef.current) return;

    if (gestureMode === "EARTH" || gestureMode === "TEXT") {
      audioRef.current.volume = 1.0;
      audioRef.current.play().catch((e) => console.warn("Audio play failed:", e));
    } else {
      audioRef.current.pause();
      audioRef.current.currentTime = 0;
    }
  }, [gestureMode]);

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
        src="/sounds/thiep_hong_sai_ten.mp3"
        loop
      />
      
      {/* UI Controls Overlay */}
      <UIControls 
        color={color} 
        setColor={setColor} 
        status={status} 
        isActive={isHandDetected}
        gestureMode={gestureMode}
        setGestureMode={setGestureMode}
        detectedGesture={`${detectedGesture} (${Math.round(handOpenness * 100)}%)`}
      />

      {/* 3D Scene */}
      <Canvas camera={{ position: [0, 0, 5], fov: 60 }}>
        <color attach="background" args={['#050505']} />
        <ambientLight intensity={0.5} />
        <pointLight position={[10, 10, 10]} />
        
        {gestureMode === "HEART" && <InteractiveHeartScene handOpenness={handOpenness} color={color} />}
        {gestureMode === "EARTH" && <CyberEarthScene targetScaleRef={targetScaleRef} />}
        {gestureMode === "TEXT" && (
          <Center>
            <Suspense fallback={<mesh><boxGeometry args={[1, 1, 1]} /><meshBasicMaterial color="blue" wireframe /></mesh>}>
              <ParticleText lines={textContent} />
            </Suspense>
          </Center>
        )}
        
        <OrbitControls enableZoom={false} />
      </Canvas>
    </div>
  );
}