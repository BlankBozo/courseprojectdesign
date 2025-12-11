import './TutorialMenu.css'
import { useEffect, useMemo, useRef, useState } from 'react'
import nesController from './assets/nes controller.png'
import tetrimino from './assets/sprite_1.png'
import nestetrismax from './assets/nestetrismax.mp4'
import tapgif from './assets/tapgif.gif'
import rollinggif from './assets/rollinggif.gif'
import confettiA from './assets/sprite_7.png'
import confettiB from './assets/sprite_19.png'
import confettiC from './assets/sprite_21.png'
import NesEmulator from './components/NesEmulator'

const HubReturnButton = ({ onHub }) => (
  <button type="button" className="hub-return" onClick={onHub}>
    Back to Tutorial Hub
  </button>
)

const BOARD_WIDTH = 10
const BOARD_HEIGHT = 16
const WELL_COLUMN = BOARD_WIDTH - 1
const PREVIEW_SIZE = 4

function orientedPiece(piece, rotation) {
  const turns = ((rotation % 4) + 4) % 4
  let cells = piece.cells
  let width = piece.width
  let height = piece.height

  for (let i = 0; i < turns; i += 1) {
    const rotated = cells.map(([x, y]) => [height - 1 - y, x])
    cells = rotated
    const nextWidth = height
    const nextHeight = width
    width = nextWidth
    height = nextHeight
  }

  return { ...piece, cells, width, height }
}

function buildPreviewGrid(piece, rotation = 0) {
  const oriented = orientedPiece(piece, rotation)
  const offsetX = Math.floor((PREVIEW_SIZE - oriented.width) / 2)
  const offsetY = Math.floor((PREVIEW_SIZE - oriented.height) / 2)
  const filled = new Set()
  oriented.cells.forEach(([x, y]) => {
    const px = offsetX + x
    const py = offsetY + y
    if (px >= 0 && px < PREVIEW_SIZE && py >= 0 && py < PREVIEW_SIZE) {
      filled.add(`${px},${py}`)
    }
  })
  return filled
}

const PIECES = {
  I: {
    key: 'I',
    name: 'I-piece',
    color: '#d2d9f2',
    borderColor: '#3a538d',
    cells: [
      [0, 0], [1, 0], [2, 0], [3, 0],
    ],
    width: 4,
    height: 1,
  },
  T: {
    key: 'T',
    name: 'T-piece',
    color: '#d2d9f2',
    borderColor: '#3a538d',
    cells: [
      [0, 0], [1, 0], [2, 0], [1, 1],
    ],
    width: 3,
    height: 2,
  },
  L: {
    key: 'L',
    name: 'L-piece',
    color: '#a54c24',
    cells: [
      [0, 0], [0, 1], [1, 1], [2, 1],
    ],
    width: 3,
    height: 2,
  },
  J: {
    key: 'J',
    name: 'J-piece',
    color: '#3a538d',
    cells: [
      [2, 0], [0, 1], [1, 1], [2, 1],
    ],
    width: 3,
    height: 2,
  },
  S: {
    key: 'S',
    name: 'S-piece',
    color: '#3a538d',
    borderColor: '#263a70',
    cells: [
      [1, 0], [2, 0], [0, 1], [1, 1],
    ],
    width: 3,
    height: 2,
  },
  Z: {
    key: 'Z',
    name: 'Z-piece',
    color: '#a54c24',
    cells: [
      [0, 0], [1, 0], [1, 1], [2, 1],
    ],
    width: 3,
    height: 2,
  },
  O: {
    key: 'O',
    name: 'O-piece',
    color: '#d2d9f2',
    borderColor: '#3a538d',
    cells: [
      [0, 0], [1, 0], [0, 1], [1, 1],
    ],
    width: 2,
    height: 2,
  },
}

const PALETTE = ['I', 'T', 'L', 'J', 'S', 'Z', 'O']

function shuffleBag() {
  const arr = [...PALETTE]
  for (let i = arr.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1))
    const temp = arr[i]
    arr[i] = arr[j]
    arr[j] = temp
  }
  return arr
}

const emptyGrid = () => Array.from({ length: BOARD_HEIGHT }, () => Array(BOARD_WIDTH).fill(null))

function seededGrid(randomize = false) {
  const grid = emptyGrid()
  if (!randomize) {
    const starter = [
      { row: BOARD_HEIGHT - 1, cols: [0, 1, 2, 3, 4, 5, 6, 7, 8] },
      { row: BOARD_HEIGHT - 2, cols: [0, 1, 2, 3, 4, 5, 6, 7, 8] },
      { row: BOARD_HEIGHT - 3, cols: [0, 1, 2, 4, 5, 6, 7, 8] },
    ]

    starter.forEach(({ row, cols }) => {
      cols.forEach((col) => {
        grid[row][col] = { color: '#24335f', seed: true }
      })
    })
    return grid
  }

  // Randomized starting stack: generate column heights (no holes) for columns 0-8, leave well open.
  const baseHeight = 2 + Math.floor(Math.random() * 3) // 2 to 4
  const heights = Array.from({ length: WELL_COLUMN }, (_, col) => {
    const variance = [-1, 0, 1][Math.floor(Math.random() * 3)]
    const height = Math.max(0, Math.min(5, baseHeight + variance))
    // keep at least one column shorter to create a natural notch
    if (col === 0 && height === baseHeight + variance && Math.random() > 0.5) {
      return Math.max(0, height - 1)
    }
    return height
  })

  heights.forEach((h, col) => {
    for (let i = 0; i < h; i += 1) {
      const row = BOARD_HEIGHT - 1 - i
      grid[row][col] = { color: '#2b3653', seed: true }
    }
  })

  return grid
}

const cloneGrid = (grid) => grid.map((row) => row.map((cell) => (cell ? { ...cell } : null)))

function canPlace(grid, piece, col, row) {
  return piece.cells.every(([x, y]) => {
    const targetCol = col + x
    const targetRow = row + y
    if (targetCol < 0 || targetCol >= BOARD_WIDTH) return false
    if (targetRow < 0 || targetRow >= BOARD_HEIGHT) return false
    return !grid[targetRow][targetCol]
  })
}

