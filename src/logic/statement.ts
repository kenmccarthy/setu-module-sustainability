/**
 * The Programme ESD Integration Statement: pure functions that draft the five sections from the
 * programme review, apply the team's own text, and handle approval.
 *
 * Every generated sentence comes from a recorded answer and is tagged with its provenance.
 * Proposals are never described as implemented, module findings are never presented as
 * programme decisions, and missing information becomes a bracketed placeholder to confirm.
 */
import { produce } from 'immer'
import { competencyLabels, sdgName } from '../content/competencies'
import {
  STATEMENT_SECTIONS,
  STUDENT_OPPORTUNITIES,
  SUSTAINABILITY_ROLES,
  optionLabel,
  type StatementSectionId,
} from '../content/scales'
import type { Provenance } from '../content/statement'
import {
  SCHEMA_VERSION,
  TOOL_ID,
  type ModuleContribution,
  type ProgrammeReview,
} from '../model/schema'
import { assessmentName, moduleTitle, sdgLines } from './moduleSummary'
import { programmeSummary, type SummaryBlock } from './programmeSummary'
import { mappedCompetencies, progressionKey, progressionLines } from './progression'
import { formatDate, joinList, lower, sentence } from './text'

export type { StatementSectionId }

export interface DraftSentence {
  text: string
  kind: Provenance
}

const S = (text: string, kind: Provenance): DraftSentence => ({ text: sentence(text), kind })
const P = (hint: string): DraftSentence => ({ text: `[${hint}]`, kind: 'confirm' })
const clean = (t: string) => t.trim().replace(/[.;:,]+$/, '')

function moduleContributions(r: ProgrammeReview): ModuleContribution[] {
  return r.statement.includeModuleExamples ? r.moduleContributions : []
}

const moduleName = (c: ModuleContribution) => c.snapshot.code || moduleTitle(c.snapshot)

function approach(r: ProgrammeReview): DraftSentence[] {
  const out: DraftSentence[] = []
  if (r.challenges.trim())
    out.push(
      S(
        `The programme team has identified the sustainability challenges most relevant to the discipline, profession and graduates as: ${clean(r.challenges)}`,
        'decision',
      ),
    )
  else
    out.push(
      P(
        'Which sustainability challenges are most relevant to the discipline, profession and graduates?',
      ),
    )
  if (r.sdgs.length)
    out.push(
      S(
        `These connect to ${joinList([...r.sdgs].sort((a, b) => a.sdg - b.sdg).map((s) => sdgName(s.sdg)))}, which inform the programme’s decisions about graduate capabilities`,
        'decision',
      ),
    )
  if (r.statement.approach.trim()) out.push(S(r.statement.approach, 'decision'))
  else out.push(P('Describe the programme’s overall approach to integrating ESD'))

  const coordination = {
    established: S(
      'The programme has an established, coordinated approach to ESD across its modules',
      'existing',
    ),
    some: S(
      'Some coordination of the programme’s approach to ESD exists, and the programme team has identified further discussion as useful',
      'existing',
    ),
    not_yet: S(
      'A coordinated, programme-wide approach to ESD has not yet been developed',
      'existing',
    ),
  }[r.coordination as string]
  if (coordination) out.push(coordination)
  if (r.strengthenApproach.trim())
    out.push(
      S(
        `To strengthen this approach, the programme team has identified: ${clean(r.strengthenApproach)}`,
        'proposed',
      ),
    )
  return out
}

