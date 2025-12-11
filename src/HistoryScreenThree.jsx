import './HistoryScreen.css'
import nwcCart from './assets/worldchampionshipcartridge.png'
import nwcPoster from './assets/worldchampionshipposter.png'

function HistoryScreenThree({ onBack, onNext }) {
  return (
    <div className="history-screen">
      <div className="history-grid-overlay" aria-hidden="true" />
      <div className="history-glow history-glow-left" aria-hidden="true" />
      <div className="history-glow history-glow-right" aria-hidden="true" />

      <header className="history-header">
        <div className="history-tag">History</div>
        <h1 className="history-title">Early NES Tetris Tournament History</h1>
        <p className="history-subtitle">
          From the 1990 Nintendo World Championships to the first recognized Tetris champions.
        </p>
      </header>

      <main className="history-content two-col history-tournament">
        <section className="history-story">
          <div className="story-title-row">
            <span className="story-year">1990</span>
            <span className="story-location">Nintendo World Championships</span>
          </div>
          <h2 className="section-title">Nintendo World Championships 1990 (NWC 1990)</h2>
          <p>
            The first major NES Tetris tournament happened during the Nintendo World Championships
            1990, a massive competition held across 29 U.S. cities. Players faced a tri-game
            cartridge with Super Mario Bros., Rad Racer, and Tetris as the final scoring game. Tetris
            determined the winner thanks to its rapid scoring potential. The finals took place at
            Universal Studios Hollywood.
          </p>

          <h2 className="section-title">Why Tetris was used</h2>
          <ul className="history-list">
            <li>Scaled difficulty quickly to separate skill tiers.</li>
            <li>Rewarded planning and fast reactions in equal measure.</li>
            <li>Made it easy to identify top-tier players at a glance.</li>
          </ul>

          <h2 className="section-title">Notable early players</h2>
          <div className="player-card">
            <div className="player-name">Thor Aackerlund</div>
            <p>
              Widely recognized as the first Tetris champion after winning NWC 1990. Known for fast
              play, early rapid tapping, and scoring high enough in Tetris to secure the title.
              Became Nintendo’s “Power Player” spokesperson and is often considered the first esports
              celebrity tied to NES Tetris.
            </p>
          </div>
          <div className="player-card">
            <div className="player-name">Jeff Hansen</div>
            <p>
              Won the 11-and-under category at NWC 1990. Though less tied to Tetris than Thor, he
              stood out as a young finalist during the tournament.
            </p>
          </div>

          <h2 className="section-title">After NWC</h2>
          <p>
            Following 1990, official NES Tetris tournaments disappeared for years, but informal
            competitions and local score-chasing never stopped. Players compared scores in magazines
            like Nintendo Power and at local clubs, keeping the scene alive underground until the
            2000s.
          </p>

          <h2 className="section-title">Legacy</h2>
          <p>
            NWC 1990 proved NES Tetris was pure skill and thrilling to watch. It inspired future
            competitors and set the stage for modern tournaments like the Classic Tetris World
            Championship (CTWC). Thor’s speed and tapping techniques foreshadowed modern competitive
            play decades later.
          </p>
        </section>

        <section className="poster-grid">
          <div className="poster-card slide-in-left">
            <img src={nwcCart} alt="Nintendo World Championships 1990 tri-game cartridge" loading="lazy" />
            <div className="poster-caption">The NWC 1990 cartridge—Tetris was the decisive game.</div>
          </div>
          <div className="poster-card slide-in-right">
            <img src={nwcPoster} alt="Nintendo World Championships 1990 promotional poster" loading="lazy" />
            <div className="poster-caption">Tournament poster from the 29-city competition.</div>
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

export default HistoryScreenThree
