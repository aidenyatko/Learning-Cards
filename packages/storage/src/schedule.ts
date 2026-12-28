import { createEmptyCard, fsrs, Rating, type Card } from 'ts-fsrs'

export type Answer = 'again' | 'good'
export const algorithm = 'ts-fsrs@6.0.1'
const scheduler = fsrs({ enable_fuzz: false, request_retention: 0.9 })
const parameters = JSON.stringify(scheduler.parameters)

export interface Memory {
  due_at: number
  state_json: string
  parameters_json: string
  algorithm_version: string
}

function restore(memory: Memory, now: number): Card {
  if (memory.algorithm_version !== algorithm || memory.parameters_json !== parameters) {
    throw new Error('Unsupported schedule')
  }
  const card: Card = JSON.parse(memory.state_json)
  const due = new Date(card.due)
  const last = card.last_review && new Date(card.last_review)
  if (due.getTime() !== memory.due_at || !last || !(last.getTime() <= now) ||
      ![1, 2, 3].includes(card.state) ||
      !(Number.isFinite(card.stability) && card.stability > 0) ||
      !(Number.isFinite(card.difficulty) && card.difficulty >= 1 && card.difficulty <= 10) ||
      ![card.reps, card.lapses, card.learning_steps, card.scheduled_days]
        .every(value => Number.isSafeInteger(value) && value >= 0)) {
    throw new Error('Invalid schedule')
  }
  return { ...card, due, last_review: last }
}

export function schedule(previous: Memory | null, answer: Answer, now: number): Memory {
  if (answer !== 'again' && answer !== 'good') throw new Error('Invalid rating')
  const at = new Date(now)
  const card = previous ? restore(previous, now) : createEmptyCard(at)
  const rating = answer === 'again' ? Rating.Again : Rating.Good
  const next = scheduler.repeat(card, at)[rating].card
  const due = next.due.getTime()
  if (!(due > now)) throw new Error('Invalid due date')
  return {
    due_at: due,
    state_json: JSON.stringify(next),
    parameters_json: parameters,
    algorithm_version: algorithm
  }
}
