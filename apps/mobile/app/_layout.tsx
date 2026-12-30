import { resolveLanguage, translate, type Language, type Message } from '../src/locale'
import { migrate } from '@learning-cards/storage/src/migrate'
import { openLibrary } from '@learning-cards/storage/src/library'
import { LibraryContext, ReloadContext, newId } from '../src/library'
import { DarkTheme, DefaultTheme, ThemeProvider, useRouter } from 'expo-router'
import { listenLessons } from '../src/reminders'
import { Tabs } from 'expo-router/js-tabs'
import { openDatabaseSync } from 'expo-sqlite'
import Storage from 'expo-sqlite/kv-store'
import { useCallback, useContext, useEffect, useState } from 'react'
import { StatusBar, Text, useColorScheme } from 'react-native'
import { SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context'
import migrations from '../migrations.json'
import { Icon } from '../src/icons'
import { appName, BrandLogo } from '../src/brand'
import { palette, type Preference, readPreference, resolveTheme } from '../src/theme'
import { Action, AppearanceContext, useAppearance } from '../src/ui'

function Navigation() {
  const library = useContext(LibraryContext)
  const router = useRouter()
  const { colors, tr, language } = useAppearance()
  useEffect(() => {
    if (library) return listenLessons(library, language, id => router.navigate({
      pathname: '/', params: { lesson: id, lessonTap: String(Date.now()) }
    }))
  }, [library, router, language])
  const tabs = [
    ['index', tr('Главная')],
    ['library', tr('Библиотека')],
    ['stats', tr('Статистика')],
    ['settings', tr('Настройки')]
  ] as const
  const insets = useSafeAreaInsets()
  return (
    <Tabs backBehavior="history" screenOptions={{
      headerShown: false,
      tabBarLabelPosition: 'below-icon',
      tabBarStyle: { height: 64 + insets.bottom, paddingTop: 6, paddingBottom: 6 + insets.bottom },
      tabBarActiveTintColor: colors.primary,
      tabBarInactiveTintColor: colors.secondary
    }}>
      {tabs.map(([name, title]) => (
        <Tabs.Screen key={name} name={name} options={{
          title,
          tabBarAccessibilityLabel: title,
          tabBarLabel: ({ color, focused }) => (
            <Text numberOfLines={1} adjustsFontSizeToFit
              style={{ fontSize: 12, color, fontWeight: focused ? '600' : '400' }}>{title}</Text>
          ),
          tabBarIcon: ({ focused }) => <Icon name={name} color={focused ? colors.primary : colors.secondary} />
        }} />
      ))}
    </Tabs>
  )
}

// A navigation reset or React remount within the same runtime is not a cold launch.
let recovered = false
let startupShown = false

function DatabaseGate() {
  const { colors, tr } = useAppearance()
  const [status, setStatus] = useState<'opening' | 'failed' | ReturnType<typeof openLibrary>>('opening')
  const [attempt, setAttempt] = useState(0)
  const [revision, setRevision] = useState(0)
  const [minimumElapsed, setMinimumElapsed] = useState(startupShown)
  useEffect(() => {
    if (startupShown) return
    const timer = setTimeout(() => {
      startupShown = true
      setMinimumElapsed(true)
    }, 1500)
    return () => clearTimeout(timer)
  }, [])
  useEffect(() => {
    let db: ReturnType<typeof openDatabaseSync> | undefined
    const timer = setTimeout(() => {
      try {
        const connection = openDatabaseSync('learning-cards.db', { useNewConnection: true })
        db = connection
        migrate(connection, file => migrations[file])
        const library = openLibrary(connection, () => newId(connection))
        if (!recovered) {
          library.study.recover()
          recovered = true
        }
        setStatus(library)
      } catch {
        setStatus('failed')
      }
    }, 0)
    return () => {
      clearTimeout(timer)
      db?.closeSync()
    }
  }, [attempt])

  if (!minimumElapsed || status === 'opening') return (
    <SafeAreaView style={{ flex: 1, padding: 16, gap: 12, justifyContent: 'center',
      alignItems: 'center', backgroundColor: colors.background }}>
      <BrandLogo size={112} />
      <Text accessibilityRole="header" style={{ fontSize: 28, fontWeight: '700', color: colors.text,
        textAlign: 'center' }}>{appName}</Text>
      <Text style={{ fontSize: 16, color: colors.secondary }}>by Aidenyatko</Text>
    </SafeAreaView>
  )
  if (typeof status === 'object') return <LibraryContext.Provider value={status}>
    <ReloadContext.Provider value={() => setRevision(n => n + 1)}>
      <Navigation key={revision} />
    </ReloadContext.Provider>
  </LibraryContext.Provider>
  return (
    <SafeAreaView style={{ flex: 1, padding: 16, gap: 16, justifyContent: 'center', backgroundColor: colors.background }}>
      <Text accessibilityLiveRegion="polite" style={{ fontSize: 16, color: colors.text, textAlign: 'center' }}>
        {tr('Не удалось открыть локальную базу данных')}
      </Text>
      {status === 'failed' && <Action label={tr('Повторить')} onPress={() => {
        setStatus('opening')
        setAttempt(value => value + 1)
      }} />}
    </SafeAreaView>
  )
}

function loadTheme(): { preference: Preference; error: Message | null } {
  try {
    return { preference: readPreference(Storage.getItemSync('theme')), error: null }
  } catch {
    return { preference: 'system', error: 'Не удалось прочитать настройку темы.' }
  }
}

export default function RootLayout() {
  const [{ preference, error }, setTheme] = useState(loadTheme)
  const [language, setLanguage] = useState(() => {
    try {
      return resolveLanguage(Storage.getItemSync('language'), Intl.DateTimeFormat().resolvedOptions().locale)
    } catch { return 'en' as const }
  })
  const tr = useCallback((key: Message) => translate(language, key), [language])
  function changeLanguage(value: Language) {
    try {
      Storage.setItemSync('language', value)
      setLanguage(value)
      setTheme({ preference, error: null })
    } catch { setTheme({ preference, error: 'Не удалось сохранить язык.' }) }
  }
  const mode = resolveTheme(preference, useColorScheme())
  const colors = palette[mode]
  const base = mode === 'dark' ? DarkTheme : DefaultTheme
  function save(value: Preference) {
    try {
      Storage.setItemSync('theme', value)
      setTheme({ preference: value, error: null })
    } catch {
      setTheme({ preference, error: 'Не удалось сохранить тему. Попробуйте ещё раз.' })
    }
  }
  return (
    <AppearanceContext.Provider value={{ colors, preference, save, error: error && tr(error), language, changeLanguage, tr }}>
      <ThemeProvider value={{ ...base, colors: { ...base.colors, ...colors } }}>
        <StatusBar barStyle={mode === 'dark' ? 'light-content' : 'dark-content'} />
        <DatabaseGate />
      </ThemeProvider>
    </AppearanceContext.Provider>
  )
}
