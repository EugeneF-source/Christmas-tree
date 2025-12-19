import React, { useState, Suspense } from 'react';
import { Canvas } from '@react-three/fiber';
import { Loader } from '@react-three/drei';
import { Scene } from './components/Scene';
import { TreeMorphState, THEME } from './types';

const App: React.FC = () => {
  const [treeState, setTreeState] = useState<TreeMorphState>(TreeMorphState.SCATTERED);

  const toggleState = () => {
    setTreeState((prev) => 
      prev === TreeMorphState.SCATTERED 
        ? TreeMorphState.TREE_SHAPE 
        : TreeMorphState.SCATTERED
    );
  };

  return (
    <div className="relative w-full h-full bg-black font-sans overflow-hidden">
      {/* 3D Canvas Layer */}
      <div className="absolute inset-0 z-0">
        <Canvas shadows dpr={[1, 2]} gl={{ antialias: false, stencil: false, alpha: false }}>
          <color attach="background" args={[THEME.bg]} />
          <Suspense fallback={null}>
            <Scene treeState={treeState} />
          </Suspense>
        </Canvas>
        <Loader />
      </div>

      {/* UI Overlay Layer */}
      <div className="absolute inset-0 z-10 pointer-events-none flex flex-col justify-between p-8 md:p-12">
        {/* Header */}
        <header className="flex flex-col items-start gap-2 animate-fade-in">
          <h1 className="text-4xl md:text-6xl font-serif text-transparent bg-clip-text bg-gradient-to-r from-amber-200 via-yellow-400 to-amber-600 drop-shadow-lg tracking-wider">
            ARIX SIGNATURE
          </h1>
          <p className="text-emerald-400/80 text-sm md:text-base tracking-[0.3em] uppercase border-l-2 border-amber-500 pl-4">
            Interactive Holiday Experience
          </p>
        </header>

        {/* Controls */}
        <div className="pointer-events-auto flex flex-col items-center md:items-end gap-6">
          <div className="backdrop-blur-md bg-black/40 border border-white/10 p-6 rounded-lg shadow-2xl max-w-sm transform transition-all hover:border-amber-500/30">
            <p className="text-gray-300 text-sm mb-4 leading-relaxed">
              Experience the dual-state signature tree. Toggle between the chaotic ether and the structured holiday form.
            </p>
            
            <button
              onClick={toggleState}
              className="group relative px-8 py-3 bg-gradient-to-r from-emerald-900 to-emerald-950 text-amber-100 font-bold uppercase tracking-widest text-xs rounded-none border border-amber-600/50 hover:border-amber-400 transition-all duration-500 overflow-hidden w-full"
            >
              <span className="relative z-10 flex items-center justify-center gap-3">
                {treeState === TreeMorphState.SCATTERED ? 'Assemble Tree' : 'Scatter Elements'}
                <svg className={`w-4 h-4 transition-transform duration-500 ${treeState === TreeMorphState.TREE_SHAPE ? 'rotate-180' : ''}`} fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 14l-7 7m0 0l-7-7m7 7V3"></path></svg>
              </span>
              {/* Button Glow Effect */}
              <div className="absolute inset-0 bg-amber-500/10 translate-y-full group-hover:translate-y-0 transition-transform duration-500 ease-out" />
            </button>
          </div>

          <div className="text-[10px] text-white/20 font-mono">
            COORD: {treeState === TreeMorphState.TREE_SHAPE ? 'CONVERGED' : 'DISPERSED'} <br/>
            ENTITIES: 2200
          </div>
        </div>
      </div>
      
      {/* Decorative Corners */}
      <div className="absolute top-8 right-8 w-16 h-16 border-t border-r border-amber-500/20 z-10 pointer-events-none" />
      <div className="absolute bottom-8 left-8 w-16 h-16 border-b border-l border-amber-500/20 z-10 pointer-events-none" />
    </div>
  );
};

export default App;