function capabilities(r: ProgrammeReview): DraftSentence[] {
  const out: DraftSentence[] = []
  out.push(
    r.disciplinaryText.trim()
      ? S(
          `The disciplinary knowledge and capabilities graduates need to engage with relevant sustainability challenges include: ${clean(r.disciplinaryText)}`,
          'decision',
        )
      : P(
          'What disciplinary knowledge and capabilities do graduates need to engage with sustainability challenges?',
        ),
    r.competenciesText.trim()
      ? S(
          `On cross-cutting sustainability competencies, the programme team has noted: ${clean(r.competenciesText)}`,
          'decision',
        )
      : P(
          'How does the programme develop the cross-cutting sustainability competencies graduates need?',
        ),
  )
  const mapped = mappedCompetencies(r)
  if (mapped.length)
    out.push(
      S(
        `The sustainability competencies developed across the programme include ${joinList(mapped.map((c) => lower(c.label)))}`,
        'existing',
      ),
    )
  const outcomes = {
    yes: S(
      'The programme team considers that the programme learning outcomes adequately reflect both these disciplinary capabilities and the cross-cutting sustainability competencies graduates require',
      'decision',
    ),
    partially: S(
      'The programme team has identified how well the programme learning outcomes reflect these capabilities and competencies as worth exploring further',
      'proposed',
    ),
    not_yet: S(
      'The programme team has noted that the programme learning outcomes do not yet address these capabilities and competencies',
      'proposed',
    ),
  }[r.outcomesAdequate as string]
  if (outcomes) out.push(outcomes)
  if (r.outcomesComments.trim()) out.push(S(r.outcomesComments, 'proposed'))
  return out
}

const ROLE_PHRASE: Record<string, string> = {
  central: 'as a central focus',
  integrated: 'as an integrated element',
}

/** e.g. "Module reviews describe sustainability-related learning as a central focus of assessment in …" */
function assessmentExamples(contribs: ModuleContribution[]): DraftSentence[] {
  const groups = SUSTAINABILITY_ROLES.filter((role) => role.value in ROLE_PHRASE)
    .map((role) => ({
      role,
      items: contribs.flatMap((c) =>
        c.snapshot.assessments
          .map((a, i) => ({ a, i }))
          .filter(({ a }) => a.role === role.value)
          .map(({ a, i }) => `${moduleName(c)} (${lower(assessmentName(a, i))})`),
      ),
    }))
    .filter((g) => g.items.length)
  if (!groups.length) return []
  const parts = groups.map(
    (g) => `${ROLE_PHRASE[g.role.value]} in ${joinList(g.items.slice(0, 3))}`,
  )
  return [
    S(
      `Module reviews describe assessment that includes sustainability-related learning ${joinList(parts)}`,
      'module',
    ),
  ]
}

function curriculum(r: ProgrammeReview): DraftSentence[] {
  const out: DraftSentence[] = []
  const lines = progressionLines(r)
  if (lines.length)
    out.push(
      S(
        `The programme’s sustainability competency progression map (I introduced, P practised, E extended, D demonstrated, N not yet evident) records: ${lines.join('; ')}`,
        'existing',
      ),
    )
  else
    out.push(
      P('How do students develop sustainability competencies across the stages of the programme?'),
    )
  const coherent = {
    yes: S(
      'The programme team considers that this represents a coherent progression of sustainability competencies',
      'decision',
    ),
    partially: S(
      'The programme team has identified the coherence of this progression as worth exploring further',
      'proposed',
    ),
    not_yet: S(
      'A coherent progression of sustainability competencies is not yet evident',
      'proposed',
    ),
  }[r.progressionCoherent as string]
  if (coherent) out.push(coherent)
  const apply = 'opportunities to apply and demonstrate these competencies'
  const opportunities = {
    yes: S(`The programme team considers that students have sufficient ${apply}`, 'decision'),
    partially: S(
      `The programme team has identified whether students have sufficient ${apply} as worth exploring further`,
      'proposed',
    ),
    further: S(
      `The programme team has identified that further development is needed in students’ ${apply}`,
      'proposed',
    ),
  }[r.progressionOpportunities as string]
  if (opportunities) out.push(opportunities)
  if (r.progressionGaps.trim())
    out.push(S(`The team has noted: ${clean(r.progressionGaps)}`, 'decision'))

  const develop =
    'opportunities for students to develop and apply relevant sustainability knowledge, skills, values and competencies'
  const development = {
    appropriate: S(
      `The programme team considers existing ${develop} to be appropriate`,
      'decision',
    ),
    enhance: S(`The programme team has identified scope to enhance ${develop}`, 'proposed'),
    further: S(
      `The programme team has identified that ${develop} need further consideration`,
      'proposed',
    ),
  }[r.developmentOfLearning as string]
  const demonstrate =
    'opportunities for students to demonstrate sustainability-related learning through assessment or other evidence of learning'
  const evidence = {
    appropriate: S(
      `The programme team considers existing ${demonstrate} to be appropriate`,
      'decision',
    ),
    strengthen: S(
      `The programme team has identified scope to strengthen ${demonstrate}`,
      'proposed',
    ),
    further: S(
      `The programme team has identified that ${demonstrate} need further consideration`,
      'proposed',
    ),
  }[r.evidenceOfLearning as string]
  if (development) out.push(development)
  if (evidence) out.push(evidence)
  if (!development && !evidence)
    out.push(
      P(
        'How does the programme provide opportunities for students to develop and demonstrate sustainability-related learning?',
      ),
    )
  if (r.enhancementAreas.trim())
    out.push(
      S(
        `Areas where sustainability learning could be strengthened or made more visible include: ${clean(r.enhancementAreas)}`,
        'proposed',
      ),
    )
  if (r.modulesForConsideration.trim())
    out.push(
      S(
        `The following have been identified for further consideration through module reviews: ${clean(r.modulesForConsideration)}`,
        'proposed',
      ),
    )
  out.push(...assessmentExamples(moduleContributions(r)))
  return out
}

