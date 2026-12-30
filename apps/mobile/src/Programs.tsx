import { weeklyTarget, type Program, type ProgramInput } from '@learning-cards/storage/src/programs'
import type { StudyOptions } from '@learning-cards/storage/src/study'
import { type ContextType, useEffect, useMemo, useState } from 'react'
import { Alert, Modal, Pressable, StyleSheet, Switch, Text, TextInput, View } from 'react-native'
import { useLocalSearchParams } from 'expo-router'
import { optedIn, reconcile, requestReminders } from './reminders'
import { SafeAreaProvider } from 'react-native-safe-area-context'
import type { LibraryContext } from './library'
import { Link } from './NodeCards'
import { clockTime, parseTime } from './programTime'
import { Action, Page, useAppearance } from './ui'
import { Icon } from './icons'

type Props = {
  library: NonNullable<ContextType<typeof LibraryContext>>
  topics: { id: string, path: string }[]
  pending: boolean
  refresh: () => void
  start: (options: StudyOptions) => void
}
const initial: ProgramInput = {
  name: '', active: true, reminder: false, topics: [], weekdays: 31, minute: 540,
  weeklyGoal: 3, limitKind: 'cards', limitValue: 20
}

function Choice({ label, selected, press }: { label: string, selected: boolean, press: () => void }) {
  const { colors } = useAppearance()
  return <Pressable accessibilityRole="button" accessibilityState={{ selected }} onPress={press}
    style={[styles.choice, { backgroundColor: selected ? colors.tint : colors.card, borderColor: selected ? colors.primary : colors.border }]}>
    <Text style={{ fontSize: 16, color: selected ? colors.primary : colors.text }}>{label}</Text>
  </Pressable>
}

