import { useRef } from 'react'
import './OtpInput.css'

const LENGTH = 6

export default function OtpInput({ value, onChange, labelledBy }) {
  const inputsRef = useRef([])
  const digits = value.padEnd(LENGTH, ' ').split('').slice(0, LENGTH)

  const focusBox = (index) => inputsRef.current[Math.min(Math.max(index, 0), LENGTH - 1)]?.focus()

  const setDigit = (index, char) => {
    const next = digits.slice()
    next[index] = char
    onChange(next.join('').trimEnd())
  }

  const handleChange = (index, e) => {
    const raw = e.target.value.replace(/\D/g, '')
    if (!raw) {
      setDigit(index, ' ')
      return
    }
    
    if (raw.length > 1) {
      const merged = (value.slice(0, index) + raw).slice(0, LENGTH)
      onChange(merged)
      focusBox(merged.length)
      return
    }
    setDigit(index, raw)
    if (index < LENGTH - 1) focusBox(index + 1)
  }

  const handleKeyDown = (index, e) => {
    if (e.key === 'Backspace' && !digits[index].trim() && index > 0) focusBox(index - 1)
    else if (e.key === 'ArrowLeft') focusBox(index - 1)
    else if (e.key === 'ArrowRight') focusBox(index + 1)
  }

  const handlePaste = (e) => {
    const text = e.clipboardData.getData('text').replace(/\D/g, '')
    if (!text) return
    e.preventDefault()
    const pasted = text.slice(0, LENGTH)
    onChange(pasted)
    focusBox(pasted.length)
  }

  return (
    <div className="otp-input" onPaste={handlePaste} role="group" aria-labelledby={labelledBy}>
      {digits.map((digit, i) => (
        <input
          key={i}
          ref={(el) => (inputsRef.current[i] = el)}
          className="otp-input__box"
          type="text"
          inputMode="numeric"
          pattern="[0-9]*"
          // The first box accepts the whole code so browsers/phones can autofill it.
          autoComplete={i === 0 ? 'one-time-code' : 'off'}
          maxLength={i === 0 ? LENGTH : 1}
          aria-label={`Digit ${i + 1} of ${LENGTH}`}
          value={digit.trim()}
          onChange={(e) => handleChange(i, e)}
          onKeyDown={(e) => handleKeyDown(i, e)}
          onFocus={(e) => e.target.select()}
        />
      ))}
    </div>
  )
}
