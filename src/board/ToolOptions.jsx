import { useState } from 'react'
import './ToolOptions.css'

const PRESET_COLORS = ['#2f66f2', '#0f172a', '#14b8a6', '#f5a524', '#ef4444', '#22c55e', '#8b5cf6']

export default function ToolOptions({ board }) {
  const { color, setColor, strokeWidth, setStrokeWidth } = board
  const [open, setOpen] = useState(false)

  return (
    <div className="tool-options">
      <div className="tool-options__row">
        <span className="tool-options__label">Color</span>
        <div className="tool-options__color-wrap">
          <button
            type="button"
            className="tool-options__swatch"
            style={{ backgroundColor: color }}
            aria-label="Choose color"
            onClick={() => setOpen((v) => !v)}
          />
          {open && (
            <div className="tool-options__palette">
              {PRESET_COLORS.map((c) => (
                <button
                  key={c}
                  type="button"
                  className={`tool-options__palette-swatch ${c === color ? 'tool-options__palette-swatch--active' : ''}`}
                  style={{ backgroundColor: c }}
                  aria-label={c}
                  onClick={() => {
                    setColor(c)
                    setOpen(false)
                  }}
                />
              ))}
              <label className="tool-options__custom">
                <input type="color" value={color} onChange={(e) => setColor(e.target.value)} />
              </label>
            </div>
          )}
        </div>
      </div>

      <div className="tool-options__row">
        <span className="tool-options__label">Stroke</span>
        <span className="tool-options__value">{strokeWidth}px</span>
      </div>
      <input
        className="tool-options__slider"
        type="range"
        min="1"
        max="12"
        value={strokeWidth}
        onChange={(e) => setStrokeWidth(Number(e.target.value))}
      />
    </div>
  )
}