function dropPiece(grid, piece, startCol, rotation = 0) {
  if (!piece) return null
  const oriented = orientedPiece(piece, rotation)
  const landingRow = findLandingRow(grid, oriented, startCol)
  if (landingRow == null) return null

  const nextGrid = cloneGrid(grid)
  const stamp = Date.now()

  oriented.cells.forEach(([x, y]) => {
    nextGrid[landingRow + y][startCol + x] = {
      color: piece.color,
      piece: piece.name,
      pieceKey: piece.key,
      borderColor: piece.borderColor,
      stamp,
    }
  })

  return {
    grid: nextGrid,
    stamp,
    readyState: evaluateBoard(nextGrid),
  }
}

function findLandingRow(grid, piece, startCol) {
  if (!piece) return null
  if (startCol + piece.width > BOARD_WIDTH) return null

  let row = 0
  let lastValid = -1
  const maxRow = BOARD_HEIGHT - piece.height

  while (row <= maxRow && canPlace(grid, piece, startCol, row)) {
    lastValid = row
    row += 1
  }

  if (lastValid < 0) return null
  return lastValid
}

function countHoles(grid) {
  let holes = 0
  for (let col = 0; col < BOARD_WIDTH; col += 1) {
    let seenBlock = false
    for (let row = 0; row < BOARD_HEIGHT; row += 1) {
      const cell = grid[row][col]
      if (cell) {
        seenBlock = true
      } else if (seenBlock) {
        holes += 1
      }
    }
  }
  return holes
}

function columnHeights(grid) {
  const heights = Array(BOARD_WIDTH).fill(0)
  for (let col = 0; col < BOARD_WIDTH; col += 1) {
    for (let row = 0; row < BOARD_HEIGHT; row += 1) {
      if (grid[row][col]) {
        heights[col] = BOARD_HEIGHT - row
        break
      }
    }
  }
  return heights
}

function evaluateBoard(grid) {
  const holes = countHoles(grid)
  const heights = columnHeights(grid)
  const shelfHeights = heights.slice(0, WELL_COLUMN)
  const spread = shelfHeights.length ? Math.max(...shelfHeights) - Math.min(...shelfHeights) : 0
  const wellClearDepth = grid.slice(BOARD_HEIGHT - 4).every((row) => !row[WELL_COLUMN])
  const ready = wellClearDepth && holes === 0 && spread <= 3

  return {
    ready,
    holes,
    spread,
    wellClearDepth,
  }
}

function canPlacePieceAnywhere(grid, piece) {
  for (let r = 0; r < 4; r += 1) {
    const oriented = orientedPiece(piece, r)
    for (let col = 0; col <= BOARD_WIDTH - oriented.width; col += 1) {
      if (findLandingRow(grid, oriented, col) != null) return true
    }
  }
  return false
}

function computeBoardSignals(grid) {
  const ready = evaluateBoard(grid)
  const heights = columnHeights(grid)
  const maxDiff = heights.length ? Math.max(...heights) - Math.min(...heights) : 0
  const canAccommodateAll = PALETTE.every((key) => canPlacePieceAnywhere(grid, PIECES[key]))
  const futureHoles = ready.holes > 0 || maxDiff > 4
  return {
    canAccommodateAll,
    futureHoles,
    maxDiff,
    holes: ready.holes,
  }
}

export function BasicsLesson({ onBack, onNext, onHub }) {
  const [angle, setAngle] = useState(90)
  const basicsShellRef = useRef(null)

  useEffect(() => {
    const handleKey = (e) => {
      if (e.key.toLowerCase() === 'z') {
        setAngle((prev) => (prev - 90 + 360) % 360)
      }
      if (e.key.toLowerCase() === 'x') {
        setAngle((prev) => (prev + 90) % 360)
      }
    }
    window.addEventListener('keydown', handleKey)
    return () => window.removeEventListener('keydown', handleKey)
  }, [])

  useEffect(() => {
    const shell = basicsShellRef.current
    const prevBodyOverflow = document.body.style.overflow
    const prevHtmlOverflow = document.documentElement.style.overflow
    if (document.body) document.body.style.overflow = 'hidden'
    if (document.documentElement) document.documentElement.style.overflow = 'hidden'
    if (shell) {
      shell.style.overflow = 'hidden'
      shell.style.height = '100vh'
    }
    return () => {
      if (shell) {
        shell.style.overflow = ''
        shell.style.height = ''
      }
      if (document.body) document.body.style.overflow = prevBodyOverflow
      if (document.documentElement) document.documentElement.style.overflow = prevHtmlOverflow
    }
  }, [])

  return (
    <div className="tutorial-shell no-scroll" ref={basicsShellRef}>
      {onHub ? <HubReturnButton onHub={onHub} /> : null}
      <div className="tutorial-grid-overlay" aria-hidden="true" />
      <div className="tutorial-panel lesson-panel">
        <div className="lesson-header">
          <p className="tutorial-tag">Lesson 03</p>
          <h1 className="tutorial-title">Basics: Move, Rotate, Drop</h1>
          <p className="tutorial-subtitle">See the NES controls light up as a piece rotates and moves.</p>
        </div>

        <div className="lesson-grid">
          <div className="controller-diagram">
            <div className="controller-image-frame">
              <img src={nesController} alt="NES controller diagram" />
            </div>
            <div className="controller-prompts">
              <div className="prompt">
                <span className="prompt-key">D-Pad</span>
                <span className="prompt-text">Move left / right</span>
              </div>
              <div className="prompt">
                <span className="prompt-key">A / B</span>
                <span className="prompt-text">Rotate clockwise / counter</span>
              </div>
              <div className="prompt">
                <span className="prompt-key">Down</span>
                <span className="prompt-text">Soft drop to speed gravity</span>
              </div>
            </div>
          </div>

          <div className="lesson-demo">
            <div className="tetrimino-demo">
              <img
                src={tetrimino}
                alt="Tetrimino rotation demo"
                className="tetrimino-rotate"
                style={{ transform: `rotate(${angle}deg)` }}
              />
            </div>
            <ul className="lesson-list">
              <li>Tap left/right to slide pieces before locking.</li>
              <li>Use A/B to spin into tight spaces - practice both directions.</li>
              <li>Hold down for soft drop; release to regain control.</li>
            </ul>
          </div>
        </div>

        <div className="lesson-actions">
          <button className="tutorial-back" onClick={onBack}>Back</button>
          <button className="lesson-next" onClick={onNext}>Next: Stacking</button>
        </div>
      </div>
    </div>
  )
}

