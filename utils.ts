import { Vector3, MathUtils, Quaternion, Euler } from 'three';
import { ParticleData } from './types';

// Configuration
const TREE_HEIGHT = 16;
const TREE_RADIUS_BASE = 6;
const SCATTER_RADIUS = 25;

export const generateParticles = (count: number, type: 'NEEDLE' | 'ORNAMENT' | 'GLOW'): ParticleData[] => {
  const particles: ParticleData[] = [];
  const dummyVec = new Vector3();

  for (let i = 0; i < count; i++) {
    // 1. Generate Scatter Position (Random Point in Sphere)
    const u = Math.random();
    const v = Math.random();
    const theta = 2 * Math.PI * u;
    const phi = Math.acos(2 * v - 1);
    const r = Math.cbrt(Math.random()) * SCATTER_RADIUS; // Cube root for uniform distribution
    
    const scatterPos = new Vector3(
      r * Math.sin(phi) * Math.cos(theta),
      r * Math.sin(phi) * Math.sin(theta),
      r * Math.cos(phi)
    );

    // 2. Generate Tree Position (Cone Shape)
    // To make it look like a tree, we use a cone distribution
    // y goes from -TREE_HEIGHT/2 to TREE_HEIGHT/2
    const yRatio = Math.random(); // 0 to 1 (0 is bottom, 1 is top)
    const y = (yRatio - 0.5) * TREE_HEIGHT;
    
    // Cone radius at this height (linear taper)
    // We add some noise to make it organic
    const currentRadiusMax = (1 - yRatio) * TREE_RADIUS_BASE;
    
    // Distribute internal volume or surface? Let's do mostly surface for needles, volume for ornaments
    const radiusRand = type === 'NEEDLE' 
      ? Math.sqrt(Math.random()) * 0.2 + 0.8 // Mostly outer shell
      : Math.sqrt(Math.random()); // Evenly distributed

    const distFromCenter = currentRadiusMax * radiusRand;
    const angle = Math.random() * Math.PI * 2;

    const treePos = new Vector3(
      Math.cos(angle) * distFromCenter,
      y,
      Math.sin(angle) * distFromCenter
    );

    // 3. Rotation
    const rotation = new Quaternion();
    if (type === 'NEEDLE') {
        // Point needles somewhat outwards/upwards
        const lookAtPos = new Vector3(treePos.x * 2, treePos.y + 2, treePos.z * 2);
        const matrix = new Euler(
            Math.random() * Math.PI,
            Math.random() * Math.PI,
            Math.random() * Math.PI
        );
        rotation.setFromEuler(matrix);
    } else {
        rotation.setFromEuler(new Euler(Math.random() * Math.PI, Math.random() * Math.PI, 0));
    }

    // 4. Scale variation
    let scale = 1;
    if (type === 'NEEDLE') scale = 0.5 + Math.random() * 0.5;
    if (type === 'ORNAMENT') scale = 0.8 + Math.random() * 1.2;
    if (type === 'GLOW') scale = 0.3 + Math.random() * 0.5;

    particles.push({
      id: i,
      scatterPosition: scatterPos,
      treePosition: treePos,
      rotation,
      scale,
      type
    });
  }

  return particles;
};