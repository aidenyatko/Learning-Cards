import type { Answer } from '@learning-cards/storage/src/schedule'
import type { Question } from '@learning-cards/storage/src/study'
import { useEffect, useRef, useState } from 'react'
import { secondsLeft } from './programTime'
import { Modal, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native'
import { SafeAreaProvider, SafeAreaView } from 'react-native-safe-area-context'
import { Icon } from './icons'
import { Action, useAppearance } from './ui'

interface Props {
  question: Question
  submit: (question: Question, rating: Answer) => void
  finish: () => void
  close: () => void
}

function Attempt({ question, submit, close, finish }: Props) {
  const { colors, tr } = useAppearance()
  const [revealed, reveal] = useState(false)
  const [retry, setRetry] = useState<Answer | null>(null)
  const locked = useRef(false)
  const index = question.completed + 1
  const [now, setNow] = useState(Date.now)
  const deadline = question.expiresAt
  const left = deadline === null ? null : secondsLeft(deadline, now)
  useEffect(() => {
    if (deadline === null) return
    const tick = () => {
      const time = Date.now()
      setNow(time)
      if (time >= deadline) close()
    }
    const interval = setInterval(tick, 1000)
    return () => clearInterval(interval)
  }, [deadline, close])

  function save(rating: Answer) {
    if (locked.current) return
    locked.current = true
    try {
      submit(question, rating)
    } catch {
      setRetry(rating)
    }
  }

  return (
    <ScrollView contentContainerStyle={styles.page}>
      <View style={styles.header}>
        <Pressable accessibilityRole="button" accessibilityLabel={tr('Назад')} onPress={close} style={styles.back}>
          <Icon name="back" color={colors.text} />
        </Pressable>
        <Text accessibilityRole="header" style={[styles.title, { color: colors.text }]}>{tr('Повторение')}</Text>
        <Text style={[styles.count, { color: colors.secondary }]}>{index} / {question.total}</Text>
      </View>
      {left !== null && <Text style={[styles.copy, { color: colors.secondary }]}>
        {tr('Осталось')} {Math.floor(left / 60)}:{String(left % 60).padStart(2, '0')}
      </Text>}
      <View accessibilityRole="progressbar" accessibilityValue={{ min: 0, max: question.total, now: index }}
        style={{ borderRadius: 4, backgroundColor: colors.border }}>
        <View style={{ height: 8, borderRadius: 4, backgroundColor: colors.primary,
          width: `${100 * index / question.total}%` }} />
      </View>
      <View style={[styles.card, { backgroundColor: colors.card, borderColor: colors.border }]}>
        <Text style={[styles.question, { color: colors.text }]}>{question.term}</Text>
        {revealed && <>
          <View style={{ height: 1, backgroundColor: colors.border }} />
          <Text accessibilityLiveRegion="polite" style={[styles.copy, { color: colors.text }]}>{question.answer}</Text>
          {question.explanation !== null && (
            <Text style={[styles.copy, { color: colors.secondary }]}>{question.explanation}</Text>
          )}
        </>}
      </View>
      {retry ? <>
        <Text accessibilityRole="alert" style={[styles.copy, { color: colors.text }]}>
          {tr('Не удалось подтвердить сохранение. Повторите попытку.')}
        </Text>
        <Action label={tr('Повторить сохранение')} onPress={() => {
          locked.current = false
          save(retry)
        }} />
      </> : revealed ?
        <View style={{ flexDirection: 'row', gap: 12 }}>
          <Pressable accessibilityRole="button" onPress={() => save('again')}
            style={[styles.again, { backgroundColor: colors.tint }]}>
            <Text style={[styles.label, { color: colors.primary }]}>{tr('Не помню')}</Text>
          </Pressable>
          <View style={{ flex: 1, justifyContent: 'center' }}>
            <Action label={tr('Помню')} onPress={() => save('good')} />
          </View>
        </View> :
        <Action label={tr('Показать ответ')} onPress={() => reveal(true)} />}
      <Pressable accessibilityRole="button" onPress={finish}
        style={{ minHeight: 48, justifyContent: 'center', borderRadius: 12, borderWidth: 1, borderColor: colors.border }}>
        <Text style={[styles.label, { color: colors.primary }]}>{tr('Завершить сессию')}</Text>
      </Pressable>
    </ScrollView>
  )
}

export function Study(props: Props) {
  const { colors } = useAppearance()
  return (
    <Modal statusBarTranslucent navigationBarTranslucent onRequestClose={props.close}>
      <SafeAreaProvider>
        <SafeAreaView style={{ flex: 1, backgroundColor: colors.background }}>
          <Attempt key={props.question.attemptId} {...props} />
        </SafeAreaView>
      </SafeAreaProvider>
    </Modal>
  )
}

const styles = StyleSheet.create({
  page: { flexGrow: 1, width: '100%', maxWidth: 600, alignSelf: 'center', padding: 16, paddingBottom: 32, gap: 16 },
  header: { flexDirection: 'row', alignItems: 'center' },
  back: { flex: 1, minWidth: 48, minHeight: 48, justifyContent: 'center' },
  title: { fontWeight: '700', fontSize: 24, textAlign: 'center', flexShrink: 1, maxWidth: '58%' },
  count: { flex: 1, minWidth: 48, fontSize: 16, textAlign: 'right' },
  card: { flexGrow: 1, justifyContent: 'center', minHeight: 240, gap: 20, borderWidth: 1, borderRadius: 12,
    padding: 20, marginTop: 24, marginBottom: 40 },
  question: { textAlign: 'center', fontSize: 28, fontWeight: '700' },
  copy: { textAlign: 'center', fontSize: 16, lineHeight: 24 },
  again: { flex: 1, justifyContent: 'center', minHeight: 48, borderRadius: 12, paddingVertical: 12 },
  label: { textAlign: 'center', fontSize: 16, fontWeight: '600' }
})
