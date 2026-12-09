import { useEffect, useMemo } from 'react';
import { useGLTF } from '@react-three/drei';
import { useFrame } from '@react-three/fiber';
import { AdditiveBlending, CanvasTexture, Color, DoubleSide, ShaderMaterial, SRGBColorSpace, Vector2, Vector3 } from 'three';
import type { Artwork } from './types';
import { getArtworkPose } from './layout';

/** Procedurally draws the gallery's abstract placeholder art onto a canvas texture. */
function createArtworkTexture(artwork: Artwork) {
 const canvas = document.createElement('canvas');
 canvas.width = 512;
 canvas.height = 640;
 const context = canvas.getContext('2d')!;
 context.fillStyle = artwork.color;
 context.fillRect(0, 0, canvas.width, canvas.height);
 const accent = artwork.accent;

 if (artwork.shape === 0) {
  context.fillStyle = accent;
  context.beginPath(); context.arc(270, 270, 145, 0, Math.PI * 2); context.fill();
  context.fillStyle = '#916d5b';
  context.beginPath(); context.ellipse(230, 510, 210, 115, -.2, 0, Math.PI * 2); context.fill();
  context.fillStyle = '#e8c9a6'; context.fillRect(310, 70, 90, 420);
 }
 if (artwork.shape === 1) {
  context.fillStyle = accent; context.fillRect(0, 110, 512, 88);
  context.fillStyle = '#b87556';
  context.beginPath(); context.moveTo(60, 640); context.lineTo(210, 180); context.lineTo(330, 640); context.fill();
  context.fillStyle = '#263c36'; context.beginPath(); context.arc(365, 340, 92, 0, Math.PI * 2); context.fill();
 }
 if (artwork.shape === 2) {
  context.fillStyle = accent; context.beginPath(); context.arc(255, 245, 115, 0, Math.PI * 2); context.fill();
  context.fillStyle = '#7b5148'; context.beginPath(); context.moveTo(0, 510); context.quadraticCurveTo(180, 320, 350, 510); context.lineTo(512, 550); context.lineTo(512, 640); context.lineTo(0, 640); context.fill();
  context.fillStyle = '#f1d5ad'; context.fillRect(70, 100, 38, 400);
 }
 if (artwork.shape === 3) {
  context.fillStyle = '#d8d2c2'; context.fillRect(45, 80, 422, 480);
  context.fillStyle = artwork.color; context.beginPath(); context.ellipse(255, 330, 160, 210, .2, 0, Math.PI * 2); context.fill();
  context.fillStyle = accent; context.beginPath(); context.arc(260, 235, 70, 0, Math.PI * 2); context.fill();
 }
 if (artwork.shape === 4) {
  context.fillStyle = accent; context.beginPath(); context.moveTo(40, 530);
  context.bezierCurveTo(70, 250, 200, 180, 245, 330); context.bezierCurveTo(290, 500, 420, 480, 480, 110);
  context.lineTo(480, 640); context.lineTo(40, 640); context.fill();
  context.fillStyle = '#e6d9c3'; context.beginPath(); context.arc(155, 180, 65, 0, Math.PI * 2); context.fill();
 }
 if (artwork.shape === 5) {
  context.fillStyle = '#d5c7ae'; context.fillRect(0, 375, 512, 265);
  context.fillStyle = accent; context.beginPath(); context.arc(350, 190, 100, 0, Math.PI * 2); context.fill();
  context.fillStyle = '#354953'; context.beginPath(); context.moveTo(0, 420); context.lineTo(180, 280); context.lineTo(320, 420); context.lineTo(450, 300); context.lineTo(512, 365); context.lineTo(512, 460); context.lineTo(0, 460); context.fill();
  context.fillStyle = '#b0b6aa'; context.fillRect(90, 460, 22, 180); context.fillRect(350, 460, 18, 180);
 }

 const texture = new CanvasTexture(canvas);
 texture.colorSpace = SRGBColorSpace;
 return texture;
}

/** Shared spotlight geometry; source and target are kept consistent with frame shadows. */
export function getArtworkLightRig(artwork: Artwork) {
 const pose = getArtworkPose(artwork);
 const normal = new Vector3(...pose.normal);
 const position = new Vector3(...pose.position);
 const source = position.clone().addScaledVector(normal, 1.2);
 source.y = 4.18;
 const target = position.clone().addScaledVector(normal, .06);
 return { pose, source, target };
}

/** Projects the frame shadow onto the wall by continuing the spotlight ray behind the frame. */
function getFrameShadowOffsetY(artwork: Artwork) {
 const { pose, source, target } = getArtworkLightRig(artwork);
 const normal = new Vector3(...pose.normal);
 const wallPoint = new Vector3(...pose.position).addScaledVector(normal, -.155);
 const ray = target.clone().sub(source);
 const normalTravel = ray.dot(normal);
 if (Math.abs(normalTravel) < 1e-4) return -.12;
 const distanceAlongRay = wallPoint.clone().sub(target).dot(normal) / normalTravel;
 return ray.y * distanceAlongRay;
}

type PaintingProps = {
 artwork: Artwork;
 selected: boolean;
 onSelect: (point: Vector3) => void;
};

