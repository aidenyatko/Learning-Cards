export function finishMessage({ completed, total }: { completed: number, total: number }) {
  return `Отвечено ${completed} из ${total}`
}

export function completionMessage(saved: boolean) {
  return saved ? 'Занятие завершено. Все ответы сохранены.' : 'Время занятия истекло. Последний ответ не сохранён.'
}

export function parseTime(value: string) {
  if (!/^([01]\d|2[0-3]):[0-5]\d$/.test(value)) return null
  return Number(value.slice(0, 2)) * 60 + Number(value.slice(3))
}

export function clockTime(minutes: number) {
  return [Math.floor(minutes / 60), minutes % 60].map(n => String(n).padStart(2, '0')).join(':')
}

export function secondsLeft(deadline: number, now: number) {
  return Math.max(0, Math.ceil((deadline - now) / 1000))
}
