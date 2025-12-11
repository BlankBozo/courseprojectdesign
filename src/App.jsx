import { useEffect, useState } from 'react'
import Home from './Home'
import HistoryScreenOne from './HistoryScreenOne'
import HistoryScreenTwo from './HistoryScreenTwo'
import HistoryScreenThree from './HistoryScreenThree'
import HistoryScreenFour from './HistoryScreenFour'
import HistoryScreenFive from './HistoryScreenFive'
import TutorialMenu from './TutorialMenu'
import {
  BasicsLesson,
  StackingLesson,
  ScoringLesson,
  TechniquesHub,
  TechniquesDAS,
  TechniquesHypertap,
  TechniquesRolling,
  PracticeStage,
  SummaryScreen,
} from './TutorialScreens'
import './App.css'

function App() {
  const [screen, setScreen] = useState('home')

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'auto' })
  }, [screen])

  if (screen === 'history1') {
    return (
      <HistoryScreenOne
        onBack={() => setScreen('home')}
        onNext={() => setScreen('history2')}
      />
    )
  }

  if (screen === 'history2') {
    return (
      <HistoryScreenTwo
        onBack={() => setScreen('history1')}
        onNext={() => setScreen('history3')}
      />
    )
  }

  if (screen === 'history3') {
    return (
      <HistoryScreenThree
        onBack={() => setScreen('history2')}
        onNext={() => setScreen('history4')}
      />
    )
  }

  if (screen === 'history4') {
    return (
      <HistoryScreenFour
        onBack={() => setScreen('history3')}
        onNext={() => setScreen('history5')}
      />
    )
  }

  if (screen === 'history5') {
    return (
      <HistoryScreenFive
        onBack={() => setScreen('history4')}
        onMenu={() => setScreen('home')}
      />
    )
  }

  if (screen === 'tutorial') {
    return (
      <TutorialMenu
        onNavigate={(key) => {
          if (key === 'home') setScreen('home')
          else setScreen(key)
        }}
        onBack={() => setScreen('home')}
      />
    )
  }

  if (screen === 'basics') {
    return (
      <BasicsLesson
        onBack={() => setScreen('tutorial')}
        onNext={() => setScreen('stacking')}
        onHub={() => setScreen('tutorial')}
      />
    )
  }

  if (screen === 'stacking') {
    return (
      <StackingLesson
        onBack={() => setScreen('basics')}
        onNext={() => setScreen('scoring')}
        onHub={() => setScreen('tutorial')}
      />
    )
  }

  if (screen === 'scoring') {
    return (
      <ScoringLesson
        onBack={() => setScreen('stacking')}
        onNext={() => setScreen('techniques')}
        onHub={() => setScreen('tutorial')}
      />
    )
  }

  if (screen === 'techniques') {
    return (
      <TechniquesHub
        onBack={() => setScreen('scoring')}
        onNext={() => setScreen('practice')}
        onOpenDAS={() => setScreen('das')}
        onOpenHypertap={() => setScreen('hypertap')}
        onOpenRolling={() => setScreen('rolling')}
        onHub={() => setScreen('tutorial')}
      />
    )
  }

  if (screen === 'das') {
    return (
      <TechniquesDAS
        onBack={() => setScreen('techniques')}
        onHub={() => setScreen('tutorial')}
      />
    )
  }

  if (screen === 'hypertap') {
    return (
      <TechniquesHypertap
        onBack={() => setScreen('techniques')}
        onHub={() => setScreen('tutorial')}
      />
    )
  }

  if (screen === 'rolling') {
    return (
      <TechniquesRolling
        onBack={() => setScreen('techniques')}
        onHub={() => setScreen('tutorial')}
      />
    )
  }

  if (screen === 'practice') {
    return <PracticeStage onBack={() => setScreen('techniques')} onNext={() => setScreen('summary')} onHub={() => setScreen('tutorial')} />
  }

  if (screen === 'summary') {
    return (
      <SummaryScreen
        onRestart={() => setScreen('tutorial')}
        onHome={() => setScreen('home')}
      />
    )
  }

  return (
    <Home
      onHistory={() => setScreen('history1')}
      onTutorial={() => setScreen('tutorial')}
    />
  )
}

export default App
