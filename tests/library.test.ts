import { describe, expect, it } from 'vitest'
import { newModuleReview, newProgrammeReview } from '../src/model/defaults'
import { parseImport } from '../src/store/importFile'
import {
  INDEX_KEY,
  deleteReview,
  importIntoLibrary,
  libraryBundle,
  listReviews,
  loadReview,
  saveReview,
} from '../src/store/library'
import { MemoryStorage } from './memoryStorage'

describe('saved reviews', () => {
  it('stores each review under its own ESD-prefixed key', () => {
    const s = new MemoryStorage()
    const p = newProgrammeReview({ title: 'Business' })
    const m = newModuleReview({ code: 'BUS1001' })
    saveReview(s, p)
    saveReview(s, m)
    expect(s.keys().every((k) => k.startsWith('setu-esd:'))).toBe(true)
    expect(s.keys()).toContain(INDEX_KEY)
    expect(listReviews(s, 'module').map((e) => e.id)).toEqual([m.id])
    expect(loadReview(s, p.id)?.title).toBe('Business')
    deleteReview(s, p.id)
    expect(loadReview(s, p.id)).toBeUndefined()
    expect(listReviews(s).map((e) => e.id)).toEqual([m.id])
  })

  it('round-trips a bundle and asks before replacing a saved review', () => {
    const s = new MemoryStorage()
    const p = newProgrammeReview({ title: 'Business' })
    saveReview(s, p)
    const bundle = JSON.stringify(libraryBundle(s))

    const kept = importIntoLibrary(s, parseImport(bundle), () => 'keep-both')
    expect(kept.ok).toBe(true)
    expect(listReviews(s)).toHaveLength(2)

    const replaced = importIntoLibrary(s, parseImport(bundle), () => 'replace')
    expect(replaced.ok).toBe(true)
    expect(listReviews(s)).toHaveLength(2)
  })

  it('writes nothing for an invalid file', () => {
    const s = new MemoryStorage()
    const result = importIntoLibrary(s, parseImport('{}'), () => 'replace')
    expect(result.ok).toBe(false)
    expect(s.keys()).toEqual([])
  })
})
