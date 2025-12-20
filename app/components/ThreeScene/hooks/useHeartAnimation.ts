import { useMemo } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";

export const useHeartAnimation = (
  meshRef: React.RefObject<THREE.InstancedMesh>,
  handOpenness: number,
  count: number,
  positions: { heartPositions: Float32Array; explosionPositions: Float32Array }
) => {
  const dummy = useMemo(() => new THREE.Object3D(), []);

  useFrame((state) => {
    if (!meshRef.current) return;

    // Pulse effect for heartbeat (only when closed/near heart shape)
    // openness 0 -> full beat
    // openness 1 -> no beat
    const time = state.clock.elapsedTime;
    const beat = Math.sin(time * 10) * 0.05 * (1 - handOpenness); 
    
    const { heartPositions, explosionPositions } = positions;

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
};
