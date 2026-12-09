import { lazy, Suspense, useEffect, useRef, useState, type ChangeEvent } from 'react';
import { GalleryOverlay, type WalkDirection } from './gallery/GalleryOverlay';
import { getArtworkPose } from './gallery/layout';
import { type Artwork, type CameraMotion, type GalleryControls, type Vector3Tuple, initialArtworks } from './gallery/types';

const GalleryCanvas = lazy(async () => ({ default: (await import('./gallery/GalleryCanvas')).GalleryCanvas }));
const clamp = (value: number, min: number, max: number) => Math.max(min, Math.min(max, value));

/** Tours follow a continuous route around the room, grouping each wall together. */
function getTourOrder(artworks: Artwork[]) {
 const wallOrder: Artwork['wall'][] = [
  'right', 'back', 'left', 'partition-a-front', 'partition-a-back',
  'partition-b-front', 'partition-b-back',
 ];
 return [...artworks].sort((a, b) => {
  const wallDifference = wallOrder.indexOf(a.wall) - wallOrder.indexOf(b.wall);
  if (wallDifference !== 0) return wallDifference;
  if (a.wall === 'right') return b.x - a.x; // From the entrance toward the far end.
  if (a.wall === 'left') return a.x - b.x; // Return toward the entrance.
  return b.x - a.x; // Traverse the end wall and partition faces right to left.
 });
}

