import { Suspense, type RefObject } from 'react';
import { Canvas } from '@react-three/fiber';
import { Bloom, EffectComposer, ToneMapping } from '@react-three/postprocessing';
import { ToneMappingMode } from 'postprocessing';
import { ACESFilmicToneMapping, PCFSoftShadowMap } from 'three';
import { GalleryModel } from './artworks';
import { GalleryRoom } from './Room';
import type { Artwork, CameraMotion, GalleryControls, Vector3Tuple } from './types';

type GalleryCanvasProps = {
 artworks: Artwork[];
 selected: number | null;
 editing: boolean;
 modelUrl: string;
 controls: RefObject<GalleryControls | null>;
 motion: React.MutableRefObject<CameraMotion>;
 onManualCameraStart: () => void;
 onSelectArtwork: (artwork: Artwork) => void;
 onWalk: (point: Vector3Tuple) => void;
};

/** Owns renderer setup, post-processing, and the 3D gallery scene composition. */
export function GalleryCanvas({
 artworks,
 selected,
 editing,
 modelUrl,
 controls,
 motion,
 onManualCameraStart,
 onSelectArtwork,
 onWalk,
}: GalleryCanvasProps) {
 // Phones with touch input use a reduced rendering budget; high DPR and
 // post-processing are particularly expensive on mid-range mobile GPUs.
 const lowPower = typeof window !== 'undefined' && (
  window.matchMedia('(pointer: coarse)').matches ||
  (navigator.hardwareConcurrency > 0 && navigator.hardwareConcurrency <= 6) ||
  ('deviceMemory' in navigator && (navigator as Navigator & { deviceMemory?: number }).deviceMemory! <= 4)
 );

 return (
  <Canvas
   dpr={lowPower ? 0.8 : [1, 1.5]}
   shadows={!lowPower}
   gl={{
    antialias: false,
    powerPreference: 'high-performance',
    toneMapping: ACESFilmicToneMapping,
    toneMappingExposure: .95,
   }}
   onCreated={({ gl }) => {
    gl.shadowMap.enabled = !lowPower;
    gl.shadowMap.type = PCFSoftShadowMap;
   }}
   camera={{ position: [0, 1.65, 7.7], fov: 48 }}
  >
   <Suspense fallback={null}>
    <GalleryRoom
     artworks={artworks}
     lowPower={lowPower}
     selected={selected}
     editing={editing}
     controls={controls}
     motion={motion}
     onManualCameraStart={onManualCameraStart}
     onSelect={onSelectArtwork}
     onWalk={onWalk}
    />
    {modelUrl && <GalleryModel url={modelUrl} />}
   </Suspense>
   {!lowPower && <EffectComposer multisampling={0}>
    <Bloom luminanceThreshold={.9} intensity={.15} mipmapBlur />
    <ToneMapping mode={ToneMappingMode.ACES_FILMIC} />
   </EffectComposer>}
  </Canvas>
 );
}
