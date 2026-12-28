import { useFocusEffect } from 'expo-router'
import { LibraryError, type Category, type Flashcard } from '@learning-cards/storage/src/library'
import { useCallback, useContext, useMemo, useRef, useState } from 'react'
import { Alert, BackHandler, Keyboard, Pressable, Text, TextInput, View } from 'react-native'
import { LibraryContext } from '../src/library'
import { NodeCards, Link, confirmAction, type Topic } from '../src/NodeCards'
import { Action, EmptyState, Page, useAppearance } from '../src/ui'

const messages = {
  'invalid-name': 'Введите название без символа «>».',
  duplicate: 'Такое название уже есть на этом уровне.',
  'parent-unavailable': 'Категория недоступна. Отмените создание и выберите другую.',
  storage: 'Не удалось сохранить. Попробуйте ещё раз.'
}


type Row = Category & Topic
type Picker = 'topic' | 'tag' | 'create' | 'move'

function flatten(categories: Category[]): Row[] {
  const children = new Map<string | null, Category[]>()
  for (const row of categories) {
    const group = children.get(row.parentId) ?? []
    group.push(row)
    children.set(row.parentId, group)
  }
  const pending = (children.get(null) ?? []).map(row => ({ ...row, path: row.name })).reverse()
  const result: Row[] = []
  while (pending.length) {
    const row = pending.pop()!
    result.push(row)
    for (const child of (children.get(row.id) ?? []).reverse()) {
      pending.push({ ...child, path: row.path + ' > ' + child.name })
    }
  }
  return result
}