export function StackingLesson({ onBack, onNext, onHub }) {
  const initialGrid = useMemo(() => seededGrid(), [])
  const [grid, setGrid] = useState(initialGrid)
  const [history, setHistory] = useState([initialGrid])
  const [status, setStatus] = useState('neutral')
  const [message, setMessage] = useState('Drag a Tetrimino into the playfield. Pieces snap to the stack - keep the right well open.')
  const [lastStamp, setLastStamp] = useState(null)
  const [readyState, setReadyState] = useState(() => evaluateBoard(initialGrid))
  const [hoverCol, setHoverCol] = useState(null)
  const [dragPiece, setDragPiece] = useState(null)
  const [dragRotation, setDragRotation] = useState(0)
  const [pieceRotations, setPieceRotations] = useState(() => Object.fromEntries(PALETTE.map((key) => [key, 0])))
  const [boardSignals, setBoardSignals] = useState(() => computeBoardSignals(initialGrid))
  const [pieceQueue, setPieceQueue] = useState(() => {
    const bag = shuffleBag()
    return { bag: bag.slice(1), current: bag[0] }
  })

  const currentPieceKey = pieceQueue.current

  const clampColForPiece = (pieceKey, col, rotation = 0) => {
    if (!pieceKey) return col
    const oriented = orientedPiece(PIECES[pieceKey], rotation)
    return Math.max(0, Math.min(col, BOARD_WIDTH - oriented.width))
  }

  const allowDrop = (e) => e.preventDefault()

  const flashStatus = (state, text) => {
    setStatus(state)
    if (text) setMessage(text)
    if (state === 'error') {
      setTimeout(() => setStatus('neutral'), 650)
    }
  }

  const placePiece = (pieceKey, col, rotation = 0) => {
    const result = dropPiece(grid, PIECES[pieceKey], col, rotation)
    if (!result) {
      flashStatus('error', 'Invalid drop - hug the stack, avoid plugging the right-side well.')
      return
    }

    setGrid(result.grid)
    setHistory((prev) => [...prev, result.grid])
    setLastStamp(result.stamp)
    setReadyState(result.readyState)
    setBoardSignals(computeBoardSignals(result.grid))
    setPieceQueue((prev) => {
      let nextBag = prev.bag
      if (!nextBag || nextBag.length === 0) {
        nextBag = shuffleBag()
      }
      const nextCurrent = nextBag[0]
      return { bag: nextBag.slice(1), current: nextCurrent }
    })

    flashStatus(
      result.readyState.ready ? 'success' : 'neutral',
      result.readyState.ready
        ? 'Stack is Tetris-ready: the I-piece well is clear and there are no holes.'
        : 'Flatten the stack, clear holes, and keep column 10 empty for an I-piece.',
    )
  }

  const handleDrop = (e, col) => {
    e.preventDefault()
    const pieceKey = e.dataTransfer.getData('text/piece')
    if (!pieceKey || pieceKey !== currentPieceKey) return
    const rotation = pieceRotations[pieceKey] ?? 0
    const anchoredCol = clampColForPiece(pieceKey, col, rotation)
    placePiece(pieceKey, anchoredCol, rotation)
    setHoverCol(null)
    setDragPiece(null)
    setDragRotation(0)
  }

  const handleDragStart = (e, key) => {
    e.dataTransfer.setData('text/piece', key)
    e.dataTransfer.effectAllowed = 'move'
    if (e.dataTransfer.setDragImage) {
      const canvas = document.createElement('canvas')
      canvas.width = 24
      canvas.height = 24
      const ctx = canvas.getContext('2d')
      ctx.clearRect(0, 0, canvas.width, canvas.height)
      e.dataTransfer.setDragImage(canvas, canvas.width / 2, canvas.height / 2)
    }
    setHoverCol(null)
    setDragPiece(key)
    const startRot = pieceRotations[key] ?? 0
    setDragRotation(startRot)
  }

  const handleDragEnd = () => {
    setHoverCol(null)
    setDragPiece(null)
    setDragRotation(0)
  }

  const handleUndo = () => {
    if (history.length <= 1) return
    const updated = history.slice(0, -1)
    const previous = updated[updated.length - 1]
    setGrid(previous)
    setHistory(updated)
    setReadyState(evaluateBoard(previous))
    setBoardSignals(computeBoardSignals(previous))
    flashStatus('neutral', 'Undid the last piece - try a flatter placement.')
  }

  const handleReset = () => {
    const start = seededGrid()
    setGrid(start)
    setHistory([start])
    setReadyState(evaluateBoard(start))
    setBoardSignals(computeBoardSignals(start))
    setMessage('Drag and drop pieces to rebuild a clean stack - leave the right well for an I-piece.')
    setStatus('neutral')
    setDragRotation(0)
  }

  const handleShuffle = () => {
    const start = seededGrid(true)
    setGrid(start)
    setHistory([start])
    setReadyState(evaluateBoard(start))
    setBoardSignals(computeBoardSignals(start))
    setMessage('New layout loaded. Keep the right well open and smooth the stack.')
    setStatus('neutral')
    setDragRotation(0)
  }

  const rotatePalettePiece = (key, delta) => {
    setPieceRotations((prev) => {
      const next = ((prev[key] ?? 0) + delta + 4) % 4
      const updated = { ...prev, [key]: next }
      if (dragPiece === key) {
        setDragRotation(next)
      }
      return updated
    })
  }

  const resetPalettePiece = (key) => {
    setPieceRotations((prev) => {
      const updated = { ...prev, [key]: 0 }
      if (dragPiece === key) {
        setDragRotation(0)
      }
      return updated
    })
  }

  useEffect(() => {
    if (dragPiece && hoverCol != null) {
      setHoverCol((prev) => clampColForPiece(dragPiece, prev ?? 0, dragRotation))
    }
  }, [dragRotation, dragPiece, hoverCol])

  return (
    <div className="tutorial-shell">
      {onHub ? <HubReturnButton onHub={onHub} /> : null}
      <div className="tutorial-grid-overlay" aria-hidden="true" />
      <div className="tutorial-panel lesson-panel stacking-panel">
        <div className="lesson-header">
          <p className="tutorial-tag">Lesson 04</p>
          <h1 className="tutorial-title">Stacking Practice</h1>
          <p className="tutorial-subtitle">
            Interactive playfield simulation: drag Tetriminos, snap them into place, and keep a Tetris-ready well open.
          </p>
        </div>

            <div className="stacking-layout">
          <div className="stacking-play">
            <div className={`stacking-status ${status === 'success' ? 'status-good' : status === 'error' ? 'status-bad' : ''}`}>
              <p className="stacking-callout">{message}</p>
              <div className="stacking-pills">
                <span className={`status-pill ${readyState.wellClearDepth ? 'pill-good' : 'pill-warn'}`}>
                  Well: {readyState.wellClearDepth ? 'Open for I-piece' : 'Blocked'}
                </span>
                <span className={`status-pill ${readyState.holes === 0 ? 'pill-good' : 'pill-warn'}`}>
                  Holes: {readyState.holes}
                </span>
                <span className="status-pill">
                  Ceiling spread: {readyState.spread}
                </span>
                <span className={`status-pill ${boardSignals.canAccommodateAll ? 'pill-good' : 'pill-warn'}`}>
                  Fits all pieces: {boardSignals.canAccommodateAll ? 'Yes' : 'No'}
                </span>
                <span className={`status-pill ${boardSignals.futureHoles ? 'pill-warn' : 'pill-good'}`}>
                  Future holes: {boardSignals.futureHoles ? 'Risk' : 'Low'}
                </span>
              </div>
            </div>

              <div className="stacking-board-shell">
              <div
                className={`stacking-board ${status === 'success' ? 'board-good' : ''} ${status === 'error' ? 'board-bad' : ''}`}
                role="grid"
                aria-label="Stacking practice board"
                onDragLeave={() => setHoverCol(null)}
              >
                {null}
                {grid.map((row, rowIndex) => (
                  row.map((cell, colIndex) => {
                    const isWell = colIndex === WELL_COLUMN
                    const isNew = cell && lastStamp && cell.stamp === lastStamp
                    const isHover = hoverCol === colIndex
                    const oriented = dragPiece ? orientedPiece(PIECES[dragPiece], dragRotation) : null
                    const effectiveCol = dragPiece != null && hoverCol != null
                      ? clampColForPiece(dragPiece, hoverCol, dragRotation)
                      : null
                    const landingRow = dragPiece && hoverCol != null && oriented
                      ? findLandingRow(grid, oriented, effectiveCol)
                      : null
                    const ghost = landingRow != null
                      ? oriented.cells.some(([x, y]) => landingRow + y === rowIndex && effectiveCol + x === colIndex)
                      : false
                    const cellStyle = {}
                    if (cell) {
                      cellStyle.background = `linear-gradient(145deg, ${cell.color}, #0c1027)`
                      if (cell.borderColor) {
                        cellStyle.border = `1px solid ${cell.borderColor}`
                      }
                    } else if (ghost) {
                      cellStyle.background = `linear-gradient(145deg, ${PIECES[dragPiece].color}, #0c1027)`
                      cellStyle.opacity = 0.45
                      if (PIECES[dragPiece].borderColor) {
                        cellStyle.border = `1px solid ${PIECES[dragPiece].borderColor}`
                      }
                    }
                    return (
                      <div
                        key={`${rowIndex}-${colIndex}`}
                        className={`stacking-cell ${cell ? 'filled' : ''} ${cell?.seed ? 'seed' : ''} ${isWell ? 'well' : ''} ${isNew ? 'pulse' : ''} ${isHover ? 'hovered' : ''} ${ghost ? 'ghost' : ''}`}
                        style={cellStyle}
                        onDragOver={(e) => { allowDrop(e); setHoverCol(clampColForPiece(dragPiece, colIndex, dragRotation)) }}
                        onDragEnter={(e) => { allowDrop(e); setHoverCol(clampColForPiece(dragPiece, colIndex, dragRotation)) }}
                        onDrop={(e) => handleDrop(e, colIndex)}
                        role="gridcell"
                        aria-label={`Column ${colIndex + 1}, Row ${rowIndex + 1}`}
                      />
                    )
                  })
                ))}
              </div>
              <div className="stacking-actions">
                <div className="stacking-buttons">
                  <button className="tutorial-back" onClick={handleUndo} disabled={history.length <= 1}>Undo</button>
                  <button className="lesson-next subtle" onClick={handleReset}>Retry Layout</button>
                  <button className="lesson-next subtle" onClick={handleShuffle}>New Layout</button>
                </div>
                <p className="stacking-note">Blocks snap into place. Correct stacks glow green; invalid drops flash red.</p>
              </div>
            </div>
          </div>

          <div className="stacking-sidebar">
            <div className="stacking-tip-card">
              <h3>Stacking Guidance</h3>
              <ul>
                <li>Keep a Tetris-ready state; leave a well for the I-piece.</li>
                <li>Flatten overhangs before they create holes.</li>
                <li>Use Undo to fix a misdrop; Retry to start over.</li>
                <li>Rightmost column is your scoring well - protect it.</li>
              </ul>
            </div>

                        <div className="stacking-palette">
              <div className="stacking-palette-head">
                <h4>Draggable Tetriminos</h4>
                <p>Only the current piece is shown; place it to reveal the next one.</p>
              </div>
              <div className="stacking-palette-grid">
                {currentPieceKey ? (() => {
                  const piece = PIECES[currentPieceKey]
                  const rotation = pieceRotations[piece.key] ?? 0
                  const previewFilled = buildPreviewGrid(piece, rotation)
                  return (
                    <div
                      key={piece.key}
                      className="stacking-piece"
                      draggable
                      onDragStart={(e) => handleDragStart(e, piece.key)}
                      onDragEnd={handleDragEnd}
                    >
                      <div className="piece-header">
                        <span>{piece.name}</span>
                      </div>
                      <div
                        className="piece-grid"
                        style={{ gridTemplateColumns: `repeat(${PREVIEW_SIZE}, 1fr)` }}
                      >
                        {Array.from({ length: PREVIEW_SIZE * PREVIEW_SIZE }).map((_, idx) => {
                          const x = idx % PREVIEW_SIZE
                          const y = Math.floor(idx / PREVIEW_SIZE)
                          const filled = previewFilled.has(`${x},${y}`)
                          return (
                            <span
                              key={`${piece.key}-${idx}`}
                              className={`piece-cell ${filled ? 'filled' : ''}`}
                              style={filled ? {
                                background: `linear-gradient(135deg, ${piece.color}, #9aa4c9)`,
                                border: piece.borderColor ? `1px solid ${piece.borderColor}` : undefined,
                              } : {}}
                            />
                          )
                        })}
                      </div>
                      <div className="piece-rotate-controls">
                        <button
                          type="button"
                          onMouseDown={(e) => e.stopPropagation()}
                          onClick={(e) => { e.stopPropagation(); e.preventDefault(); rotatePalettePiece(piece.key, -1) }}
                          aria-label={`Rotate ${piece.name} counter-clockwise`}
                        >
                          CCW
                        </button>
                        <button
                          type="button"
                          onMouseDown={(e) => e.stopPropagation()}
                          onClick={(e) => { e.stopPropagation(); e.preventDefault(); rotatePalettePiece(piece.key, 1) }}
                          aria-label={`Rotate ${piece.name} clockwise`}
                        >
                          CW
                        </button>
                        <button
                          type="button"
                          className="reset-btn"
                          onMouseDown={(e) => e.stopPropagation()}
                          onClick={(e) => { e.stopPropagation(); e.preventDefault(); resetPalettePiece(piece.key) }}
                          aria-label={`Reset ${piece.name} rotation`}
                        >
                          Reset
                        </button>
                      </div>
                    </div>
                  )
                })() : null}
              </div>
            </div>
          </div>
        </div>

        <div className="lesson-actions">
          <button className="tutorial-back" onClick={onBack}>Back to Lesson 03</button>
          <button className="lesson-next" onClick={onNext}>Next: Scoring Practice</button>
        </div>
      </div>
    </div>
  )
}

