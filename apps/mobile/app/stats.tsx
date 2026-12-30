import { useFocusEffect } from 'expo-router'
import { useCallback, useContext, useState } from 'react'
import { StyleSheet, Text, View } from 'react-native'
import { LibraryContext } from '../src/library'
import { Action, EmptyState, Page, useAppearance } from '../src/ui'

function dateLabel(start: number) {
  const date = new Date(start)
  return [date.getDate(), date.getMonth() + 1].map(n => String(n).padStart(2, '0')).join('.')
}

export default function Statistics() {
  const library = useContext(LibraryContext)
  if (!library) throw new Error('Missing library provider')
  const { colors, tr } = useAppearance()
  const [data, setData] = useState<ReturnType<typeof library.study.statistics> | null>()
  const refresh = useCallback(() => {
    try {
      setData(library.study.statistics())
    } catch {
      setData(null)
    }
  }, [library])
  useFocusEffect(refresh)
  const heading = [styles.heading, { color: colors.text }]
  const copy = [styles.copy, { color: colors.secondary }]
  const card = [styles.card, { backgroundColor: colors.card, borderColor: colors.border }]
  if (!data?.attempts) return (
    <Page title={tr('Статистика')} branded>
      {data === null ? <EmptyState icon="stats" title={tr('Не удалось загрузить статистику')}
        description={tr('Повторите попытку.')}>
        <Action label={tr('Обновить')} onPress={refresh} />
      </EmptyState> : data && <EmptyState icon="stats" title={tr('Пока нет повторений')}
        description={tr('После первого занятия здесь появятся результаты повторений.')} />}
    </Page>
  )
  const first = data.days[0]
  const last = data.days[27]
  const active = data.days.filter(day => day.attempts > 0)
  return (
    <Page title={tr('Статистика')} branded>
      <View style={card}>
        <Text accessibilityRole="header" style={heading}>{tr('За всё время')}</Text>
        <Text style={copy}>{tr('Изучено карточек ·')} {data.learned}</Text>
        <Text style={copy}>{tr('К повторению сейчас ·')} {data.due}</Text>
        <Text style={copy}>{tr('Помню ·')} {data.correct} {tr('из')} {data.attempts} ({Math.round(data.correct * 100 / data.attempts)}%)</Text>
        <Text style={copy}>{tr('Тренировки учитываются в ответах и активности, но не меняют сроки повторения.')}</Text>
      </View>
      <View style={card}>
        <Text accessibilityRole="header" style={heading}>{tr('Сложные темы')}</Text>
        {data.difficult.length === 0 && <Text style={copy}>{tr('Пока нет ошибок.')}</Text>}
        {data.difficult.map(topic => (
          <Text key={topic.id} style={copy}>{topic.name} {tr('· ошибок')} {topic.errors}</Text>
        ))}
      </View>
      <View style={card}>
        <Text accessibilityRole="header" style={heading}>{tr('Активность')}</Text>
        <Text style={copy}>{first && last && `${dateLabel(first.start)} – ${dateLabel(last.start)} · `}{tr('дней с занятиями')} {active.length} {tr('из 28')}</Text>
        {[0, 7, 14, 21].map(offset => (
          <View key={offset} style={styles.row}>
            {data.days.slice(offset, offset + 7).map(day => (
              <View key={day.start} accessible accessibilityLabel={`${dateLabel(day.start)}, ${tr('ответов')} ${day.attempts}`}
                style={[styles.day, { backgroundColor: day.attempts ? colors.primary : colors.background }]}>
                <Text style={{ color: day.attempts ? colors.onPrimary : colors.secondary }}>
                  {new Date(day.start).getDate()}
                </Text>
              </View>
            ))}
          </View>
        ))}
        {active.length > 0 && <Text style={copy}>{tr('Ответы по дням ·')} {active.map(day =>
          `${dateLabel(day.start)} — ${day.attempts}`).join(', ')}</Text>}
      </View>
    </Page>
  )
}

const styles = StyleSheet.create({
  card: { padding: 16, borderWidth: 1, borderRadius: 12, gap: 8 },
  heading: { fontSize: 20, fontWeight: '600' },
  copy: { fontSize: 16, lineHeight: 24 },
  row: { flexDirection: 'row', gap: 4 },
  day: { flex: 1, minHeight: 32, alignItems: 'center', justifyContent: 'center', borderRadius: 8 }
})
