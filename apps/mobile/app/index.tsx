import { useRouter } from 'expo-router'
import { Action, EmptyState, Page } from '../src/ui'

export default function Home() {
  const router = useRouter()
  return (
    <Page title="Главная">
      <EmptyState icon="cards" title="Начните с первой карточки"
        description="В библиотеке будут храниться ваши карточки и темы для повторения.">
        <Action label="Открыть библиотеку" onPress={() => router.navigate('/library')} />
      </EmptyState>
    </Page>
  )
}
