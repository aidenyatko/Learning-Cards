export const choices = [
  { id: 'system', label: 'Как в системе' },
  { id: 'light', label: 'Светлая' },
  { id: 'dark', label: 'Тёмная' }
] as const
export type Preference = typeof choices[number]['id']

export function readPreference(value: string | null): Preference {
  return choices.find(choice => choice.id === value)?.id ?? 'system'
}

export function resolveTheme(preference: Preference, system: string | null | undefined) {
  return preference === 'system' ? (system === 'dark' ? 'dark' : 'light') : preference
}

export const palette = {
  light: {
    background: '#F8FAFC', card: '#FFFFFF', text: '#172033', primary: '#17499B',
    onPrimary: '#FFFFFF', secondary: '#536177', border: '#DDE5F0', tint: '#E9F0FC'
  },
  dark: {
    background: '#101318', card: '#1B2029', text: '#F1F5F9', primary: '#93BBFF',
    onPrimary: '#102A52', secondary: '#B2BFD1', border: '#343E4E', tint: '#223758'
  }
}
