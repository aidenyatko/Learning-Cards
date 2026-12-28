import { EmptyState, Page } from '../src/ui'

export default function Library() {
  return (
    <Page title="Библиотека">
      <EmptyState icon="library" title="Карточек пока нет"
        description="Здесь появятся ваши карточки, сгруппированные по темам." />
    </Page>
  )
}
