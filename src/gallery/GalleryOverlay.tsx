import type { ChangeEvent } from 'react';
import {
 ArrowDown,
 ArrowLeft,
 ArrowRight,
 ArrowUp,
 ChevronLeft,
 ChevronRight,
 Maximize2,
 Menu,
 Move,
 Plus,
 Share2,
 Upload,
 X,
} from 'lucide-react';
import type { Artwork } from './types';

type WalkDirection = 'forward' | 'back' | 'left' | 'right';

function getPositionLimits(artwork: Artwork) {
 const width = artwork.width ?? 1.7;
 if (artwork.wall === 'left' || artwork.wall === 'right') return { min: -7.5 + width / 2, max: 7.5 - width / 2 };
 if (artwork.wall === 'back') return { min: -5.8 + width / 2, max: 5.8 - width / 2 };
 return { min: -1.5 + width / 2, max: 1.5 - width / 2 };
}

type GalleryOverlayProps = {
 artworks: Artwork[];
 selected: number | null;
 editing: boolean;
 modelLoaded: boolean;
 menuOpen: boolean;
 toast: string;
 tour: boolean;
 onExitDetail: () => void;
 onToggleMenu: () => void;
 onCloseMenu: () => void;
 onToggleTour: () => void;
 onFocusArtwork: (artwork: Artwork) => void;
 onToggleEditing: () => void;
 arrangeArtworkId: number;
 onSelectArrangementArtwork: (id: number) => void;
 onChangeArtworkPosition: (id: number, x: number) => void;
 onAddArtwork: () => void;
 onImportImages: (event: ChangeEvent<HTMLInputElement>) => void;
 onUploadModel: (event: ChangeEvent<HTMLInputElement>) => void;
 onCopyLink: () => void;
 onMove: (direction: WalkDirection) => void;
 onFullscreen: () => void;
};