const lineBase = {
  single: 40,
  double: 100,
  triple: 300,
  tetris: 1200,
}

const scoringRows = [
  { level: 0, single: 40, double: 100, triple: 300, tetris: 1200 },
  { level: 1, single: 80, double: 200, triple: 600, tetris: 2400 },
  { level: 2, single: 120, double: 300, triple: 900, tetris: 3600 },
  { level: 9, single: 400, double: 1000, triple: 3000, tetris: 12000 },
]

export function ScoringLesson({ onBack, onNext, onHub }) {
  const [level, setLevel] = useState(0)
  const [lineType, setLineType] = useState('single')
  const [targetPoints, setTargetPoints] = useState(lineBase.single * (level + 1))
  const [displayPoints, setDisplayPoints] = useState(targetPoints)
  const [clearing, setClearing] = useState(false)

  useEffect(() => {
    setTargetPoints(lineBase[lineType] * (level + 1))
  }, [lineType, level])

  useEffect(() => {
    if (displayPoints === targetPoints) return undefined
    const step = Math.max(1, Math.round(Math.abs(targetPoints - displayPoints) / 12))
    const id = requestAnimationFrame(() => {
      setDisplayPoints((prev) => {
        if (prev < targetPoints) return Math.min(targetPoints, prev + step)
        if (prev > targetPoints) return Math.max(targetPoints, prev - step)
        return prev
      })
    })
    return () => cancelAnimationFrame(id)
  }, [displayPoints, targetPoints])

  const triggerClear = (type) => {
    setLineType(type)
    setClearing(true)
    setTimeout(() => setClearing(false), 420)
  }

  return (
    <div className="tutorial-shell">
      {onHub ? <HubReturnButton onHub={onHub} /> : null}
      <div className="tutorial-grid-overlay" aria-hidden="true" />
      <div className="tutorial-panel lesson-panel scoring-panel">
        <div className="lesson-header">
          <p className="tutorial-tag">Lesson 05</p>
          <h1 className="tutorial-title">Scoring Challenge</h1>
          <p className="tutorial-subtitle">
            Watch points animate as lines clear, compare line values, and aim for the NES maxout.
          </p>
        </div>

        <div className="scoring-layout">
          <div className="score-left">
            <div className="score-counter">
              <div className="score-row">
                <span>Current Level</span>
                <input
                  type="range"
                  min="0"
                  max="20"
                  value={level}
                  onChange={(e) => setLevel(Number(e.target.value))}
                />
                <span className="score-pill">L{level}</span>
              </div>
              <div className="score-row">
                <span>Line Type</span>
                <div className="score-line-buttons">
                  {['single', 'double', 'triple', 'tetris'].map((type) => (
                    <button
                      key={type}
                      className={`line-btn ${lineType === type ? 'active' : ''}`}
                      onClick={() => triggerClear(type)}
                    >
                      {type === 'single' && 'Single'}
                      {type === 'double' && 'Double'}
                      {type === 'triple' && 'Triple'}
                      {type === 'tetris' && 'Tetris'}
                    </button>
                  ))}
                </div>
              </div>
              <div className="score-row big">
                <span>Animated Points</span>
                <div className="score-anim">
                  <span className="score-value">{displayPoints.toLocaleString()}</span>
                  <span className="score-hint">Base x (level + 1)</span>
                </div>
              </div>
              <div className="line-visual">
                {[0, 1, 2, 3].map((row) => (
                  <div key={row} className={`line-row ${clearing ? 'clearing' : ''}`}>
                    {Array.from({ length: 10 }).map((_, col) => (
                      <span key={`${row}-${col}`} className="line-block" />
                    ))}
                  </div>
                ))}
                <p className="line-note">Points rise as lines disappear. Keep stacking for maxout: 999,999.</p>
              </div>
            </div>
          </div>

          <div className="score-right">
            <div className="score-chart">
              <div className="chart-head">
                <h3>Line Clear Values</h3>
                <p>NES scoring: points = base x (level + 1)</p>
              </div>
              <table className="chart-table">
                <thead>
                  <tr>
                    <th>Level</th>
                    <th>1 Line</th>
                    <th>2 Lines</th>
                    <th>3 Lines</th>
                    <th>4 Lines</th>
                  </tr>
                </thead>
                <tbody>
                  {scoringRows.map((row) => (
                    <tr key={row.level}>
                      <td>{row.level}</td>
                      <td>{row.single.toLocaleString()}</td>
                      <td>{row.double.toLocaleString()}</td>
                      <td>{row.triple.toLocaleString()}</td>
                      <td>{row.tetris.toLocaleString()}</td>
                    </tr>
                  ))}
                  <tr>
                    <td>n</td>
                    <td>40 × (n+1)</td>
                    <td>100 × (n+1)</td>
                    <td>300 × (n+1)</td>
                    <td>1200 × (n+1)</td>
                  </tr>
                </tbody>
              </table>
            </div>

            <div className="maxout-card">
              <div className="maxout-info">
                <h4>Maxout Goal</h4>
                <p>Reach 999,999 before the kill screen—squeeze Tetrises, burn safely.</p>
                <div className="maxout-pills">
                  <span className="status-pill pill-good">Drought-ready</span>
                  <span className="status-pill pill-warn">Avoid holes</span>
                </div>
              </div>
              <div className="maxout-video">
                <video controls preload="metadata" src={nestetrismax} />
              </div>
            </div>
          </div>
        </div>

        <div className="lesson-actions">
          <button className="tutorial-back" onClick={onBack}>Back to Stacking</button>
          <button className="lesson-next" onClick={onNext}>Next: Techniques Hub</button>
        </div>
      </div>
    </div>
  )
}

