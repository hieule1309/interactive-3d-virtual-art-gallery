import { useMemo } from 'react';
import { AdditiveBlending, Color, ConeGeometry, DoubleSide, Quaternion, ShaderMaterial, Vector3 } from 'three';

type LightBeamProps = {
 from: Vector3;
 to: Vector3;
 color: string;
 angle: number;
 opacity: number;
};

/** Texture-free translucent cone that makes a light path visible in gallery air. */
export function LightBeam({ from, to, color, angle, opacity }: LightBeamProps) {
 const direction = useMemo(() => from.clone().sub(to), [from.x, from.y, from.z, to.x, to.y, to.z]);
 const length = direction.length();
 const radius = Math.max(.03, Math.tan(angle) * length);
 const position = useMemo(() => from.clone().add(to).multiplyScalar(.5), [from.x, from.y, from.z, to.x, to.y, to.z]);
 const quaternion = useMemo(() => new Quaternion().setFromUnitVectors(
  new Vector3(0, 1, 0), direction.clone().normalize(),
 ), [direction]);
 const geometry = useMemo(() => new ConeGeometry(radius, length, 32, 1, true), [length, radius]);
 const material = useMemo(() => new ShaderMaterial({
  uniforms: {
   beamColor: { value: new Color(color) },
   beamOpacity: { value: opacity },
   beamLength: { value: length },
   beamRadius: { value: radius },
  },
  vertexShader: `
   uniform float beamLength;
   uniform float beamRadius;
   varying float vAlong;
   varying float vRadius;
   varying vec2 vUv;
   void main() {
    vAlong = clamp((position.y + beamLength * 0.5) / beamLength, 0.0, 1.0);
    vRadius = length(position.xz) / beamRadius;
    vUv = uv;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
   }
  `,
  fragmentShader: `
   uniform vec3 beamColor;
   uniform float beamOpacity;
   varying float vAlong;
   varying float vRadius;
   varying vec2 vUv;
   void main() {
    float axialFade = smoothstep(0.02, 0.2, vAlong) * (1.0 - smoothstep(0.7, 1.0, vAlong));
    float radialFade = 1.0 - smoothstep(0.58, 1.0, vRadius);
    float dustVariation = 0.92 + 0.08 * sin(vUv.x * 52.0 + sin(vUv.y * 21.0));
    float centerFalloff = 0.72 + 0.28 * (1.0 - vRadius);
    float alpha = axialFade * radialFade * centerFalloff * dustVariation * beamOpacity;
    gl_FragColor = vec4(beamColor, alpha);
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
   }
  `,
  transparent: true,
  depthWrite: false,
  side: DoubleSide,
  blending: AdditiveBlending,
  toneMapped: false,
 }), [color, length, opacity, radius]);

 return (
  <mesh geometry={geometry} material={material} position={position} quaternion={quaternion} renderOrder={1} />
 );
}