/** Coordinates gallery state and connects the 3D scene to the viewer controls. */
export default function App() {
 const [artworks, setArtworks] = useState(initialArtworks);
 const [selected, setSelected] = useState<number | null>(null);
 const [editing, setEditing] = useState(false);
 const [modelUrl, setModelUrl] = useState('');
 const [menuOpen, setMenuOpen] = useState(false);
 const [toast, setToast] = useState('');
 const [tour, setTour] = useState(false);
 const [arrangeArtworkId, setArrangeArtworkId] = useState<number>(initialArtworks[0]?.id ?? 0);

 const controls = useRef<GalleryControls | null>(null);
 const motion = useRef<CameraMotion>(null);
 const tourTimer = useRef<number | undefined>(undefined);
 const focusTimer = useRef<number | undefined>(undefined);

 const showToast = (message: string, duration = 2000) => {
  setToast(message);
  window.setTimeout(() => setToast(''), duration);
 };

 /** Updates an artwork along its existing wall without changing its wall assignment. */
 const setArtworkPosition = (id: number, x: number) => {
  setArtworks((current) => current.map((artwork) => {
   return artwork.id === id ? { ...artwork, x } : artwork;
  }));
 };

 const toggleArrangement = () => {
  if (!editing && artworks.length) setArrangeArtworkId(artworks[0].id);
  setEditing((active) => !active);
 };

 /** Queues a bounded camera walk from keyboard and directional controls. */
 const moveCamera = (direction: WalkDirection) => {
  const orbit = controls.current;
  if (!orbit) return;
  const camera = orbit.object;
  const forwardX = orbit.target.x - camera.position.x;
  const forwardZ = orbit.target.z - camera.position.z;
  const forwardLength = Math.hypot(forwardX, forwardZ) || 1;
  const forward = [forwardX / forwardLength, forwardZ / forwardLength] as const;
  const side = [-forward[1], forward[0]] as const;
  const directionVector = direction === 'forward'
   ? forward
   : direction === 'back'
    ? [-forward[0], -forward[1]]
    : direction === 'left'
     ? [-side[0], -side[1]]
     : side;
  const nextX = clamp(camera.position.x + directionVector[0] * 1.25, -4.75, 4.75);
  const nextZ = clamp(camera.position.z + directionVector[1] * 1.25, -7.55, 7.8);
  const offsetX = nextX - camera.position.x;
  const offsetY = 1.65 - camera.position.y;
  const offsetZ = nextZ - camera.position.z;
  motion.current = {
   camera: [nextX, 1.65, nextZ],
   target: [orbit.target.x + offsetX, orbit.target.y + offsetY, orbit.target.z + offsetZ],
  };
 };

 /** Leaves the viewer in front of the selected artwork when detail focus closes. */
 const exitDetailView = () => {
  if (focusTimer.current !== undefined) {
   window.clearTimeout(focusTimer.current);
   focusTimer.current = undefined;
  }
  // Finish any remaining focus travel so the viewer exits at the artwork-facing pose.
  const orbit = controls.current;
  if (selected !== null && orbit && motion.current) {
   orbit.object.position.set(...motion.current.camera);
   orbit.target.set(...motion.current.target);
   orbit.update();
  }
  if (selected !== null && orbit) {
   // Take a small step back from the artwork while preserving the viewing direction.
   const dx = orbit.object.position.x - orbit.target.x;
   const dz = orbit.object.position.z - orbit.target.z;
   const length = Math.hypot(dx, dz) || 1;
   orbit.object.position.x = clamp(orbit.object.position.x + dx / length * .8, -4.75, 4.75);
   orbit.object.position.z = clamp(orbit.object.position.z + dz / length * .8, -7.55, 7.8);
   orbit.object.position.y = 1.65;
   orbit.update();
  }
  motion.current = null;
  setSelected(null);
  setTour(false);
 };

 /** Moves the camera to a point clicked on the floor while preserving eye height. */
 const walkTo = (point: Vector3Tuple) => {
  const orbit = controls.current;
  if (!orbit) return;
  if (focusTimer.current !== undefined) {
   window.clearTimeout(focusTimer.current);
   focusTimer.current = undefined;
  }
  setSelected(null);
  const camera = orbit.object;
  const dx = point[0] - camera.position.x;
  const dz = point[2] - camera.position.z;
  const length = Math.hypot(dx, dz);
  if (length < .1) return;
  motion.current = {
   camera: [clamp(point[0] - dx / length * 1.45, -4.75, 4.75), 1.65, clamp(point[2] - dz / length * 1.45, -7.55, 7.8)],
   target: [point[0], 1.65, point[2]],
  };
 };

 /** Moves the viewer to a comfortable viewing distance in front of an artwork. */
 const focusArtwork = (artwork: Artwork, speed = 3.2, onComplete?: () => void) => {
  const orbit = controls.current;
  if (!orbit) return;
  const pose = getArtworkPose(artwork);
  const target: Vector3Tuple = [
   pose.position[0] + pose.normal[0] * .08,
   pose.position[1] + pose.normal[1] * .08,
   pose.position[2] + pose.normal[2] * .08,
  ];
  const camera: Vector3Tuple = [
   clamp(pose.position[0] + pose.normal[0] * 2.45, -4.75, 4.75),
   1.65,
   clamp(pose.position[2] + pose.normal[2] * 2.45, -7.55, 7.8),
  ];
  motion.current = { camera, target, speed, onComplete };

  if (focusTimer.current !== undefined) window.clearTimeout(focusTimer.current);
  setMenuOpen(false);
  setEditing(false);
  focusTimer.current = window.setTimeout(() => {
   setSelected(artwork.id);
   focusTimer.current = undefined;
  }, 1450);
 };

 const changeArtwork = (step: number) => {
  const currentIndex = artworks.findIndex((artwork) => artwork.id === selected);
  const nextIndex = (currentIndex + step + artworks.length) % artworks.length;
  focusArtwork(artworks[nextIndex]);
 };

 /** Adds a default artwork on the central partition. */
 const addArtwork = () => {
  const id = Math.max(...artworks.map((artwork) => artwork.id)) + 1;
  setArtworks((current) => [...current, {
   id,
   title: `Untitled study ${String(id).padStart(2, '0')}`,
   artist: 'Your collection',
   year: '2025',
   medium: 'Mixed media',
   size: '80 × 100 cm',
   color: '#b99379',
   accent: '#e7cfab',
   shape: id % 6,
   wall: 'partition-a-back',
   x: 0,
   width: 1.35,
   height: 1.9,
  }]);
  showToast('Artwork added');
 };

 /** Replaces existing collection images first, then adds any remaining files. */
 const importArtworkImages = (event: ChangeEvent<HTMLInputElement>) => {
  const files = Array.from(event.target.files ?? []);
  if (!files.length) return;
  setArtworks((current) => {
   const next = [...current];
   files.forEach((file, index) => {
    const image = URL.createObjectURL(file);
    const title = file.name.replace(/\.[^.]+$/, '').replace(/[_-]+/g, ' ');
    if (next[index]) {
     next[index] = { ...next[index], title, image };
    } else {
     const id = Math.max(...next.map((artwork) => artwork.id), 0) + 1;
     next.push({
      id, title, artist: 'Guest artist', year: '2025', medium: 'Artwork image', size: 'Original image',
      color: '#b9a48a', accent: '#ded3bd', shape: id % 6,
      wall: index % 2 ? 'partition-a-back' : 'partition-b-back', x: 0, width: 1.35, height: 1.9, image,
     });
    }
   });
   return next;
  });
  showToast(`${files.length} artwork image${files.length > 1 ? 's' : ''} imported`, 2200);
  event.target.value = '';
 };

 /** Loads a local GLB/GLTF model and releases the previous object URL. */
 const uploadModel = (event: ChangeEvent<HTMLInputElement>) => {
  const file = event.target.files?.[0];
  if (!file) return;
  if (modelUrl) URL.revokeObjectURL(modelUrl);
  setModelUrl(URL.createObjectURL(file));
  showToast('3D model loaded', 2200);
  setMenuOpen(false);
 };

 const copyLink = () => {
  navigator.clipboard?.writeText(location.href);
  showToast('Link copied');
 };
 const toggleTour = () => setTour((active) => !active);

 // Follow the collection order; start the five-second pause only after arriving at each work.
 useEffect(() => {
  if (!tour || !artworks.length) return;
  const tourOrder = getTourOrder(artworks);
  let index = 0;
  let active = true;
  let advance: () => void;
  const visit = (artwork: Artwork) => focusArtwork(artwork, .9, () => {
   if (active) tourTimer.current = window.setTimeout(advance, 5000);
  });
  advance = () => {
   if (!active) return;
   index = (index + 1) % tourOrder.length;
   visit(tourOrder[index]);
  };
  visit(tourOrder[index]);
  return () => {
   active = false;
   if (tourTimer.current !== undefined) window.clearTimeout(tourTimer.current);
   if (focusTimer.current !== undefined) window.clearTimeout(focusTimer.current);
  };
 }, [tour, artworks]);

 // Release browser resources owned by imported models and stop pending timers.
 useEffect(() => () => {
  if (tourTimer.current !== undefined) window.clearTimeout(tourTimer.current);
  if (focusTimer.current !== undefined) window.clearTimeout(focusTimer.current);
  if (modelUrl) URL.revokeObjectURL(modelUrl);
 }, [modelUrl]);

 // Keyboard shortcuts mirror the on-screen walking and artwork controls.
 useEffect(() => {
  const onKeyDown = (event: KeyboardEvent) => {
   if (['INPUT', 'TEXTAREA'].includes((event.target as HTMLElement)?.tagName)) return;
   const key = event.key.toLowerCase();
   if (key === 'escape') {
    exitDetailView();
    setMenuOpen(false);
    return;
   }
   if (selected !== null) {
    if (key === 'arrowleft') changeArtwork(-1);
    if (key === 'arrowright') changeArtwork(1);
    return;
   }
   if (key === 'arrowup' || key === 'w') { event.preventDefault(); moveCamera('forward'); }
   if (key === 'arrowdown' || key === 's') { event.preventDefault(); moveCamera('back'); }
   if (key === 'arrowleft' || key === 'a') { event.preventDefault(); moveCamera('left'); }
   if (key === 'arrowright' || key === 'd') { event.preventDefault(); moveCamera('right'); }
   if (key === 'enter') focusArtwork(artworks[0]);
   if (key === 'f') document.documentElement.requestFullscreen?.();
  };
  window.addEventListener('keydown', onKeyDown);
  return () => window.removeEventListener('keydown', onKeyDown);
 }, [selected, artworks]);

 return (
  <main className="experience">
   <Suspense fallback={<div className="scene-loading" role="status">Loading gallery…</div>}>
    <GalleryCanvas
     artworks={artworks}
     selected={selected}
     editing={editing}
     modelUrl={modelUrl}
     controls={controls}
     motion={motion}
     onManualCameraStart={() => setTour(false)}
     onSelectArtwork={(artwork) => focusArtwork(artwork)}
     onWalk={walkTo}
    />
   </Suspense>
   <GalleryOverlay
    artworks={artworks}
    selected={selected}
    editing={editing}
    modelLoaded={Boolean(modelUrl)}
    menuOpen={menuOpen}
    toast={toast}
    tour={tour}
    onExitDetail={exitDetailView}
    onToggleMenu={() => setMenuOpen((open) => !open)}
    onCloseMenu={() => setMenuOpen(false)}
    onToggleTour={toggleTour}
    onFocusArtwork={focusArtwork}
    onToggleEditing={toggleArrangement}
    arrangeArtworkId={arrangeArtworkId}
    onSelectArrangementArtwork={setArrangeArtworkId}
    onChangeArtworkPosition={setArtworkPosition}
    onAddArtwork={addArtwork}
    onImportImages={importArtworkImages}
    onUploadModel={uploadModel}
    onCopyLink={copyLink}
    onMove={moveCamera}
    onFullscreen={() => document.documentElement.requestFullscreen?.()}
   />
  </main>
 );
}
