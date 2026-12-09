import type { Artwork, GalleryWall, Vector3Tuple } from './types';

export type ArtworkPose = {
 position: Vector3Tuple;
 rotation: number;
 normal: Vector3Tuple;
};

/** Defines a painting's wall-mounted position without loading the 3D runtime. */
export function getArtworkPose(artwork: Artwork): ArtworkPose {
 const y = 1.48;
 const poses: Record<GalleryWall, ArtworkPose> = {
  left: { position: [-5.8, y, artwork.x], rotation: Math.PI / 2, normal: [1, 0, 0] },
  right: { position: [5.8, y, artwork.x], rotation: -Math.PI / 2, normal: [-1, 0, 0] },
  back: { position: [artwork.x, y, -8.595], rotation: 0, normal: [0, 0, 1] },
  'partition-a-front': { position: [-3.1 + artwork.x, y, -1.255], rotation: 0, normal: [0, 0, 1] },
  'partition-a-back': { position: [-3.1 + artwork.x, y, -1.745], rotation: Math.PI, normal: [0, 0, -1] },
  'partition-b-front': { position: [3.1 + artwork.x, y, -4.155], rotation: 0, normal: [0, 0, 1] },
  'partition-b-back': { position: [3.1 + artwork.x, y, -4.645], rotation: Math.PI, normal: [0, 0, -1] },
 };
 return poses[artwork.wall];
}
