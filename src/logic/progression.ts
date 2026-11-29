/**
 * The sustainability competency progression map: cell keys, the I–P–E–D–N toggle rule, and what
 * linked module contributions report for each competency and stage.
 */
import { COMPETENCIES } from '../content/competencies'
import { NOT_EVIDENT, PROGRESSION_PHASES, type ProgressionPhase } from '../content/scales'
import type { ModuleContribution, ProgrammeReview } from '../model/schema'

/** Key of a progression-map cell: `${competencyId}:${stage}`. */
export const progressionKey = (competencyId: string, stage: number) => `${competencyId}:${stage}`

/**
 * Toggle one indicator in a cell. I, P, E and D can be combined; "Not yet evident" cannot, so
 * choosing it clears the others and choosing any other clears it. Phases stay in I–P–E–D–N order.
 */
export function togglePhase(current: readonly string[], phase: ProgressionPhase): string[] {
  if (current.includes(phase)) return current.filter((p) => p !== phase)
  const next =
    phase === NOT_EVIDENT ? [phase] : [...current.filter((p) => p !== NOT_EVIDENT), phase]
  return PROGRESSION_PHASES.map((p) => p.value).filter((p) => next.includes(p))
}

export const phaseShort = (phase: string) =>
  PROGRESSION_PHASES.find((p) => p.value === phase)?.short ?? phase

/** One line per competency with entries, e.g. "Systems thinking: Stage 1 (I), Stage 3 (P, D)". */
export function progressionLines(r: Pick<ProgrammeReview, 'stages' | 'progression'>): string[] {
  return COMPETENCIES.flatMap((c) => {
    const cells = Array.from({ length: r.stages }, (_, i) => i + 1)
      .map((s) => ({ s, phases: r.progression[progressionKey(c.id, s)] ?? [] }))
      .filter((cell) => cell.phases.length)
      .map((cell) => `Stage ${cell.s} (${cell.phases.map(phaseShort).join(', ')})`)
    return cells.length ? [`${c.label}: ${cells.join(', ')}`] : []
  })
}

/** Competencies with at least one Introduced, Practised, Extended or Demonstrated entry. */
export function mappedCompetencies(r: Pick<ProgrammeReview, 'stages' | 'progression'>) {
  return COMPETENCIES.filter((c) =>
    Array.from({ length: r.stages }, (_, i) => i + 1).some((s) =>
      (r.progression[progressionKey(c.id, s)] ?? []).some((p) => p !== NOT_EVIDENT),
    ),
  )
}

/** Competencies marked Demonstrated at some stage. */
export function demonstratedCompetencies(r: Pick<ProgrammeReview, 'stages' | 'progression'>) {
  return COMPETENCIES.filter((c) =>
    Array.from({ length: r.stages }, (_, i) => i + 1).some((s) =>
      (r.progression[progressionKey(c.id, s)] ?? []).includes('demonstrated'),
    ),
  )
}

export interface ModuleEvidence {
  /** Module name (code, or title). */
  module: string
  /** The module's learning outcomes support the competency. */
  outcomes: boolean
  /** At least one of the module's assessments lets students demonstrate it. */
  assessed: boolean
}

const moduleName = (c: ModuleContribution) =>
  c.snapshot.code.trim() || c.snapshot.title.trim() || 'Untitled module'

/**
 * For each `${competencyId}:${stage}` cell, the linked modules that report the competency in
 * their learning outcomes or assessments. Module stages beyond the programme's are ignored.
 */
export function moduleEvidence(r: ProgrammeReview): Record<string, ModuleEvidence[]> {
  const out: Record<string, ModuleEvidence[]> = {}
  for (const c of r.moduleContributions) {
    const s = c.snapshot
    if (s.stage > r.stages) continue
    const assessed = new Set(s.assessments.flatMap((a) => a.competencies))
    for (const comp of COMPETENCIES) {
      const outcomes = s.outcomesCompetencies.includes(comp.id)
      const isAssessed = assessed.has(comp.id)
      if (!outcomes && !isAssessed) continue
      const key = progressionKey(comp.id, s.stage)
      ;(out[key] ??= []).push({ module: moduleName(c), outcomes, assessed: isAssessed })
    }
  }
  return out
}
