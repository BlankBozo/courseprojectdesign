import { useEffect, useRef } from 'react'
import './HistoryScreen.css'

const timelineEvents = [
  {
    year: '1984',
    title: 'Prototype on Electronika 60',
    description:
      'Alexey Pajitnov, working at the Dorodnitsyn Computing Centre in Moscow, builds a puzzle test for the Soviet Electronika 60.',
  },
  {
    year: '1984',
    title: 'Pentomino inspiration',
    description:
      'Classic wooden pentominoes were too complex for the hardware, so he simplified them into the iconic tetrominoes.',
  },
  {
    year: '1984',
    title: 'First falling blocks',
    description:
      'He programs pieces to drop from the top so players could form complete horizontal lines before the screen filled.',
  },
  {
    year: '1984',
    title: 'Lab crowd gathers',
    description:
      'Colleagues line up to play on the lab machine, proving the design is hypnotic and impossible to put down.',
  },
  {
    year: '1984-1985',
    title: 'State-owned success',
    description:
      'Because Soviet software was owned by the state, Pajitnov earned no royalties even as the game spread rapidly.',
  },
  {
    year: '1985',
    title: 'Across Eastern Europe',
    description:
      'Floppy disks and word of mouth move Tetris through Moscow and across the Eastern Bloc long before commercialization.',
  },
]

function HistoryScreenOne({ onBack, onNext }) {
  const timelineRef = useRef(null)

  useEffect(() => {
    const container = timelineRef.current
    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches

    if (!container || prefersReducedMotion) {
      return
    }

    let frameId
    let lastTime = performance.now()
    let direction = 1
    const speed = 0.025 // pixels per ms for smooth continuous scroll

    const animate = (time) => {
      const delta = time - lastTime
      lastTime = time

      const maxScroll = container.scrollWidth - container.clientWidth
      if (maxScroll <= 0) {
        return
      }

      let nextPosition = container.scrollLeft + direction * delta * speed

      if (nextPosition >= maxScroll) {
        nextPosition = maxScroll
        direction = -1
      } else if (nextPosition <= 0) {
        nextPosition = 0
        direction = 1
      }

      container.scrollLeft = nextPosition
      frameId = requestAnimationFrame(animate)
    }

    frameId = requestAnimationFrame(animate)

    return () => {
      if (frameId) {
        cancelAnimationFrame(frameId)
      }
    }
  }, [])

  return (
    <div className="history-screen">
      <div className="history-grid-overlay" aria-hidden="true" />
      <div className="history-glow history-glow-left" aria-hidden="true" />
      <div className="history-glow history-glow-right" aria-hidden="true" />

      <header className="history-header">
        <div className="history-tag">History</div>
        <h1 className="history-title">The Moment Tetris Was Born</h1>
        <p className="history-subtitle">
          An origin story engineered inside a Soviet computing lab in 1984.
        </p>
      </header>

      <main className="history-content">
        <section className="history-story">
          <div className="story-title-row">
            <span className="story-year">1984</span>
            <span className="story-location">Moscow • Soviet Academy of Sciences</span>
          </div>
          <p>
            Tetris was created in 1984 by Alexey Pajitnov, a computer scientist at the Dorodnitsyn
            Computing Centre of the Soviet Academy of Sciences in Moscow. While testing the limits
            of a new Soviet computer, the Electronika 60, Pajitnov experimented with simple puzzle
            ideas. Inspired by pentominoes, he simplified the shapes into the now iconic tetrominoes
            so the game could run smoothly on the limited hardware.
          </p>
          <p>
            He programmed pieces to fall from the top, challenging players to complete horizontal
            lines. When lab colleagues crowded around the computer and could not stop playing, he
            realized he had created something special. Yet under Soviet rules he received no
            royalties—software belonged to the state—while the game quietly spread across Moscow and
            Eastern Europe, becoming a phenomenon long before it was commercialized.
          </p>
          <div className="story-pills">
            <span className="pill">Engineered on Electronika 60</span>
            <span className="pill">Designed by Alexey Pajitnov</span>
            <span className="pill">Born in Moscow, USSR</span>
          </div>
        </section>

        <section className="history-timeline">
          <div className="timeline-header">
            <div>
              <p className="timeline-label">Timeline • Origin Year</p>
              <h2 className="timeline-title">1984 and the Moscow spark</h2>
            </div>
            <span className="timeline-hint">Scrolls horizontally →</span>
          </div>
          <div className="timeline-track" ref={timelineRef}>
            {timelineEvents.map((event, index) => (
              <article className="timeline-card" key={`${event.year}-${index}`}>
                <div className="timeline-year">{event.year}</div>
                <h3 className="timeline-card-title">{event.title}</h3>
                <p className="timeline-description">{event.description}</p>
              </article>
            ))}
          </div>
        </section>
      </main>

      <div className="history-nav">
        <button className="nav-button ghost" onClick={onBack}>
          ← Back
        </button>
        <button className="nav-button" onClick={onNext}>
          Next →
        </button>
      </div>
    </div>
  )
}

export default HistoryScreenOne
