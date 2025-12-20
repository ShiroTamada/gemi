"use client";

import { FC, useRef } from "react";
import * as THREE from "three";
import { useFrame, useLoader, extend } from "@react-three/fiber";
import { FontLoader } from "three/examples/jsm/loaders/FontLoader.js";
import { TextGeometry } from "three/examples/jsm/geometries/TextGeometry.js";
import { DEFAULT_TEXT_CONTENT } from "@/app/config/content";
import { env } from "@/app/config/env";
import { IParticleTextProps } from "@/app/types";

extend({ TextGeometry });

const ParticleText: FC<IParticleTextProps> = ({ lines, rotationCoords }) => {
  const text1 = lines[0] || DEFAULT_TEXT_CONTENT.line1;
  const text2 = lines[1] || DEFAULT_TEXT_CONTENT.line2;
  const fontUrl = env.THREE_FONT_URL;
  const font = useLoader(FontLoader, fontUrl);
  const pointsRef = useRef<THREE.Points>(null!);
  
  useFrame((state) => {
      if (!pointsRef.current) return;
      
      // Dynamic floating
      pointsRef.current.position.y = Math.sin(state.clock.elapsedTime) * 0.2;

      // Interactive Rotation (if coords provided)
      if (rotationCoords) {
          // Smoothly interpolate to target rotation
          const targetRotY = rotationCoords.x * Math.PI;
          const targetRotX = rotationCoords.y * Math.PI * 0.5;
          
          pointsRef.current.rotation.y += (targetRotY - pointsRef.current.rotation.y) * 0.1;
          pointsRef.current.rotation.x += (targetRotX - pointsRef.current.rotation.x) * 0.1;
      } else {
          // Fallback auto rotation
          pointsRef.current.rotation.y = Math.sin(state.clock.elapsedTime * 0.5) * 0.3;
          pointsRef.current.rotation.x = Math.cos(state.clock.elapsedTime * 0.3) * 0.1;
      }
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
      <mesh position={[0, 0.5, -0.1]} rotation={rotationCoords ? [rotationCoords.y * Math.PI * 0.5, rotationCoords.x * Math.PI, 0] : [0,0,0]}>
         {/* @ts-expect-error - textGeometry is standard JSX intrinsic in R3F but TS may not acknowledge definition without augmentation */}
        <textGeometry args={[text1, { font, size: 0.8, depth: 0.2, curveSegments: 12, bevelEnabled: true, bevelThickness: 0.02, bevelSize: 0.02, bevelOffset: 0, bevelSegments: 5 }]} />
        <meshBasicMaterial color="green" wireframe opacity={0.1} transparent />
      </mesh>
      <mesh position={[0, -0.8, -0.1]} rotation={rotationCoords ? [rotationCoords.y * Math.PI * 0.5, rotationCoords.x * Math.PI, 0] : [0,0,0]}>
         {/* @ts-expect-error - intrinsic */}
        <textGeometry args={[text2, { font, size: 0.6, depth: 0.2, curveSegments: 12, bevelEnabled: true, bevelThickness: 0.02, bevelSize: 0.02, bevelOffset: 0, bevelSegments: 5 }]} />
        <meshBasicMaterial color="red" wireframe opacity={0.1} transparent />
      </mesh>
    </group>
  );
};

export default ParticleText;
