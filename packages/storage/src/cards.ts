export interface CardInput {
  type: 'flashcard' | 'multiple_choice'
  term: string
  answer: string
  explanation?: string | null
  wrong?: readonly string[]
}

export interface Card extends CardInput {
  id: string
  categoryId: string
  explanation: string | null
  wrong: string[]
  createdAt: number
  updatedAt: number
}

type InvalidField = 'type' | 'term' | 'answer' | 'explanation' | 'wrong'

export class CardValidationError extends Error {
  readonly field: InvalidField

  constructor(field: InvalidField) {
    super('Invalid card field: ' + field)
    this.field = field
  }
}

// Compare trimmed text but retain original whitespace for Markdown and code.
function comparisonKey(value: string, field: InvalidField): string {
  if (typeof value !== 'string' || value.includes('\0')) throw new CardValidationError(field)
  let start = 0
  let end = value.length
  while (start < end && /[\s\u0085]/.test(value.charAt(start))) start++
  while (end > start && /[\s\u0085]/.test(value.charAt(end - 1))) end--
  const key = value.slice(start, end)
  if (!key) throw new CardValidationError(field)
  return key
}

export function validateCard(input: CardInput): Required<CardInput> {
  if (!input || (input.type !== 'flashcard' && input.type !== 'multiple_choice')) {
    throw new CardValidationError('type')
  }
  const { type, term, answer, explanation = null, wrong = [] } = input
  comparisonKey(term, 'term')
  const keys = new Set([comparisonKey(answer, 'answer')])
  if (explanation !== null && (typeof explanation !== 'string' || explanation.includes('\0'))) {
    throw new CardValidationError('explanation')
  }
  if (!Array.isArray(wrong) || (type === 'flashcard'
    ? wrong.length !== 0
    : wrong.length !== 2 && wrong.length !== 3)) {
    throw new CardValidationError('wrong')
  }
  for (const option of wrong) {
    const key = comparisonKey(option, 'wrong')
    if (keys.has(key)) throw new CardValidationError('wrong')
    keys.add(key)
  }
  return { type, term, answer, explanation, wrong: [...wrong] }
}
