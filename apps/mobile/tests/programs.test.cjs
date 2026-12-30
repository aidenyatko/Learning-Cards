const assert = require('node:assert/strict')
const { test } = require('node:test')
const { parseTime, clockTime, secondsLeft } = require('../src/programTime.ts')
const { translate } = require('../src/locale.ts')
const tr = language => key => translate(language, key)

test('finish reports exactly the committed answer count, including none', () => {
  const { finishMessage } = require('../src/programTime.ts')
  assert.equal(finishMessage({ completed: 15, total: 20 }, tr('ru')), 'Отвечено 15 из 20')
  assert.equal(finishMessage({ completed: 0, total: 5 }, tr('uk')), 'Відповідей 0 з 5')
  assert.equal(finishMessage({ completed: 0, total: 5 }, tr('en')), 'Answered 0 of 5')
})

test('only active local opt-ins schedule alarms and resolve taps', () => {
  const { reminderPlan, resolveTap } = require('../src/reminderPlan.ts')
  const rows = [
    { id: 'a', active: true, reminder: true, weekdays: 31, minute: 540, name: 'Private' },
    { id: 'b', active: false, reminder: true, weekdays: 1, minute: 0 },
    { id: 'c', active: true, reminder: false, weekdays: 2, minute: 60 }
  ]
  assert.deepEqual(reminderPlan(rows, []), [])
  assert.deepEqual(reminderPlan(rows, ['a', 'b', 'c']), [{ id: 'a', weekdays: 31, minute: 540 }])
  assert.equal(resolveTap(rows, ['a'], 'a'), 'a')
  for (const id of ['b', 'c', 'deleted', null]) assert.equal(resolveTap(rows, ['a', 'b', 'c'], id), null)
  assert.equal(resolveTap(rows, [], 'a'), null)
})

test('an expired submission never claims that the last answer was saved', () => {
  const { completionMessage } = require('../src/programTime.ts')
  assert.match(completionMessage(false, tr('ru')), /не сохранён/)
  assert.match(completionMessage(true, tr('ru')), /Все ответы сохранены/)
  assert.match(completionMessage(false, tr('en')), /not saved/)
  assert.match(completionMessage(true, tr('uk')), /відповіді збережено/)
})

test('local time input rejects malformed schedules and preserves midnight', () => {
  for (const bad of ['', '24:00', '12:60', '23:5', '9:00', '01:00 ']) assert.equal(parseTime(bad), null)
  for (const time of ['00:00', '09:05', '23:59']) assert.equal(clockTime(parseTime(time)), time)
})

test('timer rounds up partial seconds and clamps expired sessions', () => {
  assert.equal(secondsLeft(2001, 1000), 2)
  assert.equal(secondsLeft(1000, 1000), 0)
  assert.equal(secondsLeft(1000, 2000), 0)
})
