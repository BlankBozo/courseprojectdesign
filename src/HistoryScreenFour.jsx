import { useEffect, useRef } from 'react'
import './HistoryScreen.css'
import ctwcLogo from './assets/Classic_Tetris_World_Championship_logo.svg'
import ctwc2010 from './assets/ctwc2010.jpg'
import ctwc2014 from './assets/ctwc2014.jpg'
import ctwc2016 from './assets/ctwc2016.jpg'
import ctwc2018 from './assets/ctwc2018.jpg'

const timelineMilestones = [
  {
    title: 'Origins of a Revival (2009-2010)',
    body: [
      'Interest in the original 1989 NES Tetris resurfaced among dedicated players and archivists. The documentary Ecstasy of Order: The Tetris Masters gathered high-level players from across the United States.',
      'That gathering highlighted the need for a formal competition to celebrate mastery of classic Tetris. From this movement, the Classic Tetris World Championship (CTWC) emerged.',
    ],
  },
  {
    title: 'The Inaugural Tournament (2010)',
    body: [
      'The first CTWC was held in Los Angeles in 2010, marking the start of organized, skill-based competition for NES Tetris.',
      'Jonas Neubauer won the inaugural title with precision, consistency, and calm under pressure, setting the competitive standard for the years that followed.',
    ],
  },
  {
    title: 'Establishing a Home (2011)',
    body: [
      'In 2011, CTWC moved to the Portland Retro Gaming Expo, gaining a permanent venue with room for larger audiences and improved staging.',
      'Jonas secured his second consecutive championship, beginning what would be known as the Jonas Era.',
    ],
  },
  {
    title: 'Expansion and Refinement (2012-2014)',
    body: ['Participation and sophistication grew as retro gaming communities and online forums sent new challengers.'],
    list: [
      'Increasing numbers of maxout-level performances',
      'Evolving strategies in piece placement and line-clear optimization',
      'Greater global attention as gameplay footage spread online',
      'Players like Harry Hong, Ben Mullen, Alex Kerr, and Buco became early fixtures',
    ],
  },
  {
    title: 'Public Recognition and Growth (2015-2016)',
    body: [
      'Better staging, commentary, and online broadcasts pushed CTWC into wider visibility, turning NES Tetris into a recognized competitive discipline.',
      'Community analysis and shared techniques elevated the skill ceiling and deepened strategic understanding.',
    ],
  },
  {
    title: 'A Champion’s Legacy (2017)',
    body: [
      'Jonas Neubauer achieved his seventh CTWC championship, cementing his status as the most decorated classic Tetris competitor.',
      'His era was defined by consistency, strong transitions, and composure at the fastest speeds, setting a benchmark for future generations.',
    ],
  },
  {
    title: 'A New Generation Emerges (2018)',
    body: [
      'Joseph Saelee, a 16-year-old newcomer, debuted using hypertapping to reach unprecedented speeds.',
      'He defeated multiple former champions, including Jonas, marking a shift toward higher speeds, younger contenders, and evolving techniques.',
    ],
  },
  {
    title: 'The Hypertapping Era Begins (2019)',
    body: [
      'Hypertapping spread widely, enabling deep runs into late-game levels once thought unreachable.',
      '2019 capped the pre-modern CTWC era: foundational competition, legendary champions, and a rapidly advancing meta.',
    ],
  },
]

const clipMoments = [
  {
    title: 'Jonas vs Harry',
    year: '2010',
    description:
      'The first CTWC finals. Jonas wins the inaugural championship, proving NES Tetris can anchor a modern tournament.',
    url: 'https://youtu.be/qIAAmaS9n0Q?si=un6ElltditYaR3hq',
  },
  {
    title: 'Jonas vs Harry',
    year: '2014',
    description:
      'A finals where Jonas is finally challenged for the crown—early proof that the field was widening beyond a single champion.',
    url: 'https://youtu.be/UoZFbdjQwuY?si=rVhHtr_1O19t6Pap',
  },
  {
    title: 'Jonas vs Jeff',
    year: '2016',
    description:
      'This matchup went viral and pushed CTWC into a more mainstream spotlight with commentary and big viewership.',
    url: 'https://youtu.be/DdfRQjb5o9k?si=cEfSRxeVk-Ed2IIQ',
  },
  {
    title: 'Joseph vs Jonas',
    year: '2018',
    description:
      'A generational shift: 16-year-old Joseph Saelee uses hypertapping to defeat Jonas, bringing younger talent and new techniques to the forefront.',
    url: 'https://youtu.be/L_UPHsGR6fM?si=nDa5-Z3B5kd97Yso',
  },
  {
    title: 'Joseph vs GreenTea',
    year: '2019',
    description: 'Features the first ever maxout on the championship stage, showing how hypertapping pushed classic Tetris deeper than ever.',
    url: 'https://youtu.be/5sxMqLjTv6k?si=aFW0n8xH6a69ZqvE',
  },
]

