import type { OrbitControls as OrbitControlsImpl } from 'three-stdlib';

export type Vector3Tuple = [number, number, number];

export type GalleryWall =
 | 'left'
 | 'right'
 | 'back'
 | 'partition-a-front'
 | 'partition-a-back'
 | 'partition-b-front'
 | 'partition-b-back';

export type Artwork = {
 id: number;
 title: string;
 artist: string;
 year: string;
 medium: string;
 size: string;
 color: string;
 accent: string;
 shape: number;
 wall: GalleryWall;
 x: number;
 width?: number;
 height?: number;
 image?: string;
};

export type CameraMotion = {
 camera: Vector3Tuple;
 target: Vector3Tuple;
 speed?: number;
 onComplete?: () => void;
} | null;

export type GalleryControls = OrbitControlsImpl;

export const HERO_SIGHTLINE: [number, number, number] = [0, 1.65, -6.25];

export const initialArtworks: Artwork[] = [
 { id: 1, title: 'The quiet between', artist: 'Mira Solène', year: '2024', medium: 'Oil on linen', size: '80 × 110 cm', color: '#d9a17b', accent: '#e6d4b3', shape: 0, wall: 'left', x: -6.4, image: '/artworks/01-the-quiet-between.webp' },
 { id: 2, title: 'Soft geometry no. 04', artist: 'Jules Armand', year: '2023', medium: 'Acrylic on canvas', size: '90 × 120 cm', color: '#527c74', accent: '#dfb97c', shape: 1, wall: 'right', x: -6.4, image: '/artworks/02-soft-geometry-no-04.webp' },
 { id: 3, title: 'A place in the sun', artist: 'Nina Laurent', year: '2024', medium: 'Mixed media', size: '100 × 100 cm', color: '#c66c50', accent: '#ead7b9', shape: 2, wall: 'back', x: 0, width: 2.25, height: 2.6, image: '/artworks/03-a-place-in-the-sun.webp' },
 { id: 4, title: 'After the rain', artist: 'Theo Ishikawa', year: '2022', medium: 'Oil on canvas', size: '75 × 100 cm', color: '#8f9d9b', accent: '#d1ae77', shape: 3, wall: 'left', x: -2, image: '/artworks/04-after-the-rain.webp' },
 { id: 5, title: 'Still / moving', artist: 'Amara Okafor', year: '2025', medium: 'Acrylic on linen', size: '110 × 140 cm', color: '#c5a8a0', accent: '#596d61', shape: 4, wall: 'right', x: -2, image: '/artworks/05-still-moving.webp' },
 { id: 6, title: 'Blue hour study', artist: 'Elio Moreau', year: '2023', medium: 'Oil on linen', size: '80 × 110 cm', color: '#71889a', accent: '#d7bd93', shape: 5, wall: 'left', x: 2, image: '/artworks/06-blue-hour-study.webp' },
 { id: 7, title: 'Garden after dusk', artist: 'Léa Fontaine', year: '2024', medium: 'Oil on canvas', size: '90 × 120 cm', color: '#7b856d', accent: '#d7bd8d', shape: 2, wall: 'right', x: 2, image: '/artworks/07-garden-after-dusk.webp' },
 { id: 8, title: 'Figures in blue', artist: 'Mateo Silva', year: '2022', medium: 'Acrylic on linen', size: '80 × 110 cm', color: '#667f96', accent: '#d8b88b', shape: 4, wall: 'left', x: 6.4, image: '/artworks/08-figures-in-blue.webp' },
 { id: 9, title: 'The long afternoon', artist: 'Aya Nakamura', year: '2025', medium: 'Oil on linen', size: '100 × 130 cm', color: '#c99a6d', accent: '#ead9b7', shape: 0, wall: 'right', x: 6.4, image: '/artworks/09-the-long-afternoon.webp' },
 { id: 10, title: 'Red earth / blue sky', artist: 'Noah Bell', year: '2023', medium: 'Mixed media', size: '90 × 120 cm', color: '#a85e4b', accent: '#c8a36d', shape: 5, wall: 'partition-a-front', x: 0, width: 1.35, height: 1.9, image: '/artworks/10-red-earth-blue-sky.webp' },
 { id: 11, title: 'A softer language', artist: 'Inès Morel', year: '2024', medium: 'Acrylic on canvas', size: '75 × 100 cm', color: '#c9aaa0', accent: '#7f9383', shape: 3, wall: 'partition-b-front', x: 0, width: 1.35, height: 1.9, image: '/artworks/11-a-softer-language.webp' },
 { id: 12, title: 'Low tide', artist: 'Elias Park', year: '2025', medium: 'Oil on linen', size: '110 × 140 cm', color: '#778c90', accent: '#d9c5a3', shape: 1, wall: 'back', x: -5.25, width: 1.2, height: 1.7, image: '/artworks/12-low-tide.webp' },
 { id: 13, title: 'Open form', artist: 'Sofia Laurent', year: '2024', medium: 'Oil on linen', size: '90 × 120 cm', color: '#b58f76', accent: '#e0d0b5', shape: 4, wall: 'back', x: 5.25, width: 1.2, height: 1.7, image: '/artworks/13-open-form.webp' },
];
