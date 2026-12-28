const separator = '>'
// ECMAScript whitespace includes BOM but omits Unicode NEXT LINE.
const whitespace = /[\s\u0085]/

export function normalizeCategoryName(name: string): string {
  if (name.includes('\0') || name.includes(separator)) {
    throw new RangeError('Category name cannot contain NUL or >')
  }
  let start = 0
  let end = name.length
  while (start < end && whitespace.test(name.charAt(start))) start++
  while (end > start && whitespace.test(name.charAt(end - 1))) end--
  if (start === end) throw new RangeError('Category name cannot be empty')
  return name.slice(start, end)
}

export function parseCategoryPath(path: string): string[] {
  return path.split(separator).map(normalizeCategoryName)
}

export function formatCategoryPath(names: readonly string[]): string {
  if (names.length === 0) throw new RangeError('Category path cannot be empty')
  return Array.from(names, normalizeCategoryName).join(` ${separator} `)
}