/** Competencies most closely tied to critical, ethical and responsible engagement. */
const RESPONSIBLE_COMPETENCIES = ['critical', 'normative', 'self_awareness']

function responsible(r: ProgrammeReview): DraftSentence[] {
  const out: DraftSentence[] = []
  const rows = RESPONSIBLE_COMPETENCIES.filter((id) =>
    Array.from({ length: r.stages }, (_, i) => i + 1).some((s) =>
      (r.progression[progressionKey(id, s)] ?? []).some((p) => p !== 'not_evident'),
    ),
  )
  if (rows.length) {
    const labels = competencyLabels(rows)
    out.push(
      S(
        `${joinList(labels.map((l, i) => (i === 0 ? l : lower(l))))} ${labels.length === 1 ? 'is' : 'are'} developed across the stages of the programme, as shown in the progression map`,
        'existing',
      ),
    )
  }
  const relevance = (r.coherenceNotes.relevance ?? '').trim()
  if (relevance)
    out.push(
      S(
        `On whether students understand the relevance of sustainability to their discipline and future professional practice, the programme team has noted: ${clean(relevance)}`,
        'decision',
      ),
    )
  const contribs = moduleContributions(r)
  for (const id of ['values', 'assumptions']) {
    const names = contribs.filter((c) => c.snapshot.ltOpportunities.includes(id)).map(moduleName)
    const label = STUDENT_OPPORTUNITIES.find((o) => o.id === id)?.label ?? ''
    if (names.length)
      out.push(
        S(
          `Module reviews for ${joinList(names.slice(0, 4))} report opportunities for students to ${lower(label)}`,
          'module',
        ),
      )
  }
  if (!out.length)
    out.push(
      P(
        'How are students prepared to engage with sustainability challenges critically, ethically and responsibly?',
      ),
    )
  return out
}

