import { MinusIcon, PlusIcon, ExpandIcon } from '../home/icons.jsx'
import './ZoomControls.css'

export default function ZoomControls({ zoomPercent, onZoom, onReset }) {
  return (
    <div className="zoom-controls">
      <button type="button" aria-label="Zoom out" onClick={() => onZoom(zoomPercent - 10)}>
        <MinusIcon />
      </button>
      <span className="zoom-controls__value">{zoomPercent}%</span>
      <button type="button" aria-label="Zoom in" onClick={() => onZoom(zoomPercent + 10)}>
        <PlusIcon />
      </button>
      <span className="zoom-controls__divider" />
      <button type="button" aria-label="Reset view" title="Reset zoom and position" onClick={onReset}>
        <ExpandIcon />
      </button>
    </div>
  )
}