export function TechniquesHub({ onBack, onNext, onOpenDAS = () => {}, onOpenHypertap = () => {}, onOpenRolling = () => {}, onHub }) {
  const dasShellRef = useRef(null)
  const [speed, setSpeed] = useState(10)
  const [feedback, setFeedback] = useState('Comfortable DAS charge (10 Hz) - focus on rhythm and clean inputs.')

  useEffect(() => {
    const shell = dasShellRef.current
    const prevBodyOverflow = document.body.style.overflow
    const prevHtmlOverflow = document.documentElement.style.overflow
    if (document.body) document.body.style.overflow = 'hidden'
    if (document.documentElement) document.documentElement.style.overflow = 'hidden'
    if (shell) {
      shell.style.overflow = 'hidden'
      shell.style.height = '100vh'
    }

    if (speed < 10) {
      setFeedback('Slow: under 10 Hz-DAS only, add occasional taps for drift fixes.')
    } else if (speed === 10) {
      setFeedback('DAS full charge (10 Hz): safe for corrections; buffer during line clears.')
    } else if (speed <= 15) {
      setFeedback('Hypertap zone (11-15 Hz): short bursts; rest between moves.')
    } else {
      setFeedback('Rolling zone (16-30 Hz): sustain high speed with relaxed shoulders.')
    }
    return () => {
      if (shell) {
        shell.style.overflow = ''
        shell.style.height = ''
      }
      if (document.body) document.body.style.overflow = prevBodyOverflow
      if (document.documentElement) document.documentElement.style.overflow = prevHtmlOverflow
    }
  }, [speed])

  return (
    <div className="tutorial-shell no-scroll" ref={dasShellRef}>
      {onHub ? <HubReturnButton onHub={onHub} /> : null}
      <div className="tutorial-grid-overlay" aria-hidden="true" />
      <div className="tutorial-panel lesson-panel techniques-panel">
        <div className="lesson-header">
          <p className="tutorial-tag">Lesson 06</p>
          <h1 className="tutorial-title">Techniques Hub</h1>
          <p className="tutorial-subtitle">
            Learn DAS timing, hypertapping bursts, and rolling form. Use the speed slider to feel each playstyle.
          </p>
        </div>

        <div className="techniques-layout">
          <div className="techniques-left">
            <div className="technique-cards">
              {[
                { key: 'das', title: 'Learn DAS', note: 'Hold left/right; charge during line clears.', onClick: onOpenDAS },
                { key: 'tap', title: 'Learn Hypertap', note: '11-15 Hz finger taps, micro-burst to center pieces.', onClick: onOpenHypertap },
                { key: 'roll', title: 'Learn Rolling', note: 'Back-finger rolls on the shell, thumb as anchor.', onClick: onOpenRolling },
              ].map((item) => (
                <button key={item.key} className="technique-card" onClick={item.onClick}>
                  <div className="tech-hand">
                    <div className="hand-pulse" />
                    <div className="hand-icon" />
                  </div>
                  <div className="tech-copy">
                    <h3>{item.title}</h3>
                    <p>{item.note}</p>
                  </div>
                </button>
              ))}
            </div>

            <div className="speed-control">
              <div className="speed-top">
                <span>Input Speed</span>
                <span className="speed-value">{speed.toFixed(1)} Hz</span>
              </div>
              <input
                type="range"
                min="1"
                max="30"
                step="0.5"
                value={speed}
                onChange={(e) => setSpeed(Number(e.target.value))}
              />
              <p className="speed-feedback">{feedback}</p>
            </div>
          </div>

          <div className="techniques-right">
              <div className="tech-diagram">
              <div className="diagram-hand">
                <div className="thumb-press thumb-left" />
              </div>
              <p className="diagram-note">Thumb press on the D-pad—practice light presses for DAS or faster taps.</p>
            </div>
            <ul className="lesson-list">
              <li>DAS: charge during clears, release on spawn, re-tap if drifted.</li>
              <li>Hypertap: burst 11-15 Hz to break through droughts; rest between moves.</li>
              <li>Rolling: keep wrists loose; tap shell with back fingers, thumb anchors direction.</li>
            </ul>
          </div>
        </div>

        <div className="lesson-actions">
          <button className="tutorial-back" onClick={onBack}>Back to Scoring</button>
          <button className="lesson-next" onClick={onNext}>Next: Practice Mode</button>
        </div>
      </div>
    </div>
  )
}

