import { useCallback, useEffect, useMemo, useRef, useState } from 'react'

const FREEHAND_TOOLS = new Set(['pen', 'pencil', 'highlighter', 'eraser'])
const SHAPE_TOOLS = new Set(['line', 'rectangle', 'circle'])
const MIN_ZOOM = 0.25
const MAX_ZOOM = 2

const nextId = () =>
  globalThis.crypto?.randomUUID?.() ?? `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 10)}`


const sortShapes = (list) => [...list].sort((a, b) => (a.createdAt ?? 0) - (b.createdAt ?? 0) || (a.id < b.id ? -1 : 1))

function toolToType(tool) {
  if (FREEHAND_TOOLS.has(tool)) return 'freehand'
  return tool 
}

function baseWidthFor(tool, strokeWidth) {
  if (tool === 'highlighter') return strokeWidth * 3
  if (tool === 'eraser') return strokeWidth * 4
  if (tool === 'pencil') return Math.max(1, strokeWidth - 1.5)
  return strokeWidth
}

function normalizeRect(shape) {
  const x = Math.min(shape.x, shape.x + shape.width)
  const y = Math.min(shape.y, shape.y + shape.height)
  return { ...shape, x, y, width: Math.abs(shape.width), height: Math.abs(shape.height) }
}

function translateShape(shape, dx, dy) {
  if (shape.type === 'freehand') {
    return { ...shape, points: shape.points.map((p) => ({ x: p.x + dx, y: p.y + dy })) }
  }
  if (shape.type === 'line') {
    return { ...shape, x: shape.x + dx, y: shape.y + dy, x2: shape.x2 + dx, y2: shape.y2 + dy }
  }
  return { ...shape, x: shape.x + dx, y: shape.y + dy }
}

function boundsOf(shape) {
  if (shape.type === 'freehand') {
    const xs = shape.points.map((p) => p.x)
    const ys = shape.points.map((p) => p.y)
    const pad = (shape.strokeWidth || 3) / 2 + 4
    return {
      x: Math.min(...xs) - pad,
      y: Math.min(...ys) - pad,
      width: Math.max(...xs) - Math.min(...xs) + pad * 2,
      height: Math.max(...ys) - Math.min(...ys) + pad * 2,
    }
  }
  if (shape.type === 'line') {
    const pad = (shape.strokeWidth || 3) / 2 + 4
    return {
      x: Math.min(shape.x, shape.x2) - pad,
      y: Math.min(shape.y, shape.y2) - pad,
      width: Math.abs(shape.x2 - shape.x) + pad * 2,
      height: Math.abs(shape.y2 - shape.y) + pad * 2,
    }
  }
  if (shape.type === 'text') {
    const w = Math.max(20, shape.text.length * (shape.fontSize || 18) * 0.55)
    return { x: shape.x, y: shape.y - (shape.fontSize || 18), width: w, height: (shape.fontSize || 18) * 1.4 }
  }
  return { x: shape.x, y: shape.y, width: shape.width, height: shape.height }
}

function pointInBounds(pt, b) {
  return pt.x >= b.x && pt.x <= b.x + b.width && pt.y >= b.y && pt.y <= b.y + b.height
}

function hitTest(shapes, pt) {
  for (let i = shapes.length - 1; i >= 0; i--) {
    const shape = shapes[i]
    if (pointInBounds(pt, boundsOf(shape))) return shape
  }
  return null
}