function Editor({ topics, program, save, close, library }: Pick<Props, 'topics' | 'library'> & {
  program: Program | null, save: (input: ProgramInput) => void, close: () => void
}) {
  const { colors, tr } = useAppearance()
  const priorities = [tr('Низкий'), tr('Обычный'), tr('Высокий')]
  const days = [tr('Пн'), tr('Вт'), tr('Ср'), tr('Чт'), tr('Пт'), tr('Сб'), tr('Вс')]
  const [draft, setDraft] = useState<ProgramInput>(() => program ?
    { ...program, reminder: program.reminder && optedIn(library, program.id) } : initial)
  const [time, setTime] = useState(clockTime(draft.minute))
  const [goal, setGoal] = useState(String(draft.weeklyGoal))
  const [limit, setLimit] = useState(String(draft.limitValue))
  const [cards, setCards] = useState(String(draft.cardsPerSession ?? 20))
  const timed = draft.limitKind === 'minutes'
  const limitLabel = timed ? tr('Минут за занятие (1–100)') : tr('Карточек за занятие (1–100)')
  const count = timed ? cards : limit
  const inRange = /^(100|[1-9]\d?)$/
  const settings = { ...draft, weeklyGoal: Number(goal), limitValue: Number(limit),
    cardsPerSession: timed ? Number(cards) : draft.cardsPerSession ?? 20 }
  const field = [styles.field, { color: colors.text, borderColor: colors.border, backgroundColor: colors.card }]
  const heading = [styles.heading, { color: colors.text }]
  const update = (patch: Partial<ProgramInput>) => setDraft(last => ({ ...last, ...patch }))
  function confirm() {
    const minute = parseTime(time)
    if (!draft.name.trim()) return Alert.alert(tr('Введите название программы'))
    if (!draft.topics.length || draft.topics.length > 100) return Alert.alert(tr('Выберите от 1 до 100 тем'))
    if (!draft.weekdays) return Alert.alert(tr('Выберите дни занятий'))
    if (minute === null) return Alert.alert(tr('Введите время от 00:00 до 23:59'))
    if (!/^[1-7]$/.test(goal)) return Alert.alert(tr('Укажите от 1 до 7 занятий в неделю'))
    if (!inRange.test(limit)) return Alert.alert(tr('Укажите лимит от 1 до 100'))
    if (!inRange.test(count)) return Alert.alert(tr('Укажите от 1 до 100 карточек для цели'))
    save({ ...settings, minute })
  }
  return <Modal onRequestClose={close} statusBarTranslucent navigationBarTranslucent>
    <SafeAreaProvider>
      <Page bottomInset title={program ? tr('Изменить программу') : tr('Новая программа')}>
        <TextInput accessibilityLabel={tr('Название')} placeholder={tr('Название')} placeholderTextColor={colors.secondary}
          style={field} value={draft.name} maxLength={100} onChangeText={name => update({ name })} />
        <View style={styles.group}>
          <Text style={heading}>{tr('Темы и приоритет')}</Text>
          <Text style={{ color: colors.secondary, fontSize: 16 }}>{tr('Подтемы включаются автоматически. При пересечении действует наибольший приоритет.')}</Text>
          {topics.map(topic => {
            const current = draft.topics.find(t => t.categoryId === topic.id)
            const rest = draft.topics.filter(t => t.categoryId !== topic.id)
            return <View key={topic.id} style={styles.group}>
              <Choice label={topic.path} selected={!!current} press={() =>
                update({ topics: current ? rest : [...rest, { categoryId: topic.id, priority: 2 }] })} />
              {current && <View style={styles.row}>{priorities.map((label, i) =>
                <Choice key={label} label={label} selected={current.priority === i + 1}
                  press={() => update({ topics: [...rest, { categoryId: topic.id, priority: i + 1 }] })} />)}</View>}
            </View>
          })}
        </View>
        <View style={styles.group}>
          <Text style={heading}>{tr('Дни занятий')}</Text>
          <View style={styles.row}>{days.map((label, i) =>
            <Choice key={label} label={label} selected={!!(draft.weekdays & (1 << i))}
              press={() => update({ weekdays: draft.weekdays ^ (1 << i) })} />)}</View>
          <Text style={{ color: colors.text, fontSize: 16 }}>{tr('Местное время (ЧЧ:ММ)')}</Text>
          <TextInput accessibilityLabel={tr('Время занятия')} style={field} maxLength={5} value={time} onChangeText={setTime} />
          <Text style={{ color: colors.text, fontSize: 16 }}>{tr('Занятий в неделю (1–7)')}</Text>
          <TextInput accessibilityLabel={tr('Занятий в неделю (1–7)')} keyboardType="number-pad" style={field}
            value={goal} onChangeText={setGoal} maxLength={1} />
        </View>
        <View style={styles.group}>
          <Text style={heading}>{tr('Лимит занятия')}</Text>
          <View style={styles.row}>
            <Choice label={tr('Карточки')} selected={draft.limitKind === 'cards'} press={() => update({ limitKind: 'cards' })} />
            <Choice label={tr('Минуты')} selected={draft.limitKind === 'minutes'} press={() => update({ limitKind: 'minutes' })} />
          </View>
          <Text style={{ color: colors.text, fontSize: 16 }}>{limitLabel}</Text>
          <TextInput accessibilityLabel={limitLabel} keyboardType="number-pad" style={field}
            value={limit} onChangeText={setLimit} maxLength={3} />
          {timed && <>
            <Text style={{ color: colors.text, fontSize: 16 }}>{tr('Карточек за занятие для цели (1–100)')}</Text>
            <TextInput accessibilityLabel={tr('Карточек за занятие для цели (1–100)')} keyboardType="number-pad"
              style={field} value={cards} onChangeText={setCards} maxLength={3} />
            <Text style={{ color: colors.secondary, fontSize: 16 }}>
              {tr('Влияет только на недельную цель. Время идёт и на паузе. В занятии до 100 карточек.')}
            </Text>
          </>}
          {/^[1-7]$/.test(goal) && inRange.test(count) && <Text style={{ color: colors.text, fontSize: 16 }}>
            {tr('Цель на неделю ·')} {goal} × {count} = {weeklyTarget(settings)}
          </Text>}
          <Text style={{ color: colors.secondary, fontSize: 16 }}>
            {tr('Каждый ответ в программе засчитывается, включая повторы и «Не помню».')}
          </Text>
        </View>
        <View style={styles.group}>
          <Pressable accessibilityRole="switch" accessibilityLabel={tr('Напоминание')}
            accessibilityState={{ checked: draft.reminder }}
            style={{ flexDirection: 'row', minHeight: 48, alignItems: 'center' }}
            onPress={async () => {
              if (draft.reminder) return update({ reminder: false })
              try {
                if (await requestReminders()) return update({ reminder: true })
              } catch { /* Show the same non-sensitive message for unavailable notification service. */ }
              Alert.alert(tr('Уведомления недоступны'), tr('Проверьте разрешение Android. Программу можно сохранить без напоминания.'))
            }}>
            <Text style={[heading, { flex: 1 }]}>{tr('Напоминание')}</Text>
            <View pointerEvents="none" importantForAccessibility="no-hide-descendants" accessibilityElementsHidden>
              <Switch accessible={false} value={draft.reminder} />
            </View>
          </Pressable>
          <Text style={{ color: colors.secondary, fontSize: 16 }}>{tr('В выбранные дни на этом устройстве. Android может задержать уведомление.')}</Text>
        </View>
        <Action label={tr('Сохранить')} onPress={confirm} />
        <Link label={tr('Отмена')} press={close} />
      </Page>
    </SafeAreaProvider>
  </Modal>
}

