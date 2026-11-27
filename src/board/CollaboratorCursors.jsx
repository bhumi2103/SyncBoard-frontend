import { CursorIcon } from '../home/icons.jsx'
import './CollaboratorCursors.css'

export default function CollaboratorCursors({ cursors, drafts, view }) {
  return (
    <div className="collab-cursors">
      {Object.values(cursors).map((c) => (
        <div
          className="collab-cursor"
          key={c.id}
          style={{ left: c.x * view.zoom + view.x, top: c.y * view.zoom + view.y }}
        >
          <CursorIcon style={{ color: c.color }} />
          <span className="collab-cursor__label" style={{ backgroundColor: c.color }}>
            {drafts[c.id] ? `${c.name} is drawing…` : c.name}
          </span>
        </div>
      ))}
    </div>
  )
}