function drawShape(ctx, shape) {
  ctx.save()
  ctx.lineCap = 'round'
  ctx.lineJoin = 'round'
  ctx.strokeStyle = shape.color
  ctx.fillStyle = shape.color
  ctx.lineWidth = shape.strokeWidth

  if (shape.tool === 'eraser') {
    ctx.globalCompositeOperation = 'destination-out'
  } else if (shape.tool === 'highlighter') {
    ctx.globalAlpha = 0.32
  }

  switch (shape.type) {
    case 'freehand': {
      const pts = shape.points
      if (pts.length < 2) {
        ctx.beginPath()
        ctx.arc(pts[0].x, pts[0].y, shape.strokeWidth / 2, 0, Math.PI * 2)
        ctx.fill()
        break
      }
      ctx.beginPath()
      ctx.moveTo(pts[0].x, pts[0].y)
      for (let i = 1; i < pts.length - 1; i++) {
        const midX = (pts[i].x + pts[i + 1].x) / 2
        const midY = (pts[i].y + pts[i + 1].y) / 2
        ctx.quadraticCurveTo(pts[i].x, pts[i].y, midX, midY)
      }
      ctx.lineTo(pts[pts.length - 1].x, pts[pts.length - 1].y)
      ctx.stroke()
      break
    }
    case 'line': {
      ctx.beginPath()
      ctx.moveTo(shape.x, shape.y)
      ctx.lineTo(shape.x2, shape.y2)
      ctx.stroke()
      break
    }
    case 'rectangle': {
      const r = normalizeRect(shape)
      ctx.beginPath()
      if (ctx.roundRect) ctx.roundRect(r.x, r.y, r.width, r.height, 6)
      else ctx.rect(r.x, r.y, r.width, r.height)
      ctx.stroke()
      break
    }
    case 'circle': {
      const r = normalizeRect(shape)
      const cx = r.x + r.width / 2
      const cy = r.y + r.height / 2
      ctx.beginPath()
      ctx.ellipse(cx, cy, Math.max(r.width / 2, 0.1), Math.max(r.height / 2, 0.1), 0, 0, Math.PI * 2)
      ctx.stroke()
      break
    }
    case 'note': {
      ctx.save()
      ctx.globalAlpha = 0.22
      ctx.beginPath()
      if (ctx.roundRect) ctx.roundRect(shape.x, shape.y, shape.width, shape.height, 10)
      else ctx.rect(shape.x, shape.y, shape.width, shape.height)
      ctx.fill()
      ctx.restore()
      ctx.beginPath()
      if (ctx.roundRect) ctx.roundRect(shape.x, shape.y, shape.width, shape.height, 10)
      else ctx.rect(shape.x, shape.y, shape.width, shape.height)
      ctx.lineWidth = 1.6
      ctx.stroke()
      ctx.font = '14px Inter, sans-serif'
      ctx.textBaseline = 'top'
      wrapText(ctx, shape.text || '', shape.x + 14, shape.y + 14, shape.width - 28, 18)
      break
    }
    case 'text': {
      ctx.font = `${shape.fontSize || 18}px Inter, sans-serif`
      ctx.textBaseline = 'alphabetic'
      shape.text.split('\n').forEach((line, i) => {
        ctx.fillText(line, shape.x, shape.y + i * (shape.fontSize || 18) * 1.3)
      })
      break
    }
    default:
      break
  }
  ctx.restore()
}

function wrapText(ctx, text, x, y, maxWidth, lineHeight) {
  const words = text.split(' ')
  let line = ''
  let cursorY = y
  words.forEach((word) => {
    const test = line ? `${line} ${word}` : word
    if (ctx.measureText(test).width > maxWidth && line) {
      ctx.fillText(line, x, cursorY)
      line = word
      cursorY += lineHeight
    } else {
      line = test
    }
  })
  if (line) ctx.fillText(line, x, cursorY)
}