export default function Library() {
  const library = useContext(LibraryContext)
  if (!library) throw new Error('Missing library provider')
  const { colors } = useAppearance()
  const [node, setNode] = useState<{ topic: Row; initial?: Flashcard; create?: boolean } | null>(null)
  const [menu, setMenu] = useState<Row | null>(null)
  const [picker, setPicker] = useState<Picker | null>(null)
  const [form, setForm] = useState<{ parent: Row | null; edit?: Row } | null>(null)
  const [name, setName] = useState('')
  const [error, setError] = useState('')
  const [query, setQuery] = useState('')
  const [topic, setTopic] = useState<Row | null>(null)
  const [tag, setTag] = useState<string | null>(null)
  const [revision, refresh] = useState(0)
  const locked = useRef(false)
  const data = useMemo(() => {
    try {
      const topics = flatten(library.listCategories())
      const tags = [...new Set(library.searchCards().flatMap(card => card.tags))].sort()
      return { topics, tags }
    } catch { return null }
  }, [library, revision])
  const results = useMemo(() => {
    if (!query.trim() && !topic && !tag) return null
    try { return library.searchCards(query, topic?.id, tag) } catch { return undefined }
  }, [library, query, topic, tag, revision])

  function clear() {
    setQuery('')
    setTopic(null)
    setTag(null)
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
      if (form.edit) library!.editCategory(form.edit.id, name, form.edit.parentId)
      else library!.createCategory(name, form.parent?.id ?? null)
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
    <Page title="Библиотека">
      <Text style={text}>Не удалось загрузить библиотеку.</Text>
      <Action label="Повторить" onPress={close} />
    </Page>
  )
  const { topics, tags } = data
  if (node) return <NodeCards library={library} node={node.topic} topics={topics}
    initial={node.initial} create={node.create} exit={close} />

  if (form) return (
    <Page key="form" title={form.edit ? 'Переименовать' : form.parent ? 'Новая подкатегория' : 'Новая категория'}>
      <View style={[panel, { gap: 12 }]}>
        {form.parent && <Text style={secondary}>{form.parent.path}</Text>}
        <Text style={text}>Название</Text>
        <TextInput autoFocus accessibilityLabel="Название" value={name} returnKeyType="done"
          onChangeText={value => { setName(value); setError('') }} onSubmitEditing={save} style={input} />
        {!!error && <Text accessibilityLiveRegion="assertive" style={text}>{error}</Text>}
        <Action label={form.edit ? 'Сохранить' : 'Создать'} onPress={save} />
        <Link label="Отмена" press={close} />
      </View>
    </Page>
  )

  if (picker) {
    function move(target: Row | null) {
      if (!menu) return
      confirmAction('Перенести категорию?', menu.path + ' → ' + (target?.path ?? 'Верхний уровень'), 'Перенести', () => {
        try { library!.editCategory(menu.id, menu.name, target?.id ?? null) }
        catch (cause) { Alert.alert(messages[cause instanceof LibraryError ? cause.code : 'storage']); return }
        close()
      })
    }
    const options = !menu ? topics : topics.filter(t => t.id !== menu.parentId &&
      t.id !== menu.id && !t.path.startsWith(menu.path + ' > '))
    return (
      <Page key="picker" title={picker === 'tag' ? 'Тег' : picker === 'move' ? 'Куда перенести' : 'Выберите тему'}>
        <Link label="Отмена" press={() => setPicker(null)} />
        {picker === 'topic' && <Link label="Все темы" press={() => { setTopic(null); setPicker(null) }} />}
        {picker === 'move' && menu?.parentId && <Link label="Верхний уровень" press={() => move(null)} />}
        {picker === 'move' && !menu?.parentId && !options.length && <Text style={secondary}>Нет доступных тем.</Text>}
        {picker === 'tag' ? <>
          <Link label="Все теги" press={() => { setTag(null); setPicker(null) }} />
          {!tags.length && <Text style={secondary}>Добавьте теги при редактировании карточки.</Text>}
          {tags.map(value => <Link key={value} label={value} press={() => { setTag(value); setPicker(null) }} />)}
        </> : options.map(row => <Link key={row.id} label={row.path} press={() => {
          if (picker === 'move') return move(row)
          if (picker === 'create') setNode({ topic: row, create: true })
          else setTopic(row)
          setPicker(null)
        }} />)}
      </Page>
    )
  }

  if (menu) return (
    <Page key="menu" title="Категория">
      <Text style={text}>{menu.path}</Text>
      <Link label="Создать подкатегорию" press={() => start(menu)} />
      <Link label="Переименовать" press={() => start(null, menu)} />
      <Link label="Перенести" press={() => setPicker('move')} />
      <Link label="Удалить" press={() => confirmAction('Удалить категорию?',
        menu.path + '\nМожно удалить только пустую категорию.', 'Удалить', () => {
          try { library.deleteCategory(menu.id) } catch {
            Alert.alert('Не удалось удалить', 'Сначала перенесите карточки и подкатегории.')
            return
          }
          close()
        })} />
      <Link label="Отмена" press={close} />
    </Page>
  )

  const create = <Action label="Создать категорию" onPress={() => start(null)} />
  return (
    <Page key="library" title="Библиотека">
      {!topics.length ? (
        <EmptyState icon="library" title="Категорий пока нет" description="Создайте первую категорию, чтобы группировать карточки по темам.">
          {create}
        </EmptyState>
      ) : <>
        <TextInput accessibilityLabel="Поиск карточек" placeholder="Поиск карточек" placeholderTextColor={colors.secondary}
          value={query} onChangeText={setQuery} style={[input, { borderColor: colors.border, backgroundColor: colors.card }]} />
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 16 }}>
          <Link label={topic ? 'Тема · ' + topic.path : 'Тема ▾'} press={() => { Keyboard.dismiss(); setPicker('topic') }} />
          <Link label={tag ? 'Тег · ' + tag : 'Тег ▾'} press={() => { Keyboard.dismiss(); setPicker('tag') }} />
        </View>
        {results !== null ? <>
          <Link label="Сбросить поиск и фильтры" press={clear} />
          {!results ? <Text style={text}>Не удалось выполнить поиск.</Text> :
            !results.length && <Text style={secondary}>Карточки не найдены</Text>}
          {results?.map(card => {
            const row = topics.find(t => t.id === card.categoryId)
            return row && <Pressable key={card.id} accessibilityRole="button" style={[panel, { gap: 8 }]}
              onPress={() => { Keyboard.dismiss(); setNode({ topic: row, initial: card }) }}>
              <Text style={text} numberOfLines={3}>{card.term}</Text>
              <Text style={secondary}>{row.path}</Text>
            </Pressable>
          })}
        </> : <>
          <Action label="Создать карточку" onPress={() => setPicker('create')} />
          <Link label="Создать категорию" press={() => start(null)} />
          {topics.map(row => (
            <View key={row.id} style={[panel, { flexDirection: 'row', alignItems: 'center' }]}>
              <Pressable accessibilityRole="button" accessibilityLabel={row.path} onPress={() => setNode({ topic: row })}
                style={{ minHeight: 48, justifyContent: 'center', flex: 1 }}>
                <Text style={[text, { fontWeight: '600' }]}>{row.path} ›</Text>
              </Pressable>
              <Pressable accessibilityRole="button" accessibilityLabel={'Действия · ' + row.path} onPress={() => setMenu(row)}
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
