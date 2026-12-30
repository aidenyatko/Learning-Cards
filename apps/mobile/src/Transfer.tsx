import type { openLibrary } from '@learning-cards/storage/src/library'
import { flashcardExample } from '@learning-cards/storage/src/csv'
import { requireNativeModule } from 'expo'
import { useContext, useRef, useState } from 'react'
import { Modal, Pressable, ScrollView, Text, View } from 'react-native'
import { SafeAreaProvider, SafeAreaView } from 'react-native-safe-area-context'
import { Icon } from './icons'
import { LibraryContext, ReloadContext } from './library'
import { resetReminders } from './reminders'
import { Action, useAppearance } from './ui'

type Library = ReturnType<typeof openLibrary>
type Preview = ReturnType<Library['csv']['preview']> | ReturnType<Library['backup']['preview']>
type Picker = { pick(csv: boolean, output: string | null): Promise<string | null> }

export function Transfer() {
  const library = useContext(LibraryContext)
  const reload = useContext(ReloadContext)
  const { colors } = useAppearance()
  const [visible, show] = useState(false)
  const [preview, setPreview] = useState<Preview | null>(null)
  const [message, notify] = useState('')
  const [busy, setBusy] = useState(false)
  const locked = useRef(false)
  const changed = useRef(false)
  const text = { color: colors.text, fontSize: 16, lineHeight: 24 }
  const card = { backgroundColor: colors.card, borderColor: colors.border, borderWidth: 1,
    borderRadius: 12, padding: 16, gap: 16 }
  const heading = { color: colors.text, fontSize: 20, fontWeight: '600' as const }

  function close() {
    if (locked.current) return
    show(false)
    notify('')
    setPreview(null)
    if (changed.current) reload()
  }

  async function transfer(kind: 'csv' | 'backup' | 'example', action: 'save' | 'open') {
    if (!library || locked.current) return
    locked.current = true
    setBusy(true)
    notify('')
    try {
      const files = requireNativeModule<Picker>('LocalFiles')
      if (kind === 'example') {
        const result = await files.pick(true, flashcardExample)
        notify(result === null ? 'Сохранение отменено.' : 'Пример CSV сохранён.')
        return
      }
      const source = library[kind]
      const result = await files.pick(kind === 'csv', action === 'save' ? source.exportFile() : null)
      if (result === null) return
      if (action === 'save') notify('Файл сохранён.')
      else setPreview(source.preview(result))
    } catch {
      notify(action === 'save' ? 'Не удалось сохранить файл. Проверьте место и повторите попытку.' :
        'Не удалось открыть файл. Проверьте формат, размер и доступ.')
    } finally {
      locked.current = false
      setBusy(false)
    }
  }

  function confirm(item: Preview) {
    if (!library || locked.current) return
    locked.current = true
    try {
      if ('reviews' in item) item.confirm(() => resetReminders(library))
      else item.confirm()
      changed.current = true
      setPreview(null)
      notify('reviews' in item ? 'Данные восстановлены. Напоминания можно включить в программах.' : 'Карточки импортированы.')
    } catch {
      notify('Не удалось сохранить данные. Повторите попытку или выберите файл заново.')
    } finally {
      locked.current = false
    }
  }

  return <>
    <Pressable accessibilityRole="button" onPress={() => show(true)}
      style={{ minHeight: 48, flexDirection: 'row', alignItems: 'center', gap: 8 }}>
      <Text style={[text, { flex: 1, color: colors.primary, fontWeight: '600' }]}>Импорт и экспорт</Text>
      <Text style={{ fontSize: 24, color: colors.primary }}>›</Text>
    </Pressable>
    <Modal visible={visible} statusBarTranslucent navigationBarTranslucent onRequestClose={close}>
      <SafeAreaProvider>
        <SafeAreaView style={{ flex: 1, backgroundColor: colors.background }}>
          <ScrollView key={preview ? 'preview' : 'actions'} contentContainerStyle={{
            padding: 16, gap: 16, maxWidth: 600, width: '100%', alignSelf: 'center'
          }}>
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
              <Pressable accessibilityLabel="Назад" accessibilityRole="button" onPress={close}
                style={{ width: 48, height: 48, justifyContent: 'center' }}>
                <Icon name="back" color={colors.text} />
              </Pressable>
              <Text accessibilityRole="header" style={[heading, { fontSize: 24, flex: 1 }]}>Импорт и экспорт</Text>
            </View>
            {!!message && <Text accessibilityLiveRegion="polite" style={text}>{message}</Text>}
            {busy ? <Text style={text}>Обработка файла…</Text> : preview ?
              <View style={card}>
                {'reviews' in preview ? <>
                  <Text style={heading}>Заменить текущие данные?</Text>
                  <Text style={text}>Все текущие темы, карточки, история и занятия будут заменены данными из копии. Отменить замену нельзя.</Text>
                  <Text style={text}>Тем — {preview.categories}, карточек — {preview.cards}, ответов — {preview.reviews}.</Text>
                  <Action label="Отмена" onPress={() => { setPreview(null); notify('') }} />
                  <Action label="Заменить данные" onPress={() => confirm(preview)} />
                </> : <>
                  <Text style={heading}>Проверка CSV</Text>
                  <Text style={text}>Новых тем — {preview.categories}, карточек — {preview.cards}. Дублей — {preview.duplicates}, ошибок — {preview.issues.length - preview.duplicates}.</Text>
                  <Action label="Отмена" onPress={() => { setPreview(null); notify('') }} />
                  {preview.cards > 0 && preview.issues.length === preview.duplicates &&
                    <Action label={`Импортировать ${preview.cards}`} onPress={() => confirm(preview)} />}
                  {!!preview.issues.length && <Text style={text}>{preview.issues.map(i =>
                    `Строка ${i.line} · ${i.reason}`).join('\n')}</Text>}
                </>}
              </View> : <>
                <View style={card}>
                  <Text style={heading}>Карточки CSV</Text>
                  <Text style={text}>Вопросы и ответы без истории повторений. Дубликаты пропускаются.</Text>
                  <Text style={text}>Скачайте пример. Замените тему (category_path), вопрос (term) и ответ (answer). Оставьте flashcard и пустые столбцы wrong_1–3. Сохраните CSV в UTF-8 с разделителем «запятая».</Text>
                  <Pressable accessibilityRole="button" onPress={() => transfer('example', 'save')}
                    style={{ borderWidth: 1, borderColor: colors.primary, borderRadius: 12, padding: 12,
                      minHeight: 48, justifyContent: 'center' }}>
                    <Text style={[text, { color: colors.primary, textAlign: 'center', fontWeight: '600' }]}>Скачать пример CSV</Text>
                  </Pressable>
                  <Text style={text}>Выберите файл, проверьте результат и подтвердите импорт.</Text>
                  <Action label="Импортировать CSV" onPress={() => transfer('csv', 'open')} />
                  <Action label="Экспортировать CSV" onPress={() => transfer('csv', 'save')} />
                </View>
                <View style={card}>
                  <Text style={heading}>Резервная копия</Text>
                  <Text style={text}>Темы, карточки, история и прогресс занятий в одном файле JSON.</Text>
                  <Action label="Создать копию" onPress={() => transfer('backup', 'save')} />
                  <Action label="Восстановить из копии" onPress={() => transfer('backup', 'open')} />
                </View>
                <Text style={[text, { color: colors.secondary }]}>UTF-8, до 4 МБ. Файлы не зашифрованы. Выбирайте локальную папку на устройстве.</Text>
              </>}
          </ScrollView>
        </SafeAreaView>
      </SafeAreaProvider>
    </Modal>
  </>
}
