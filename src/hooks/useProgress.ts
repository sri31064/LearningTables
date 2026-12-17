import { useCallback, useEffect, useState } from 'react'
import {
  loadProgress,
  recordAnswer,
  recordChallengeResult,
  recordPracticeRound,
  saveProgress,
} from '@/lib/progress'
import type { ChallengeLevelId, Progress, Question } from '@/types'

export interface ProgressApi {
  progress: Progress
  addAnswer: (question: Question, correct: boolean) => void
  finishPracticeRound: () => void
  saveChallengeResult: (levelId: ChallengeLevelId, score: number, bestStreak: number) => void
}

export function useProgress(): ProgressApi {
  const [progress, setProgress] = useState<Progress>(() => loadProgress())

  useEffect(() => {
    saveProgress(progress)
  }, [progress])

  const addAnswer = useCallback((question: Question, correct: boolean) => {
    setProgress((current) => recordAnswer(current, question, correct))
  }, [])

  const finishPracticeRound = useCallback(() => {
    setProgress((current) => recordPracticeRound(current))
  }, [])

  const saveChallengeResult = useCallback(
    (levelId: ChallengeLevelId, score: number, bestStreak: number) => {
      setProgress((current) => recordChallengeResult(current, levelId, score, bestStreak))
    },
    [],
  )

  return { progress, addAnswer, finishPracticeRound, saveChallengeResult }
}
