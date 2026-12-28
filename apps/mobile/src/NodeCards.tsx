import { CardValidationError, type Card, type CardInput } from '@learning-cards/storage/src/cards'
import type { openLibrary } from '@learning-cards/storage/src/library'
import { useFocusEffect } from 'expo-router'
import { useCallback, useRef, useState } from 'react'
import { BackHandler, Keyboard, Pressable, Text, TextInput, View } from 'react-native'
import { Action, Page, useAppearance } from './ui'

type Library = ReturnType<typeof openLibrary>
type Node = { id: string; path: string }

function Link({ label, press }: { label: string; press: () => void }) {
  const { colors } = useAppearance()
  return (
    <Pressable accessibilityRole="button" onPress={press} style={{ minHeight: 48, justifyContent: 'center' }}>
      <Text style={{ fontSize: 16, color: colors.primary, fontWeight: '600' }}>{label}</Text>
    </Pressable>
  )
}

function read(library: Library, node: Node) {
  try {
    return library.listCards(node.id).filter(card => card.type === 'flashcard')
  } catch {
    return null
  }
}

export function NodeCards({ library, node, exit }: { library: Library; node: Node; exit: () => void }) {
  const { colors } = useAppearance()
  const [rows, setRows] = useState(() => read(library, node))
  const [screen, setScreen] = useState<'list' | 'new' | Card>('list')
  const back = useCallback(() => {
    Keyboard.dismiss()
    if (screen === 'list') exit()
    else setScreen('list')
    return true
  }, [screen, exit])

  useFocusEffect(useCallback(() => {
    const listener = BackHandler.addEventListener('hardwareBackPress', back)
    return () => listener.remove()
  }, [back]))

  const text = { color: colors.text, fontSize: 16, lineHeight: 24 }
  const secondary = { color: colors.secondary, fontSize: 16 }
  const panel = { backgroundColor: colors.card, borderColor: colors.border, borderWidth: 1, borderRadius: 12, padding: 16, gap: 8 }
  const path = <Text style={secondary}>{node.path}</Text>

  if (screen === 'new') return (
    <Page key="new" title="Новая карточка">
      {path}
      <Editor cancel={back} save={input => {
        library.createCard(node.id, input)
        setRows(read(library, node))
        back()
      }} />
    </Page>
  )

  if (screen !== 'list') return (
    <Page key="detail" title="Карточка">
      <Link label="‹ К карточкам" press={back} />
      {path}
      <View style={panel}>
        <Text style={secondary}>Вопрос</Text>
        <Text selectable style={text}>{screen.term}</Text>
      </View>
      <View style={panel}>
        <Text style={secondary}>Ответ</Text>
        <Text selectable style={text}>{screen.answer}</Text>
        {!!screen.explanation && <>
          <Text style={secondary}>Объяснение</Text>
          <Text selectable style={text}>{screen.explanation}</Text>
        </>}
      </View>
    </Page>
  )

  return (
    <Page key="list" title="Карточки">
      <Link label="‹ К категориям" press={back} />
      {path}
      {rows ? <>
        <Action label="Создать карточку" onPress={() => setScreen('new')} />
        {!rows.length && <Text style={secondary}>Карточек пока нет</Text>}
        {rows.map(card => (
          <Pressable key={card.id} accessibilityRole="button" onPress={() => setScreen(card)} style={panel}>
            <Text numberOfLines={3} style={text}>{card.term}</Text>
          </Pressable>
        ))}
      </> : <>
        <Text style={text}>Не удалось загрузить карточки.</Text>
        <Action label="Повторить" onPress={() => setRows(read(library, node))} />
      </>}
    </Page>
  )
}

const errors = {
  term: 'Введите термин или вопрос.',
  answer: 'Введите правильный ответ.',
  explanation: 'Проверьте текст объяснения.',
  storage: 'Не удалось сохранить. Попробуйте ещё раз.'
}

function Editor({ save, cancel }: { save: (input: CardInput) => void; cancel: () => void }) {
  const { colors } = useAppearance()
  const [values, setValues] = useState({ term: '', answer: '', explanation: '' })
  const [error, setError] = useState<keyof typeof errors | null>(null)
  const locked = useRef(false)
  const fields = useRef<Partial<Record<keyof typeof values, { focus(): void } | null>>>({})
  const text = { color: colors.text, fontSize: 16 }

  function submit() {
    if (locked.current) return
    locked.current = true
    const { term, answer, explanation } = values
    try {
      save({ type: 'flashcard', term, answer, explanation: explanation || null, wrong: [] })
    } catch (cause) {
      locked.current = false
      const reason = cause instanceof CardValidationError ? cause.field : 'storage'
      if (reason === 'term' || reason === 'answer' || reason === 'explanation') {
        setError(reason)
        fields.current[reason]?.focus()
      } else {
        setError('storage')
      }
    }
  }

  function warning(key: keyof typeof errors) {
    return error === key && <Text accessibilityLiveRegion="assertive" style={[text, { fontWeight: '600' }]}>{errors[key]}</Text>
  }

  function field(key: keyof typeof values, label: string) {
    return (
      <View key={key} style={{ gap: 8 }}>
        <Text style={text}>{label}</Text>
        <TextInput multiline accessibilityLabel={label} value={values[key]}
          ref={input => { fields.current[key] = input }}
          onChangeText={value => {
            setValues(previous => ({ ...previous, [key]: value }))
            if (error === key) setError(null)
          }}
          style={[text, { borderWidth: 1, borderColor: colors.primary, backgroundColor: colors.card,
            minHeight: 56, borderRadius: 12, padding: 12, textAlignVertical: 'top' }]} />
        {warning(key)}
      </View>
    )
  }

  return (
    <>
      {field('term', 'Вопрос')}
      {field('answer', 'Ответ')}
      {field('explanation', 'Объяснение (необязательно)')}
      {warning('storage')}
      <Action label="Сохранить" onPress={submit} />
      <Link label="Отмена" press={cancel} />
    </>
  )
}
