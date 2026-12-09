import { useEffect, useMemo, useRef, type RefObject } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import { ContactShadows, Environment, OrbitControls } from '@react-three/drei';
import { MathUtils, Object3D, PerspectiveCamera, Vector3 } from 'three';
import { getArtworkLightRig, Painting } from './artworks';
import { LightBeam } from './LightBeam';
import { createOakMaps } from './materials';
import { type Artwork, type CameraMotion, type GalleryControls, type Vector3Tuple, HERO_SIGHTLINE } from './types';

type GalleryRoomProps = {
 artworks: Artwork[];
 lowPower: boolean;
 selected: number | null;
 editing: boolean;
 controls: RefObject<GalleryControls | null>;
 motion: React.MutableRefObject<CameraMotion>;
 onManualCameraStart: () => void;
 onSelect: (artwork: Artwork) => void;
 onWalk: (point: Vector3Tuple) => void;
};

/** Smooth camera travel plus hard interior bounds for drag, walk, and artwork focus. */
function CameraMotionRig({
 controls,
 motion,
}: {
 controls: RefObject<GalleryControls | null>;
 motion: React.MutableRefObject<CameraMotion>;
}) {
 const { camera } = useThree();
 const destinationCamera = useMemo(() => new Vector3(), []);
 const destinationTarget = useMemo(() => new Vector3(), []);

 useFrame((_, delta) => {
  const orbit = controls.current;
  const destination = motion.current;
  if (destination && orbit) {
   const blend = 1 - Math.exp(-delta * (destination.speed ?? 3.2));
   destinationCamera.set(...destination.camera);
   destinationTarget.set(...destination.target);
   camera.position.lerp(destinationCamera, blend);
   orbit.target.lerp(destinationTarget, blend);
   orbit.update();
   if (camera.position.distanceTo(destinationCamera) < .035) {
    camera.position.copy(destinationCamera);
    orbit.target.copy(destinationTarget);
    orbit.update();
    motion.current = null;
    destination.onComplete?.();
   }
  }

  if (!orbit) return;
  const activeCamera = orbit.object as PerspectiveCamera;
  const previousPosition = activeCamera.position.clone();
  activeCamera.position.set(
   MathUtils.clamp(previousPosition.x, -4.75, 4.75),
   1.65,
   MathUtils.clamp(previousPosition.z, -7.55, 7.8),
  );
  // Move the target with the camera correction to preserve its current look direction.
  orbit.target.add(activeCamera.position.clone().sub(previousPosition));
 });
 return null;
}

/** Decorative skirting at the foot of each perimeter wall. */
function Baseboard({ side }: { side: 'left' | 'right' | 'back' }) {
 const isBack = side === 'back';
 const position: [number, number, number] = side === 'left'
  ? [-5.83, 0, 0]
  : side === 'right' ? [5.83, 0, 0] : [0, 0, -8.66];
 const baseSize: [number, number, number] = isBack ? [11.8, .12, .19] : [.22, .12, 17.7];
 const bodySize: [number, number, number] = isBack ? [11.8, .11, .15] : [.18, .11, 17.7];
 const capSize: [number, number, number] = isBack ? [11.8, .055, .23] : [.25, .055, 17.7];

 return (
  <group position={position}>
   <mesh position={[0, .07, 0]} castShadow receiveShadow>
    <boxGeometry args={baseSize} /><meshStandardMaterial color="#EAE5DC" roughness={.62} />
   </mesh>
   <mesh position={[0, .17, 0]} castShadow receiveShadow>
    <boxGeometry args={bodySize} /><meshStandardMaterial color="#EAE5DC" roughness={.72} />
   </mesh>
   <mesh position={[0, .255, 0]} castShadow receiveShadow>
    <boxGeometry args={capSize} /><meshStandardMaterial color="#EAE5DC" roughness={.55} />
   </mesh>
   <mesh
    position={isBack ? [0, .29, -.035] : [side === 'left' ? .045 : -.045, .29, 0]}
    rotation={isBack ? [0, 0, Math.PI / 2] : [Math.PI / 2, 0, 0]}
    castShadow receiveShadow
   >
    <cylinderGeometry args={[.035, .035, isBack ? 11.8 : 17.7, 12]} />
    <meshStandardMaterial color="#EAE5DC" roughness={.5} />
   </mesh>
  </group>
 );
}

