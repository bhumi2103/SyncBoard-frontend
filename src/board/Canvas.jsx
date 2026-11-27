import { useEffect, useRef, useState } from 'react'
import './Canvas.css'

export default function Canvas({ board, children }) {
  const {
    canvasRef,
    containerRef,
    tool,
    view,
    pendingText,
    commitText,
    cancelText,
    handlePointerDown,
    handlePointerMove,
    handlePointerUp,
    handlePointerLeave,
  } = board

  const [draftText, setDraftText] = useState('')
  const inputRef = useRef(null)

  useEffect(() => {
    setDraftText('')
    if (pendingText && inputRef.current) inputRef.current.focus()
  }, [pendingText])

  const cursorClass = tool === 'select' ? 'canvas--select' : tool === 'eraser' ? 'canvas--eraser' : 'canvas--draw'
  const isNote = pendingText?.tool === 'note'

  const gridStyle = {
    backgroundSize: `${22 * view.zoom}px ${22 * view.zoom}px`,
    backgroundPosition: `${view.x}px ${view.y}px`,
  }

  return (
    <div className="board-canvas-area" ref={containerRef} style={gridStyle}>
      <canvas
        ref={canvasRef}
        className={`board-canvas ${cursorClass}`}
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUp}
        onPointerCancel={handlePointerUp}
        onPointerLeave={handlePointerLeave}
      />

      {pendingText && (
        <textarea
          ref={inputRef}
          className={`text-editor ${isNote ? 'text-editor--note' : 'text-editor--text'}`}
          style={{
            left: pendingText.x * view.zoom + view.x,
            top: (isNote ? pendingText.y : pendingText.y - 18) * view.zoom + view.y,
            ...(isNote
              ? { width: 200 * view.zoom, minHeight: 120 * view.zoom, fontSize: 14 * view.zoom }
              : { fontSize: 18 * view.zoom }),
          }}
          value={draftText}
          placeholder={isNote ? 'Type a note…' : 'Type…'}
          onChange={(e) => setDraftText(e.target.value)}
          onBlur={() => commitText(draftText)}
          onKeyDown={(e) => {
            if (e.key === 'Escape') {
              cancelText()
            } else if (e.key === 'Enter' && !e.shiftKey && !isNote) {
              e.preventDefault()
              commitText(draftText)
            }
          }}
        />
      )}

      {children}
    </div>
  )
}
