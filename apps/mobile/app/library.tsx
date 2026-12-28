import { LibraryError, type Category } from '@learning-cards/storage/src/library'
import { useContext, useRef, useState } from 'react'
import { Keyboard, Pressable, Text, TextInput, View } from 'react-native'
import { LibraryContext } from '../src/library'
import { Action, EmptyState, Page, useAppearance } from '../src/ui'

const messages = {
  'invalid-name': 'Введите название без символа «>».',
  duplicate: 'Такое название уже есть на этом уровне.',
  'parent-unavailable': 'Категория недоступна. Отмените создание и выберите другую.',
  storage: 'Не удалось сохранить. Попробуйте ещё раз.'
}

export default function Library() {
  const library = useContext(LibraryContext)
  if (!library) throw new Error('Missing library provider')
  const { colors } = useAppearance()
  const [parent, setParent] = useState<Category | null | undefined>(undefined)
  const [name, setName] = useState('')
  const [error, setError] = useState('')
  const locked = useRef(false)

  function read() {
    try {
      return library!.listCategories()
    } catch {
      return null
    }
  }
  const [rows, setRows] = useState(read)

  function close() {
    Keyboard.dismiss()
    setName('')
    setError('')
    setParent(undefined)
  }

  function save() {
    if (locked.current || parent === undefined) return
    locked.current = true
    try {
      library!.createCategory(name, parent?.id ?? null)
    } catch (cause) {
      locked.current = false
      setError(messages[cause instanceof LibraryError ? cause.code : 'storage'])
      return
    }
    close()
    setRows(read())
  }

  function start(target: Category | null) {
    locked.current = false
    setParent(target)
  }

  const text = { color: colors.text, fontSize: 16 }
  const panel = { backgroundColor: colors.card, borderWidth: 1, borderColor: colors.border, borderRadius: 12, padding: 16 }
  function link(label: string, onPress: () => void, accessibilityLabel = label) {
    return (
      <Pressable accessibilityRole="button" accessibilityLabel={accessibilityLabel} onPress={onPress}
        style={({ pressed }) => ({ minHeight: 48, justifyContent: 'center', opacity: pressed ? 0.7 : 1 })}>
        <Text style={{ color: colors.primary, fontSize: 16, fontWeight: '600' }}>{label}</Text>
      </Pressable>
    )
  }

  if (parent !== undefined) return (
    <Page title={parent ? 'Новая подкатегория' : 'Новая категория'}>
      <View style={[panel, { gap: 12 }]}>
        {parent && <Text style={{ color: colors.secondary, fontSize: 16 }}>Категория: {parent.name}</Text>}
        <Text style={text}>Название</Text>
        <TextInput autoFocus accessibilityLabel="Название" value={name} returnKeyType="done"
          onChangeText={value => { setName(value); setError('') }} onSubmitEditing={save}
          style={[text, { borderWidth: 1, borderColor: colors.primary, borderRadius: 8, minHeight: 48, padding: 12 }]} />
        {!!error && <Text accessibilityLiveRegion="assertive" style={text}>{error}</Text>}
        <Action label="Создать" onPress={save} />
        {link('Отмена', close)}
      </View>
    </Page>
  )

  if (!rows) return (
    <Page title="Библиотека">
      <Text style={text}>Не удалось загрузить категории.</Text>
      <Action label="Повторить" onPress={() => setRows(read())} />
    </Page>
  )

  const create = <Action label="Создать категорию" onPress={() => start(null)} />
  const children = new Map<string, Category[]>()
  for (const row of rows) {
    if (row.parentId === null) continue
    const group = children.get(row.parentId) ?? []
    group.push(row)
    children.set(row.parentId, group)
  }
  return (
    <Page title="Библиотека">
      {!rows.length ? (
        <EmptyState icon="library" title="Категорий пока нет" description="Создайте первую категорию, чтобы группировать карточки по темам.">
          {create}
        </EmptyState>
      ) : create}
      {rows.filter(row => row.parentId === null).map(root => (
        <View key={root.id} style={panel}>
          <Text accessibilityRole="header" style={{ fontSize: 20, fontWeight: '600', color: colors.text }}>{root.name}</Text>
          {children.get(root.id)?.map(child => (
            <Text key={child.id} style={[text, { marginLeft: 16, paddingVertical: 10 }]}>{child.name}</Text>
          ))}
          {link('Создать подкатегорию', () => start(root), 'Создать подкатегорию в категории ' + root.name)}
        </View>
      ))}
    </Page>
  )
}
