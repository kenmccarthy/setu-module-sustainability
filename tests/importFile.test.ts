import { describe, expect, it } from 'vitest'
import { moduleContributionPacket, programmePromptsPacket } from '../src/logic/exchange'
import { statementExport } from '../src/logic/statement'
import { newModuleReview, newProgrammeReview } from '../src/model/defaults'
import { contributionFromImport, promptsFromImport } from '../src/store/exchangeImport'
import { OTHER_TOOL_ERROR, parseImport } from '../src/store/importFile'

const json = (x: unknown) => JSON.stringify(x)

describe('reading files', () => {
  it('reads a programme or module review', () => {
    const p = parseImport(json(newProgrammeReview({ title: 'Business' })))
    expect(p.ok && p.type === 'review' && p.review.kind).toBe('programme')
    const m = parseImport(json(newModuleReview({ code: 'BUS1001' })))
    expect(m.ok && m.type === 'review' && m.review.kind).toBe('module')
  })

  it('rejects files from the AI Integration Review, which have no ESD tool marker', () => {
    const { tool: _tool, ...aiLike } = newProgrammeReview({ title: 'AI review' })
    expect(parseImport(json({ ...aiLike, schemaVersion: 2 }))).toEqual({
      ok: false,
      error: OTHER_TOOL_ERROR,
    })
    expect(parseImport(json({ programme: {}, modules: [], schemaVersion: 1 }))).toEqual({
      ok: false,
      error: OTHER_TOOL_ERROR,
    })
  })

  it('rejects newer schema versions, invalid JSON and exported statements', () => {
    const newer = parseImport(json({ ...newModuleReview(), schemaVersion: 9 }))
    expect(newer.ok).toBe(false)
    expect(parseImport('{not json').ok).toBe(false)
    const st = parseImport(json(statementExport(newProgrammeReview())))
    expect(st.ok).toBe(false)
  })

  it('drops unknown competency ids instead of rejecting the review', () => {
    const r = parseImport(
      json(newModuleReview({ outcomesCompetencies: ['systems'] })).replace(
        '"systems"',
        '"systems","made_up"',
      ),
    )
    expect(
      r.ok && r.type === 'review' && r.review.kind === 'module' && r.review.outcomesCompetencies,
    ).toEqual(['systems'])
  })
})

describe('exchange imports', () => {
  it('accepts a contribution or a whole module review for a programme', () => {
    const m = newModuleReview({ code: 'BUS1001' })
    expect(contributionFromImport(parseImport(json(moduleContributionPacket(m)))).ok).toBe(true)
    expect(contributionFromImport(parseImport(json(m))).ok).toBe(true)
    expect(contributionFromImport(parseImport(json(newProgrammeReview()))).ok).toBe(false)
  })
  it('accepts prompts or a whole programme review for a module', () => {
    const p = newProgrammeReview()
    expect(promptsFromImport(parseImport(json(programmePromptsPacket(p)))).ok).toBe(true)
    expect(promptsFromImport(parseImport(json(p))).ok).toBe(true)
    expect(promptsFromImport(parseImport(json(newModuleReview()))).ok).toBe(false)
  })
})
