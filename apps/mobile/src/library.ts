import type { openLibrary } from '@learning-cards/storage/src/library'
import { createContext } from 'react'

export const LibraryContext = createContext<ReturnType<typeof openLibrary> | null>(null)
export const ReloadContext = createContext(() => {})

// SQLite supplies random bytes on device, even without Web Crypto in Hermes.
export function newId(db: { getFirstSync<T>(sql: string): T | null }): string {
  const bytes = db.getFirstSync<{ hex: string }>('SELECT lower(hex(randomblob(16))) AS hex')?.hex
  if (!bytes || bytes.length !== 32) throw new Error('UUID generation failed')
  const variant = (8 | (parseInt(bytes.charAt(16), 16) & 3)).toString(16)
  return [
    bytes.slice(0, 8), bytes.slice(8, 12), '4' + bytes.slice(13, 16),
    variant + bytes.slice(17, 20), bytes.slice(20)
  ].join('-')
}