function review(r: ProgrammeReview): DraftSentence[] {
  const out: DraftSentence[] = []
  if (r.strengths.trim())
    out.push(S(`Strengths identified in the review include: ${clean(r.strengths)}`, 'existing'))
  if (r.opportunities.trim())
    out.push(S(`Opportunities for development include: ${clean(r.opportunities)}`, 'proposed'))
  const priorities = r.priorities.map((p) => clean(p.text)).filter(Boolean)
  if (priorities.length)
    out.push(
      S(
        `The programme team’s priorities for development are: ${priorities.map((p, i) => `(${i + 1}) ${lower(p)}`).join('; ')}`,
        'proposed',
      ),
    )
  else out.push(P('What are the programme’s priorities for developing its approach to ESD?'))
  const questions = r.moduleQuestions.map((q) => clean(q.text)).filter(Boolean)
  if (questions.length)
    out.push(
      S(
        `The programme team has identified questions for module teams to consider through the Module ESD Integration Review, including: ${questions.join('; ')}`,
        'proposed',
      ),
    )
  const matters = moduleContributions(r)
    .filter((c) => c.snapshot.programmeDiscussion.trim())
    .slice(0, 3)
    .map((c) => `${moduleName(c)} (${lower(clean(c.snapshot.programmeDiscussion))})`)
  if (matters.length)
    out.push(
      S(
        `Module reviews have raised matters for programme discussion, including ${joinList(matters)}`,
        'module',
      ),
    )
  out.push(
    r.statement.nextReviewDate
      ? S(
          `The programme team will review this statement by ${formatDate(r.statement.nextReviewDate)}`,
          'decision',
        )
      : P('When will the programme team next review this statement?'),
  )
  return out
}

/** The generated draft for each of the five sections. */
export function draftStatement(r: ProgrammeReview): Record<StatementSectionId, DraftSentence[]> {
  return {
    approach: approach(r),
    capabilities: capabilities(r),
    curriculum: curriculum(r),
    responsible: responsible(r),
    review: review(r),
  }
}

export const draftText = (sentences: DraftSentence[]) => sentences.map((s) => s.text).join(' ')

export interface StatementSectionView {
  id: StatementSectionId
  title: string
  question: string
  draft: DraftSentence[]
  /** The team's text if they have edited the section, otherwise the draft. */
  text: string
  edited: boolean
  /** The generated draft has changed since the team edited this section. */
  draftChanged: boolean
}

export function statementSections(r: ProgrammeReview): StatementSectionView[] {
  const drafts = draftStatement(r)
  return STATEMENT_SECTIONS.map((s) => {
    const draft = drafts[s.id]
    const own = (r.statement.sections[s.id] ?? '').trim()
    const basis = r.statement.sectionBasis[s.id]
    return {
      id: s.id,
      title: s.title,
      question: s.question,
      draft,
      text: own || draftText(draft),
      edited: !!own,
      draftChanged: !!own && basis !== undefined && basis !== draftText(draft),
    }
  })
}

/** The full statement as plain text, with section headings. */
export function statementText(r: ProgrammeReview): string {
  return statementSections(r)
    .map((s) => `${s.title}\n${s.text}`)
    .join('\n\n')
}

export const wordCount = (text: string) => (text.match(/\S+/g) ?? []).length

/** Bracketed placeholders still in the statement. */
export function placeholders(r: ProgrammeReview): { section: string; text: string }[] {
  return statementSections(r).flatMap((s) =>
    (s.text.match(/\[[^\]]+\]/g) ?? []).map((text) => ({ section: s.title, text })),
  )
}

// ── Editing ──────────────────────────────────────────────────────────────────────────────────

/** Save the team's text for a section, remembering the draft it was based on. */
export function setSectionText(
  r: ProgrammeReview,
  id: StatementSectionId,
  text: string,
): ProgrammeReview {
  const draft = draftText(draftStatement(r)[id])
  return produce(r, (d) => {
    d.statement.sections[id] = text
    if (!text.trim()) delete d.statement.sectionBasis[id]
    else d.statement.sectionBasis[id] ??= draft
    d.updatedAt = new Date().toISOString()
  })
}

/** Go back to the generated draft for a section. */
export function revertToDraft(r: ProgrammeReview, id: StatementSectionId): ProgrammeReview {
  return produce(r, (d) => {
    delete d.statement.sections[id]
    delete d.statement.sectionBasis[id]
    d.updatedAt = new Date().toISOString()
  })
}

