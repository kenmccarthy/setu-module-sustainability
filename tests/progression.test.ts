import { describe, expect, it } from 'vitest'
import {
  demonstratedCompetencies,
  mappedCompetencies,
  moduleEvidence,
  progressionLines,
  togglePhase,
} from '../src/logic/progression'
import { applyContribution, moduleContributionPacket } from '../src/logic/exchange'
import { newModuleAssessment, newModuleReview, newProgrammeReview } from '../src/model/defaults'

describe('progression map toggles', () => {
  it('combines introduced, practised, extended and demonstrated in I–P–E–D order', () => {
    let cell: string[] = []
    cell = togglePhase(cell, 'demonstrated')
    cell = togglePhase(cell, 'introduced')
    expect(cell).toEqual(['introduced', 'demonstrated'])
  })
  it('makes "not yet evident" exclusive in both directions', () => {
    expect(togglePhase(['introduced', 'practised'], 'not_evident')).toEqual(['not_evident'])
    expect(togglePhase(['not_evident'], 'practised')).toEqual(['practised'])
  })
  it('clears an indicator when toggled again', () => {
    expect(togglePhase(['practised', 'extended'], 'practised')).toEqual(['extended'])
  })
})

describe('progression summaries', () => {
  const r = newProgrammeReview({
    stages: 3,
    progression: {
      'systems:1': ['introduced'],
      'systems:3': ['practised', 'demonstrated'],
      'futures:2': ['not_evident'],
      // Beyond the programme's stages: ignored.
      'critical:5': ['demonstrated'],
    },
  })
  it('lists each mapped competency with its stages, in framework order', () => {
    expect(progressionLines(r)).toEqual([
      'Systems thinking: Stage 1 (I), Stage 3 (P, D)',
      'Futures thinking: Stage 2 (N)',
    ])
  })
  it('does not count "not yet evident" as development', () => {
    expect(mappedCompetencies(r).map((c) => c.id)).toEqual(['systems'])
    expect(demonstratedCompetencies(r).map((c) => c.id)).toEqual(['systems'])
  })
})

describe('module evidence for the map', () => {
  it('reports modules by competency and stage, marking those that assess it', () => {
    const m = newModuleReview({
      code: 'BUS3004',
      stage: 2,
      outcomesCompetencies: ['systems'],
      assessments: [newModuleAssessment({ competencies: ['systems', 'collaboration'] })],
    })
    const late = newModuleReview({ code: 'LATE', stage: 6, outcomesCompetencies: ['systems'] })
    let p = newProgrammeReview({ stages: 4 })
    p = applyContribution(p, moduleContributionPacket(m))
    p = applyContribution(p, moduleContributionPacket(late))
    const e = moduleEvidence(p)
    expect(e['systems:2']).toEqual([{ module: 'BUS3004', outcomes: true, assessed: true }])
    expect(e['collaboration:2']).toEqual([{ module: 'BUS3004', outcomes: false, assessed: true }])
    expect(Object.keys(e).some((k) => k.endsWith(':6'))).toBe(false)
    // Module findings never change the team's own map.
    expect(p.progression).toEqual({})
  })
})