export function PracticeStage({ onBack, onNext, onHub }) {
  const practiceShellRef = useRef(null)

  useEffect(() => {
    const shell = practiceShellRef.current
    const prevBodyOverflow = document.body.style.overflow
    const prevHtmlOverflow = document.documentElement.style.overflow
    if (document.body) document.body.style.overflow = 'hidden'
    if (document.documentElement) document.documentElement.style.overflow = 'hidden'
    if (shell) {
      shell.style.overflow = 'hidden'
      shell.style.height = '100vh'
    }
    return () => {
      if (shell) {
        shell.style.overflow = ''
        shell.style.height = ''
      }
      if (document.body) document.body.style.overflow = prevBodyOverflow
      if (document.documentElement) document.documentElement.style.overflow = prevHtmlOverflow
    }
  }, [])

  return (
    <div className="tutorial-shell" ref={practiceShellRef}>
      {onHub ? <HubReturnButton onHub={onHub} /> : null}
      <div className="tutorial-grid-overlay" aria-hidden="true" />
      <div className="tutorial-panel lesson-panel practice-panel">
        <div className="lesson-header">
          <p className="tutorial-tag">Screen 07</p>
          <h1 className="tutorial-title">Practice: NES Emulator</h1>
          <p className="tutorial-subtitle">Playable NES emulator: focus the canvas, use arrows + Z/X + Enter/Shift.</p>
        </div>

        <div className="practice-layout">
          <div className="practice-player">
            <NesEmulator />
          </div>
          <div className="practice-note-wrap">
            <p className="practice-note">ROM loads from /roms/tetris.nes. Click the emulator area to focus before playing.</p>
            <p className="practice-note">Controls are listed above the canvas; keyboard listeners clean up on leave.</p>
          </div>
        </div>

        <div className="lesson-actions">
          <button className="tutorial-back" onClick={onBack}>Back to Techniques</button>
          <button className="lesson-next" onClick={onNext}>Next: Summary Screen</button>
        </div>
      </div>
    </div>
  )
}

