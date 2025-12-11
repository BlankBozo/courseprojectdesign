import { useEffect } from 'react'
import './TutorialMenu.css'

const buttons = [
  { key: 'basics', label: 'Basics', description: 'Learn controls, rotation, and gravity flow.' },
  { key: 'stacking', label: 'Stacking', description: 'Clean wells, tuck shapes, and avoid overhangs.' },
  { key: 'scoring', label: 'Scoring', description: 'Line value, burn vs. score, and Tetris timing.' },
  { key: 'techniques', label: 'Techniques', description: 'Hypertap, rolling, and DAS fundamentals.' },
  { key: 'practice', label: 'Practice', description: 'Drills and scenarios to build consistency.' },
]

function TutorialMenu({ onNavigate, onBack }) {
  useEffect(() => {
    const prevBody = document.body.style.overflow
    const prevHtml = document.documentElement.style.overflow
    if (document.body) document.body.style.overflow = 'hidden'
    if (document.documentElement) document.documentElement.style.overflow = 'hidden'
    return () => {
      if (document.body) document.body.style.overflow = prevBody
      if (document.documentElement) document.documentElement.style.overflow = prevHtml
    }
  }, [])

  const playClick = () => {
    try {
      const ctx = new (window.AudioContext || window.webkitAudioContext)()
      const osc = ctx.createOscillator()
      const gain = ctx.createGain()
      osc.type = 'square'
      osc.frequency.value = 880
      gain.gain.setValueAtTime(0.08, ctx.currentTime)
      gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.12)
      osc.connect(gain).connect(ctx.destination)
      osc.start()
      osc.stop(ctx.currentTime + 0.14)
    } catch (e) {
      // ignore audio errors
    }
  }

  const handleClick = (key) => {
    playClick()
    onNavigate(key)
  }

  return (
    <div className="tutorial-shell no-scroll">
      <div className="tutorial-grid-overlay" aria-hidden="true" />
      <div className="tutorial-panel">
        <header className="tutorial-header">
          <p className="tutorial-tag">Tutorial Hub</p>
          <h1 className="tutorial-title">Pick a Lesson</h1>
          <p className="tutorial-subtitle">From basics to rolling — choose where to start.</p>
        </header>

        <div className="tutorial-buttons">
          {buttons.map((btn) => (
            <button
              key={btn.key}
              className="tutorial-card"
              onClick={() => handleClick(btn.key)}
            >
              <div className="tutorial-card-top">
                <span className="tutorial-card-label">{btn.label}</span>
                <span className="tutorial-card-chevron">→</span>
              </div>
              <p className="tutorial-card-desc">{btn.description}</p>
            </button>
          ))}
        </div>

        <div className="tutorial-footer">
          <button className="tutorial-back" onClick={() => handleClick('home')}>
            ← Back to Title
          </button>
        </div>
      </div>
    </div>
  )
}

export default TutorialMenu
