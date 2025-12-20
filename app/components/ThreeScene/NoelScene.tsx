"use client";

import { useEffect, useRef, useMemo, useState } from "react";
import { useFrame, useThree } from "@react-three/fiber";
import { Environment } from "@react-three/drei";
import * as THREE from "three";
import { CONFIG, createCaneTexture, Particle } from "@/app/utils/noelUtils"; // Import utils
import { INoelSceneProps } from "@/app/types";
import NoelEffects from "./NoelEffects";
import NoelUI from "./NoelUI";


export default function NoelScene({ rotationCoords, handDistance, isHandDetected, noelState }: INoelSceneProps) {
  const { camera } = useThree();
  const groupRef = useRef<THREE.Group>(null!);
  const particlesRef = useRef<Particle[]>([]);
  const caneTexture = useMemo(() => createCaneTexture(), []);
  
  // Internal State
  const [internalMode, setInternalMode] = useState<'TREE' | 'SCATTER' | 'FOCUS'>('TREE');
  const internalRotation = useRef({ x: 0, y: 0 });

  // Camera Setup
  useEffect(() => {
    // Set camera to match HTML source (z=50)
    camera.position.set(0, 2, 50);
    camera.lookAt(0, 0, 0);
  }, [camera]);

  // Internal Helper: Add Photo
  const addPhotoToScene = (texture: THREE.Texture) => {
      if (!groupRef.current) return;

      const frameGeo = new THREE.BoxGeometry(1.4, 1.4, 0.05);
      const frameMat = new THREE.MeshStandardMaterial({ color: CONFIG.colors.champagneGold, metalness: 1.0, roughness: 0.1 });
      const frame = new THREE.Mesh(frameGeo, frameMat);

      const photoGeo = new THREE.PlaneGeometry(1.2, 1.2);
      const photoMat = new THREE.MeshBasicMaterial({ map: texture });
      const photo = new THREE.Mesh(photoGeo, photoMat);
      photo.position.z = 0.04;

      const group = new THREE.Group();
      group.add(frame);
      group.add(photo);
      
      const s = 0.8;
      group.scale.set(s,s,s); // Initial scale
      
      groupRef.current.add(group);
      
      // Add to particle system
      const p = new Particle(group, 'PHOTO', false);
      // Force it to match current mode positions if needed, or let update handle it
      // p.update will run next frame
      particlesRef.current.push(p);
  };

  // Init Particles
  useEffect(() => {
    if (!groupRef.current) return;
    
    // Clear existing
    while(groupRef.current.children.length > 0){ 
        groupRef.current.remove(groupRef.current.children[0]); 
    }
    particlesRef.current = [];

    // Geometries & Materials
    const sphereGeo = new THREE.SphereGeometry(0.5, 32, 32); 
    const boxGeo = new THREE.BoxGeometry(0.55, 0.55, 0.55); 
    const curve = new THREE.CatmullRomCurve3([
        new THREE.Vector3(0, -0.5, 0), new THREE.Vector3(0, 0.3, 0),
        new THREE.Vector3(0.1, 0.5, 0), new THREE.Vector3(0.3, 0.4, 0)
    ]);
    const candyGeo = new THREE.TubeGeometry(curve, 16, 0.08, 8, false);

    const goldMat = new THREE.MeshStandardMaterial({
      color: CONFIG.colors.champagneGold,
      metalness: 1.0, roughness: 0.1,
      envMapIntensity: 2.0, 
      emissive: 0x443300,   
      emissiveIntensity: 0.3
    });

    const greenMat = new THREE.MeshStandardMaterial({
      color: CONFIG.colors.deepGreen,
      metalness: 0.2, roughness: 0.8,
      emissive: 0x002200,
      emissiveIntensity: 0.2 
    });

    const redMat = new THREE.MeshPhysicalMaterial({
      color: CONFIG.colors.accentRed,
      metalness: 0.3, roughness: 0.2, clearcoat: 1.0,
      emissive: 0x330000
    });
    
    const candyMat = new THREE.MeshStandardMaterial({ map: caneTexture, roughness: 0.4 });

    // Create Main Particles
    for (let i = 0; i < CONFIG.particles.count; i++) {
        const rand = Math.random();
        let mesh, type;
        
        if (rand < 0.40) {
            mesh = new THREE.Mesh(boxGeo, greenMat);
            type = 'BOX';
        } else if (rand < 0.70) {
            mesh = new THREE.Mesh(boxGeo, goldMat);
            type = 'GOLD_BOX';
        } else if (rand < 0.92) {
            mesh = new THREE.Mesh(sphereGeo, goldMat);
            type = 'GOLD_SPHERE';
        } else if (rand < 0.97) {
            mesh = new THREE.Mesh(sphereGeo, redMat);
            type = 'RED';
        } else {
            mesh = new THREE.Mesh(candyGeo, candyMat);
            type = 'CANE';
        }

        const s = 0.4 + Math.random() * 0.5;
        mesh.scale.set(s,s,s);
        mesh.rotation.set(Math.random()*6, Math.random()*6, Math.random()*6);
        
        groupRef.current.add(mesh);
        particlesRef.current.push(new Particle(mesh, type, false));
    }

    // Create Star
    const starGeo = new THREE.OctahedronGeometry(1.2, 0);
    const starMat = new THREE.MeshStandardMaterial({
        color: 0xffdd88, emissive: 0xffaa00, emissiveIntensity: 1.0,
        metalness: 1.0, roughness: 0
    });
    const star = new THREE.Mesh(starGeo, starMat);
    star.position.set(0, CONFIG.particles.treeHeight/2 + 1.2, 0);
    groupRef.current.add(star);

    // Create Dust
    const dustGeo = new THREE.TetrahedronGeometry(0.08, 0);
    const dustMat = new THREE.MeshBasicMaterial({ color: 0xffeebb, transparent: true, opacity: 0.8 });
    
    for(let i=0; i<CONFIG.particles.dustCount; i++) {
         const mesh = new THREE.Mesh(dustGeo, dustMat);
         mesh.scale.setScalar(0.5 + Math.random());
         groupRef.current.add(mesh);
         particlesRef.current.push(new Particle(mesh, 'DUST', true));
    }

    // --- Auto Load Random Image Album (12 Photos) ---
    const imageCount = 52;
    const albumSize = 12;
    const loadedIndices = new Set<number>();
    
    // Helper to load random images unique
    const loadRandomImage = () => {
        let attempts = 0;
        let randomIndex = -1;
        
        // Try to find a unique index
        while(attempts < 20) {
            const idx = Math.floor(Math.random() * imageCount) + 1;
            // Skip 51 as it is known missing, and avoid duplicates
            if (idx !== 51 && !loadedIndices.has(idx)) {
                randomIndex = idx;
                break;
            }
            attempts++;
        }
        
        if (randomIndex === -1) return; // Could not find new index
        
        loadedIndices.add(randomIndex);
        const imageUrl = `/images/${randomIndex}.jpg`;

        new THREE.TextureLoader().load(
            imageUrl, 
            (t) => {
                t.colorSpace = THREE.SRGBColorSpace;
                if (groupRef.current) addPhotoToScene(t);
            },
            undefined, // onProgress
            (err) => {
                console.warn(`Failed to load image ${imageUrl}`, err);
            }
        );
    };

    // Load multiple
    for(let i=0; i<albumSize; i++) {
        loadRandomImage();
    }

  }, [caneTexture]);

  // Handle Logic Updates
  useFrame((state, delta) => {
    // Mode Switching Logic
    if (noelState && noelState.burst) {
         setInternalMode('SCATTER');
    } else if (isHandDetected) {
       if (handDistance > 0.3) {
           setInternalMode('SCATTER');
       } else if (handDistance < 0.15 && handDistance > 0) {
           setInternalMode('TREE');
       }
    } else {
        // Auto default to tree if no hands or drift logic
    }

    // Rotation Logic
    let targetRotX = 0;
    let targetRotY = 0;

    if (internalMode === 'SCATTER' && isHandDetected && !noelState?.burst) {
         // Map rotationCoords (-1 to 1) to rotation angles
         targetRotY = rotationCoords.x * Math.PI * 0.9;
         targetRotX = rotationCoords.y * Math.PI * 0.25;
         
         const rotSpeed = 3.0 * delta;
         internalRotation.current.y += (targetRotY - internalRotation.current.y) * rotSpeed;
         internalRotation.current.x += (targetRotX - internalRotation.current.x) * rotSpeed;
    } else {
         if (internalMode === 'TREE') {
            const spinSpeed = (noelState && noelState.spin) ? 8.0 : 0.3; // Fast spin if Left Fist
            internalRotation.current.y += spinSpeed * delta; // Auto rotate
            internalRotation.current.x += (0 - internalRotation.current.x) * 2.0 * delta; // Level out
         } else {
            // Scatter mode auto rotate if burst or no hands
            internalRotation.current.y += 0.5 * delta;
         }
    }

    if (groupRef.current) {
        groupRef.current.rotation.y = internalRotation.current.y;
        groupRef.current.rotation.x = internalRotation.current.x;

        const invMatrix = new THREE.Matrix4().copy(groupRef.current.matrixWorld).invert();

        // Update Particles
        particlesRef.current.forEach(p => {
            p.update(delta, internalMode, null, state.clock.elapsedTime, invMatrix);
        });
    }
  });

  return (
    <>
      <color attach="background" args={[CONFIG.colors.bg]} />
      {/* Lights */}
      <ambientLight intensity={0.6} />
      <spotLight position={[30, 40, 40]} angle={0.5} penumbra={0.5} intensity={1200} color="#ffcc66" />
      <spotLight position={[-30, 20, -30]} angle={0.5} intensity={600} color="#6688ff" />
      <directionalLight position={[0, 0, 50]} intensity={0.8} color="#ffeebb" />
      
      {/* Main Group */}
      <group ref={groupRef} />

      {/* Effects */}
      <NoelEffects />
      
      {/* UI Overlay */}
      <NoelUI />
    </>
  );
}
