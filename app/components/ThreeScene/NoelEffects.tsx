import { extend, useThree } from "@react-three/fiber";
import { Effects } from "@react-three/drei";
import * as THREE from "three";
import { UnrealBloomPass } from "three/examples/jsm/postprocessing/UnrealBloomPass.js";
import { RenderPass } from "three/examples/jsm/postprocessing/RenderPass.js";
import { EffectComposer } from "three/examples/jsm/postprocessing/EffectComposer.js";

extend({ EffectComposer, RenderPass, UnrealBloomPass });

export default function NoelEffects() {
  const { size } = useThree();
  
  return (
      <Effects disableGamma>
         {/* @ts-expect-error - extend not fully typed in JSX */}
         <unrealBloomPass args={[new THREE.Vector2(size.width, size.height), 1.5, 0.4, 0.85]} threshold={0.7} strength={0.45} radius={0.4} />
      </Effects>
  );
}
