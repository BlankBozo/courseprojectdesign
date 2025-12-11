import { useEffect, useRef, useState } from 'react'
import { NES } from 'jsnes'

// Convert ArrayBuffer to the binary string format jsnes expects.
const bufferToString = (buf) => {
  const bytes = new Uint8Array(buf)
  const chunk = 0x8000
  let result = ''
  for (let i = 0; i < bytes.length; i += chunk) {
    result += String.fromCharCode.apply(null, bytes.subarray(i, i + chunk))
  }
  return result
}

/**
 * NES emulator wrapper using jsnes.
 * - Renders to a canvas via refs.
 * - Users upload their own .nes ROM (no bundled ROM).
 * - Advances frames in a requestAnimationFrame loop.
 * - Adds/removes keyboard listeners for basic controls.
 */
export default function NesEmulator() {
  const canvasRef = useRef(null)
  const nesRef = useRef(null)
  const rafIdRef = useRef(null)
  const imageRef = useRef(null)
  const frameBufferU8Ref = useRef(null)
  const frameBufferU32Ref = useRef(null)
  const containerRef = useRef(null)
  const fileInputRef = useRef(null)
  const [status, setStatus] = useState('Upload a ROM to start (click Upload ROM, then focus here)')
  const loadedRef = useRef(false)
  const [hasFocus, setHasFocus] = useState(false)
  const [readyForInput, setReadyForInput] = useState(false)

  // Create NES, load ROM, start frame loop
  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return undefined
    const ctx = canvas.getContext('2d')
    if (!ctx) return undefined

    const drawMessage = (text) => {
      ctx.fillStyle = '#000'
      ctx.fillRect(0, 0, 256, 240)
      ctx.fillStyle = '#7bf2ff'
      ctx.font = '14px monospace'
      ctx.fillText(text, 8, 120)
    }

    // Draw black frame so the area isn't blank while waiting
    drawMessage('Waiting for ROM...')

    // Pre-create the ImageData buffer and views so we don't reallocate every frame
    imageRef.current = ctx.createImageData(256, 240)
    frameBufferU8Ref.current = new Uint8ClampedArray(imageRef.current.data.buffer)
    frameBufferU32Ref.current = new Uint32Array(frameBufferU8Ref.current.buffer)

    const nes = new NES({
      onFrame(frameBuffer) {
        // jsnes gives 0xRRGGBB; pack to 0xAARRGGBB in the u32 view
        const fb32 = frameBufferU32Ref.current
        for (let i = 0; i < frameBuffer.length; i += 1) {
          fb32[i] = 0xFF000000 | frameBuffer[i]
        }
      },
      onAudioSample: () => {}, // hook up WebAudio here if desired
    })
    nesRef.current = nes

    const frame = () => {
      if (nesRef.current && loadedRef.current && nesRef.current.mmap) {
        nesRef.current.frame()
        if (imageRef.current && ctx) {
          ctx.putImageData(imageRef.current, 0, 0)
        }
      }
      rafIdRef.current = requestAnimationFrame(frame)
    }
    rafIdRef.current = requestAnimationFrame(frame)

    return () => {
      if (rafIdRef.current) cancelAnimationFrame(rafIdRef.current)
      nesRef.current = null
    }
  }, [])

  // Keep ready ref in sync (for handlers)
  const readyRef = useRef(false)
  useEffect(() => {
    readyRef.current = readyForInput
  }, [readyForInput])

  // User ROM upload
  const handleUploadClick = () => {
    fileInputRef.current?.click()
  }

  const handleFile = (e) => {
    const file = e.target.files?.[0]
    if (!file) return
    const canvas = canvasRef.current
    const ctx = canvas?.getContext('2d')
    const drawMessage = (text) => {
      if (!ctx) return
      ctx.fillStyle = '#000'
      ctx.fillRect(0, 0, 256, 240)
      ctx.fillStyle = '#7bf2ff'
      ctx.font = '14px monospace'
      ctx.fillText(text, 8, 120)
    }
    setStatus(`Loading ${file.name}...`)
    drawMessage('Loading ROM...')
    const reader = new FileReader()
    reader.onload = () => {
      try {
        const buf = reader.result
        nesRef.current?.loadROM(bufferToString(buf))
        setStatus('ROM loaded. Press Enter to start.')
        loadedRef.current = true
        setReadyForInput(true)
        if (containerRef.current) {
          containerRef.current.focus()
          setHasFocus(true)
        }
      } catch (err) {
        console.error('Failed to load ROM', err)
        setStatus('Failed to load ROM. Choose another file.')
        drawMessage('ROM load failed')
        loadedRef.current = false
      }
    }
    reader.onerror = () => {
      console.error('Failed to read ROM file')
      setStatus('Failed to read ROM. Choose another file.')
      drawMessage('ROM read failed')
      loadedRef.current = false
    }
    reader.readAsArrayBuffer(file)
  }

  // Keyboard controls: attach to window so keys are captured even if focus drifts
  useEffect(() => {
    if (!readyForInput) return undefined

    const mapKey = (code) => {
      switch (code) {
        case 'ArrowUp': return NES.BUTTON_UP
        case 'ArrowDown': return NES.BUTTON_DOWN
        case 'ArrowLeft': return NES.BUTTON_LEFT
        case 'ArrowRight': return NES.BUTTON_RIGHT
        case 'KeyZ': return NES.BUTTON_B
        case 'KeyX': return NES.BUTTON_A
        case 'Enter': return NES.BUTTON_START
        case 'ShiftLeft':
        case 'ShiftRight':
        case 'Shift': return NES.BUTTON_SELECT
        case 'Digit1': return NES.BUTTON_START  // alternative start
        case 'Digit2': return NES.BUTTON_SELECT // alternative select
        default: return null
      }
    }

    const press = (e, down) => {
      const nes = nesRef.current
      if (e.code === 'Escape') {
        setHasFocus(false)
        setStatus('Input unlocked.')
        return
      }
      if (!nes || !loadedRef.current) return
      const btn = mapKey(e.code)
      if (btn == null) return
      e.preventDefault()
      e.stopPropagation()
      const fn = down ? nes.buttonDown : nes.buttonUp
      fn.call(nes, 1, btn)
    }

    const handleKeyDown = (e) => press(e, true)
    const handleKeyUp = (e) => press(e, false)

    window.addEventListener('keydown', handleKeyDown, { passive: false })
    window.addEventListener('keyup', handleKeyUp, { passive: false })
    return () => {
      window.removeEventListener('keydown', handleKeyDown)
      window.removeEventListener('keyup', handleKeyUp)
    }
  }, [readyForInput])

  // Keep focus on the emulator container so key events apply.
  useEffect(() => {
    if (containerRef.current) {
      containerRef.current.focus({ preventScroll: true })
      setHasFocus(true)
    }
  }, [status])

  return (
    <div
      className="nes-emulator"
      tabIndex={0}
      ref={containerRef}
      onMouseDown={() => {
        containerRef.current?.focus()
        setHasFocus(true)
      }}
      onFocus={() => setHasFocus(true)}
      onBlur={() => setHasFocus(false)}
    >
      <div className="nes-controls">
        <span className="nes-status">{hasFocus ? status : `${status} (click to focus)`}</span>
        <span className="nes-hint">Arrows, Z (B), X (A), Enter (Start), Shift (Select). Press Escape to unlock.</span>
        <button type="button" className="nes-load-btn" onClick={handleUploadClick}>
          Upload ROM
        </button>
      </div>
      <canvas
        ref={canvasRef}
        width={256}
        height={240}
      />
      <input
        ref={fileInputRef}
        type="file"
        accept=".nes"
        style={{ display: 'none' }}
        onChange={handleFile}
      />
    </div>
  )
}