export function Programs({ library, topics, pending, start, refresh }: Props) {
  const { colors, tr, language } = useAppearance()
  const days = [tr('Пн'), tr('Вт'), tr('Ср'), tr('Чт'), tr('Пт'), tr('Сб'), tr('Вс')]
  const [editor, setEditor] = useState<Program | null>()
  const [selected, select] = useState('')
  const { lesson, lessonTap } = useLocalSearchParams<{ lesson?: string, lessonTap?: string }>()
  useEffect(() => {
    if (typeof lesson === 'string') select(lesson)
  }, [lesson, lessonTap])
  const rows = useMemo(() => {
    try {
      return library.programs.list().map(program => ({
        program, progress: library.study.progress(program.id), next: library.programs.nextLesson(program)
      }))
    } catch { return null }
  }, [library, topics])
  const copy = { fontSize: 16, color: colors.secondary }
  function save(input: ProgramInput, id?: string) {
    try {
      const saved = library.programs.save(input, id)
      select(saved)
      reconcile(library, language, editor !== undefined && input.reminder ? saved : undefined)
      setEditor(undefined)
      refresh()
    } catch { Alert.alert(tr('Не удалось сохранить программу'), tr('Проверьте темы и расписание. Можно сохранить до 100 программ.')) }
  }
  function remove(program: Program) {
    Alert.alert(tr('Удалить программу?'), tr('Карточки и история сохранятся.'), [
      { text: tr('Отмена'), style: 'cancel' },
      { text: tr('Удалить'), style: 'destructive', onPress: () => {
        try {
          library.programs.remove(program.id)
          reconcile(library, language)
          select('')
          refresh()
        } catch { Alert.alert(tr('Не удалось удалить программу')) }
      } }
    ])
  }
  return <View style={{ borderTopWidth: 1, borderColor: colors.border, paddingTop: 16, gap: 12 }}>
    <Text accessibilityRole="header" style={[styles.heading, { color: colors.text }]}>{tr('Учебные программы')}</Text>
    {!rows && <Text style={copy}>{tr('Не удалось загрузить программы.')}</Text>}
    {rows?.map(({ program: p, progress, next }) => {
      const expanded = selected === p.id
      const date = next === null ? null : new Date(next)
      function launch(mode: StudyOptions['mode']) {
        start({ mode, programId: p.id, limit: 100, categoryId: null })
      }
      return <View key={p.id} style={styles.group}>
        <Pressable accessibilityRole="button" accessibilityState={{ expanded }} onPress={() => select(expanded ? '' : p.id)}
          style={{ flexDirection: 'row', gap: 12, alignItems: 'center', minHeight: 48 }}>
          <Icon name="cards" color={colors.primary} />
          <View style={{ flex: 1, gap: 4 }}>
            <Text style={{ color: colors.text, fontSize: 16, fontWeight: '600' }}>{p.name}</Text>
            <Text style={copy}>{tr('Карточек за неделю ·')} {progress.weekly} {tr('из')} {weeklyTarget(p)}</Text>
            <View style={{ height: 4, backgroundColor: colors.border, borderRadius: 4 }}>
              <View style={{ height: 4, backgroundColor: colors.primary, borderRadius: 4,
                width: `${Math.min(100, progress.weekly * 100 / weeklyTarget(p))}%` }} />
            </View>
            <Text style={copy}>{date ? `${tr('Далее ·')} ${date.getDate()}.${String(date.getMonth() + 1).padStart(2, '0')} ${tr('в')} ${clockTime(p.minute)}` : tr('На паузе')}</Text>
          </View>
          <View style={{ transform: [{ rotate: expanded ? '-90deg' : '180deg' }] }}><Icon name="back" color={colors.secondary} /></View>
        </Pressable>
        {expanded && <>
          <Text style={copy}>{days.filter((_, i) => p.weekdays & (1 << i)).join(', ')} · {clockTime(p.minute)}</Text>
          <Text style={copy}>{tr('Изучено')} {progress.learned} {tr('из')} {progress.total}</Text>
          <Text style={copy}>{tr('Напоминание ·')} {p.active && p.reminder && optedIn(library, p.id) ? tr('включено') : tr('выключено')}</Text>
          <Text style={copy}>{tr('Лимит ·')} {p.limitValue} {p.limitKind === 'cards' ? tr('карт.') : tr('мин.')}</Text>
          {!progress.total ? <Text style={copy}>{tr('Добавьте карточки в выбранные темы.')}</Text>
            : pending ? <Text style={copy}>{tr('Сначала завершите начатое занятие. Нажмите «Продолжить» вверху.')}</Text>
            : p.active && <>
              <Action label={tr('Начать занятие')} onPress={() => launch('scheduled')} />
              <Link label={tr('Тренировка без изменения сроков')} press={() => launch('practice')} />
            </>}
          <Link label={p.active ? tr('Приостановить') : tr('Активировать')} press={() => save({ ...p, active: !p.active }, p.id)} />
          <Link label={tr('Редактировать')} press={() => setEditor(p)} />
          <Link label={tr('Удалить программу')} press={() => remove(p)} />
        </>}
      </View>
    })}
    <Link label={tr('+ Программа')} press={() => topics.length ? setEditor(null) : Alert.alert(tr('Сначала создайте тему в библиотеке'))} />
    {editor !== undefined && <Editor topics={topics} program={editor} library={library} close={() => setEditor(undefined)}
      save={input => save(input, editor?.id)} />}
  </View>
}

const styles = StyleSheet.create({
  heading: { fontSize: 20, fontWeight: '600' },
  field: { minHeight: 48, borderRadius: 12, borderWidth: 1, fontSize: 16, padding: 12 },
  choice: { minHeight: 48, minWidth: 48, paddingHorizontal: 8, paddingVertical: 8, justifyContent: 'center',
    alignItems: 'center', borderWidth: 1, borderRadius: 12 },
  group: { gap: 8 },
  row: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 }
})
