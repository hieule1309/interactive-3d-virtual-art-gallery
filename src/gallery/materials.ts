import { CanvasTexture, RepeatWrapping, SRGBColorSpace } from 'three';

export type OakMaps = {
 colorMap: CanvasTexture;
 roughnessMap: CanvasTexture;
};

/** Creates a repeating oak color atlas and a grayscale roughness/bump map for the floor. */
export function createOakMaps(): OakMaps {
 const size = 1024;
 // Ten boards across one 2 m texture tile give roughly 0.2 m boards at repeat 6.
 const plankCount = 10;
 const plankPixels = size / plankCount;
 const colorCanvas = document.createElement('canvas');
 colorCanvas.width = size;
 colorCanvas.height = size;
 const colorContext = colorCanvas.getContext('2d')!;
 const roughnessCanvas = document.createElement('canvas');
 roughnessCanvas.width = size;
 roughnessCanvas.height = size;
 const roughnessContext = roughnessCanvas.getContext('2d')!;
 const oakPalette = ['#B58863', '#B98D68', '#AF805C', '#BC916D', '#B18460'];

 for (let plank = 0; plank < plankCount; plank++) {
  const x = plank * plankPixels;
  colorContext.fillStyle = oakPalette[plank % oakPalette.length];
  colorContext.fillRect(x, 0, plankPixels, size);

  // Edge shading and fine longitudinal strokes form the oak grain and board grooves.
  const edgeShade = colorContext.createLinearGradient(x, 0, x + plankPixels, 0);
  edgeShade.addColorStop(0, 'rgba(70,42,24,.18)');
  edgeShade.addColorStop(.08, 'rgba(255,235,205,.09)');
  edgeShade.addColorStop(.5, 'rgba(255,239,214,.04)');
  edgeShade.addColorStop(.94, 'rgba(60,35,20,.14)');
  edgeShade.addColorStop(1, 'rgba(42,25,15,.34)');
  colorContext.fillStyle = edgeShade;
  colorContext.fillRect(x, 0, plankPixels, size);
  colorContext.save();
  colorContext.beginPath();
  colorContext.rect(x + 2, 0, plankPixels - 4, size);
  colorContext.clip();
  for (let grain = 0; grain < 10; grain++) {
   const grainX = x + 4 + Math.random() * (plankPixels - 8);
   colorContext.strokeStyle = `rgba(72,43,25,${.025 + Math.random() * .045})`;
   colorContext.lineWidth = .5 + Math.random() * 1.2;
   colorContext.beginPath();
   colorContext.moveTo(grainX, 0);
   colorContext.bezierCurveTo(grainX - 3, 260, grainX + 3, 700, grainX + Math.random() * 2, size);
   colorContext.stroke();
  }

  // Alternate the end-joint position so adjacent planks do not form a grid.
  const jointOffset = (plank % 2) * size * .5;
  for (let y = size - jointOffset; y < size; y += size) {
   colorContext.fillStyle = 'rgba(57,38,26,.18)';
   colorContext.fillRect(x + 1, y, plankPixels - 2, 2);
   colorContext.fillStyle = 'rgba(236,207,173,.16)';
   colorContext.fillRect(x + 1, y + 2, plankPixels - 2, 1);
  }
  colorContext.restore();

  // Grayscale variation drives roughness and a restrained surface bump.
  roughnessContext.fillStyle = '#737373';
  roughnessContext.fillRect(x, 0, plankPixels, size);
  const roughnessGradient = roughnessContext.createLinearGradient(x, 0, x + plankPixels, 0);
  roughnessGradient.addColorStop(0, '#999');
  roughnessGradient.addColorStop(.08, '#777');
  roughnessGradient.addColorStop(.92, '#777');
  roughnessGradient.addColorStop(1, '#aaa');
  roughnessContext.fillStyle = roughnessGradient;
  roughnessContext.fillRect(x, 0, plankPixels, size);
  for (let y = 0; y < size; y += 24) {
   const grainValue = 150 + Math.floor(Math.random() * 65);
   roughnessContext.fillStyle = `rgba(${grainValue},${grainValue},${grainValue},.18)`;
   roughnessContext.fillRect(x + 2, y, plankPixels - 4, 1 + Math.random() * 2);
  }
 }

 // The main floor map uses sRGB color data and repeats to match the 12 m × 18 m room.
 const colorMap = new CanvasTexture(colorCanvas);
 colorMap.colorSpace = SRGBColorSpace;
 colorMap.wrapS = colorMap.wrapT = RepeatWrapping;
 colorMap.repeat.set(6, 8);
 colorMap.anisotropy = 8;

 // Roughness and bump data are linear grayscale maps, not display-color textures.
 const roughnessMap = new CanvasTexture(roughnessCanvas);
 roughnessMap.wrapS = roughnessMap.wrapT = RepeatWrapping;
 roughnessMap.repeat.set(6, 8);
 roughnessMap.anisotropy = 8;

 return { colorMap, roughnessMap };
}
