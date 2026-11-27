import {
  SelectIcon,
  PenIcon,
  PencilIcon,
  BrushIcon,
  EraserIcon,
  LineToolIcon,
  RectangleToolIcon,
  CircleToolIcon,
  TextToolIcon,
  NoteToolIcon,
  UndoIcon,
  RedoIcon,
  TrashIcon,
} from '../home/icons.jsx'
import './Toolbar.css'

const TOOLS = [
  { id: 'select', label: 'Select', Icon: SelectIcon },
  { id: 'pen', label: 'Pen', Icon: PenIcon },
  { id: 'pencil', label: 'Pencil', Icon: PencilIcon },
  { id: 'highlighter', label: 'Highlighter', Icon: BrushIcon },
  { id: 'eraser', label: 'Eraser', Icon: EraserIcon },
  { id: 'line', label: 'Line', Icon: LineToolIcon },
  { id: 'rectangle', label: 'Rectangle', Icon: RectangleToolIcon },
  { id: 'circle', label: 'Circle', Icon: CircleToolIcon },
  { id: 'text', label: 'Text', Icon: TextToolIcon },
  { id: 'note', label: 'Sticky note', Icon: NoteToolIcon },
]

export default function Toolbar({ board }) {
  const { tool, setTool, undo, redo, deleteSelected, canUndo, canRedo, hasSelection } = board

  return (
    <div className="toolbar">
      {TOOLS.map(({ id, label, Icon }) => (
        <button
          key={id}
          type="button"
          className={`toolbar__btn ${tool === id ? 'toolbar__btn--active' : ''}`}
          aria-label={label}
          title={label}
          onClick={() => setTool(id)}
        >
          <Icon />
        </button>
      ))}

      <div className="toolbar__divider" />

      <button type="button" className="toolbar__btn" aria-label="Undo" title="Undo" onClick={undo} disabled={!canUndo}>
        <UndoIcon />
      </button>
      <button type="button" className="toolbar__btn" aria-label="Redo" title="Redo" onClick={redo} disabled={!canRedo}>
        <RedoIcon />
      </button>
      <button
        type="button"
        className="toolbar__btn toolbar__btn--danger"
        aria-label="Delete selected"
        title="Delete selected"
        onClick={deleteSelected}
        disabled={!hasSelection}
      >
        <TrashIcon />
      </button>
    </div>
  )
}
