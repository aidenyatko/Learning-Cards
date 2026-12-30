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

export function confirmAction(tr: (key: import('./locale').Message) => string, title: string, message: string, label: string, perform: () => void) {
  Keyboard.dismiss()
  Alert.alert(title, message, [
    { text: tr('Отмена'), style: 'cancel' },
    { text: label, onPress: () => {
      try { perform() } catch { Alert.alert(tr('Не удалось выполнить действие'), tr('Проверьте выбранную тему и повторите попытку.')) }
    } }
  ])
}

export function NodeCards({ library, node, topics, initial, create, exit }: {
  library: Library; node: Topic; topics: Topic[]; initial?: Flashcard; create?: boolean; exit: () => void
}) {
  const { colors, tr } = useAppearance()
  const [mode, setMode] = useState<'list' | 'detail' | 'editor' | 'move'>(initial ? 'detail' : create ? 'editor' : 'list')
  const [card, setCard] = useState<Flashcard | null>(initial ?? null)
  const [query, setQuery] = useState('')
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
    <Page key="editor" title={card ? tr('Изменить карточку') : tr('Новая карточка')}>
      {path}
      <Editor card={card} cancel={back} save={input => {
        if (card) library.editCard(card.id, input)
        else library.createCard(node.id, input)
        finish()
      }} />
    </Page>
  )

  if (card && mode === 'move') return (
    <Page key="move" title={tr('Перенести карточку')}>
      <Link label={tr('Отмена')} press={back} />
      <Text style={text}>{card.term}</Text>
      {topics.length === 1 && <Text style={secondary}>{tr('Сначала создайте другую тему.')}</Text>}
      {topics.filter(t => t.id !== node.id).map(t =>
        <Link key={t.id} label={t.path} press={() => confirmAction(tr, tr('Перенести карточку?'), t.path, tr('Перенести'), () => {
          library.moveCard(card.id, t.id)
          finish()
        })} />)}
    </Page>
  )

  if (card) return (
    <Page key="detail" title={tr('Карточка')}>
      <Link label={initial ? tr('‹ К результатам') : tr('‹ К карточкам')} press={back} />
      {path}
      {([[tr('Вопрос'), card.term], [tr('Ответ'), card.answer], [tr('Объяснение'), card.explanation]] as const).map(([label, value]) => value ? (
        <View key={label} style={panel}>
          <Text style={secondary}>{label}</Text>
          <Text selectable style={text}>{value}</Text>
        </View>
      ) : null)}
      <Action label={tr('Изменить')} onPress={() => setMode('editor')} />
      <Link label={tr('Перенести')} press={() => setMode('move')} />
      <Link label={tr('Удалить')} press={() => confirmAction(tr, tr('Удалить карточку?'),
        card.term + '\n' + tr('Карточки с историей повторений защищены от удаления.'), tr('Удалить'), () => {
          try { library.deleteCard(card.id) } catch {
            Alert.alert(tr('Не удалось удалить'), tr('Карточки с историей или расписанием повторений удалить нельзя.'))
            return
          }
          finish()
        })} />
    </Page>
  )

  let rows: Flashcard[] | null
  try { rows = library.searchCards(query, node.id) } catch { rows = null }
  return (
    <Page key="list" title={tr('Карточки')}>
      <Link label={tr('‹ К категориям')} press={back} />
      {path}
      {rows ? <>
        <TextInput accessibilityLabel={tr('Поиск карточек')} placeholder={tr('Поиск карточек')}
          placeholderTextColor={colors.secondary} value={query} onChangeText={setQuery}
          style={{ color: colors.text, borderWidth: 1, borderColor: colors.border,
            backgroundColor: colors.card, borderRadius: 12, minHeight: 48, padding: 12, fontSize: 16 }} />
        {!!query && <Link label={tr('Сбросить поиск')} press={() => setQuery('')} />}
        <Action label={tr('Создать карточку')} onPress={() => setMode('editor')} />
        {!rows.length && <Text style={secondary}>{query.trim() ? tr('Карточки не найдены') : tr('Карточек пока нет')}</Text>}
        {rows.map(row => (
          <Pressable key={row.id} accessibilityRole="button" onPress={() => { setCard(row); setMode('detail') }} style={panel}>
            <Text numberOfLines={3} style={text}>{row.term}</Text>
          </Pressable>
        ))}
      </> : <Text style={text}>{tr('Не удалось загрузить карточки. Вернитесь в библиотеку и повторите попытку.')}</Text>}
    </Page>
  )
}

function Editor({ card, save, cancel }: { card: Flashcard | null; save: (input: CardInput) => void; cancel: () => void }) {
  const { colors, tr } = useAppearance()
  const errors = {
    term: tr('Введите термин или вопрос.'),
    answer: tr('Введите правильный ответ.'),
    explanation: tr('Проверьте текст объяснения.'),
    storage: tr('Не удалось сохранить. Попробуйте ещё раз.')
  }
  const [values, setValues] = useState({ term: card?.term ?? '', answer: card?.answer ?? '', explanation: card?.explanation ?? '' })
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
      {field('term', tr('Вопрос'))}
      {field('answer', tr('Ответ'))}
      {field('explanation', tr('Объяснение (необязательно)'))}
      {warning('storage')}
      <Action label={tr('Сохранить')} onPress={submit} />
      <Link label={tr('Отмена')} press={cancel} />
    </>
  )
}
