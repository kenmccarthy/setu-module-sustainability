import { describe, expect, it } from 'vitest'
import {
  assessmentAnswered,
  moduleProgress,
  moduleSummary,
  moduleSummaryText,
} from '../src/logic/moduleSummary'
import {
  NOT_ANSWERED,
  programmeProgress,
  programmeSummary,
  programmeSummaryText,
} from '../src/logic/programmeSummary'
import { newModuleAssessment, newModuleReview, newProgrammeReview } from '../src/model/defaults'
import { sample } from './fixture'

const block = (blocks: { id: string; lines: string[] }[], id: string) =>
  blocks.find((b) => b.id === id)?.lines ?? []

describe('module summary', () => {
  it('reports competencies, SDGs and each assessment without scores', () => {
    const m = newModuleReview({
      outcomesPosition: 'explicit',
      outcomesCompetencies: ['critical', 'systems'],
      sdgs: [
        { sdg: 13, note: 'Carbon audit' },
        { sdg: 4, note: '' },
      ],
      assessments: [
        newModuleAssessment({
          title: 'Report',
          role: 'integrated',
          competencies: ['critical'],
          visibility: 'partially',
        }),
      ],
    })
    const s = moduleSummary(m)
    expect(block(s, 'outcomes')).toEqual([
      'Current position: There are opportunities to make sustainability-related learning more explicit',
      // Framework order, not selection order.
      'Competencies supported: Systems thinking, Critical thinking',
      'Connected to SDG 4 Quality education',
      'Connected to SDG 13 Climate action: Carbon audit',
    ])
    expect(block(s, 'assessments')[0]).toBe(
      'Report: Integrated element. Competencies demonstrated: Critical thinking. Visible in brief and criteria: Partially – it is implied but could be made more explicit',
    )
    expect(moduleSummaryText(m)).not.toMatch(/score|total/i)
  })

  it('counts an assessment answered once its role is recorded (and visibility, if relevant)', () => {
    expect(assessmentAnswered(newModuleAssessment({ role: 'not_focus' }))).toBe(true)
    expect(assessmentAnswered(newModuleAssessment({ role: 'central' }))).toBe(false)
    expect(assessmentAnswered(newModuleAssessment({ role: 'central', visibility: 'yes' }))).toBe(
      true,
    )
  })

  it('tracks progress by section', () => {
    expect(moduleProgress(newModuleReview())).toEqual({
      context: false,
      outcomes: false,
      teaching: false,
      assessment: false,
      reflection: false,
    })
    const done = sample().modules[0]
    expect(Object.values(moduleProgress(done)).every(Boolean)).toBe(true)
  })
})

describe('programme summary', () => {
  it('says "Not yet answered" for blank questions and reports only what was entered', () => {
    const r = newProgrammeReview({ title: 'Business' })
    const text = programmeSummaryText(r)
    expect(text).toContain(NOT_ANSWERED)
    expect(block(programmeSummary(r), 'progression')[0]).toBe('No progression has been mapped yet.')
  })

  it('covers every part of the review named in the document', () => {
    const ids = programmeSummary(sample().programme).map((b) => b.id)
    for (const id of [
      'challenges',
      'disciplinary',
      'competencies',
      'progression',
      'curriculum',
      'coherence',
      'strengths',
      'priorities',
      'questions',
    ])
      expect(ids).toContain(id)
  })

  it('tracks progress by section', () => {
    expect(Object.values(programmeProgress(newProgrammeReview())).some(Boolean)).toBe(false)
    expect(Object.values(programmeProgress(sample().programme)).every(Boolean)).toBe(true)
  })
})
