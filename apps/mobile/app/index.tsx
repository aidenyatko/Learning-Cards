import type { Mode, Question, StudyOptions, StudySummary } from '@learning-cards/storage/src/study'
import { useFocusEffect, useRouter } from 'expo-router'
import { useCallback, useContext, useState } from 'react'
import { Alert, Modal, Pressable, Text, View } from 'react-native'
import { SafeAreaProvider } from 'react-native-safe-area-context'
import { Icon } from '../src/icons'
import { LibraryContext } from '../src/library'
import { Link } from '../src/NodeCards'
import { Study } from '../src/Study'
import { Programs } from '../src/Programs'
import { completionMessage, finishMessage } from '../src/programTime'
import { flatten } from '../src/topics'
import { Action, EmptyState, Page, useAppearance } from '../src/ui'

const defaults: StudyOptions = { mode: 'scheduled', limit: 20, categoryId: null }
type Dashboard = StudySummary & { pending: Question | null; topics: ReturnType<typeof flatten> }

type Setting = 'categoryId' | 'mode' | 'limit'
type Choice = { value: string | number | null, label: string }

function Selector({ title, choices, value, expanded, toggle, choose }: {
  title: string, choices: Choice[], value: Choice['value'], expanded: boolean,
  toggle: () => void, choose: (value: Choice['value']) => void
}) {
  const { colors } = useAppearance()
  const current = choices.find(item => item.value === value)?.label
  return <View style={{ gap: 8 }}>
    <Text style={{ fontSize: 16, fontWeight: '600', color: colors.text }}>{title}</Text>
    <Pressable accessibilityRole="button" accessibilityLabel={title} accessibilityValue={{ text: current }}
      accessibilityState={{ expanded }} onPress={toggle}
      style={{ minHeight: 48, padding: 12, borderRadius: 12, borderWidth: 1, backgroundColor: colors.card,
        borderColor: expanded ? colors.primary : colors.border, flexDirection: 'row', alignItems: 'center', gap: 8 }}>
      <Text style={{ flex: 1, fontSize: 16, color: colors.text }}>{current}</Text>
      <View style={{ transform: [{ rotate: expanded ? '180deg' : '0deg' }] }}>
        <Icon name="down" color={colors.secondary} />
      </View>
    </Pressable>
    {expanded && choices.map(item => {
      const selected = value === item.value
      return <Pressable key={String(item.value)} accessibilityRole="button" accessibilityState={{ selected }}
        onPress={() => choose(item.value)}
        style={{ minHeight: 48, justifyContent: 'center', padding: 12, borderRadius: 12,
          backgroundColor: selected ? colors.tint : colors.card }}>
        <Text style={{ color: selected ? colors.primary : colors.text, fontSize: 16 }}>
          {selected ? '✓ ' : ''}{item.label}
        </Text>
      </Pressable>
    })}
  </View>
}

