# Interactive 3D Virtual Art Gallery

An interactive 3D art exhibition built with React, TypeScript, Three.js, React Three Fiber, and Drei. Visitors can walk through the gallery, view paintings up close, arrange artworks, and take an automated tour.

## Run locally

Requires Node.js and npm.

```bash
npm install
npm run dev
```

Open the local URL printed by Vite. Additional commands:

```bash
npm run build    # Type-check and create a production build in dist/
npm run preview  # Preview the production build
```

## Features

- **Gallery space:** an enclosed room 12 m wide and 18 m long, with a ceiling about 4.5 m high, two freestanding partitions, and a central bench.
- **Materials and lighting:** procedurally textured oak flooring, artwork spotlights, soft shadows, subtle bloom, and GLSL shaders for a warm glow around paintings and a selection outline.
- **Artworks:** a sample collection of 13 paintings. Images are stored in `public/artworks/`; paintings without an image use canvas-generated artwork.
- **Artwork focus:** click a painting or choose it from the menu to move the camera closer. **Exit artwork view** moves the camera back slightly while keeping it pointed at the painting.
- **Arrange artworks:** open the top-right menu → **Arrange artworks** → choose a painting → drag the **Position along wall** slider. Paintings move along their current wall and stay within its bounds.
- **Guided tour:** follows this repeating route: **right wall → back wall → left wall → partition A → partition B**. The camera moves smoothly to each painting and pauses for about five seconds.
- **Import content:** add images to the collection or load a `.glb` / `.gltf` model from the menu.
- **Responsive controls:** the interface adapts to smaller screens, and render resolution is capped to reduce GPU load on mobile devices.
- **Optimized loading:** the 3D canvas is dynamically imported as a separate chunk; Vite minifies JavaScript and CSS, and sample artwork uses WebP.

## Controls

| Action | Control |
| --- | --- |
| Look around | Drag with the mouse or swipe over the 3D view |
| Move to a location | Click the floor |
| Walk | On-screen arrow pad, `WASD`, or arrow keys |
| View an artwork | Click a painting or select it from the menu |
| Exit artwork view | **Exit artwork view** or `Esc` |
| Fullscreen | Fullscreen button or `F` |

Drag on the floor to look around; a short click moves the visitor.

## Data persistence

Artwork positions, uploaded images, newly added artworks, and uploaded models are kept for the current session only. Reloading the page restores the default collection. To change a default artwork image in the source, add the file to `public/artworks/` and update its `image` field in `src/gallery/types.ts`.

The sample images were generated with a local ComfyUI instance and are included in the project. The gallery does not need to connect to ComfyUI at runtime.

## Source structure

```text
src/
├── App.tsx                    # Application state, camera controls, and tour
├── gallery/
│   ├── GalleryCanvas.tsx      # Canvas, renderer, and post-processing
│   ├── GalleryOverlay.tsx     # Menu, controls, and artwork arrangement tools
│   ├── Room.tsx               # Gallery architecture, lighting, and camera controls
│   ├── artworks.tsx           # Artwork placement, frames, textures, and shaders
│   ├── materials.ts           # Procedural oak floor textures
│   └── types.ts               # Data types and default collection
└── style.css                  # Interface styles and responsive layout
public/artworks/               # Sample artwork images
```

## Technology stack

- React 19, TypeScript, Vite
- Three.js, React Three Fiber 9, Drei 10
- `@react-three/postprocessing` for bloom and tone mapping
