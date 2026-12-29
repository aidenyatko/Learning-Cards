import { CardValidationError, type CardInput } from '@learning-cards/storage/src/cards'
import type { Flashcard, openLibrary } from '@learning-cards/storage/src/library'
import { useFocusEffect } from 'expo-router'
import { useCallback, useRef, useState } from 'react'
import { Alert, BackHandler, Keyboard, Pressable, Text, TextInput, View } from 'react-native'
import { Action, Page, useAppearance } from './ui'

type Library = ReturnType<typeof openLibrary>
export type Topic = { id: string; path: string }

export function Link({ label, press }: { label: string; press: () => void }) {
  const { colors } = useAppearance()
  return (
    <Pressable accessibilityRole="button" onPress={press} style={{ minWidth: 48, minHeight: 48, justifyContent: 'center' }}>
      <Text style={{ fontSize: 16, color: colors.primary, fontWeight: '600' }}>{label}</Text>
    </Pressable>
  )
}

export function confirmAction(title: string, message: string, label: string, perform: () => void) {
  Keyboard.dismiss()
  Alert.alert(title, message, [
    { text: 'Отмена', style: 'cancel' },
    { text: label, onPress: () => {
      try { perform() } catch { Alert.alert('Не удалось выполнить действие', 'Проверьте выбранную тему и повторите попытку.') }
    } }
  ])
}

export function NodeCards({ library, node, topics, initial, create, exit }: {
  library: Library; node: Topic; topics: Topic[]; initial?: Flashcard; create?: boolean; exit: () => void
}) {
  const { colors } = useAppearance()
  const [mode, setMode] = useState<'list' | 'detail' | 'editor' | 'move'>(initial ? 'detail' : create ? 'editor' : 'list')
  const [card, setCard] = useState<Flashcard | null>(initial ?? null)
  const back = useCallback(() => {
    Keyboard.dismiss()
    if ((mode === 'editor' || mode === 'move') && card) setMode('detail')
    else if (mode === 'list' || initial || (create && mode === 'editor')) exit()
    else { setCard(null); setMode('list') }
    return true
  }, [card, mode, exit, initial, create])
  useFocusEffect(useCallback(() => {
    const listener = BackHandler.addEventListener('hardwareBackPress', back)
    return () => listener.remove()
  }, [back]))

  function finish() {
    Keyboard.dismiss()
    if (initial) exit()
    else { setCard(null); setMode('list') }
  }

  const text = { color: colors.text, fontSize: 16, lineHeight: 24 }
  const secondary = { color: colors.secondary, fontSize: 16 }
  const panel = { backgroundColor: colors.card, borderColor: colors.border, borderWidth: 1, borderRadius: 12, padding: 16, gap: 8 }
  const path = <Text style={secondary}>{node.path}</Text>
  if (mode === 'editor') return (
    <Page key="editor" title={card ? 'Изменить карточку' : 'Новая карточка'}>
      {path}
      <Editor card={card} cancel={back} save={(input, tags) => {
        if (card) library.editCard(card.id, input, tags)
        else library.createCard(node.id, input, tags)
        finish()
      }} />
    </Page>
  )

  if (card && mode === 'move') return (
    <Page key="move" title="Перенести карточку">
      <Link label="Отмена" press={back} />
      <Text style={text}>{card.term}</Text>
      {topics.length === 1 && <Text style={secondary}>Сначала создайте другую тему.</Text>}
      {topics.filter(t => t.id !== node.id).map(t =>
        <Link key={t.id} label={t.path} press={() => confirmAction('Перенести карточку?', t.path, 'Перенести', () => {
          library.moveCard(card.id, t.id)
          finish()
        })} />)}
    </Page>
  )

  if (card) return (
    <Page key="detail" title="Карточка">
      <Link label={initial ? '‹ К результатам' : '‹ К карточкам'} press={back} />
      {path}
      {([['Вопрос', card.term], ['Ответ', card.answer], ['Объяснение', card.explanation],
        ['Теги', card.tags.join(', ')]] as const).map(([label, value]) => value ? (
        <View key={label} style={panel}>
          <Text style={secondary}>{label}</Text>
          <Text selectable style={text}>{value}</Text>
        </View>
      ) : null)}
      <Action label="Изменить" onPress={() => setMode('editor')} />
      <Link label="Перенести" press={() => setMode('move')} />
      <Link label="Удалить" press={() => confirmAction('Удалить карточку?',
        card.term + '\nКарточки с историей повторений защищены от удаления.', 'Удалить', () => {
          try { library.deleteCard(card.id) } catch {
            Alert.alert('Не удалось удалить', 'Карточки с историей или расписанием повторений удалить нельзя.')
            return
          }
          finish()
        })} />
    </Page>
  )

  let rows: Flashcard[] | null
  try { rows = library.searchCards('', node.id) } catch { rows = null }
  return (
    <Page key="list" title="Карточки">
      <Link label="‹ К категориям" press={back} />
      {path}
      {rows ? <>
        <Action label="Создать карточку" onPress={() => setMode('editor')} />
        {!rows.length && <Text style={secondary}>Карточек пока нет</Text>}
        {rows.map(row => (
          <Pressable key={row.id} accessibilityRole="button" onPress={() => { setCard(row); setMode('detail') }} style={panel}>
            <Text numberOfLines={3} style={text}>{row.term}</Text>
            {!!row.tags.length && <Text style={secondary}>{row.tags.join(', ')}</Text>}
          </Pressable>
        ))}
      </> : <Text style={text}>Не удалось загрузить карточки. Вернитесь в библиотеку и повторите попытку.</Text>}
    </Page>
  )
}
const errors = {
  term: 'Введите термин или вопрос.',
  answer: 'Введите правильный ответ.',
  explanation: 'Проверьте текст объяснения.',
  storage: 'Не удалось сохранить. Попробуйте ещё раз.'
}

function Editor({ card, save, cancel }: { card: Flashcard | null; save: (input: CardInput, tags: string[]) => void; cancel: () => void }) {
  const { colors } = useAppearance()
  const [values, setValues] = useState({ term: card?.term ?? '', answer: card?.answer ?? '', explanation: card?.explanation ?? '' })
  const [tags, setTags] = useState(card?.tags.join(', ') ?? '')
  const [error, setError] = useState<keyof typeof errors | null>(null)
  const locked = useRef(false)
  const fields = useRef<Partial<Record<keyof typeof values, { focus(): void } | null>>>({})
  const text = { color: colors.text, fontSize: 16 }

  function submit() {
    if (locked.current) return
    locked.current = true
    const { term, answer, explanation } = values
    try {
      save({ type: 'flashcard', term, answer, explanation: explanation || null, wrong: [] },
        card && tags === card.tags.join(', ') ? card.tags : tags.split(',').map(tag => tag.trim()).filter(Boolean))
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
      <View style={{ gap: 8 }}>
        <Text style={text}>Теги через запятую</Text>
        <TextInput accessibilityLabel="Теги через запятую" value={tags} onChangeText={setTags}
          style={[text, { minHeight: 48, padding: 12, borderRadius: 12, borderWidth: 1,
            borderColor: colors.primary, backgroundColor: colors.card }]} />
      </View>
      {warning('storage')}
      <Action label="Сохранить" onPress={submit} />
      <Link label="Отмена" press={cancel} />
    </>
  )
}
