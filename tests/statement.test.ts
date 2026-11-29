import { describe, expect, it } from 'vitest'
import {
  approveStatement,
  changedSinceAgreed,
  draftStatement,
  placeholders,
  revertToDraft,
  setSectionText,
  statementExport,
  statementSections,
  statementText,
} from '../src/logic/statement'
import { newProgrammeReview } from '../src/model/defaults'
import { sample } from './fixture'

describe('drafting the statement', () => {
  it('has five sections and placeholders where the review is blank', () => {
    const r = newProgrammeReview()
    expect(statementSections(r).map((s) => s.title)).toEqual([
      'Our Approach to ESD',
      'Graduate Capabilities',
      'Curriculum and Assessment',
      'Responsible Engagement',
      'Review and Development',
    ])
    const gaps = placeholders(r)
    expect(gaps.length).toBeGreaterThanOrEqual(5)
    expect(gaps.some((g) => g.text.includes('next review'))).toBe(true)
  })

  it('labels module findings as module observations and never as decisions', () => {
    const { programme } = sample()
    const all = Object.values(draftStatement(programme)).flat()
    const moduleSentences = all.filter((s) => /Module reviews/.test(s.text))
    expect(moduleSentences.length).toBeGreaterThan(0)
    expect(moduleSentences.every((s) => s.kind === 'module')).toBe(true)
  })

  it('describes priorities as proposed, not implemented', () => {
    const { programme } = sample()
    const review = draftStatement(programme).review
    const priority = review.find((s) => s.text.includes('priorities for development'))
    expect(priority?.kind).toBe('proposed')
  })

  it('can leave out module examples', () => {
    const { programme } = sample()
    const off = {
      ...programme,
      statement: { ...programme.statement, includeModuleExamples: false },
    }
    expect(
      Object.values(draftStatement(off))
        .flat()
        .some((s) => s.kind === 'module'),
    ).toBe(false)
  })
})

describe('editing and approval', () => {
  it('keeps the team’s own text and can go back to the draft', () => {
    const r = sample().programme
    const edited = setSectionText(r, 'approach', 'Our own words.')
    expect(statementSections(edited)[0]).toMatchObject({ text: 'Our own words.', edited: true })
    expect(statementSections(revertToDraft(edited, 'approach'))[0].edited).toBe(false)
  })

  it('needs who and when to agree, and notices later changes', () => {
    const r = sample().programme
    const blank = { programmeName: '', approvedBy: '', approvalDate: '', nextReviewDate: '' }
    expect(approveStatement(r, blank).ok).toBe(false)
    const result = approveStatement(r, {
      ...blank,
      approvedBy: 'Programme board',
      approvalDate: '2026-12-01',
    })
    if (!result.ok) throw new Error(result.error)
    expect(result.review.statement.status).toBe('agreed')
    expect(changedSinceAgreed(result.review)).toBe(false)
    const changed = setSectionText(result.review, 'review', 'Different text.')
    expect(changedSinceAgreed(changed)).toBe(true)
  })

  it('exports a tool-marked structured statement', () => {
    const r = sample().programme
    const x = statementExport(r)
    expect(x.tool).toBe('setu-esd-review')
    expect(x.sections).toHaveLength(5)
    expect(statementText(r)).toContain('Our Approach to ESD')
  })
})
