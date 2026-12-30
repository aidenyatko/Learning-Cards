import { flatten } from '../src/topics'
import { Transfer } from '../src/Transfer'
import { useFocusEffect } from 'expo-router'
import { LibraryError, type Category, type Flashcard } from '@learning-cards/storage/src/library'
import { useCallback, useContext, useMemo, useRef, useState } from 'react'
import { Alert, BackHandler, Keyboard, Pressable, Text, TextInput, View } from 'react-native'
import { LibraryContext } from '../src/library'
import { NodeCards, Link, confirmAction, type Topic } from '../src/NodeCards'
import { Action, EmptyState, Page, useAppearance } from '../src/ui'


type Row = Category & Topic
type Picker = 'topic' | 'create' | 'move'

export default function Library() {
  const provider = useContext(LibraryContext)
  if (!provider) throw new Error('Missing library provider')
  const library = provider
  const { colors, tr } = useAppearance()
  const messages = {
    'invalid-name': tr('Введите название без символа «>».'),
    duplicate: tr('Такое название уже есть на этом уровне.'),
    'parent-unavailable': tr('Категория недоступна. Отмените создание и выберите другую.'),
    storage: tr('Не удалось сохранить. Попробуйте ещё раз.')
  }
  const [node, setNode] = useState<{ topic: Row; initial?: Flashcard; create?: boolean } | null>(null)
  const [menu, setMenu] = useState<Row | null>(null)
  const [picker, setPicker] = useState<Picker | null>(null)
  const [form, setForm] = useState<{ parent: Row | null; edit?: Row } | null>(null)
  const [name, setName] = useState('')
  const [error, setError] = useState('')
  const [query, setQuery] = useState('')
  const [topic, setTopic] = useState<Row | null>(null)
  const [revision, refresh] = useState(0)
  const locked = useRef(false)
  const data = useMemo(() => {
    try {
      const topics = flatten(library.listCategories())
      return { topics }
    } catch { return null }
  }, [library, revision])
  const results = useMemo(() => {
    if (!query.trim() && !topic) return null
    try { return library.searchCards(query, topic?.id) } catch { return undefined }
  }, [library, query, topic, revision])

  function clear() {
    setQuery('')
    setTopic(null)
  }

  function close() {
    Keyboard.dismiss()
    setMenu(null)
    setPicker(null)
    setForm(null)
    setName('')
    setError('')
    setNode(null)
    refresh(n => n + 1)
  }

  useFocusEffect(useCallback(() => {
    if (node || (!form && !picker && !menu)) return
    const subscription = BackHandler.addEventListener('hardwareBackPress', () => {
      if (picker) setPicker(null)
      else close()
      return true
    })
    return () => subscription.remove()
  }, [node, form, picker, menu]))

  function start(parent: Row | null, edit?: Row) {
    locked.current = false
    setName(edit?.name ?? '')
    setForm({ parent, edit })
  }

  function save() {
    if (locked.current || !form) return
    locked.current = true
    try {
      if (form.edit) library.editCategory(form.edit.id, name, form.edit.parentId)
      else library.createCategory(name, form.parent?.id ?? null)
    } catch (cause) {
      locked.current = false
      setError(messages[cause instanceof LibraryError ? cause.code : 'storage'])
      return
    }
    close()
  }

  const text = { color: colors.text, fontSize: 16 }
  const secondary = { color: colors.secondary, fontSize: 16 }
  const panel = { backgroundColor: colors.card, borderWidth: 1, borderColor: colors.border, borderRadius: 12, padding: 16 }
  const input = { ...text, borderWidth: 1, borderColor: colors.primary, borderRadius: 12, minHeight: 48, padding: 12 }
  if (!data) return (
    <Page title={tr('Библиотека')}>
      <Text style={text}>{tr('Не удалось загрузить библиотеку.')}</Text>
      <Action label={tr('Повторить')} onPress={close} />
    </Page>
  )
  const { topics } = data
  if (node) return <NodeCards library={library} node={node.topic} topics={topics}
    initial={node.initial} create={node.create} exit={close} />

  if (form) return (
    <Page key="form" title={form.edit ? tr('Переименовать') : form.parent ? tr('Новая подкатегория') : tr('Новая категория')}>
      <View style={[panel, { gap: 12 }]}>
        {form.parent && <Text style={secondary}>{form.parent.path}</Text>}
        <Text style={text}>{tr('Название')}</Text>
        <TextInput autoFocus accessibilityLabel={tr('Название')} value={name} returnKeyType="done"
          onChangeText={value => { setName(value); setError('') }} onSubmitEditing={save} style={input} />
        {!!error && <Text accessibilityLiveRegion="assertive" style={text}>{error}</Text>}
        <Action label={form.edit ? tr('Сохранить') : tr('Создать')} onPress={save} />
        <Link label={tr('Отмена')} press={close} />
      </View>
    </Page>
  )

  if (picker) {
    function move(target: Row | null) {
      if (!menu) return
      confirmAction(tr, tr('Перенести категорию?'), menu.path + ' → ' + (target?.path ?? tr('Верхний уровень')), tr('Перенести'), () => {
        try { library.editCategory(menu.id, menu.name, target?.id ?? null) }
        catch (cause) { Alert.alert(messages[cause instanceof LibraryError ? cause.code : 'storage']); return }
        close()
      })
    }
    const options = !menu ? topics : topics.filter(t => t.id !== menu.parentId &&
      t.id !== menu.id && !t.path.startsWith(menu.path + ' > '))
    return (
      <Page key="picker" title={picker === 'move' ? tr('Куда перенести') : tr('Выберите тему')}>
        <Link label={tr('Отмена')} press={() => setPicker(null)} />
        {picker === 'topic' && <Link label={tr('Все темы')} press={() => { setTopic(null); setPicker(null) }} />}
        {picker === 'move' && menu?.parentId && <Link label={tr('Верхний уровень')} press={() => move(null)} />}
        {picker === 'move' && !menu?.parentId && !options.length && <Text style={secondary}>{tr('Нет доступных тем.')}</Text>}
        {options.map(row => <Link key={row.id} label={row.path} press={() => {
          if (picker === 'move') return move(row)
          if (picker === 'create') setNode({ topic: row, create: true })
          else setTopic(row)
          setPicker(null)
        }} />)}
      </Page>
    )
  }

  if (menu) return (
    <Page key="menu" title={tr('Категория')}>
      <Text style={text}>{menu.path}</Text>
      <Link label={tr('Создать подкатегорию')} press={() => start(menu)} />
      <Link label={tr('Переименовать')} press={() => start(null, menu)} />
      <Link label={tr('Перенести')} press={() => setPicker('move')} />
      <Link label={tr('Удалить')} press={() => confirmAction(tr, tr('Удалить категорию?'),
        menu.path + '\n' + tr('Можно удалить только пустую категорию.'), tr('Удалить'), () => {
          try { library.deleteCategory(menu.id) } catch {
            Alert.alert(tr('Не удалось удалить'), tr('Перенесите карточки и подкатегории. Если тема выбрана в учебной программе, сначала уберите её из программы.'))
            return
          }
          close()
        })} />
      <Link label={tr('Отмена')} press={close} />
    </Page>
  )

  const create = <Action label={tr('Создать категорию')} onPress={() => start(null)} />
  return (
    <Page key="library" title={tr('Библиотека')}>
      {!topics.length ? (
        <><EmptyState icon="library" title={tr('Категорий пока нет')} description={tr('Создайте первую категорию, чтобы группировать карточки по темам.')}>
          {create}
        </EmptyState><Transfer /></>
      ) : <>
        <TextInput accessibilityLabel={tr('Поиск карточек')} placeholder={tr('Поиск карточек')} placeholderTextColor={colors.secondary}
          value={query} onChangeText={setQuery} style={[input, { borderColor: colors.border, backgroundColor: colors.card }]} />
        <Link label={topic ? tr('Тема ·') + ' ' + topic.path : tr('Тема ▾')} press={() => { Keyboard.dismiss(); setPicker('topic') }} />
        {results !== null ? <>
          <Link label={tr('Сбросить поиск и тему')} press={clear} />
          {!results ? <Text style={text}>{tr('Не удалось выполнить поиск.')}</Text> :
            !results.length && <Text style={secondary}>{tr('Карточки не найдены')}</Text>}
          {results?.map(card => {
            const row = topics.find(t => t.id === card.categoryId)
            return row && <Pressable key={card.id} accessibilityRole="button" style={[panel, { gap: 8 }]}
              onPress={() => { Keyboard.dismiss(); setNode({ topic: row, initial: card }) }}>
              <Text style={text} numberOfLines={3}>{card.term}</Text>
              <Text style={secondary}>{row.path}</Text>
            </Pressable>
          })}
        </> : <>
          <Action label={tr('Создать карточку')} onPress={() => setPicker('create')} />
          <Link label={tr('Создать категорию')} press={() => start(null)} />
          <Transfer />
          {topics.map(row => (
            <View key={row.id} style={[panel, { flexDirection: 'row', alignItems: 'center' }]}>
              <Pressable accessibilityRole="button" accessibilityLabel={row.path} onPress={() => setNode({ topic: row })}
                style={{ minHeight: 48, justifyContent: 'center', flex: 1 }}>
                <Text style={[text, { fontWeight: '600' }]}>{row.path} ›</Text>
              </Pressable>
              <Pressable accessibilityRole="button" accessibilityLabel={tr('Действия ·') + ' ' + row.path} onPress={() => setMenu(row)}
                style={{ width: 48, height: 48, alignItems: 'center', justifyContent: 'center' }}>
                <Text style={{ color: colors.primary, fontSize: 24 }}>⋯</Text>
              </Pressable>
            </View>
          ))}
        </>}
      </>}
    </Page>
  )
}
