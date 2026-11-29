/**
 * Module review summary and progress, as pure functions of the recorded responses. Each
 * assessment is reported on its own: there are no totals, scores or overall ratings.
 */
import { competencyLabels, sdgName } from '../content/competencies'
import {
  ASSESSMENT_POSITION,
  MODULE_ALIGNMENT,
  OUTCOMES_POSITION,
  STUDENT_OPPORTUNITIES,
  SUPPORT,
  SUSTAINABILITY_ROLES,
  TEACHING_POSITION,
  TIMING,
  VISIBILITY,
  optionLabel,
} from '../content/scales'
import { MODULE_SUMMARY, REFLECTION } from '../content/module'
import type { ModuleAssessment, ModuleReview, ModuleSnapshot, SdgLink } from '../model/schema'
import { NOT_ANSWERED, type SummaryBlock } from './programmeSummary'

const answer = <T extends string>(options: readonly { value: T; label: string }[], v: T | '') =>
  optionLabel(options, v) || NOT_ANSWERED

const nonEmpty = (...xs: string[]) => xs.map((x) => x.trim()).filter(Boolean)

export const assessmentName = (a: Pick<ModuleAssessment, 'title'>, i: number) =>
  a.title.trim() || `Assessment ${i + 1}`

export function assessmentDetails(a: ModuleAssessment) {
  return [
    a.type,
    a.weighting && `${a.weighting.replace(/%$/, '')}%`,
    a.semester && `semester ${a.semester}`,
  ]
    .filter(Boolean)
    .join(', ')
}

export const moduleTitle = (m: Pick<ModuleReview, 'code' | 'title'>) =>
  [m.code, m.title].filter((x) => x.trim()).join(' ') || 'Untitled module'

/** e.g. "SDG 13 Climate action: through the energy audit project". */
export const sdgLines = (sdgs: SdgLink[]) =>
  [...sdgs]
    .sort((a, b) => a.sdg - b.sdg)
    .map((s) => (s.note.trim() ? `${sdgName(s.sdg)}: ${s.note.trim()}` : sdgName(s.sdg)))

/** The labels of a checklist's selected ids, in list order. */
const checked = (options: readonly { id: string; label: string }[], ids: string[]) =>
  options.filter((o) => ids.includes(o.id)).map((o) => o.label)

/** One assessment as a line: name, details, role, competencies, visibility and changes. */
export function assessmentLine(a: ModuleAssessment, i: number): string {
  const d = assessmentDetails(a)
  const comps = competencyLabels(a.competencies)
  return [
    `${assessmentName(a, i)}${d ? ` (${d})` : ''}: ${answer(SUSTAINABILITY_ROLES, a.role)}`,
    comps.length ? `Competencies demonstrated: ${comps.join(', ')}` : '',
    a.visibility ? `Visible in brief and criteria: ${optionLabel(VISIBILITY, a.visibility)}` : '',
    a.changes.trim() ? `Proposed changes: ${a.changes.trim()}` : '',
  ]
    .filter(Boolean)
    .join('. ')
}

export function moduleSummary(m: ModuleReview | ModuleSnapshot): SummaryBlock[] {
  const comps = competencyLabels(m.outcomesCompetencies)
  const opportunities = checked(STUDENT_OPPORTUNITIES, m.ltOpportunities)
  const support = [...checked(SUPPORT, m.support), ...nonEmpty(m.supportOther)]
  return [
    {
      id: 'details',
      heading: 'Module details',
      lines: nonEmpty(
        moduleTitle(m),
        [`Stage ${m.stage}`, m.credits && `${m.credits} credits`].filter(Boolean).join(' · '),
        m.coordinator && `Module coordinator: ${m.coordinator}`,
        m.associatedProgrammes && `Programme(s): ${m.associatedProgrammes}`,
        m.reviewDate && `Review date: ${m.reviewDate}`,
      ),
    },
    {
      id: 'outcomes',
      heading: 'Learning outcomes',
      lines: [
        `Current position: ${answer(OUTCOMES_POSITION, m.outcomesPosition)}`,
        ...(comps.length ? [`Competencies supported: ${comps.join(', ')}`] : []),
        ...sdgLines(m.sdgs).map((l) => `Connected to ${l}`),
        ...nonEmpty(m.outcomesChanges).map((t) => `Proposed changes: ${t}`),
      ],
    },
    {
      id: 'teaching',
      heading: 'Teaching and learning',
      lines: [
        `Current position: ${answer(TEACHING_POSITION, m.ltPosition)}`,
        ...(opportunities.length
          ? [
              `Students have opportunities to: ${opportunities.map((o) => o.toLowerCase()).join('; ')}`,
            ]
          : []),
        ...nonEmpty(m.ltNotes),
        ...nonEmpty(m.ltEnhance).map((t) => `To enhance: ${t}`),
      ],
    },
    {
      id: 'assessments',
      heading: 'Assessment',
      lines: [
        ...m.assessments.map(assessmentLine),
        ...(m.assessmentPosition
          ? [`Overall: ${optionLabel(ASSESSMENT_POSITION, m.assessmentPosition)}`]
          : []),
        ...nonEmpty(m.assessmentEnhance).map((t) => `To enhance: ${t}`),
      ],
    },
    {
      id: 'reflection',
      heading: 'Strengths and opportunities',
      lines: [
        ...nonEmpty(m.workingWell).map((t) => `Strengths: ${t}`),
        ...nonEmpty(m.enhance).map((t) => `Opportunities: ${t}`),
      ],
    },
    {
      id: 'next-steps',
      heading: 'Next steps',
      lines: [
        ...nonEmpty(...m.nextSteps.map((s) => s.text)),
        ...(m.timing ? [`Timing: ${optionLabel(TIMING, m.timing)}`] : []),
        ...(support.length ? [`Support that would help: ${support.join('; ')}`] : []),
      ],
    },
    {
      id: 'discussion',
      heading: 'Programme-level considerations',
      lines: [
        ...nonEmpty(m.programmeDiscussion),
        ...(m.alignment
          ? [`${REFLECTION.alignment} ${optionLabel(MODULE_ALIGNMENT, m.alignment)}`]
          : []),
      ],
    },
    {
      id: 'contribution',
      heading: MODULE_SUMMARY.contributionHeading,
      lines: nonEmpty(m.contribution),
    },
  ]
}

export function moduleSummaryText(m: ModuleReview): string {
  return moduleSummary(m)
    .map((b) =>
      [b.heading.toUpperCase(), ...(b.lines.length ? b.lines : [NOT_ANSWERED])].join('\n'),
    )
    .join('\n\n')
}

/** The main questions for an assessment have been answered. */
export const assessmentAnswered = (a: ModuleAssessment) =>
  !!a.role && (a.role === 'not_focus' || !!a.visibility)

export function moduleProgress(m: ModuleReview): Record<string, boolean> {
  return {
    context: !!(m.title.trim() || m.code.trim()),
    outcomes: !!m.outcomesPosition,
    teaching: !!m.ltPosition,
    assessment:
      !!m.assessmentPosition && m.assessments.length > 0 && m.assessments.every(assessmentAnswered),
    reflection: !!m.alignment,
  }
}
