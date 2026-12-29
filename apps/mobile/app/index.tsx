import type { Mode, Question, StudyOptions, StudySummary } from '@learning-cards/storage/src/study'
import { useFocusEffect, useRouter } from 'expo-router'
import { useCallback, useContext, useState } from 'react'
import { Text, View } from 'react-native'
import { LibraryContext } from '../src/library'
import { Link } from '../src/NodeCards'
import { Study } from '../src/Study'
import { Programs } from '../src/Programs'
import { completionMessage } from '../src/programTime'
import { flatten } from '../src/topics'
import { Action, EmptyState, Page, useAppearance } from '../src/ui'

const modes: Record<Mode, string> = {
  scheduled: 'По расписанию и новые',
  new: 'Только новые',
  mistakes: 'Ошибки к повторению',
  practice: 'Тренировка без изменения сроков'
}
const defaults: StudyOptions = { mode: 'scheduled', limit: 20, categoryId: null }
type Dashboard = StudySummary & { pending: Question | null; topics: ReturnType<typeof flatten> }

export default function Home() {
  const router = useRouter()
  const provider = useContext(LibraryContext)
  if (!provider) throw new Error('Missing library provider')
  const library = provider
  const { colors } = useAppearance()
  const [data, setData] = useState<Dashboard | null>(null)
  const [question, setQuestion] = useState<Question | null>(null)
  const [message, setMessage] = useState('')
  const [options, setOptions] = useState(defaults)
  const [picker, setPicker] = useState<keyof StudyOptions | null>(null)

  const refresh = useCallback((notice = '') => {
    setPicker(null)
    try {
      const topics = flatten(library.listCategories())
      setOptions(last => last.categoryId && !topics.some(t => t.id === last.categoryId) ? defaults : last)
      setData({ ...library.study.summary(), topics })
      setMessage(notice)
    } catch {
      setData(null)
      setMessage('Не удалось загрузить занятие.')
    }
  }, [library])
  useFocusEffect(useCallback(() => {
    refresh()
  }, [refresh]))
  useFocusEffect(useCallback(() => {
    if (question || picker) return
    const timer = setInterval(() => refresh(message), 60000)
    return () => clearInterval(timer)
  }, [refresh, question, picker, message]))

  function start(program?: StudyOptions) {
    try {
      const first = data?.pending ? library.study.resume() : library.study.start(program ?? options)
      if (first) setQuestion(first)
      else if (data?.pending) refresh('Занятие уже завершено. Выберите новое.')
      else refresh('В этом режиме пока нет карточек. Выберите другую тему или тренировку.')
    } catch {
      refresh('Не удалось начать занятие. Попробуйте ещё раз.')
    }
  }

  function choose(change: Partial<StudyOptions>) {
    setOptions({ ...options, ...change })
    setPicker(null)
    setMessage('')
  }

  if (!data) return <Page title="Главная">{!!message && <>
    <Text style={{ color: colors.text, fontSize: 16 }}>{message}</Text>
    <Action label="Попробовать снова" onPress={() => refresh()} />
  </>}</Page>
  const programs = <Programs library={library} topics={data.topics} pending={!!data.pending}
    refresh={() => refresh()} start={start} />
  if (data.total) return (
    <Page title="Главная">
      <Text style={{ color: colors.text, fontSize: 20, fontWeight: '600' }}>Сегодня</Text>
      <View style={{ flexDirection: 'row', gap: 8, flexWrap: 'wrap' }}>
        {([['К повторению', data.due], ['Новых', data.unseen], ['Ошибок', data.mistakes]] as const)
          .map(([label, count]) => (
            <View key={label} style={{ flexGrow: 1, minWidth: 80, paddingHorizontal: 8, paddingVertical: 16,
              borderWidth: 1, borderColor: colors.border, backgroundColor: colors.card, borderRadius: 12, gap: 4 }}>
              <Text style={{ color: colors.text, fontSize: 28, fontWeight: '700', textAlign: 'center' }}>{count}</Text>
              <Text style={{ color: colors.secondary, fontSize: 14, textAlign: 'center' }}>{label}</Text>
            </View>
          ))}
      </View>
      <Action label={data.pending ? 'Продолжить' : 'Начать повторение'} onPress={() => start()} />
      {!!message && <Text accessibilityLiveRegion="polite" style={{ color: colors.text, fontSize: 16 }}>{message}</Text>}
      {programs}
      {data.pending ?
        <Text style={{ color: colors.secondary, fontSize: 16 }}>
          Пройдено {data.pending.completed} из {data.pending.total}
        </Text> :
        <View style={{ borderTopWidth: 1, borderColor: colors.border, paddingTop: 16, gap: 8 }}>
          <Text style={{ color: colors.text, fontSize: 20, fontWeight: '600' }}>Параметры занятия</Text>
          <Link label={data.topics.find(t => t.id === options.categoryId)?.path ?? 'Все темы'}
            press={() => setPicker(picker === 'categoryId' ? null : 'categoryId')} />
          {picker === 'categoryId' && <>
            <Link label="Все темы" press={() => choose({ categoryId: null })} />
            {data.topics.map(t => <Link key={t.id} label={t.path} press={() => choose({ categoryId: t.id })} />)}
          </>}
          <Link label={modes[options.mode]} press={() => setPicker(picker === 'mode' ? null : 'mode')} />
          {picker === 'mode' && (Object.keys(modes) as Mode[]).map(mode =>
            <Link key={mode} label={modes[mode]} press={() => choose({ mode })} />)}
          <Link label={`До ${options.limit} карточек`} press={() => setPicker(picker === 'limit' ? null : 'limit')} />
          {picker === 'limit' && [5, 10, 20, 50, 100].map(limit =>
            <Link key={limit} label={String(limit)} press={() => choose({ limit })} />)}
        </View>}
      {question && <Study question={question} close={() => {
        setQuestion(null)
        refresh(question.expiresAt !== null && Date.now() >= question.expiresAt ? 'Время занятия истекло.' : '')
      }} submit={(item, rating) => {
        const { next, saved } = library.study.submitResult(item, rating)
        setQuestion(next)
        if (!next) refresh(completionMessage(saved))
      }} />}
    </Page>
  )
  return (
    <Page title="Главная">
      <EmptyState icon="cards" title="Начните с первой карточки"
        description="В библиотеке будут храниться ваши карточки и темы для повторения.">
        <Action label="Открыть библиотеку" onPress={() => router.navigate('/library')} />
      </EmptyState>
      {programs}
    </Page>
  )
}
