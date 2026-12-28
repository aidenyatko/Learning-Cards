import { EmptyState, Page } from '../src/ui'

export default function Statistics() {
  return (
    <Page title="Статистика">
      <EmptyState icon="stats" title="Пока нет повторений"
        description="После первого занятия здесь появятся результаты повторений." />
    </Page>
  )
}
