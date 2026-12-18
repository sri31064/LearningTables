import { useCallback, useEffect, useState } from 'react'
import {
  createChildProgress,
  getActiveProfile,
  listProfiles,
  loadProfilesStore,
  recordAnswer,
  recordChallengeResult,
  recordPracticeRound,
  saveProfilesStore,
  upsertProfile,
} from '@/lib/progress'
import type { ChallengeLevelId, Progress, Question } from '@/types'

export interface ProgressApi {
  progress: Progress
  profiles: Progress[]
  addAnswer: (question: Question, correct: boolean) => void
  finishPracticeRound: () => void
  saveChallengeResult: (
    levelId: ChallengeLevelId,
    score: number,
    bestStreak: number,
    correct: number,
    answered: number,
  ) => void
  selectChild: (name: string) => void
}

export function useProgress(): ProgressApi {
  const [store, setStore] = useState(() => loadProfilesStore())

  useEffect(() => {
    saveProfilesStore(store)
  }, [store])

  const progress = getActiveProfile(store)

  const updateActive = useCallback((updater: (current: Progress) => Progress) => {
    setStore((currentStore) => {
      const current = getActiveProfile(currentStore)
      const updated = updater(current)
      return upsertProfile(currentStore, updated)
    })
  }, [])

  const addAnswer = useCallback((question: Question, correct: boolean) => {
    updateActive((current) => recordAnswer(current, question, correct))
  }, [updateActive])

  const finishPracticeRound = useCallback(() => {
    updateActive((current) => recordPracticeRound(current))
  }, [updateActive])

  const saveChallengeResult = useCallback(
    (
      levelId: ChallengeLevelId,
      score: number,
      bestStreak: number,
      correct: number,
      answered: number,
    ) => {
      updateActive((current) =>
        recordChallengeResult(current, levelId, score, bestStreak, correct, answered),
      )
    },
    [updateActive],
  )

  const selectChild = useCallback((name: string) => {
    const nextName = name.trim().slice(0, 40)
    setStore((currentStore) => {
      const profiles = { ...currentStore.profiles }
      // Ensure current profile is persisted before switching.
      const current = getActiveProfile(currentStore)
      profiles[current.childName] = current

      const existing = profiles[nextName]
      if (existing) {
        return { ...currentStore, activeChildName: nextName, profiles }
      }
      const created = createChildProgress(nextName)
      profiles[nextName] = created
      return { ...currentStore, activeChildName: nextName, profiles }
    })
  }, [])

  return {
    progress,
    profiles: listProfiles(store),
    addAnswer,
    finishPracticeRound,
    saveChallengeResult,
    selectChild,
  }
}
