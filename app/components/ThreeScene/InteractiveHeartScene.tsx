"use client";

import { useRef, useMemo } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { createHeartParticles, createSphereParticles } from "@/app/components/utils/geometry";

interface InteractiveHeartProps {
  handOpenness: number;
  color: string;
}

const InteractiveHeartScene: React.FC<InteractiveHeartProps> = ({ handOpenness, color }) => {
  const meshRef = useRef<THREE.InstancedMesh>(null!);
  const count = 4000;
  
  // Reuse existing geometry utils
  // We need distinct positions for Heart state and Explosion state
  const { heartPositions, explosionPositions } = useMemo(() => {
    // Heart Shape
    const heartData = createHeartParticles(count, 1.5);
    
    // Explosion Shape (Sphere/Random Cloud)
    // We use sphere particles but with larger radius for "explosion" effect
    const explosionData = createSphereParticles(count, 4.0);
    
    return {
      heartPositions: heartData.positions,
      explosionPositions: explosionData
    };
  }, []);

  const dummy = useMemo(() => new THREE.Object3D(), []);

  useFrame((state) => {
    if (!meshRef.current) return;

    // Pulse effect for heartbeat (only when closed/near heart shape)
    // openness 0 -> full beat
    // openness 1 -> no beat
    const time = state.clock.elapsedTime;
    const beat = Math.sin(time * 10) * 0.05 * (1 - handOpenness); 
    
    for (let i = 0; i < count; i++) {
        const i3 = i * 3;
        
        // Target 1: Heart
        const hx = heartPositions[i3];
        const hy = heartPositions[i3+1];
        const hz = heartPositions[i3+2];
        
        // Target 2: Explosion
        const ex = explosionPositions[i3];
        const ey = explosionPositions[i3+1];
        const ez = explosionPositions[i3+2];
        
        // Lerp based on handOpenness
        const x = THREE.MathUtils.lerp(hx, ex, handOpenness);
        const y = THREE.MathUtils.lerp(hy, ey, handOpenness);
        const z = THREE.MathUtils.lerp(hz, ez, handOpenness);
        
        // Apply position + beat
        // Beat expands from center, so simplistically scale pos
        const scale = 1 + beat;
        
        dummy.position.set(x * scale, y * scale, z * scale);
        dummy.scale.setScalar(1); // Standard scale for particles
        dummy.updateMatrix();
        
        meshRef.current.setMatrixAt(i, dummy.matrix);
    }
    
    meshRef.current.instanceMatrix.needsUpdate = true;
    
    // Rotate entire group slightly
    meshRef.current.rotation.y += 0.002;
  });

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
