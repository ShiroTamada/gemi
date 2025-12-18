"use client";

import { useRef, useMemo } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { Trail } from "@react-three/drei";
import { createSphereParticles } from "@/app/components/utils/geometry";

const Satellite = ({ 
  radius, 
  speed, 
  inclination, 
  color, 
  size 
}: { 
  radius: number; 
  speed: number; 
  inclination: number; 
  color: string; 
  size: number; 
}) => {
  const ref = useRef<THREE.Mesh>(null!);
  const timeOffset = useMemo(() => Math.random() * 100, []);

  useFrame((state) => {
    if (!ref.current) return;
    const t = state.clock.elapsedTime * speed + timeOffset;
    
    // Orbit logic
    const x = radius * Math.cos(t);
    const z = radius * Math.sin(t);
    const y = radius * Math.sin(t) * Math.sin(inclination); // Simple inclination tilt

    ref.current.position.set(x, y, z);
    ref.current.lookAt(0, 0, 0); // Always face earth center? Or just rotate.
  });

  return (
    <Trail width={2} length={8} color={new THREE.Color(color)} attenuation={(t) => t * t}>
      <mesh ref={ref}>
        <sphereGeometry args={[size, 16, 16]} />
        <meshBasicMaterial color={color} toneMapped={false} />
      </mesh>
    </Trail>
  );
};

const CyberEarthScene = ({ targetScaleRef }: { targetScaleRef?: React.RefObject<number> }) => {
  const pointsRef = useRef<THREE.Points>(null!);
  const wireframeRef = useRef<THREE.Mesh>(null!);
  const groupRef = useRef<THREE.Group>(null!);

  const positions = useMemo(() => createSphereParticles(4000, 1.5), []);
  
  useFrame((state, delta) => {
    if (!groupRef.current) return;
    
    // Rotate the whole earth group slowly
    groupRef.current.rotation.y += delta * 0.1;

    // Pulse scale based on targetScaleRef if provided (hand gesture)
    if (targetScaleRef) {
         const targetScale = targetScaleRef.current ?? 1.0;
         groupRef.current.scale.lerp(new THREE.Vector3(targetScale, targetScale, targetScale), delta * 2);
    }
  });

  return (
    <group>
      <group ref={groupRef}>
        {/* Mosaic Earth (Particles) */}
        <points ref={pointsRef}>
          <bufferGeometry>
            <bufferAttribute attach="attributes-position" count={positions.length / 3} args={[positions, 3]} />
          </bufferGeometry>
          <pointsMaterial 
            size={0.03} 
            color="#00aaff" 
            transparent 
            opacity={0.8} 
            sizeAttenuation 
            blending={THREE.AdditiveBlending} 
          />
        </points>

        {/* Cyber Wireframe Overlay */}
        <mesh ref={wireframeRef}>
          <sphereGeometry args={[1.55, 32, 32]} />
          <meshBasicMaterial color="#004488" wireframe transparent opacity={0.2} />
        </mesh>
      </group>

      {/* Satellites - Independent orbits, not rotating with Earth group */}
      <Satellite radius={2.2} speed={0.8} inclination={0.5} color="#ff00cc" size={0.08} />
      <Satellite radius={2.8} speed={-0.6} inclination={-0.5} color="#00ff88" size={0.06} />
      <Satellite radius={3.5} speed={0.4} inclination={1.0} color="#ffcc00" size={0.10} />
    </group>
  );
};

export default CyberEarthScene;
