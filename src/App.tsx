import { useEffect } from 'react'
import { Footer, Header, MobileNav } from '@/components/Header'
import { ChallengePage } from '@/pages/ChallengePage'
import { HomePage } from '@/pages/HomePage'
import { LearnPage } from '@/pages/LearnPage'
import { PracticePage } from '@/pages/PracticePage'
import { useProgress } from '@/hooks/useProgress'
import { getTotalStars } from '@/lib/progress'
import { NavigationContext, useHashRouter } from '@/lib/router'

export default function App() {
  const { route, location, navigate } = useHashRouter()
  const { progress, addAnswer, finishPracticeRound, saveChallengeResult } = useProgress()
  const totalStars = getTotalStars(progress)
  const pageKey = `${location.path}:${location.nonce}`

  useEffect(() => {
    document.documentElement.scrollTop = 0
    document.body.scrollTop = 0
  }, [location.path, location.nonce])

  return (
    <NavigationContext.Provider value={navigate}>
      <div className="app-shell">
        <button
          type="button"
          className="skip-link"
          onClick={() => document.getElementById('main-content')?.focus()}
        >
          Skip to content
        </button>

        <Header active={route.name} stars={totalStars} />

        <main
          id="main-content"
          className="app-main"
          tabIndex={-1}
        >
          {route.name === 'home' ? (
            <HomePage key={pageKey} progress={progress} totalStars={totalStars} />
          ) : null}

          {route.name === 'learn' ? (
            <LearnPage key={pageKey} table={route.table} progress={progress} />
          ) : null}

          {route.name === 'practice' ? (
            <PracticePage
              key={pageKey}
              initialFocus={route.focus}
              addAnswer={addAnswer}
              finishPracticeRound={finishPracticeRound}
            />
          ) : null}

          {route.name === 'challenge' ? (
            <ChallengePage
              key={pageKey}
              progress={progress}
              saveChallengeResult={saveChallengeResult}
            />
          ) : null}
        </main>

        <Footer />
        <MobileNav active={route.name} />
      </div>
    </NavigationContext.Provider>
  )
}
