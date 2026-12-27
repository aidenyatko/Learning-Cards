import { migrate } from '@learning-cards/storage/src/migrate'
import { registerRootComponent } from 'expo'
import { openDatabaseSync } from 'expo-sqlite'
import { useEffect, useState } from 'react'
import { Pressable, StatusBar, StyleSheet, Text } from 'react-native'
import { SafeAreaProvider, SafeAreaView } from 'react-native-safe-area-context'
import migrations from './migrations.json'

const messages = {
  opening: 'Открытие локальной базы данных…',
  ready: 'Локальная база данных готова',
  failed: 'Не удалось открыть локальную базу данных'
}

function App() {
  const [status, setStatus] = useState<keyof typeof messages>('opening')

  useEffect(() => {
    if (status !== 'opening') return
    const timer = setTimeout(() => {
      try {
        const db = openDatabaseSync('learning-cards.db', { useNewConnection: true })
        try {
          migrate(db, file => migrations[file])
        } finally {
          db.closeSync()
        }
        setStatus('ready')
      } catch {
        setStatus('failed')
      }
    }, 0)
    return () => clearTimeout(timer)
  }, [status])

  return (
    <SafeAreaProvider>
      <StatusBar barStyle="dark-content" />
      <SafeAreaView style={styles.screen}>
        <Text accessibilityLiveRegion="polite" style={styles.text}>{messages[status]}</Text>
        {status === 'failed' && (
          <Pressable
            accessibilityRole="button"
            onPress={() => setStatus('opening')}
            style={({ pressed }) => [styles.button, pressed && styles.pressed]}>
            <Text style={styles.label}>Повторить</Text>
          </Pressable>
        )}
      </SafeAreaView>
    </SafeAreaProvider>
  )
}

const styles = StyleSheet.create({
  screen: { flex: 1, justifyContent: 'center', padding: 16, gap: 16, backgroundColor: '#FAFBFD' },
  text: { fontSize: 16, color: '#182333', textAlign: 'center' },
  button: { minHeight: 48, justifyContent: 'center', borderRadius: 12, backgroundColor: '#174997' },
  pressed: { backgroundColor: '#10336E' },
  label: { color: '#FFFFFF', fontSize: 16, fontWeight: '600', textAlign: 'center' }
})

registerRootComponent(App)