export default function Home() {
  const router = useRouter()
  const provider = useContext(LibraryContext)
  if (!provider) throw new Error('Missing library provider')
  const library = provider
  const { colors, tr } = useAppearance()
  const modes: Record<Mode, string> = {
    scheduled: tr('По расписанию и новые'),
    new: tr('Только новые'),
    mistakes: tr('Ошибки к повторению'),
    practice: tr('Тренировка без изменения сроков')
  }
  const [data, setData] = useState<Dashboard | null>(null)
  const [question, setQuestion] = useState<Question | null>(null)
  const [message, setMessage] = useState('')
  const [options, setOptions] = useState(defaults)
  const [picker, setPicker] = useState<Setting | null>(null)
  const [configuring, configure] = useState(false)

  const refresh = useCallback((notice = '') => {
    setPicker(null)
    try {
      const topics = flatten(library.listCategories())
      setOptions(last => last.categoryId && !topics.some(t => t.id === last.categoryId) ? defaults : last)
      setData({ ...library.study.summary(), topics })
      setMessage(notice)
    } catch {
      setData(null)
      setMessage(tr('Не удалось загрузить занятие.'))
    }
  }, [library, tr])
  useFocusEffect(useCallback(() => {
    refresh()
  }, [refresh]))
  useFocusEffect(useCallback(() => {
    if (question || configuring) return
    const timer = setInterval(() => refresh(message), 60000)
    return () => clearInterval(timer)
  }, [refresh, question, configuring, message]))

  function start(program?: StudyOptions) {
    configure(false)
    setPicker(null)
    try {
      const first = data?.pending ? library.study.resume() : library.study.start(program ?? options)
      if (first) setQuestion(first)
      else if (data?.pending) refresh(tr('Занятие уже завершено. Выберите новое.'))
      else refresh(tr('В этом режиме пока нет карточек. Выберите другую тему или тренировку.'))
    } catch {
      refresh(tr('Не удалось начать занятие. Попробуйте ещё раз.'))
    }
  }

  function choose(change: Partial<StudyOptions>) {
    setOptions({ ...options, ...change })
    setPicker(null)
    setMessage('')
  }

  function cancel() {
    setPicker(null)
    configure(false)
  }

  if (!data) return <Page title={tr('Главная')} branded>{!!message && <>
    <Text style={{ color: colors.text, fontSize: 16 }}>{message}</Text>
    <Action label={tr('Попробовать снова')} onPress={() => refresh()} />
  </>}</Page>
  const programs = <Programs library={library} topics={data.topics} pending={!!data.pending}
    refresh={() => refresh()} start={start} />
  if (data.total) return (
    <Page title={tr('Главная')} branded>
      <Text style={{ color: colors.text, fontSize: 20, fontWeight: '600' }}>{tr('Сегодня')}</Text>
      <View style={{ flexDirection: 'row', gap: 8, flexWrap: 'wrap' }}>
        {([[tr('К повторению'), data.due], [tr('Новых'), data.unseen], [tr('Ошибок'), data.mistakes]] as const)
          .map(([label, count]) => (
            <View key={label} style={{ flexGrow: 1, minWidth: 80, paddingHorizontal: 8, paddingVertical: 16,
              borderWidth: 1, borderColor: colors.border, backgroundColor: colors.card, borderRadius: 12, gap: 4 }}>
              <Text style={{ color: colors.text, fontSize: 28, fontWeight: '700', textAlign: 'center' }}>{count}</Text>
              <Text style={{ color: colors.secondary, fontSize: 14, textAlign: 'center' }}>{label}</Text>
            </View>
          ))}
      </View>
      <Action label={data.pending ? tr('Продолжить сессию') : tr('Начать сессию')}
        onPress={() => data.pending ? start() : configure(true)} />
      {!!message && <Text accessibilityLiveRegion="polite" style={{ color: colors.text, fontSize: 16 }}>{message}</Text>}
      {data.pending &&
        <Text style={{ color: colors.secondary, fontSize: 16 }}>
          {tr('Пройдено')} {data.pending.completed} {tr('из')} {data.pending.total}
        </Text>}
      {programs}
      {configuring && <Modal statusBarTranslucent navigationBarTranslucent
        onRequestClose={() => picker ? setPicker(null) : cancel()}>
        <SafeAreaProvider>
          <Page title={tr('Новая сессия')} bottomInset>
            <Selector title={tr('Тема')} value={options.categoryId} expanded={picker === 'categoryId'}
              toggle={() => setPicker(picker === 'categoryId' ? null : 'categoryId')}
              choices={[{ value: null, label: tr('Все темы') }, ...data.topics.map(t => ({ value: t.id, label: t.path }))]}
              choose={categoryId => choose({ categoryId: categoryId as string | null })} />
            <Selector title={tr('Режим')} value={options.mode} expanded={picker === 'mode'}
              toggle={() => setPicker(picker === 'mode' ? null : 'mode')}
              choices={Object.entries(modes).map(([value, label]) => ({ value, label }))}
              choose={mode => choose({ mode: mode as Mode })} />
            <Selector title={tr('Лимит карточек')} value={options.limit} expanded={picker === 'limit'}
              toggle={() => setPicker(picker === 'limit' ? null : 'limit')}
              choices={[5, 10, 20, 50, 100].map(value => ({ value, label: String(value) }))}
              choose={limit => choose({ limit: Number(limit) })} />
            <Action label={tr('Начать')} onPress={() => start()} />
            <Link label={tr('Отмена')} press={cancel} />
          </Page>
        </SafeAreaProvider>
      </Modal>}
      {question && <Study question={question} finish={() => {
        try {
          const result = library.study.finish(question.sessionId)
          setQuestion(null)
          refresh(finishMessage(result, tr))
        } catch {
          Alert.alert(tr('Не удалось завершить сессию'), tr('Повторите попытку.'))
        }
      }} close={() => {
        setQuestion(null)
        refresh(question.expiresAt !== null && Date.now() >= question.expiresAt ? tr('Время занятия истекло.') : '')
      }} submit={(item, rating) => {
        const { next, saved } = library.study.submitResult(item, rating)
        setQuestion(next)
        if (!next) refresh(completionMessage(saved, tr))
      }} />}
    </Page>
  )
  return (
    <Page title={tr('Главная')} branded>
      <EmptyState icon="cards" title={tr('Начните с первой карточки')}
        description={tr('В библиотеке будут храниться ваши карточки и темы для повторения.')}>
        <Action label={tr('Открыть библиотеку')} onPress={() => router.navigate('/library')} />
      </EmptyState>
      {programs}
    </Page>
  )
}
