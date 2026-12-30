import type { openLibrary } from '@learning-cards/storage/src/library'
import { requireNativeModule } from 'expo'
import Storage from 'expo-sqlite/kv-store'
import { Alert, PermissionsAndroid, Platform } from 'react-native'
import { reminderPlan, resolveTap } from './reminderPlan'
import { translate, type Language } from './locale'

type Library = ReturnType<typeof openLibrary>
type Native = {
  notificationsAllowed(): boolean
  reminderLanguage(language: Language): void
  syncLessons(plan: string): void
  initialLesson(): string | null
  addListener(name: 'lesson', listener: (data: { id: string }) => void): { remove(): void }
}
const native = () => requireNativeModule<Native>('LocalFiles')
const key = (library: Library) => 'lesson-consent-' + library.profileId

function consent(library: Library): string[] {
  const ids = JSON.parse(Storage.getItemSync(key(library)) ?? '[]')
  return Array.isArray(ids) ? ids.filter(id => typeof id === 'string') : []
}

export function optedIn(library: Library, id: string) {
  try { return consent(library).includes(id) && native().notificationsAllowed() } catch { return false }
}

export async function requestReminders() {
  if (Platform.OS !== 'android') return false
  if (Platform.Version >= 33) {
    await PermissionsAndroid.request(PermissionsAndroid.PERMISSIONS.POST_NOTIFICATIONS)
  }
  return native().notificationsAllowed()
}

export function resetReminders(library: Library) {
  native().syncLessons('[]')
  Storage.setItemSync(key(library), '[]')
}

export function reconcile(library: Library, language: Language, approved?: string) {
  try {
    native().reminderLanguage(language)
    const programs = library.programs.list()
    const prior = consent(library)
    const ids = programs.filter(p => p.reminder && (prior.includes(p.id) || p.id === approved)).map(p => p.id)
    Storage.setItemSync(key(library), JSON.stringify(ids))
    native().syncLessons(JSON.stringify(reminderPlan(programs, ids)))
  } catch {
    Alert.alert(translate(language, 'Не удалось обновить напоминания'),
      translate(language, 'Проверьте расписание после перезапуска приложения.'))
  }
}

export function listenLessons(library: Library, language: Language, open: (id: string) => void) {
  function receive(id: string | null) {
    if (!id) return
    try {
      const valid = resolveTap(library.programs.list(), consent(library), id)
      if (valid) open(valid)
    } catch { Alert.alert(translate(language, 'Не удалось открыть программу')) }
  }
  const listener = native().addListener('lesson', event => receive(event.id))
  receive(native().initialLesson())
  reconcile(library, language)
  return () => listener.remove()
}
