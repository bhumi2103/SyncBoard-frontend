import { CopyIcon, CursorIcon, PenIcon, ShapeToolIcon, SparkleIcon } from './icons.jsx'
import './BoardPreview.css'

export default function BoardPreview() {
  return (
    <section className="board-preview">
      <div className="container">
        <div className="board-card">
          <div className="board-card__header">
            <div className="board-card__status">
              <span className="board-card__dot" />
              Product sprint · 4 online
            </div>
            <div className="board-card__avatars">
              <span className="avatar avatar--blue">BP</span>
              <span className="avatar avatar--teal">MK</span>
            </div>
          </div>

          <div className="board-card__canvas">
            <div className="board-toolbar">
              <button className="board-toolbar__btn board-toolbar__btn--active" aria-label="Select">
                <CursorIcon />
              </button>
              <button className="board-toolbar__btn" aria-label="Draw">
                <PenIcon />
              </button>
              <button className="board-toolbar__btn" aria-label="Shapes">
                <ShapeToolIcon />
              </button>
              <button className="board-toolbar__btn" aria-label="AI assist">
                <SparkleIcon />
              </button>
            </div>

            <div className="board-shape board-shape--rect">
              <span className="board-cursor">
                <CursorIcon />
                <span className="board-cursor__label">Bhumi</span>
              </span>
            </div>

            <div className="board-shape board-shape--circle" />

            <svg className="board-shape--wave" width="560" height="70" viewBox="0 0 560 70" fill="none">
              <path
                d="M4 45c30-40 70-40 100 0s70 40 100 0 70-40 100 0 70 40 100 0 70-40 100-8"
                stroke="var(--color-blue)"
                strokeWidth="6"
                strokeLinecap="round"
              />
            </svg>

            <div className="room-pill">
              <CopyIcon />
              Room RTW-8K2F
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
