import './HistoryScreen.css'
import bluescuticrash from './assets/bluescuticrash.webp'
import dogrebirth from './assets/dogrebirth.webp'

const modernEras = [
  {
    title: '2020 - The Online Tournament Era',
    body: [
      'CTWC shifted fully online, creating the largest and most geographically diverse field yet with players competing from home across Europe, Asia, and North America.',
      'Extended practice time and easy online access accelerated skill growth and score ceilings.',
    ],
  },
  {
    title: '2021 - The Discovery of Rolling',
    body: [
      'Rolling emerged as a new input method, letting players tap the controller at extreme speeds with fingers under the pad.',
      'Survival beyond Level 39 became attainable, reshaping the NES Tetris skill ceiling and replacing hypertap as the dominant method.',
    ],
  },
  {
    title: '2022 - Record-Breaking Performances',
    body: [
      'Rolling adoption made Level 40+ play common, with marathon high-score runs showing new endurance and precision.',
      'New global competitors joined, expanding and youth-tilting the scene.',
    ],
  },
  {
    title: '2023 - Technical Frontiers Expand',
    body: [
      'Optimized stacking, risk management, and efficient movement inputs defined the meta.',
      'Broadcasts added richer visuals and leaderboards, welcoming new audiences as the field grew more international.',
    ],
  },
  {
    title: '2024–Present - Next-Level Play and Historic Achievements',
    body: [
      'Rolling refined into a disciplined, near-limit-speed technique that can drive hardware to its limits.',
      'Players reached once-impossible levels and produced the first verified human-caused game crash, signaling mastery of deep mechanics.',
    ],
  },
]

const modernOverview = [
  'Rolling is the primary competitive technique.',
  'Younger players redefine the skill baseline.',
  'Scores and levels now far exceed earlier eras.',
  'Online tournaments and global broadcasts drive accessibility.',
  'Modern scoreboards show weekly personal bests as the ceiling rises.',
]

const modernClips = [
  { title: 'Dog', url: 'https://youtu.be/4utAaYB2xXA?si=WZW4PBwS7yQi14n-' },
  { title: 'Blue Scuti', url: 'https://youtu.be/kStQic8zqMQ?si=zSrkEJ1Vo-qLvPBX' },
  { title: 'Alex T', url: 'https://youtu.be/Oc5RFH0EZ-8?si=SkBHARphvphIicxE' },
  { title: 'Meme', url: 'https://youtu.be/WjfeCRrbb9Y?si=UhnsKOMO63R6zyXR' },
  { title: 'Fractal', url: 'https://youtu.be/y9hm7VRBTxY?si=zXgiqD8vvbQ7kJrs' },
]

function HistoryScreenFive({ onBack, onMenu }) {
  return (
    <div className="history-screen">
      <div className="history-grid-overlay" aria-hidden="true" />
      <div className="history-glow history-glow-left" aria-hidden="true" />
      <div className="history-glow history-glow-right" aria-hidden="true" />

      <header className="history-header">
        <div className="history-tag">History</div>
        <h1 className="history-title">Modern Classic Tetris Scene</h1>
        <p className="history-subtitle">Rolling, online eras, and record-breaking play.</p>
      </header>

      <main className="history-content modern-layout">
        <section className="history-story modern-story">
          <div className="story-title-row">
            <span className="story-year">2020-2024</span>
            <span className="story-location">Global Online + Live</span>
          </div>
          <div className="modern-eras">
            {modernEras.map((era) => (
              <article className="modern-era-card" key={era.title}>
                <h3 className="section-title">{era.title}</h3>
                {era.body.map((paragraph, idx) => (
                  <p className="ctwc-text" key={`${era.title}-p-${idx}`}>
                    {paragraph}
                  </p>
                ))}
              </article>
            ))}
          </div>
        </section>

        <aside className="modern-meta">
          <div className="modern-scoreboard">
            <h3 className="section-title">Scoreboard snapshots</h3>
            <div className="scoreboard-grid">
              <div className="scoreboard-card flash-highlight">
                <a href="https://youtu.be/J9oVQ43j22g?si=j5oXtSCBKnxXFSfs" target="_blank" rel="noreferrer">
                  <img src={bluescuticrash} alt="Blue Scuti crash screen" />
                </a>
                <p className="scoreboard-caption">Blue Scuti pushing to crash the game</p>
              </div>
              <div className="scoreboard-card flash-highlight delay">
                <a href="https://youtu.be/fXhbti5SneE?si=8BXCx69xJt9shNrv" target="_blank" rel="noreferrer">
                  <img src={dogrebirth} alt="Dog leaderboard screenshot" />
                </a>
                <p className="scoreboard-caption">Dog rebirth run with top leaderboard pacing</p>
              </div>
            </div>
          </div>

          <div className="modern-overview">
            <h3 className="section-title">Overview of the modern scene</h3>
            <ul className="ctwc-list">
              {modernOverview.map((point) => (
                <li key={point}>{point}</li>
              ))}
            </ul>
          </div>
        </aside>
      </main>

      <section className="modern-clips">
        <div className="modern-clips-header">
          <p className="timeline-label">Modern player highlight clips</p>
          <h2 className="timeline-title">Rolling era essentials</h2>
        </div>
        <div className="modern-clip-row">
          {modernClips.map((clip) => (
            <article className="clip-card is-visible" key={clip.title}>
              <h3 className="clip-title">{clip.title}</h3>
              <a className="clip-link" href={clip.url} target="_blank" rel="noreferrer">
                Watch on YouTube
              </a>
            </article>
          ))}
        </div>
      </section>

      <div className="history-nav">
        <button className="nav-button ghost" onClick={onBack}>
          {'<'} Back
        </button>
        <button className="nav-button ghost" onClick={onMenu}>
          Return to Menu
        </button>
      </div>
    </div>
  )
}

export default HistoryScreenFive