export function SummaryScreen({ onRestart, onHome }) {
  const confettiPieces = useMemo(() => {
    const imgs = [confettiA, confettiB, confettiC]
    return Array.from({ length: 20 }).map((_, i) => ({
      id: i,
      left: Math.random() * 100,
      delay: Math.random() * 2.5,
      duration: 7 + Math.random() * 4,
      size: 18 + Math.random() * 12,
      img: imgs[i % imgs.length],
      spin: Math.floor(Math.random() * 360),
    }))
  }, [])

  return (
    <div className="tutorial-shell">
      <div className="summary-confetti" aria-hidden="true">
        {confettiPieces.map((piece) => (
          <span
            key={piece.id}
            className="confetti confetti-sprite"
            style={{
              left: `${piece.left}%`,
              animationDelay: `${piece.delay}s`,
              animationDuration: `${piece.duration}s`,
              width: `${piece.size}px`,
              height: `${piece.size}px`,
              backgroundImage: `url(${piece.img})`,
              '--spin-start': `${piece.spin}deg`,
              '--spin-end': `${piece.spin + 360}deg`,
            }}
          />
        ))}
      </div>
      <div className="tutorial-grid-overlay" aria-hidden="true" />
      <div className="tutorial-panel lesson-panel summary-panel">
        <div className="lesson-header">
          <p className="tutorial-tag">Screen 13</p>
          <h1 className="tutorial-title">You’ve learned the essentials of NES Tetris.</h1>
          <p className="tutorial-subtitle">Keep practicing stacking, movement, and survival to hit your next PB.</p>
        </div>

        <div className="summary-body">
          <div className="summary-card">
            <h3>Progress Summary</h3>
            <ul>
              <li>Basics: movement, rotation, and soft drop mastered.</li>
              <li>Stacking: Tetris-ready well awareness and hole prevention.</li>
              <li>Scoring: line clear values and maxout goal understood.</li>
              <li>Techniques: DAS, hypertap, rolling foundations covered.</li>
            </ul>
          </div>
        </div>

        <div className="lesson-actions summary-actions">
          <button className="lesson-next pulse" onClick={onRestart}>Restart Tutorial</button>
          <a className="lesson-next subtle" href="https://www.nestris.org" target="_blank" rel="noreferrer">Visit NESTRIS.org</a>
          <button className="tutorial-back" onClick={onHome}>Back to Title</button>
        </div>
      </div>
    </div>
  )
}

