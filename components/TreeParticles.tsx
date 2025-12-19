import React, { useMemo, useRef, useLayoutEffect } from 'react';
import { useFrame } from '@react-three/fiber';
import { InstancedMesh, Object3D, Vector3, Matrix4 } from 'three';
import { ParticleData, TreeMorphState, THEME } from '../types';

interface TreeParticlesProps {
  data: ParticleData[];
  state: TreeMorphState;
  color: string;
  metalness?: number;
  roughness?: number;
  emissive?: string;
  emissiveIntensity?: number;
  geometryType: 'cone' | 'sphere' | 'box';
}

const tempObject = new Object3D();
const tempVec = new Vector3();

export const TreeParticles: React.FC<TreeParticlesProps> = ({ 
  data, 
  state, 
  color,
  geometryType,
  metalness = 0.5,
  roughness = 0.5,
  emissive,
  emissiveIntensity = 0
}) => {
  const meshRef = useRef<InstancedMesh>(null);
  const count = data.length;

  // Animation state (0 = SCATTERED, 1 = TREE)
  const animProgress = useRef(0);
  
  useLayoutEffect(() => {
    // Initial placement (Scattered)
    if (meshRef.current) {
      data.forEach((particle, i) => {
        tempObject.position.copy(particle.scatterPosition);
        tempObject.quaternion.copy(particle.rotation);
        tempObject.scale.setScalar(particle.scale);
        tempObject.updateMatrix();
        meshRef.current!.setMatrixAt(i, tempObject.matrix);
      });
      meshRef.current.instanceMatrix.needsUpdate = true;
    }
  }, [data]);

  useFrame((_, delta) => {
    if (!meshRef.current) return;

    const target = state === TreeMorphState.TREE_SHAPE ? 1 : 0;
    
    // Smooth dampening towards target state
    // Adjust speed here (2.5 is a nice weighted ease)
    const speed = 2.0;
    const diff = target - animProgress.current;
    
    // If we are close enough, snap to save performance? 
    // Ideally no, keep it running for floating effect if we added noise.
    if (Math.abs(diff) > 0.001) {
        animProgress.current += diff * speed * delta;
        
        // Clamp 0-1
        animProgress.current = Math.max(0, Math.min(1, animProgress.current));

        let i = 0;
        for (const particle of data) {
            // Lerp position
            tempVec.lerpVectors(particle.scatterPosition, particle.treePosition, animProgress.current);
            
            // Add a tiny bit of floating noise when in Tree state for "aliveness"
            if (animProgress.current > 0.8) {
                const time = Date.now() * 0.001;
                tempVec.y += Math.sin(time + particle.id) * 0.05 * animProgress.current;
            }

            tempObject.position.copy(tempVec);
            tempObject.quaternion.copy(particle.rotation);
            
            // Subtle scale pop during transition
            const scalePulse = particle.scale * (1 + Math.sin(animProgress.current * Math.PI) * 0.2);
            tempObject.scale.setScalar(scalePulse);

            tempObject.updateMatrix();
            meshRef.current.setMatrixAt(i++, tempObject.matrix);
        }
        meshRef.current.instanceMatrix.needsUpdate = true;
    } else {
        // Idle animation when static in tree state
        if (state === TreeMorphState.TREE_SHAPE) {
             let i = 0;
             const time = Date.now() * 0.001;
             for (const particle of data) {
                 tempVec.copy(particle.treePosition);
                 tempVec.y += Math.sin(time + particle.id) * 0.05;
                 tempObject.position.copy(tempVec);
                 tempObject.quaternion.copy(particle.rotation);
                 tempObject.scale.setScalar(particle.scale);
                 tempObject.updateMatrix();
                 meshRef.current.setMatrixAt(i++, tempObject.matrix);
             }
             meshRef.current.instanceMatrix.needsUpdate = true;
        }
    }
  });

  return (
    <instancedMesh ref={meshRef} args={[undefined, undefined, count]} castShadow receiveShadow>
      {geometryType === 'cone' && <coneGeometry args={[0.2, 0.8, 4]} />} 
      {geometryType === 'sphere' && <sphereGeometry args={[0.3, 16, 16]} />}
      {geometryType === 'box' && <boxGeometry args={[0.1, 0.1, 0.1]} />}
      
      <meshStandardMaterial 
        color={color} 
        metalness={metalness} 
        roughness={roughness}
        emissive={emissive}
        emissiveIntensity={emissiveIntensity}
        toneMapped={false} // Important for bloom
      />
    </instancedMesh>
  );
};