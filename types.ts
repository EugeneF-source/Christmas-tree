import { Vector3, Quaternion } from 'three';

export enum TreeMorphState {
  SCATTERED = 'SCATTERED',
  TREE_SHAPE = 'TREE_SHAPE'
}

export interface ParticleData {
  id: number;
  scatterPosition: Vector3;
  treePosition: Vector3;
  rotation: Quaternion; // Fixed rotation for the particle
  scale: number;
  type: 'NEEDLE' | 'ORNAMENT' | 'GLOW';
}

export const THEME = {
  emerald: '#004225',
  emeraldLight: '#0f5c35',
  gold: '#FFD700',
  goldDark: '#B8860B',
  bg: '#000502'
};