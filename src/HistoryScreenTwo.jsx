import './HistoryScreen.css'
import nesConsole from './assets/nesconsole.png'
import nesGameplay from './assets/nesgameplay.png'
import nesGameplayTwo from './assets/nesgameplay2.png'

function HistoryScreenTwo({ onBack, onNext }) {
  return (
    <div className="history-screen">
      <div className="history-grid-overlay" aria-hidden="true" />
      <div className="history-glow history-glow-left" aria-hidden="true" />
      <div className="history-glow history-glow-right" aria-hidden="true" />

      <header className="history-header">
        <div className="history-tag">History</div>
        <h1 className="history-title">NES Tetris: Console Legend</h1>
        <p className="history-subtitle">
          How Nintendo’s R&D1 turned a Soviet puzzle into a global console icon.
        </p>
      </header>

      <main className="history-content two-col">
        <section className="nes-hero">
          <div className="nes-hero-image">
            <img src={nesConsole} alt="NES console and controller" loading="lazy" />
          </div>
          <div className="nes-hero-caption">1989 • Nintendo Entertainment System</div>
          <div className="nes-hero-copy">
            <p>
              NES Tetris was developed in 1988–1989 by Nintendo’s R&D1 after a complex licensing
              journey brought console rights to Nintendo. This release became one of the most
              influential and widely recognized versions ever created.
            </p>
            <div className="pill-row">
              <span className="pill">R&D1 development</span>
              <span className="pill">Worldwide console rights</span>
              <span className="pill">Released 1989</span>
            </div>
          </div>
          <section className="console-info">
            <h3 className="console-info-title">NES hardware snapshot</h3>
            <div className="console-info-grid">
              <div className="console-info-card">
                <div className="console-info-label">CPU</div>
                <div className="console-info-value">Ricoh 2A03 (6502-based) • 1.79 MHz</div>
              </div>
              <div className="console-info-card">
                <div className="console-info-label">Video</div>
                <div className="console-info-value">PPU with 54-color palette • 256×240 output</div>
              </div>
              <div className="console-info-card">
                <div className="console-info-label">Launch</div>
                <div className="console-info-value">Famicom 1983 (JP) • NES 1985 (NA) • PAL 1986</div>
              </div>
              <div className="console-info-card">
                <div className="console-info-label">Inputs</div>
                <div className="console-info-value">Detachable gamepads • A/B, Start, Select, D-pad</div>
              </div>
              <div className="console-info-card">
                <div className="console-info-label">Media</div>
                <div className="console-info-value">Front-loading cartridges • Lock-out CIC chip</div>
              </div>
              <div className="console-info-card">
                <div className="console-info-label">Notable design</div>
                <div className="console-info-value">Gray/black “VCR” shell built for living rooms</div>
              </div>
            </div>
          </section>
        </section>

        <section className="history-story">
          <div className="story-title-row">
            <span className="story-year">1988 → 1989</span>
            <span className="story-location">Kyoto • Nintendo R&amp;D1</span>
          </div>

          <h2 className="section-title">Securing the console rights</h2>
          <p>
            In 1988, Henk Rogers discovered Tetris at CES. Sensing its potential, he traveled to
            Moscow to negotiate directly with ELORG, the Soviet agency that controlled software
            licensing. Rogers secured rights for video game consoles—rights that had not been fully
            assigned—allowing Nintendo to obtain official worldwide console exclusivity.
          </p>

          <h2 className="section-title">Development at Nintendo R&amp;D1</h2>
          <p>
            With rights secured, development began inside Nintendo’s R&amp;D1, the team behind early
            Nintendo hardware and key first-party titles. The NES version was engineered to fit into
            limited memory while delivering smooth falling blocks, crisp tetromino shapes, clear
            A-Type (endurance) and B-Type (garbage-clear) modes, and timing that felt fair even as
            speeds ramped up.
          </p>

          <h2 className="section-title">Artistic and audio direction</h2>
          <p>
            Visuals were built from minimalist 8×8 and 16×16 tiles over a blue grid on black, with
            distinct colors for each tetromino to maximize readability. Hirokazu “Hip” Tanaka worked
            on audio, but the final release leaned on arrangements of traditional Russian melodies
            like “Korobeiniki,” which became synonymous with Tetris.
          </p>

          <h2 className="section-title">Release and cultural impact</h2>
          <p>
            Released in 1989, NES Tetris paired tight controls, smooth difficulty curves, clean
            visuals, iconic music, and Nintendo’s global reach. The result: one of the most important
            and enduring versions of Tetris ever released.
          </p>
        </section>
      </main>

      <section className="nes-gallery">
        <div className="gallery-card">
          <img src={nesGameplay} alt="NES Tetris gameplay screenshot" loading="lazy" />
          <div className="gallery-caption">Classic playfield grid and distinct tetromino colors.</div>
        </div>
        <div className="gallery-card">
          <img src={nesGameplayTwo} alt="NES Tetris alternate gameplay screenshot" loading="lazy" />
          <div className="gallery-caption">A-Type and B-Type modes focused on clarity and timing.</div>
        </div>
      </section>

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

export default HistoryScreenTwo