/** Exhibition header, navigation buttons, collection menu, and viewer status overlays. */
export function GalleryOverlay({
 artworks,
 selected,
 editing,
 modelLoaded,
 menuOpen,
 toast,
 tour,
 onExitDetail,
 onToggleMenu,
 onCloseMenu,
 onToggleTour,
 onFocusArtwork,
 onToggleEditing,
 arrangeArtworkId,
 onSelectArrangementArtwork,
 onChangeArtworkPosition,
 onAddArtwork,
 onImportImages,
 onUploadModel,
 onCopyLink,
 onMove,
 onFullscreen,
}: GalleryOverlayProps) {
 const arrangementArtwork = artworks.find((artwork) => artwork.id === arrangeArtworkId) ?? artworks[0];
 const positionLimits = arrangementArtwork ? getPositionLimits(arrangementArtwork) : { min: 0, max: 0 };
 return (
  <>
   <header className="viewer-header">
    <div className="exhibition-name">
     <span>STILLNESS IN MOTION</span>
     <small>ATELIER No. 01 · PARIS / TOKYO</small>
    </div>
    <button className="menu-button" onClick={onToggleMenu} aria-label="Open exhibition menu">
     {menuOpen ? <X size={20} /> : <Menu size={21} />}
    </button>
   </header>

   {selected !== null && (
    <button className="detail-exit" onClick={onExitDetail}>
     <ChevronLeft size={15} /><span>Exit artwork view</span>
    </button>
   )}
   <div className="viewer-caption"><span>AN EXHIBITION BY ATELIER</span><b>Space to <i>feel.</i></b></div>
   {modelLoaded && <div className="model-badge"><span className="live-dot" /> 3D MODEL LOADED</div>}
   {editing && (
    <div className="edit-note">
     <Move size={15} /> Adjust artwork position in the menu
     <button onClick={onToggleEditing}>Done</button>
    </div>
   )}
   {tour && (
    <div className="tour-chip">
     <span className="live-dot" /> GUIDED TOUR
     <button onClick={onToggleTour}><X size={14} /></button>
    </div>
   )}

   <div className="viewer-help">
    <span>DRAG TO LOOK</span><i /><span>CLICK FLOOR TO WALK</span><i /><span>WASD / ARROW KEYS</span>
   </div>
   <nav className="walk-controls" aria-label="Gallery movement controls">
    <button className="walk-up" onClick={() => onMove('forward')} aria-label="Move forward"><ArrowUp size={17} /></button>
    <button onClick={() => onMove('left')} aria-label="Move left"><ArrowLeft size={17} /></button>
    <button onClick={() => onMove('back')} aria-label="Move back"><ArrowDown size={17} /></button>
    <button onClick={() => onMove('right')} aria-label="Move right"><ArrowRight size={17} /></button>
   </nav>
   <button className="fullscreen-button" onClick={onFullscreen} aria-label="Fullscreen"><Maximize2 size={16} /></button>

   {menuOpen && (
    <>
     <button className="menu-scrim" onClick={onCloseMenu} aria-label="Close menu" />
     <aside className="exhibition-menu">
      <div className="menu-title">
       <div><span className="menu-kicker">EXHIBITION MENU</span><h2>Explore<br /><i>the space.</i></h2></div>
       <button onClick={onCloseMenu} aria-label="Close"><X size={18} /></button>
      </div>
      <button className="menu-item" onClick={onToggleTour}>
       <span className="menu-number">01</span>
       <span><b>{tour ? 'Stop guided tour' : 'Start guided tour'}</b><small>A considered walk through the collection</small></span>
       <ChevronRight size={15} />
      </button>
      <div className="menu-section-label">
       THE COLLECTION <span>{String(artworks.length).padStart(2, '0')} WORKS</span>
      </div>
      <div className="menu-artworks">
       {artworks.map((artwork, index) => (
        <button
         key={artwork.id}
         className={`menu-artwork ${selected === artwork.id ? 'chosen' : ''}`}
         onClick={() => onFocusArtwork(artwork)}
        >
         <span className="menu-art-number">{String(index + 1).padStart(2, '0')}</span>
         <span
          className="menu-art-thumb"
          style={artwork.image
           ? { backgroundImage: `url(${artwork.image})`, backgroundSize: 'cover', backgroundPosition: 'center' }
           : { background: `linear-gradient(145deg, ${artwork.color}, ${artwork.accent})` }}
         />
         <span className="menu-art-copy"><b>{artwork.title}</b><small>{artwork.artist}</small></span>
         <ChevronRight size={14} />
        </button>
       ))}
      </div>
      <div className="menu-tools">
       <button onClick={onToggleEditing} className={editing ? 'tool-active' : ''}>
        <Move size={15} />{editing ? 'Close position editor' : 'Arrange artworks'}
       </button>
       {editing && arrangementArtwork && (
        <div className="arrange-panel">
         <label className="arrange-select">
          <span>Artwork</span>
          <select value={arrangementArtwork.id} onChange={(event) => onSelectArrangementArtwork(Number(event.target.value))}>
           {artworks.map((artwork) => <option key={artwork.id} value={artwork.id}>{artwork.title}</option>)}
          </select>
         </label>
         <div className="arrange-position-label"><span>Position along wall</span><output>{arrangementArtwork.x.toFixed(2)} m</output></div>
         <input
          aria-label={`Position of ${arrangementArtwork.title} along its wall`}
          type="range"
          min={positionLimits.min}
          max={positionLimits.max}
          step="0.05"
          value={arrangementArtwork.x}
          onChange={(event) => onChangeArtworkPosition(arrangementArtwork.id, Number(event.target.value))}
         />
         <div className="arrange-range-ends"><span>{positionLimits.min.toFixed(1)} m</span><span>{positionLimits.max.toFixed(1)} m</span></div>
        </div>
       )}
       <button onClick={onAddArtwork}><Plus size={15} />Add artwork</button>
       <label><Upload size={15} />Import artwork images<input type="file" accept="image/*" multiple onChange={onImportImages} /></label>
       <label><Upload size={15} />Load GLB / GLTF<input type="file" accept=".glb,.gltf,model/gltf-binary,model/gltf+json" onChange={onUploadModel} /></label>
      </div>
      <div className="menu-foot">
       <span>ATELIER · 2025</span>
       <button onClick={onCopyLink}><Share2 size={14} />Share exhibition</button>
      </div>
     </aside>
    </>
   )}
   {toast && <div className="toast">{toast}</div>}
  </>
 );
}

export type { WalkDirection };