function HistoryScreenFour({ onBack, onNext }) {
  const clipRefs = useRef([])

  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-visible')
          }
        })
      },
      { threshold: 0.4, rootMargin: '0px 0px -10% 0px' }
    )

    clipRefs.current.forEach((card) => {
      if (card) observer.observe(card)
    })

    return () => observer.disconnect()
  }, [])

  return (
    <div className="history-screen">
      <div className="history-grid-overlay" aria-hidden="true" />
      <div className="history-glow history-glow-left" aria-hidden="true" />
      <div className="history-glow history-glow-right" aria-hidden="true" />

      <header className="history-header ctwc-header">
        <div className="ctwc-logo-wrap">
          <img src={ctwcLogo} alt="Classic Tetris World Championship logo" className="ctwc-logo" />
        </div>
        <div>
          <div className="history-tag">History</div>
          <h1 className="history-title">Classic Tetris World Championship</h1>
          <p className="history-subtitle">
            The growth of global classic Tetris competition, from revival to viral finals.
          </p>
        </div>
      </header>

      <main className="history-content ctwc-layout">
        <section className="history-story ctwc-story">
          <div className="story-title-row">
            <span className="story-year">2009-2019</span>
            <span className="story-location">Los Angeles & Portland</span>
          </div>
          <p className="ctwc-lede">
            A documentary gathering sparked CTWC, a new home at Portland Retro Gaming Expo let it flourish, and viral
            finals carried classic Tetris to a global audience.
          </p>
          <div className="ctwc-timeline">
            {timelineMilestones.map((item) => (
              <article className="ctwc-card" key={item.title}>
                <h3 className="section-title">{item.title}</h3>
                {item.body.map((paragraph, idx) => (
                  <p key={`${item.title}-p-${idx}`} className="ctwc-text">
                    {paragraph}
                  </p>
                ))}
                {item.list && (
                  <ul className="ctwc-list">
                    {item.list.map((point, idx) => (
                      <li key={`${item.title}-list-${idx}`}>{point}</li>
                    ))}
                  </ul>
                )}
              </article>
            ))}
          </div>
        </section>

        <aside className="ctwc-meta">
          <div className="ctwc-meta-card">
            <h3 className="section-title">Competition snapshot</h3>
            <p className="ctwc-text">
              CTWC grew from a filmed meetup into a yearly proving ground for new techniques and faster play. Each
              finals match below marks a leap in skill, reach, or visibility.
            </p>
            <div className="ctwc-meta-grid">
              <div className="ctwc-stat">
                <span className="ctwc-stat-label">Founded</span>
                <span className="ctwc-stat-value">2010</span>
              </div>
              <div className="ctwc-stat">
                <span className="ctwc-stat-label">Home</span>
                <span className="ctwc-stat-value">Portland (2011+)</span>
              </div>
              <div className="ctwc-stat">
                <span className="ctwc-stat-label">Champions</span>
                <span className="ctwc-stat-value">Jonas & Joseph</span>
              </div>
              <div className="ctwc-stat">
                <span className="ctwc-stat-label">Meta shift</span>
                <span className="ctwc-stat-value">Hypertap</span>
              </div>
            </div>
          </div>
          <div className="ctwc-note">
            <div className="ctwc-note-grid">
              <div className="ctwc-note-thumb">
                <img src={ctwc2010} alt="CTWC 2010 finals still" className="ctwc-note-img" />
                <span className="ctwc-note-label">CTWC 2010</span>
              </div>
              <div className="ctwc-note-thumb">
                <img src={ctwc2014} alt="CTWC 2014 finals still" className="ctwc-note-img" />
                <span className="ctwc-note-label">CTWC 2014</span>
              </div>
              <div className="ctwc-note-thumb">
                <img src={ctwc2016} alt="CTWC 2016 finals still" className="ctwc-note-img" />
                <span className="ctwc-note-label">CTWC 2016</span>
              </div>
              <div className="ctwc-note-thumb">
                <img src={ctwc2018} alt="CTWC 2018 finals still" className="ctwc-note-img" />
                <span className="ctwc-note-label">CTWC 2018</span>
              </div>
            </div>
          </div>
        </aside>
      </main>

      <section className="ctwc-clips">
        <div className="ctwc-clips-header">
          <div>
            <p className="timeline-label">CTWC Finals Clips</p>
            <h2 className="timeline-title">Defining matches</h2>
          </div>
          <span className="timeline-hint">Scroll horizontally</span>
        </div>
        <div className="ctwc-clip-row">
          {clipMoments.map((clip, index) => (
            <article
              className="clip-card"
              key={`${clip.title}-${clip.year}`}
              ref={(el) => {
                clipRefs.current[index] = el
              }}
            >
              <div className="clip-card-top">
                <span className="clip-year">{clip.year}</span>
                <h3 className="clip-title">{clip.title}</h3>
              </div>
              <p className="clip-text">{clip.description}</p>
              <a className="clip-link" href={clip.url} target="_blank" rel="noreferrer">
                Watch clip
              </a>
            </article>
          ))}
        </div>
      </section>

      <div className="history-nav">
        <button className="nav-button ghost" onClick={onBack}>
          {'<'} Back
        </button>
        <button className="nav-button" onClick={onNext}>
          Next {'>'}
        </button>
      </div>
    </div>
  )
}

export default HistoryScreenFour
