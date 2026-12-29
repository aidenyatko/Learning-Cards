import type { Category } from '@learning-cards/storage/src/library'

export function flatten(categories: Category[]) {
  const children = new Map<string | null, Category[]>()
  for (const row of categories) {
    const group = children.get(row.parentId) ?? []
    group.push(row)
    children.set(row.parentId, group)
  }
  const pending = (children.get(null) ?? []).map(row => ({ ...row, path: row.name })).reverse()
  const result: (Category & { path: string })[] = []
  while (pending.length) {
    const row = pending.pop()
    if (!row) break
    result.push(row)
    for (const child of (children.get(row.id) ?? []).reverse()) {
      pending.push({ ...child, path: row.path + ' > ' + child.name })
    }
  }
  return result
}
