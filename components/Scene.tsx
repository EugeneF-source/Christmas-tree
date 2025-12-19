import React, { useRef } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import { OrbitControls, Environment, PerspectiveCamera, Stars, Sparkles } from '@react-three/drei';
import { EffectComposer, Bloom, Vignette, Noise } from '@react-three/postprocessing';
import { TreeParticles } from './TreeParticles';
import { generateParticles } from '../utils';
import { TreeMorphState, THEME } from '../types';
import { Group } from 'three';

interface SceneProps {
  treeState: TreeMorphState;
}

// Pre-compute particles to avoid regeneration on re-render
const NEEDLES_COUNT = 1500;
const ORNAMENTS_COUNT = 300;
const GLOW_COUNT = 400;

const needlesData = generateParticles(NEEDLES_COUNT, 'NEEDLE');
const ornamentsData = generateParticles(ORNAMENTS_COUNT, 'ORNAMENT');
const glowData = generateParticles(GLOW_COUNT, 'GLOW');

export const Scene: React.FC<SceneProps> = ({ treeState }) => {
  const groupRef = useRef<Group>(null);

  // Slow rotation of the entire assembly
  useFrame((_, delta) => {
    if (groupRef.current) {
      groupRef.current.rotation.y += delta * 0.1;
    }
  });

  return (
    <>
      <PerspectiveCamera makeDefault position={[0, 0, 35]} fov={50} />
      <OrbitControls 
        enablePan={false} 
        minDistance={10} 
        maxDistance={60} 
        autoRotate={false} // We rotate the group instead for control
        maxPolarAngle={Math.PI / 1.8} // Don't go too far below
      />

      {/* Lighting - Cinematic and Warm */}
      <ambientLight intensity={0.2} color={THEME.emerald} />
      <pointLight position={[10, 10, 10]} intensity={1.5} color={THEME.gold} decay={2} />
      <pointLight position={[-10, 5, -10]} intensity={1} color="#ffffff" decay={2} />
      <spotLight 
        position={[0, 30, 0]} 
        angle={0.5} 
        penumbra={1} 
        intensity={2} 
        castShadow 
        color={THEME.gold}
      />
      {/* Backlight/Rim light */}
      <spotLight position={[0, -10, -20]} intensity={3} color={THEME.emeraldLight} />

      <Environment preset="city" backgroundBlurriness={1} />
      <Stars radius={100} depth={50} count={5000} factor={4} saturation={0} fade speed={1} />
      
      {/* Atmosphere Sparkles */}
      <Sparkles count={200} scale={30} size={4} speed={0.4} opacity={0.5} color={THEME.gold} />

      <group ref={groupRef} position={[0, -2, 0]}>
        {/* Emerald Needles */}
        <TreeParticles 
          data={needlesData} 
          state={treeState} 
          color={THEME.emerald}
          geometryType="cone"
          metalness={0.6}
          roughness={0.3}
        />

        {/* Gold Ornaments */}
        <TreeParticles 
          data={ornamentsData} 
          state={treeState} 
          color={THEME.gold}
          geometryType="sphere"
          metalness={1.0}
          roughness={0.15}
        />

        {/* Glowing Lights (Emissive particles) */}
        <TreeParticles 
          data={glowData} 
          state={treeState} 
          color={THEME.goldDark}
          geometryType="sphere"
          metalness={0}
          roughness={1}
          emissive="#ffaa00"
          emissiveIntensity={4}
        />
      </group>

      {/* Post Processing for the "Cinematic Glow" */}
      <EffectComposer disableNormalPass>
        <Bloom 
            luminanceThreshold={1.2} // Only very bright things glow
            mipmapBlur 
            intensity={1.5} 
            radius={0.6}
        />
        <Vignette eskil={false} offset={0.1} darkness={1.1} />
        <Noise opacity={0.02} />
      </EffectComposer>
    </>
  );
};