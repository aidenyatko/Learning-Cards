import { createEmptyCard, fsrs, Rating } from 'ts-fsrs'

const now = Date.UTC(2026, 11, 27, 19, 14)
const scheduler = fsrs({ enable_fuzz: false })
const outcomes = scheduler.repeat(createEmptyCard(new Date(now)), new Date(now))
const again = outcomes[Rating.Again].card.due.getTime()
const good = outcomes[Rating.Good].card.due.getTime()

if (!(now < again && again < good)) {
  throw new Error(`Expected now < Again < Good, got ${now}, ${again}, ${good}`)
}
export const dueTimes = { now, again, good }
console.log('FSRS due times (UTC ms)', dueTimes)
