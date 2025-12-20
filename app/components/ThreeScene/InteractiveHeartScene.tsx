"use client";

import { FC, useRef } from "react";
import * as THREE from "three";
import { useHeartPositions } from "@/app/components/ThreeScene/hooks/useHeartPositions";
import { useHeartAnimation } from "@/app/components/ThreeScene/hooks/useHeartAnimation";
import { InteractiveHeartProps } from "@/app/types";

const InteractiveHeartScene: FC<InteractiveHeartProps> = ({ handOpenness, color }) => {
  const meshRef = useRef<THREE.InstancedMesh>(null!);
  const count = 4000;
  
  const positions = useHeartPositions(count);
  useHeartAnimation(meshRef, handOpenness, count, positions);

  return (
    <instancedMesh ref={meshRef} args={[undefined, undefined, count]}>
      <sphereGeometry args={[0.03, 8, 8]} />
      <meshStandardMaterial 
        color={color} 
        emissive={color} 
        emissiveIntensity={0.5} 
        roughness={0.1} 
        metalness={0.8} 
      />
    </instancedMesh>
  );
};

export default InteractiveHeartScene;