/** Recessed ceiling frame and low-output warm cove strip. */
function CoveCeiling() {
 const coveMaterial = <meshStandardMaterial color="#F7F5F0" emissive="#F7F5F0" emissiveIntensity={.18} roughness={.88} />;
 return (
  <>
   <mesh position={[0, 4.16, 4.5]}><boxGeometry args={[3.8, .24, .28]} />{coveMaterial}</mesh>
   <mesh position={[0, 4.16, .5]}><boxGeometry args={[3.8, .24, .28]} />{coveMaterial}</mesh>
   <mesh position={[-1.9, 4.16, 2.5]}><boxGeometry args={[.28, .24, 4.25]} />{coveMaterial}</mesh>
   <mesh position={[1.9, 4.16, 2.5]}><boxGeometry args={[.28, .24, 4.25]} />{coveMaterial}</mesh>
   <mesh position={[0, 4.005, 4.31]}><boxGeometry args={[3.45, .025, .035]} /><meshBasicMaterial color="#F7F5F0" /></mesh>
   <mesh position={[0, 4.005, .69]}><boxGeometry args={[3.45, .025, .035]} /><meshBasicMaterial color="#F7F5F0" /></mesh>
   <mesh position={[-1.72, 4.005, 2.5]}><boxGeometry args={[.035, .025, 3.55]} /><meshBasicMaterial color="#F7F5F0" /></mesh>
   <mesh position={[1.72, 4.005, 2.5]}><boxGeometry args={[.035, .025, 3.55]} /><meshBasicMaterial color="#F7F5F0" /></mesh>
   <pointLight position={[0, 3.8, 2.5]} intensity={.35} distance={6} decay={2} color="#fff1dc" />
  </>
 );
}

/** Ceiling-mounted spotlight and fixture aimed at one artwork. */
function ArtworkSpotlight({ artwork, lowPower }: { artwork: Artwork; lowPower: boolean }) {
 const { source: lightPosition, target: targetPoint } = getArtworkLightRig(artwork);
 const target = useMemo(() => new Object3D(), []);

 useEffect(() => {
  target.position.copy(targetPoint);
  target.updateMatrixWorld();
 }, [target, targetPoint.x, targetPoint.y, targetPoint.z]);

 return (
  <>
   <primitive object={target} />
   <mesh position={[lightPosition.x, 4.29, lightPosition.z]}>
    <cylinderGeometry args={[.075, .1, .08, 20]} />
    <meshStandardMaterial color="#343633" metalness={.38} roughness={.42} />
   </mesh>
   <mesh position={[lightPosition.x, 4.235, lightPosition.z]} rotation={[-Math.PI / 2, 0, 0]}>
    <circleGeometry args={[.05, 20]} /><meshBasicMaterial color="#fff0d5" toneMapped={false} />
   </mesh>
   {/* Mobile keeps the baked shader scallop and fixture but skips costly light passes. */}
   {!lowPower && <LightBeam from={lightPosition} to={targetPoint} color="#FFE4B5" angle={.2} opacity={.05} />}
   {!lowPower && <spotLight
    position={lightPosition} target={target} angle={.45} penumbra={.85} intensity={4}
    distance={8} decay={1.5} color="#FFE4B5" castShadow={false}
   />}
  </>
 );
}

