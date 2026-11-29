import { describe, expect, it } from 'vitest'
import {
  applyContribution,
  applyPrompts,
  matchContribution,
  matchPrompts,
  moduleContributionPacket,
  programmePromptsPacket,
  removeContribution,
} from '../src/logic/exchange'
import {
  newListItem,
  newModuleAssessment,
  newModuleReview,
  newProgrammeReview,
} from '../src/model/defaults'
import { ModuleContributionPacketSchema, TOOL_ID } from '../src/model/schema'

const moduleReview = () =>
  newModuleReview({
    title: 'Sustainable Operations',
    code: 'BUS3004',
    stage: 3,
    updatedAt: '2026-10-01T10:00:00.000Z',
    outcomesCompetencies: ['systems', 'strategic'],
    sdgs: [{ sdg: 12, note: 'Supply chain redesign' }],
    assessments: [newModuleAssessment({ title: 'Project', role: 'central', visibility: 'yes' })],
    nextSteps: [newListItem('Share the project brief'), newListItem('')],
    contribution: 'Develops strategic action through an authentic project.',
  })

describe('module → programme', () => {
  it('exports a valid, tool-marked packet', () => {
    const packet = moduleContributionPacket(moduleReview())
    expect(packet.tool).toBe(TOOL_ID)
    expect(ModuleContributionPacketSchema.safeParse(packet).success).toBe(true)
    expect(packet.snapshot.sdgs).toEqual([{ sdg: 12, note: 'Supply chain redesign' }])
    expect('programmePriorities' in packet.snapshot).toBe(false)
  })

  it('imports a contribution without changing the rest of the programme review', () => {
    const p = newProgrammeReview({ title: 'Business', strengths: 'Ours' })
    const packet = moduleContributionPacket(moduleReview())
    expect(matchContribution(p, packet)).toBe('new')
    const next = applyContribution(p, packet)
    expect(next.moduleContributions).toHaveLength(1)
    expect(next.strengths).toBe('Ours')
    expect(next.moduleContributions[0].snapshot.nextSteps).toHaveLength(1)
    expect(p.moduleContributions).toHaveLength(0)
  })

  it('recognises repeat and newer imports, keeping programme notes', () => {
    const m = moduleReview()
    let p = applyContribution(newProgrammeReview(), moduleContributionPacket(m))
    p = { ...p, moduleContributions: [{ ...p.moduleContributions[0], programmeNotes: 'Notes' }] }
    expect(matchContribution(p, moduleContributionPacket(m))).toBe('same')
    expect(applyContribution(p, moduleContributionPacket(m))).toBe(p)
    const newer = { ...m, updatedAt: '2026-11-01T10:00:00.000Z', contribution: 'Updated' }
    expect(matchContribution(p, moduleContributionPacket(newer))).toBe('newer')
    const q = applyContribution(p, moduleContributionPacket(newer))
    expect(q.moduleContributions[0].snapshot.contribution).toBe('Updated')
    expect(q.moduleContributions[0].programmeNotes).toBe('Notes')
    const older = { ...m, updatedAt: '2026-09-01T10:00:00.000Z' }
    expect(matchContribution(q, moduleContributionPacket(older))).toBe('older')
  })

  it('removes a contribution', () => {
    const m = moduleReview()
    const p = applyContribution(newProgrammeReview(), moduleContributionPacket(m))
    expect(removeContribution(p, m.id).moduleContributions).toEqual([])
  })
})

describe('programme → module', () => {
  it('sends non-empty priorities and questions as prompts', () => {
    const p = newProgrammeReview({
      title: 'Business',
      priorities: [newListItem('Make sustainability visible in criteria'), newListItem(' ')],
      moduleQuestions: [newListItem('Where do students reflect on values?')],
    })
    const packet = programmePromptsPacket(p)
    expect(packet.prompts.map((x) => x.kind)).toEqual(['priority', 'question'])
  })

  it('keeps responses to prompts that still exist when a newer set arrives', () => {
    const q1 = newListItem('Q1')
    const q2 = newListItem('Q2')
    const p = newProgrammeReview({ moduleQuestions: [q1, q2], updatedAt: '2026-10-01T00:00:00Z' })
    let m = applyPrompts(newModuleReview(), programmePromptsPacket(p))
    m = {
      ...m,
      programmePriorities: [
        { ...m.programmePriorities[0], responses: { [q1.id]: 'A1', [q2.id]: 'A2' } },
      ],
    }
    const p2 = { ...p, moduleQuestions: [q1], updatedAt: '2026-11-01T00:00:00Z' }
    expect(matchPrompts(m, programmePromptsPacket(p2))).toBe('newer')
    const next = applyPrompts(m, programmePromptsPacket(p2))
    expect(next.programmePriorities[0].responses).toEqual({ [q1.id]: 'A1' })
  })
})