export function TechniquesDAS({ onBack, onHub }) {
  const [pieceCol, setPieceCol] = useState(3)
  const holdTimeout = useRef(null)
  const holdInterval = useRef(null)
  const heldDir = useRef(null)
  const dasShellRef = useRef(null)

  const movePiece = (delta) => {
    setPieceCol((prev) => {
      const next = Math.min(Math.max(0, prev + delta), 9 - 2) // T piece width 3
      return next
    })
  }

  const clearHold = () => {
    if (holdTimeout.current) clearTimeout(holdTimeout.current)
    if (holdInterval.current) clearInterval(holdInterval.current)
    holdTimeout.current = null
    holdInterval.current = null
    heldDir.current = null
  }

  const startHold = (dir) => {
    if (heldDir.current === dir) return
    clearHold()
    heldDir.current = dir
    movePiece(dir === 'left' ? -1 : 1)
    holdTimeout.current = setTimeout(() => {
      movePiece(dir === 'left' ? -1 : 1)
      holdInterval.current = setInterval(() => {
        movePiece(dir === 'left' ? -1 : 1)
      }, 1000 / 6) // 6 Hz repeat after initial delay
    }, 200)
  }

  useEffect(() => {
    const shell = dasShellRef.current
    const prevBodyOverflow = document.body.style.overflow
    const prevHtmlOverflow = document.documentElement.style.overflow
    if (document.body) document.body.style.overflow = 'hidden'
    if (document.documentElement) document.documentElement.style.overflow = 'hidden'
    if (shell) {
      shell.style.overflow = 'hidden'
      shell.style.height = '100vh'
    }
    const handleKey = (e) => {
      if (e.repeat) return
      if (e.key === 'ArrowLeft' || e.key.toLowerCase() === 'a') {
        e.preventDefault()
        startHold('left')
      }
      if (e.key === 'ArrowRight' || e.key.toLowerCase() === 'd') {
        e.preventDefault()
        startHold('right')
      }
      if (e.key === 'ArrowUp' || e.key === 'ArrowDown') {
        e.preventDefault()
      }
    }
    const handleKeyUp = (e) => {
      if (
        e.key === 'ArrowLeft' || e.key === 'ArrowRight' ||
        e.key.toLowerCase() === 'a' || e.key.toLowerCase() === 'd'
      ) {
        clearHold()
      }
    }
    window.addEventListener('keydown', handleKey)
    window.addEventListener('keyup', handleKeyUp)
    return () => {
      window.removeEventListener('keydown', handleKey)
      window.removeEventListener('keyup', handleKeyUp)
      clearHold()
      if (shell) {
        shell.style.overflow = ''
        shell.style.height = ''
      }
      if (document.body) document.body.style.overflow = prevBodyOverflow
      if (document.documentElement) document.documentElement.style.overflow = prevHtmlOverflow
    }
  }, [])

  return (
    <div className="tutorial-shell no-scroll" ref={dasShellRef}>
      {onHub ? <HubReturnButton onHub={onHub} /> : null}
      <div className="tutorial-grid-overlay" aria-hidden="true" />
      <div className="tutorial-panel lesson-panel techniques-panel">
        <div className="lesson-header">
          <p className="tutorial-tag">Screen 06a</p>
          <h1 className="tutorial-title">DAS (Delayed Auto-Shift)</h1>
          <p className="tutorial-subtitle">Shows rhythmic auto-movement on button hold.</p>
        </div>
        <div className="tech-detail">
          <div className="tech-try">
            <p>Try DAS with keyboard inputs: Left/Right arrows or A/D to slide the T-piece.</p>
            <div className="tech-try-grid">
              {Array.from({ length: 4 }).map((_, row) => (
                <div key={row} className="tech-try-row">
                  {Array.from({ length: 10 }).map((_, col) => {
                    const isTPiece = (row === 1 && col === pieceCol + 1) || (row === 2 && col >= pieceCol && col <= pieceCol + 2)
                    const isCenter = row === 2 && col === pieceCol + 1
                    return (
                      <span
                        key={`${row}-${col}`}
                        className={`tech-try-cell ${isTPiece ? 't-piece' : ''} ${isCenter ? 't-center' : ''}`}
                      />
                    )
                  })}
                </div>
              ))}
            </div>
          </div>
          <ul className="lesson-list">
            <li>Charge during line clears; release on spawn for a clean drift.</li>
            <li>Tap again if DAS overshoots to re-center.</li>
            <li>Use DAS to skim and keep your I-piece well open.</li>
          </ul>
        </div>
        <div className="lesson-actions">
          <button className="tutorial-back" onClick={onBack}>Back to Techniques Hub</button>
        </div>
      </div>
    </div>
  )
}

export function TechniquesHypertap({ onBack, onHub }) {
  return (
    <div className="tutorial-shell">
      {onHub ? <HubReturnButton onHub={onHub} /> : null}
      <div className="tutorial-grid-overlay" aria-hidden="true" />
      <div className="tutorial-panel lesson-panel techniques-panel">
        <div className="lesson-header">
          <p className="tutorial-tag">Screen 06b</p>
          <h1 className="tutorial-title">Hypertapping</h1>
          <p className="tutorial-subtitle">Short looping clip showing tapping motion and speed.</p>
        </div>
        <div className="tech-detail">
          <div className="tech-clip">
            <div className="clip-box">
              <img src={tapgif} alt="Hypertap demo" className="clip-image" />
            </div>
            <p className="diagram-note">11-15 Hz bursts; relax between movements.</p>
          </div>
          <ul className="lesson-list">
            <li>Hypertap: burst 11-15 Hz to break through droughts; rest between moves.</li>
            <li>Use brief bursts to cross the field; avoid constant tapping.</li>
            <li>Keep shoulders loose to reduce strain.</li>
          </ul>
        </div>
        <div className="lesson-actions">
          <button className="tutorial-back" onClick={onBack}>Back to Techniques Hub</button>
        </div>
      </div>
    </div>
  )
}

export function TechniquesRolling({ onBack, onHub }) {
  return (
    <div className="tutorial-shell">
      {onHub ? <HubReturnButton onHub={onHub} /> : null}
      <div className="tutorial-grid-overlay" aria-hidden="true" />
      <div className="tutorial-panel lesson-panel techniques-panel">
        <div className="lesson-header">
          <p className="tutorial-tag">Screen 06c</p>
          <h1 className="tutorial-title">Rolling</h1>
          <p className="tutorial-subtitle">Diagram showing rolling grip technique.</p>
        </div>
        <div className="tech-detail">
          <div className="tech-diagram rolling-diagram">
            <div className="rolling-clip">
              <img src={rollinggif} alt="Rolling grip demo" className="rolling-image" />
            </div>
            <p className="diagram-note">Rolling grip: back fingers roll under, thumb anchors direction.</p>
          </div>
          <ul className="lesson-list">
            <li>Rolling: keep wrists loose; tap shell with back fingers, thumb anchors direction.</li>
            <li>Stagger rolls for consistent 16-30 Hz input without strain.</li>
            <li>Practice slow, then increase speed once form is clean.</li>
          </ul>
        </div>
        <div className="lesson-actions">
          <button className="tutorial-back" onClick={onBack}>Back to Techniques Hub</button>
        </div>
      </div>
    </div>
  )
}