export function useWhiteboard({ sync } = {}) {
  const canvasRef = useRef(null)
  const containerRef = useRef(null)
  const syncRef = useRef(sync)
  syncRef.current = sync

  const [tool, setTool] = useState('pen')
  const [color, setColor] = useState('#2f66f2')
  const [strokeWidth, setStrokeWidth] = useState(3)
  const [shapes, setShapes] = useState([])
  const [draft, setDraftState] = useState(null)
  const [remoteDrafts, setRemoteDrafts] = useState({})
  const [selectedId, setSelectedId] = useState(null)
  const [pendingText, setPendingText] = useState(null) // { x, y, tool } in world coordinates
  const [view, setViewState] = useState({ zoom: 1, x: 0, y: 0 }) // screen = world * zoom + (x, y)
  const [historyFlags, setHistoryFlags] = useState({ canUndo: false, canRedo: false })

  const shapesRef = useRef([])
  const draftRef = useRef(null)
  const viewRef = useRef(view)
  const selectedRef = useRef(null)
  const dragRef = useRef(null)
  const historyRef = useRef({ undo: [], redo: [] })

  const setDraft = useCallback((d) => {
    draftRef.current = d
    setDraftState(d)
  }, [])

  const setView = useCallback((v) => {
    viewRef.current = v
    setViewState(v)
  }, [])

  const select = useCallback((id) => {
    selectedRef.current = id
    setSelectedId(id)
  }, [])

  const refreshFlags = useCallback(() => {
    const h = historyRef.current
    setHistoryFlags({ canUndo: h.undo.length > 0, canRedo: h.redo.length > 0 })
  }, [])

  const record = useCallback(
    (entry) => {
      const h = historyRef.current
      h.undo.push(entry)
      if (h.undo.length > 200) h.undo.shift()
      h.redo = []
      refreshFlags()
    },
    [refreshFlags],
  )

  
  const ops = useMemo(() => {
    const commit = (next) => {
      shapesRef.current = next
      setShapes(next)
    }
    return {
      add(shape) {
        const list = shapesRef.current
        const i = list.findIndex((s) => s.id === shape.id)
        commit(i === -1 ? [...list, shape] : list.map((s, idx) => (idx === i ? shape : s)))
      },
      update(shape) {
        const list = shapesRef.current
        if (!list.some((s) => s.id === shape.id)) return false
        commit(list.map((s) => (s.id === shape.id ? shape : s)))
        return true
      },
      remove(id) {
        const list = shapesRef.current
        if (!list.some((s) => s.id === id)) return false
        commit(list.filter((s) => s.id !== id))
        if (selectedRef.current === id) {
          selectedRef.current = null
          setSelectedId(null)
        }
        return true
      },
      load(list) {
        commit(Array.isArray(list) ? list : [])
        historyRef.current = { undo: [], redo: [] }
        setHistoryFlags({ canUndo: false, canRedo: false })
        selectedRef.current = null
        setSelectedId(null)
      },
    }
  }, [])

  
  const remote = useMemo(
    () => ({
      loadShapes: ops.load,
      add: ops.add,
      update: ops.update,
      remove: ops.remove,
      setDraft(id, shape) {
        setRemoteDrafts((prev) => {
          if (!shape) {
            if (!(id in prev)) return prev
            const next = { ...prev }
            delete next[id]
            return next
          }
          return { ...prev, [id]: shape }
        })
      },
      clearDrafts() {
        setRemoteDrafts({})
      },
    }),
    [ops],
  )

  
  const localAdd = useCallback(
    (shape) => {
      ops.add(shape)
      record({ type: 'add', shape })
      syncRef.current?.add(shape)
    },
    [ops, record],
  )

  const deleteSelected = useCallback(() => {
    const id = selectedRef.current
    const shape = shapesRef.current.find((s) => s.id === id)
    if (!shape) return
    ops.remove(id)
    record({ type: 'remove', shape })
    syncRef.current?.remove(id)
  }, [ops, record])

  const applyEntry = useCallback(
    (entry, forward) => {
      const s = syncRef.current
      if (entry.type === 'add') {
        if (forward) {
          ops.add(entry.shape)
          s?.add(entry.shape)
        } else {
          ops.remove(entry.shape.id)
          s?.remove(entry.shape.id)
        }
      } else if (entry.type === 'remove') {
        if (forward) {
          ops.remove(entry.shape.id)
          s?.remove(entry.shape.id)
        } else {
          ops.add(entry.shape)
          s?.add(entry.shape)
        }
      } else {
        const target = forward ? entry.after : entry.before
        ops.update(target)
        s?.update(target)
      }
    },
    [ops],
  )

  const undo = useCallback(() => {
    const h = historyRef.current
    const entry = h.undo.pop()
    if (!entry) return
    applyEntry(entry, false)
    h.redo.push(entry)
    refreshFlags()
  }, [applyEntry, refreshFlags])

  const redo = useCallback(() => {
    const h = historyRef.current
    const entry = h.redo.pop()
    if (!entry) return
    applyEntry(entry, true)
    h.undo.push(entry)
    refreshFlags()
  }, [applyEntry, refreshFlags])

  // ---- rendering ----
  const render = useCallback(() => {
    const canvas = canvasRef.current
    if (!canvas) return
    const ctx = canvas.getContext('2d')
    const ratio = canvas.__ratio || 1
    ctx.setTransform(1, 0, 0, 1, 0, 0)
    ctx.clearRect(0, 0, canvas.width, canvas.height)
    ctx.setTransform(ratio * view.zoom, 0, 0, ratio * view.zoom, ratio * view.x, ratio * view.y)

    sortShapes(shapes).forEach((shape) => drawShape(ctx, shape))
    Object.values(remoteDrafts).forEach((shape) => drawShape(ctx, shape))
    if (draft) drawShape(ctx, draft)

    if (selectedId) {
      const shape = shapes.find((s) => s.id === selectedId)
      if (shape) {
        const b = boundsOf(shape)
        ctx.save()
        ctx.strokeStyle = '#2f66f2'
        ctx.lineWidth = 1.2 / view.zoom
        ctx.setLineDash([5 / view.zoom, 4 / view.zoom])
        ctx.strokeRect(b.x, b.y, b.width, b.height)
        ctx.restore()
      }
    }
  }, [shapes, draft, remoteDrafts, selectedId, view])

  useEffect(() => {
    render()
  }, [render])

  
  useEffect(() => {
    const canvas = canvasRef.current
    const container = containerRef.current
    if (!canvas || !container) return

    const resize = () => {
      const ratio = window.devicePixelRatio || 1
      const { width, height } = container.getBoundingClientRect()
      canvas.width = Math.max(1, Math.floor(width * ratio))
      canvas.height = Math.max(1, Math.floor(height * ratio))
      canvas.style.width = `${width}px`
      canvas.style.height = `${height}px`
      canvas.__ratio = ratio
      render()
    }

    resize()
    const observer = new ResizeObserver(resize)
    observer.observe(container)
    return () => observer.disconnect()
  }, [render])

  
  const zoomTo = useCallback(
    (nextZoom, cx, cy) => {
      const v = viewRef.current
      const z = Math.min(MAX_ZOOM, Math.max(MIN_ZOOM, nextZoom))
      if (z === v.zoom) return
      const rect = containerRef.current?.getBoundingClientRect()
      const px = cx ?? (rect ? rect.width / 2 : 0)
      const py = cy ?? (rect ? rect.height / 2 : 0)
      const k = z / v.zoom
      setView({ zoom: z, x: px - (px - v.x) * k, y: py - (py - v.y) * k })
    },
    [setView],
  )

  const setZoomPercent = useCallback((percent) => zoomTo(percent / 100), [zoomTo])
  const resetView = useCallback(() => setView({ zoom: 1, x: 0, y: 0 }), [setView])

 
  useEffect(() => {
    const el = containerRef.current
    if (!el) return
    const onWheel = (e) => {
      e.preventDefault()
      const v = viewRef.current
      if (e.ctrlKey || e.metaKey) {
        const rect = el.getBoundingClientRect()
        zoomTo(v.zoom * Math.exp(-e.deltaY * 0.01), e.clientX - rect.left, e.clientY - rect.top)
      } else {
        setView({ ...v, x: v.x - e.deltaX, y: v.y - e.deltaY })
      }
    }
    el.addEventListener('wheel', onWheel, { passive: false })
    return () => el.removeEventListener('wheel', onWheel)
  }, [zoomTo, setView])

  const getPoint = useCallback((e) => {
    const rect = canvasRef.current.getBoundingClientRect()
    const v = viewRef.current
    return { x: (e.clientX - rect.left - v.x) / v.zoom, y: (e.clientY - rect.top - v.y) / v.zoom }
  }, [])

  
  const handlePointerDown = useCallback(
    (e) => {
      if (e.button !== undefined && e.button !== 0) return
      const pt = getPoint(e)

      if (tool === 'select') {
        const hit = hitTest(sortShapes(shapesRef.current), pt)
        if (hit) {
          select(hit.id)
          dragRef.current = { id: hit.id, last: pt, before: hit, moved: false }
          e.target.setPointerCapture?.(e.pointerId)
        } else {
          select(null)
        }
        return
      }

      if (tool === 'text' || tool === 'note') {
        setPendingText({ x: pt.x, y: pt.y, tool })
        return
      }

      const base = { id: nextId(), tool, color, strokeWidth: baseWidthFor(tool, strokeWidth), createdAt: Date.now() }
      if (FREEHAND_TOOLS.has(tool)) {
        setDraft({ ...base, type: 'freehand', points: [pt] })
      } else if (SHAPE_TOOLS.has(tool)) {
        setDraft({ ...base, type: toolToType(tool), x: pt.x, y: pt.y, x2: pt.x, y2: pt.y, width: 0, height: 0 })
      }
      e.target.setPointerCapture?.(e.pointerId)
    },
    [tool, color, strokeWidth, getPoint, select, setDraft],
  )

  const handlePointerMove = useCallback(
    (e) => {
      const pt = getPoint(e)
      syncRef.current?.cursor(pt.x, pt.y)

      const drag = dragRef.current
      if (drag) {
        const current = shapesRef.current.find((s) => s.id === drag.id)
        if (!current) {
          dragRef.current = null
          return
        }
        const moved = translateShape(current, pt.x - drag.last.x, pt.y - drag.last.y)
        drag.last = pt
        drag.moved = true
        ops.update(moved)
        syncRef.current?.updateLive(moved)
        return
      }

      const d = draftRef.current
      if (!d) return
      let next = d
      if (d.type === 'freehand') next = { ...d, points: [...d.points, pt] }
      else if (d.type === 'line') next = { ...d, x2: pt.x, y2: pt.y }
      else if (d.type === 'rectangle' || d.type === 'circle') next = { ...d, width: pt.x - d.x, height: pt.y - d.y }
      setDraft(next)
      syncRef.current?.draft(next)
    },
    [getPoint, ops, setDraft],
  )

  const handlePointerUp = useCallback(() => {
    const drag = dragRef.current
    if (drag) {
      dragRef.current = null
      const after = shapesRef.current.find((s) => s.id === drag.id)
      if (after && drag.moved) {
        record({ type: 'update', before: drag.before, after })
        syncRef.current?.update(after)
      }
      return
    }

    const d = draftRef.current
    if (!d) return
    setDraft(null)

    let finalShape = d
    if (d.type === 'rectangle' || d.type === 'circle') {
      finalShape = normalizeRect(d)
      if (finalShape.width < 2 && finalShape.height < 2) {
        syncRef.current?.draftEnd()
        return
      }
    } else if (d.type === 'line' && Math.hypot(d.x2 - d.x, d.y2 - d.y) < 2) {
      syncRef.current?.draftEnd()
      return
    }

    localAdd(finalShape)
    syncRef.current?.draftEnd()
  }, [localAdd, record, setDraft])

  const handlePointerLeave = useCallback(() => {
    syncRef.current?.cursorLeave()
  }, [])

  
  const commitText = useCallback(
    (value) => {
      if (!pendingText) return
      const trimmed = value.trim()
      const { x, y, tool: kind } = pendingText
      setPendingText(null)
      if (!trimmed) return

      if (kind === 'note') {
        localAdd({ id: nextId(), type: 'note', tool: 'note', color, createdAt: Date.now(), x, y, width: 200, height: 120, text: trimmed })
      } else {
        localAdd({ id: nextId(), type: 'text', tool: 'text', color, createdAt: Date.now(), x, y, fontSize: 18, text: trimmed })
      }
    },
    [pendingText, color, localAdd],
  )

  const cancelText = useCallback(() => setPendingText(null), [])

  
  useEffect(() => {
    const onKey = (e) => {
      const tag = e.target?.tagName
      if (tag === 'INPUT' || tag === 'TEXTAREA') return
      const mod = e.ctrlKey || e.metaKey
      const key = e.key.toLowerCase()
      if (mod && key === 'z') {
        e.preventDefault()
        if (e.shiftKey) redo()
        else undo()
      } else if (mod && key === 'y') {
        e.preventDefault()
        redo()
      } else if ((e.key === 'Delete' || e.key === 'Backspace') && selectedRef.current) {
        e.preventDefault()
        deleteSelected()
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [undo, redo, deleteSelected])

  return {
    canvasRef,
    containerRef,
    tool,
    setTool,
    color,
    setColor,
    strokeWidth,
    setStrokeWidth,
    selectedId,
    pendingText,
    commitText,
    cancelText,
    handlePointerDown,
    handlePointerMove,
    handlePointerUp,
    handlePointerLeave,
    undo,
    redo,
    deleteSelected,
    canUndo: historyFlags.canUndo,
    canRedo: historyFlags.canRedo,
    hasSelection: Boolean(selectedId),
    view,
    zoomPercent: Math.round(view.zoom * 100),
    setZoomPercent,
    resetView,
    remote,
    remoteDrafts,
  }
}