/** Keep the team's text and stop flagging the newer draft. */
export function keepOwnText(r: ProgrammeReview, id: StatementSectionId): ProgrammeReview {
  const draft = draftText(draftStatement(r)[id])
  return produce(r, (d) => {
    d.statement.sectionBasis[id] = draft
    d.updatedAt = new Date().toISOString()
  })
}

// ── Approval ─────────────────────────────────────────────────────────────────────────────────

export interface Approval {
  programmeName: string
  approvedBy: string
  approvalDate: string
  nextReviewDate: string
}

export function approveStatement(
  r: ProgrammeReview,
  a: Approval,
): { ok: true; review: ProgrammeReview } | { ok: false; error: string } {
  if (!a.approvedBy.trim() || !a.approvalDate)
    return { ok: false, error: 'Record who approved the statement and the date of approval.' }
  const approved = produce(r, (d) => {
    Object.assign(d.statement, a, { status: 'agreed' })
    d.updatedAt = new Date().toISOString()
  })
  return {
    ok: true,
    review: produce(approved, (d) => void (d.statement.agreedSnapshot = statementText(approved))),
  }
}

export function setStatus(r: ProgrammeReview, status: 'draft' | 'under_review'): ProgrammeReview {
  return produce(r, (d) => {
    d.statement.status = status
    d.statement.agreedSnapshot = ''
    d.updatedAt = new Date().toISOString()
  })
}

export const changedSinceAgreed = (r: ProgrammeReview) =>
  r.statement.status === 'agreed' && r.statement.agreedSnapshot !== statementText(r)

// ── Evidence and export ──────────────────────────────────────────────────────────────────────

export interface EvidenceAppendix {
  programme: SummaryBlock[]
  modules: {
    module: string
    stage: number
    competencies: string[]
    sdgs: string[]
    assessments: string[]
    contribution: string
  }[]
}

const EVIDENCE_BLOCKS = [
  'challenges',
  'disciplinary',
  'competencies',
  'outcomes',
  'progression',
  'curriculum',
  'coherence',
  'priorities',
]

export function evidenceAppendix(r: ProgrammeReview): EvidenceAppendix {
  return {
    programme: programmeSummary(r).filter((b) => EVIDENCE_BLOCKS.includes(b.id) && b.lines.length),
    modules: r.moduleContributions.map((c) => ({
      module: moduleTitle(c.snapshot),
      stage: c.snapshot.stage,
      competencies: competencyLabels([
        ...c.snapshot.outcomesCompetencies,
        ...c.snapshot.assessments.flatMap((a) => a.competencies),
      ]),
      sdgs: sdgLines(c.snapshot.sdgs),
      assessments: c.snapshot.assessments.map(
        (a, i) =>
          `${assessmentName(a, i)}: ${optionLabel(SUSTAINABILITY_ROLES, a.role) || 'not recorded'}`,
      ),
      contribution: c.snapshot.contribution.trim(),
    })),
  }
}

/** Structured export of the statement, its provenance and (optionally) the evidence appendix. */
export function statementExport(r: ProgrammeReview, exportedAt = new Date().toISOString()) {
  const st = r.statement
  return {
    tool: TOOL_ID,
    packetType: 'programme-statement' as const,
    schemaVersion: SCHEMA_VERSION,
    exportedAt,
    sourceReviewId: r.id,
    programme: st.programmeName || r.title,
    status: st.status || 'draft',
    approval:
      st.status === 'agreed'
        ? {
            approvedBy: st.approvedBy,
            approvalDate: st.approvalDate,
            changedSinceAgreed: changedSinceAgreed(r),
          }
        : null,
    nextReviewDate: st.nextReviewDate,
    sections: statementSections(r).map((s) => ({
      id: s.id,
      title: s.title,
      question: s.question,
      text: s.text,
      teamEdited: s.edited,
      generated: s.draft,
    })),
    evidence: st.includeEvidenceAppendix ? evidenceAppendix(r) : null,
  }
}
