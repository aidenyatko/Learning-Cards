const assert = require('node:assert/strict')
const { test } = require('node:test')
const { parseTime, clockTime, secondsLeft } = require('../src/programTime.ts')

test('an expired submission never claims that the last answer was saved', () => {
  const { completionMessage } = require('../src/programTime.ts')
  assert.match(completionMessage(false), /не сохранён/)
  assert.match(completionMessage(true), /Все ответы сохранены/)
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
