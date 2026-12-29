import type { Program } from '@learning-cards/storage/src/programs'

export function reminderPlan(programs: Program[], consent: string[]) {
  return programs.filter(p => p.active && p.reminder && consent.includes(p.id))
    .map(({ id, minute, weekdays }) => ({ id, minute, weekdays }))
}

export function resolveTap(programs: Program[], consent: string[], id: string | null) {
  return reminderPlan(programs, consent).some(row => row.id === id) ? id : null
}