/** Full gallery architecture, floor material, lighting, art, and navigation controls. */
export function GalleryRoom({
 artworks,
 lowPower,
 selected,
 editing,
 controls,
 motion,
 onManualCameraStart,
 onSelect,
 onWalk,
}: GalleryRoomProps) {
 const oak = useMemo(createOakMaps, []);
 const floorPress = useRef<{ pointerId: number; x: number; y: number } | null>(null);
 const onFloorPointerDown = (event: any) => {
  floorPress.current = { pointerId: event.pointerId, x: event.clientX, y: event.clientY };
 };
 const onFloorPointerUp = (event: any) => {
  const start = floorPress.current;
  floorPress.current = null;
  const isClick = start && start.pointerId === event.pointerId && Math.hypot(event.clientX - start.x, event.clientY - start.y) < 7;
  if (!editing && isClick) {
   event.stopPropagation();
   onWalk([event.point.x, event.point.y, event.point.z]);
  }
 };

 return (
  <>
   {/* Interior background and long fog range preserve material color at viewing distance. */}
   <color attach="background" args={['#F4F1EA']} />
   <fog attach="fog" args={['#F4F1EA', 40, 90]} />

   {/* Restrained neutral fill lets the artwork spotlights define the darker gallery mood. */}
   <hemisphereLight args={['#fffaf0', '#77736b', lowPower ? .2 : .12]} />
   <ambientLight intensity={lowPower ? .2 : .12} />
   <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, 0]} receiveShadow onPointerDown={onFloorPointerDown} onPointerUp={onFloorPointerUp}>
    <planeGeometry args={[12, 18]} />
    <meshStandardMaterial map={oak.colorMap} color={0xffffff} roughness={.55} roughnessMap={oak.roughnessMap} metalness={.05} />
   </mesh>

   {/* Warm alabaster wall shell and cream baseboards. */}
   <mesh position={[0, 2.25, -8.9]}>
    <boxGeometry args={[12.2, 4.5, .3]} />
    <meshStandardMaterial color="#F4F1EA" roughness={.92} emissive="#F4F1EA" emissiveIntensity={.12} />
   </mesh>
   <mesh position={[-6.1, 2.25, 0]}>
    <boxGeometry args={[.3, 4.5, 18]} />
    <meshStandardMaterial color="#F4F1EA" roughness={.9} emissive="#F4F1EA" emissiveIntensity={.12} />
   </mesh>
   <mesh position={[6.1, 2.25, 0]}>
    <boxGeometry args={[.3, 4.5, 18]} />
    <meshStandardMaterial color="#F4F1EA" roughness={.9} emissive="#F4F1EA" emissiveIntensity={.12} />
   </mesh>
   <Baseboard side="left" /><Baseboard side="right" /><Baseboard side="back" />

   {/* A solid ceiling closes the former skylight aperture. */}
   <mesh position={[-3.7875, 4.42, 0]}><boxGeometry args={[4.425, .16, 18]} /><meshStandardMaterial color="#F7F5F0" emissive="#F7F5F0" emissiveIntensity={.12} roughness={.9} /></mesh>
   <mesh position={[3.7875, 4.42, 0]}><boxGeometry args={[4.425, .16, 18]} /><meshStandardMaterial color="#F7F5F0" emissive="#F7F5F0" emissiveIntensity={.12} roughness={.9} /></mesh>
   <mesh position={[0, 4.42, 6.725]}><boxGeometry args={[3.15, .16, 4.55]} /><meshStandardMaterial color="#F7F5F0" emissive="#F7F5F0" emissiveIntensity={.12} roughness={.9} /></mesh>
   <mesh position={[0, 4.42, -4.175]}><boxGeometry args={[3.15, .16, 9.45]} /><meshStandardMaterial color="#F7F5F0" emissive="#F7F5F0" emissiveIntensity={.12} roughness={.9} /></mesh>
   <mesh position={[0, 4.42, 2.5]}>
    <boxGeometry args={[3.15, .16, 3.9]} />
    <meshStandardMaterial color="#F7F5F0" emissive="#F7F5F0" emissiveIntensity={.12} roughness={.9} />
   </mesh>
   <CoveCeiling />

   {/* Freestanding partitions preserve the current layout and cast shadows onto the floor. */}
   <mesh position={[-3.1, 1.6, -1.5]} castShadow>
    <boxGeometry args={[3, 3.2, .18]} />
    <meshStandardMaterial color="#F4F1EA" roughness={.9} emissive="#F4F1EA" emissiveIntensity={.12} />
   </mesh>
   <mesh position={[3.1, 1.6, -4.4]} castShadow>
    <boxGeometry args={[3, 3.2, .18]} />
    <meshStandardMaterial color="#F4F1EA" roughness={.9} emissive="#F4F1EA" emissiveIntensity={.12} />
   </mesh>

   {/* Center gallery bench and per-artwork frames and spotlights. */}
   <mesh position={[0, .36, 2.8]} castShadow receiveShadow>
    <boxGeometry args={[2.8, .48, .62]} /><meshStandardMaterial color="#aaa69d" roughness={.78} />
   </mesh>
   <mesh position={[0, .63, 2.8]} castShadow receiveShadow>
    <boxGeometry args={[2.85, .08, .66]} /><meshStandardMaterial color="#806e56" roughness={.48} />
   </mesh>
   {artworks.map((artwork) => (
    <group key={artwork.id}>
     <Painting
      artwork={artwork}
      selected={selected === artwork.id}
      onSelect={() => onSelect(artwork)}
     />
     <ArtworkSpotlight artwork={artwork} lowPower={lowPower} />
    </group>
   ))}

   {/* Contact shadow pass anchors benches, wall feet, and partitions to the floor. */}
  {!lowPower && <ContactShadows position={[0, .02, 0]} scale={20} opacity={.28} blur={2.8} far={3.2} resolution={512} frames={1} color="#493727" />}

   {/* Environment reflections and separated drag-look controls. */}
   <CameraMotionRig controls={controls} motion={motion} />
   {!lowPower && <Environment preset="apartment" environmentIntensity={.12} />}
   <OrbitControls
    ref={controls} makeDefault target={HERO_SIGHTLINE} minDistance={1.2} maxDistance={14}
    maxPolarAngle={MathUtils.degToRad(115)} minPolarAngle={MathUtils.degToRad(65)}
    enableZoom={false} enableDamping={false} enablePan={false} rotateSpeed={.4}
   onStart={() => { motion.current = null; onManualCameraStart(); }}
   />
  </>
 );
}