/** Artwork frame, mat, image plane, and selection affordance. */
export function Painting({ artwork, selected, onSelect }: PaintingProps) {
 const texture = useMemo(() => createArtworkTexture(artwork), [artwork]);
 const wallGlow = useMemo(() => new ShaderMaterial({
  uniforms: {
   uColor: { value: new Color('#FFE2B8') },
   uFrameHalf: { value: new Vector2(.7, .72) },
   uOpacity: { value: .16 },
  },
  vertexShader: `
   varying vec2 vUv;
   void main() {
    vUv = uv;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
   }
  `,
  fragmentShader: `
   uniform vec3 uColor;
   uniform vec2 uFrameHalf;
   uniform float uOpacity;
   varying vec2 vUv;
   void main() {
    vec2 p = abs((vUv - 0.5) * 2.0);
    float edgeDistance = max(p.x - uFrameHalf.x, p.y - uFrameHalf.y);
    float halo = exp(-max(edgeDistance, 0.0) * 15.0);
    halo *= smoothstep(-0.012, 0.012, edgeDistance);
    float bounds = 1.0 - smoothstep(0.88, 1.0, max(p.x, p.y));
    gl_FragColor = vec4(uColor, halo * bounds * uOpacity);
    #include <colorspace_fragment>
   }
  `,
  transparent: true,
  depthWrite: false,
  side: DoubleSide,
  blending: AdditiveBlending,
  toneMapped: false,
 }), []);
 const selectionOutline = useMemo(() => new ShaderMaterial({
  uniforms: {
   uColor: { value: new Color('#D9BC8F') },
   uTime: { value: 0 },
  },
  vertexShader: `
   varying vec2 vUv;
   void main() {
    vUv = uv;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
   }
  `,
  fragmentShader: `
   uniform vec3 uColor;
   uniform float uTime;
   varying vec2 vUv;
   void main() {
    vec2 edge = min(vUv, 1.0 - vUv);
    float distanceToEdge = min(edge.x, edge.y);
    float line = 1.0 - smoothstep(0.012, 0.019, distanceToEdge);
    float pulse = 0.78 + 0.12 * sin(uTime * 1.8);
    gl_FragColor = vec4(uColor, line * pulse);
    #include <colorspace_fragment>
   }
  `,
  transparent: true,
  depthWrite: false,
  side: DoubleSide,
  toneMapped: false,
 }), []);
 const frameShadow = useMemo(() => new ShaderMaterial({
  uniforms: { shadowOpacity: { value: .22 } },
  vertexShader: `
   varying vec2 shadowUv;
   void main() {
    shadowUv = uv;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
   }
  `,
  fragmentShader: `
   uniform float shadowOpacity;
   varying vec2 shadowUv;
   void main() {
    vec2 edge = min(shadowUv, 1.0 - shadowUv);
    float fade = smoothstep(0.0, 0.2, min(edge.x, edge.y));
    gl_FragColor = vec4(vec3(0.0), fade * shadowOpacity);
    #include <colorspace_fragment>
   }
  `,
  transparent: true,
  depthWrite: false,
  side: DoubleSide,
  toneMapped: false,
 }), []);
 const pose = getArtworkPose(artwork);
 const width = artwork.width ?? 1.7;
 const height = artwork.height ?? 2.15;
 const frameShadowOffsetY = getFrameShadowOffsetY(artwork);

 wallGlow.uniforms.uFrameHalf.value.set(width / (width + .55), height / (height + .55));
 useFrame((state) => {
  if (selected) selectionOutline.uniforms.uTime.value = state.clock.elapsedTime;
 });

 useEffect(() => {
  if (!artwork.image) return;
  const image = new Image();
  image.onload = () => {
   const canvas = texture.image as HTMLCanvasElement;
   const context = canvas.getContext('2d');
   if (!context) return;
   const scale = Math.max(canvas.width / image.width, canvas.height / image.height);
   const imageWidth = image.width * scale;
   const imageHeight = image.height * scale;
   context.clearRect(0, 0, canvas.width, canvas.height);
   context.drawImage(image, (canvas.width - imageWidth) / 2, (canvas.height - imageHeight) / 2, imageWidth, imageHeight);
   texture.needsUpdate = true;
  };
  image.src = artwork.image;
  return () => { image.onload = null; };
 }, [artwork.image, texture]);

 const painting = (
  <group position={pose.position} rotation={[0, pose.rotation, 0]}>
   {/* A warm GLSL scallop gives the wall a soft pool of light around the artwork. */}
   <mesh position={[0, frameShadowOffsetY, -.125]} material={wallGlow}>
    <planeGeometry args={[width + .55, height + .55]} />
   </mesh>
   {/* Soft wall-side gradient gives the frame a short contact shadow without another shadow map. */}
   <mesh position={[0, frameShadowOffsetY, -.13]} material={frameShadow}>
    <planeGeometry args={[width + .16, height + .18]} />
   </mesh>
   <mesh position={[0, 0, -.055]} castShadow receiveShadow>
    <boxGeometry args={[width, height, .12]} />
    <meshStandardMaterial color="#4A3525" roughness={.4} />
   </mesh>
   <mesh position={[0, 0, .012]}>
    <planeGeometry args={[width - .15, height - .15]} />
    <meshStandardMaterial color="#eee9dd" roughness={.8} />
   </mesh>
   <mesh position={[0, 0, .02]}>
    <planeGeometry args={[width - .28, height - .29]} />
    <meshStandardMaterial map={texture} roughness={.82} />
   </mesh>
   <mesh position={[0, 0, .035]} onClick={(event) => { event.stopPropagation(); onSelect(event.point); }}>
    <planeGeometry args={[width, height]} />
    <meshBasicMaterial transparent opacity={0} depthWrite={false} />
   </mesh>
   {selected && <mesh position={[0, 0, .046]} material={selectionOutline}>
    <planeGeometry args={[width + .12, height + .12]} />
   </mesh>}
  </group>
 );

 return painting;
}

/** Loads a user-provided GLB/GLTF into the gallery coordinate system. */
export function GalleryModel({ url }: { url: string }) {
 const { scene } = useGLTF(url);
 return <primitive object={scene} position={[0, 0, 0]} scale={1} />;
}
