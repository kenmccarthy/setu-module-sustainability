/**
 * Programme review summary and progress, as pure functions of the recorded responses. The
 * summary reports only what the team entered or selected: no scores, ratings or inferences.
 */
import { sdgName } from '../content/competencies'
import {
  ADDRESSED,
  COHERENCE_PROMPTS,
  COORDINATION,
  DEVELOPMENT_OF_LEARNING,
  EVIDENCE_OF_LEARNING,
  EVIDENT,
  OPPORTUNITIES,
  optionLabel,
} from '../content/scales'
import { CAPABILITIES, COHERENCE, CURRICULUM, PROGRESSION } from '../content/programme'
import type { ProgrammeReview } from '../model/schema'
import { progressionLines } from './progression'

export const NOT_ANSWERED = 'Not yet answered'

export interface SummaryBlock {
  id: string
  heading: string
  lines: string[]
}

const answer = <T extends string>(options: readonly { value: T; label: string }[], v: T | '') =>
  optionLabel(options, v) || NOT_ANSWERED

const nonEmpty = (...xs: string[]) => xs.map((x) => x.trim()).filter(Boolean)

export function programmeSummary(r: ProgrammeReview): SummaryBlock[] {
  const lines = progressionLines(r)
  const sdgs = [...r.sdgs]
    .sort((a, b) => a.sdg - b.sdg)
    .map((s) => (s.note.trim() ? `${sdgName(s.sdg)}: ${s.note.trim()}` : sdgName(s.sdg)))
  return [
    {
      id: 'context',
      heading: 'Programme context',
      lines: nonEmpty(
        r.title,
        [r.nfqLevel && `NFQ level ${r.nfqLevel}`, r.duration, r.stages && `${r.stages} stages`]
          .filter(Boolean)
          .join(' · '),
        r.academicUnit && `Faculty: ${r.academicUnit}`,
        r.coordinator && `Programme coordinator: ${r.coordinator}`,
        r.reviewDate && `Review date: ${r.reviewDate}`,
        r.team && `Review team: ${r.team}`,
      ),
    },
    {
      id: 'challenges',
      heading: 'Sustainability challenges relevant to the discipline',
      lines: [
        ...nonEmpty(r.challenges),
        ...(sdgs.length ? [`Connected SDGs: ${sdgs.join('; ')}`] : []),
      ],
    },
    {
      id: 'disciplinary',
      heading: 'Graduate capabilities: core disciplinary knowledge and capabilities',
      lines: nonEmpty(r.disciplinaryText),
    },
    {
      id: 'competencies',
      heading: 'Graduate capabilities: cross-cutting sustainability competencies',
      lines: nonEmpty(r.competenciesText),
    },
    {
      id: 'outcomes',
      heading: 'Programme learning outcomes',
      lines: [
        `${CAPABILITIES.checkpoint} ${answer(ADDRESSED, r.outcomesAdequate)}`,
        ...nonEmpty(r.outcomesComments),
      ],
    },
    {
      id: 'progression',
      heading: 'Sustainability competency progression',
      lines: [
        ...(lines.length ? lines : ['No progression has been mapped yet.']),
        `${PROGRESSION.coherent} ${answer(EVIDENT, r.progressionCoherent)}`,
        `${PROGRESSION.opportunities} ${answer(OPPORTUNITIES, r.progressionOpportunities)}`,
        ...nonEmpty(r.progressionGaps),
      ],
    },
    {
      id: 'curriculum',
      heading: 'Curriculum and assessment considerations',
      lines: [
        `${CURRICULUM.development.question} ${answer(DEVELOPMENT_OF_LEARNING, r.developmentOfLearning)}`,
        `${CURRICULUM.evidence.question} ${answer(EVIDENCE_OF_LEARNING, r.evidenceOfLearning)}`,
        ...nonEmpty(r.enhancementAreas).map((t) => `Opportunities for enhancement: ${t}`),
        ...nonEmpty(r.modulesForConsideration).map((t) => `For further consideration: ${t}`),
      ],
    },
    {
      id: 'coherence',
      heading: 'Programme coherence',
      lines: [
        `${COHERENCE.main} ${answer(COORDINATION, r.coordination)}`,
        ...COHERENCE_PROMPTS.flatMap((p) =>
          nonEmpty(r.coherenceNotes[p.id] ?? '').map((n) => `${p.label}: ${n}`),
        ),
        ...nonEmpty(r.strengthenApproach),
      ],
    },
    { id: 'strengths', heading: 'Existing strengths', lines: nonEmpty(r.strengths) },
    { id: 'opportunities', heading: 'Opportunities', lines: nonEmpty(r.opportunities) },
    {
      id: 'priorities',
      heading: 'Agreed priorities',
      lines: nonEmpty(...r.priorities.map((p) => p.text)),
    },
    {
      id: 'questions',
      heading: 'Questions for module teams',
      lines: nonEmpty(...r.moduleQuestions.map((q) => q.text)),
    },
  ]
}

/** Plain-text version of the summary for copying. */
export function programmeSummaryText(r: ProgrammeReview): string {
  return programmeSummary(r)
    .map((b) =>
      [b.heading.toUpperCase(), ...(b.lines.length ? b.lines : [NOT_ANSWERED])].join('\n'),
    )
    .join('\n\n')
}

/** Whether each section's main questions have been answered (for progress indication). */
export function programmeProgress(r: ProgrammeReview): Record<string, boolean> {
  const has = (s: string) => s.trim().length > 0
  return {
    context: has(r.title),
    capabilities: !!r.outcomesAdequate && (has(r.disciplinaryText) || has(r.competenciesText)),
    progression:
      !!r.progressionCoherent &&
      !!r.progressionOpportunities &&
      Object.values(r.progression).some((v) => v.length > 0),
    curriculum: !!r.developmentOfLearning && !!r.evidenceOfLearning,
    coherence: !!r.coordination,
    priorities: has(r.strengths) || has(r.opportunities) || r.priorities.some((p) => has(p.text)),
  }
}
