import {
  Callout,
  Choice,
  Disclosure,
  Intro,
  KeyQuestion,
  ListEditor,
  NumberInput,
  SdgPicker,
  Section,
  TextArea,
  TextInput,
} from '../../components/fields'
import { PhaseKey, ProgressionMap } from '../../components/ProgressionMap'
import {
  COMPETENCIES,
  COMPETENCY_AREAS,
  competenciesIn,
  competencyLabels,
} from '../../content/competencies'
import {
  CAPABILITIES,
  COHERENCE,
  CURRICULUM,
  PRIORITIES,
  PROGRAMME_CONTEXT,
  PROGRESSION,
} from '../../content/programme'
import {
  ADDRESSED,
  COHERENCE_PROMPTS,
  COORDINATION,
  DEVELOPMENT_OF_LEARNING,
  EVIDENCE_OF_LEARNING,
  EVIDENT,
  OPPORTUNITIES,
  SUSTAINABILITY_ROLES,
  VISIBILITY,
  optionLabel,
} from '../../content/scales'
import { programmePromptsPacket } from '../../logic/exchange'
import { assessmentName, moduleTitle } from '../../logic/moduleSummary'
import { moduleEvidence, progressionKey, togglePhase } from '../../logic/progression'
import { MAX_PRIORITIES } from '../../model/defaults'
import { downloadJson, reviewFileName } from '../../store/download'
import { useProgramme } from './useProgramme'

export function ProgrammeContext() {
  const { review: r, set } = useProgramme()
  return (
    <Section title="About the programme" intro={PROGRAMME_CONTEXT.lede}>
      <div className="grid gap-4 sm:grid-cols-2">
        <TextInput
          label="Programme title"
          value={r.title}
          onChange={(title) => set({ title })}
          className="sm:col-span-2"
        />
        <TextInput
          label="NFQ level"
          value={r.nfqLevel}
          onChange={(nfqLevel) => set({ nfqLevel })}
          placeholder="e.g. 8"
        />
        <NumberInput
          label="Number of stages / years"
          hint={PROGRAMME_CONTEXT.stagesHint}
          hintBelow
          value={r.stages}
          min={1}
          max={8}
          onChange={(n) => set({ stages: Math.min(8, Math.max(1, Math.round(n))) })}
        />
        <TextInput
          label="Programme coordinator"
          value={r.coordinator}
          onChange={(coordinator) => set({ coordinator })}
        />
        <TextInput
          label="Faculty"
          value={r.academicUnit}
          onChange={(academicUnit) => set({ academicUnit })}
        />
        <TextInput
          label="Date of review"
          type="date"
          value={r.reviewDate}
          onChange={(reviewDate) => set({ reviewDate })}
        />
        <TextArea
          label="Programme team involved in the review"
          value={r.team}
          onChange={(team) => set({ team })}
          rows={2}
          className="sm:col-span-2"
        />
      </div>
    </Section>
  )
}

/** The eight competencies and what each means, from Appendix 1. */
export function CompetencyReference() {
  return (
    <div className="grid gap-3 md:grid-cols-3">
      {COMPETENCY_AREAS.map((area) => (
        <div key={area.id} className="space-y-2">
          <p className="text-xs font-semibold uppercase tracking-wide text-brand-700">
            {area.label}
          </p>
          <ul className="space-y-2">
            {competenciesIn(area.id).map((c) => (
              <li key={c.id}>
                <p className="font-medium text-slate-800">{c.label}</p>
                <p className="text-slate-600">{c.meaning}</p>
              </li>
            ))}
          </ul>
        </div>
      ))}
    </div>
  )
}

export function ProgrammeCapabilities() {
  const { review: r, set } = useProgramme()
  return (
    <>
      <KeyQuestion>{CAPABILITIES.heading}</KeyQuestion>
      <Intro paragraphs={CAPABILITIES.intro} />
      <Section title="Sustainability challenges">
        <TextArea
          label={CAPABILITIES.challenges}
          hint={CAPABILITIES.challengesHint}
          value={r.challenges}
          onChange={(challenges) => set({ challenges })}
        />
        <Disclosure
          summary={`${CAPABILITIES.sdgs}${r.sdgs.length ? ` (${r.sdgs.length} selected)` : ''}`}
          open={r.sdgs.length > 0}
        >
          <SdgPicker
            label="Sustainable Development Goals"
            hint={CAPABILITIES.sdgsHint}
            noteLabel="How does this relate to the discipline? (optional)"
            value={r.sdgs}
            onChange={(sdgs) => set({ sdgs })}
          />
        </Disclosure>
      </Section>
      <p className="max-w-3xl text-sm font-medium text-slate-700">{CAPABILITIES.twoQuestions}</p>
      <Section title={CAPABILITIES.disciplinary.title}>
        <TextArea
          label={CAPABILITIES.disciplinary.question}
          hint={CAPABILITIES.disciplinary.hint}
          value={r.disciplinaryText}
          onChange={(disciplinaryText) => set({ disciplinaryText })}
        />
      </Section>
      <Section title={CAPABILITIES.competencies.title}>
        <TextArea
          label={CAPABILITIES.competencies.question}
          hint={CAPABILITIES.competencies.hint}
          value={r.competenciesText}
          onChange={(competenciesText) => set({ competenciesText })}
        />
        <Disclosure summary="The eight sustainability competencies">
          <CompetencyReference />
        </Disclosure>
        <p className="text-sm text-slate-600">{CAPABILITIES.competencies.note}</p>
      </Section>
      <Section title="Programme checkpoint">
        <Choice
          label={CAPABILITIES.checkpoint}
          options={ADDRESSED}
          value={r.outcomesAdequate}
          onChange={(outcomesAdequate) => set({ outcomesAdequate })}
        />
        <TextArea
          label={CAPABILITIES.comments}
          value={r.outcomesComments}
          onChange={(outcomesComments) => set({ outcomesComments })}
          rows={3}
        />
      </Section>
    </>
  )
}

export function ProgrammeProgression() {
  const { review: r, set, edit } = useProgramme()
  return (
    <>
      <KeyQuestion>{PROGRESSION.heading}</KeyQuestion>
      <Intro paragraphs={PROGRESSION.intro} />
      <Section title="Progression map" intro={PROGRESSION.instruction}>
        <p className="text-sm italic text-slate-600">{PROGRESSION.initialMap}</p>
        <ProgressionMap
          stages={r.stages}
          value={r.progression}
          onToggle={(id, stage, phase) =>
            edit((d) => {
              const key = progressionKey(id, stage)
              const next = togglePhase(d.progression[key] ?? [], phase)
              if (next.length) d.progression[key] = next
              else delete d.progression[key]
            })
          }
        />
        <p className="text-xs text-slate-500">The number of stages is set in Programme context.</p>
        <Disclosure summary="What the indicators mean">
          <PhaseKey />
        </Disclosure>
        <Disclosure
          summary={`${PROGRESSION.modules}${r.moduleContributions.length ? ` (${r.moduleContributions.length} linked)` : ''}`}
        >
          <ModuleEvidenceTable />
        </Disclosure>
      </Section>
      <Section title="Programme reflection">
        <Choice
          label={PROGRESSION.coherent}
          options={EVIDENT}
          value={r.progressionCoherent}
          onChange={(progressionCoherent) => set({ progressionCoherent })}
        />
        <Choice
          label={PROGRESSION.opportunities}
          options={OPPORTUNITIES}
          value={r.progressionOpportunities}
          onChange={(progressionOpportunities) => set({ progressionOpportunities })}
        />
        <TextArea
          label={PROGRESSION.gaps}
          value={r.progressionGaps}
          onChange={(progressionGaps) => set({ progressionGaps })}
          rows={3}
        />
      </Section>
      <Callout title="Important consideration" tone="note">
        {PROGRESSION.consideration.map((p) => (
          <p key={p}>{p}</p>
        ))}
      </Callout>
    </>
  )
}

/** What linked module contributions report for each competency and stage. */
function ModuleEvidenceTable() {
  const { review: r } = useProgramme()
  if (!r.moduleContributions.length)
    return <p className="text-slate-600">{PROGRESSION.modulesEmpty}</p>
  const evidence = moduleEvidence(r)
  const cols = Array.from({ length: r.stages }, (_, i) => i + 1)
  return (
    <>
      <p className="text-slate-600">{PROGRESSION.modulesIntro}</p>
      <div className="overflow-x-auto">
        <table className="w-full min-w-[36rem] text-left text-sm">
          <caption className="sr-only">Module evidence by competency and stage</caption>
          <thead className="text-xs uppercase tracking-wide text-slate-500">
            <tr className="border-b border-slate-200">
              <th scope="col" className="py-2 pr-3">
                Competency
              </th>
              {cols.map((s) => (
                <th key={s} scope="col" className="px-2 py-2">
                  Stage {s}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {COMPETENCIES.map((c) => (
              <tr key={c.id} className="border-b border-slate-100 align-top">
                <th scope="row" className="py-2 pr-3 font-medium text-slate-800">
                  {c.label}
                </th>
                {cols.map((s) => (
                  <td key={s} className="px-2 py-2 text-slate-700">
                    {(evidence[progressionKey(c.id, s)] ?? []).map((e) => (
                      <span key={e.module} className="block">
                        {e.module}
                        {e.assessed && <span className="text-slate-500"> (assessed)</span>}
                      </span>
                    ))}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <p className="text-xs text-slate-500">
        A module is listed where its learning outcomes support the competency;{' '}
        <span className="font-medium">(assessed)</span> means at least one of its assessments lets
        students demonstrate it.
      </p>
    </>
  )
}

export function ProgrammeCurriculum() {
  const { review: r, set } = useProgramme()
  return (
    <>
      <KeyQuestion>{CURRICULUM.heading}</KeyQuestion>
      <Intro paragraphs={CURRICULUM.intro} />
      <Section title="Programme reflection" intro={CURRICULUM.evidenceHint}>
        <Choice
          label={
            <>
              <span className="block font-semibold">{CURRICULUM.development.title}</span>
              {CURRICULUM.development.question}
            </>
          }
          options={DEVELOPMENT_OF_LEARNING}
          value={r.developmentOfLearning}
          onChange={(developmentOfLearning) => set({ developmentOfLearning })}
        />
        <Choice
          label={
            <>
              <span className="block font-semibold">{CURRICULUM.evidence.title}</span>
              {CURRICULUM.evidence.question}
            </>
          }
          options={EVIDENCE_OF_LEARNING}
          value={r.evidenceOfLearning}
          onChange={(evidenceOfLearning) => set({ evidenceOfLearning })}
        />
        <TextArea
          label={
            <>
              <span className="block font-semibold">{CURRICULUM.enhancement.title}</span>
              {CURRICULUM.enhancement.question}
            </>
          }
          value={r.enhancementAreas}
          onChange={(enhancementAreas) => set({ enhancementAreas })}
          rows={3}
        />
      </Section>
      <Callout title="Important consideration" tone="note">
        {CURRICULUM.consideration.map((p) => (
          <p key={p}>{p}</p>
        ))}
      </Callout>
      <Section title="Programme observations">
        <TextArea
          label={CURRICULUM.modules}
          hint={CURRICULUM.modulesHint}
          value={r.modulesForConsideration}
          onChange={(modulesForConsideration) => set({ modulesForConsideration })}
          rows={3}
        />
      </Section>
      <Disclosure summary={`${CURRICULUM.overview} (optional)`}>
        <AssessmentOverview />
      </Disclosure>
    </>
  )
}

/** Assessments from linked module reviews: the module teams' positions, for discussion only. */
function AssessmentOverview() {
  const { review: r } = useProgramme()
  const rows = r.moduleContributions.flatMap((c) =>
    c.snapshot.assessments.map((a, i) => ({ c, a, i })),
  )
  if (!r.moduleContributions.length)
    return <p className="text-slate-600">{CURRICULUM.overviewEmpty}</p>
  return (
    <>
      <p className="text-slate-600">{CURRICULUM.overviewIntro}</p>
      {rows.length === 0 ? (
        <p className="text-slate-600">The linked module reviews do not list any assessments yet.</p>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full min-w-[40rem] text-left text-sm">
            <thead className="text-xs uppercase tracking-wide text-slate-500">
              <tr className="border-b border-slate-200">
                <th scope="col" className="py-2 pr-3">
                  Module
                </th>
                <th scope="col" className="py-2 pr-3">
                  Stage
                </th>
                <th scope="col" className="py-2 pr-3">
                  Assessment
                </th>
                <th scope="col" className="py-2 pr-3">
                  Role of sustainability
                </th>
                <th scope="col" className="py-2 pr-3">
                  Competencies demonstrated
                </th>
                <th scope="col" className="py-2">
                  Visible in brief and criteria
                </th>
              </tr>
            </thead>
            <tbody>
              {rows.map(({ c, a, i }) => (
                <tr
                  key={`${c.sourceReviewId}:${a.id}`}
                  className="border-b border-slate-100 align-top"
                >
                  <td className="py-2 pr-3">{moduleTitle(c.snapshot)}</td>
                  <td className="py-2 pr-3">{c.snapshot.stage}</td>
                  <td className="py-2 pr-3">{assessmentName(a, i)}</td>
                  <td className="py-2 pr-3">{optionLabel(SUSTAINABILITY_ROLES, a.role) || '—'}</td>
                  <td className="py-2 pr-3">
                    {competencyLabels(a.competencies).join(', ') || '—'}
                  </td>
                  <td className="py-2">{optionLabel(VISIBILITY, a.visibility) || '—'}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </>
  )
}

export function ProgrammeCoherence() {
  const { review: r, set, edit } = useProgramme()
  return (
    <>
      <KeyQuestion>{COHERENCE.heading}</KeyQuestion>
      <Intro paragraphs={COHERENCE.intro} />
      <Section title={COHERENCE.prompts} intro={COHERENCE.promptHint}>
        <div className="space-y-2">
          {COHERENCE_PROMPTS.map((p) => {
            const note = r.coherenceNotes[p.id] ?? ''
            return (
              <Disclosure
                key={p.id}
                summary={
                  <>
                    {p.label}
                    {note.trim() && (
                      <>
                        <span aria-hidden="true"> ✓</span>
                        <span className="sr-only"> (notes added)</span>
                      </>
                    )}
                  </>
                }
                open={!!note.trim()}
              >
                <TextArea
                  label={`Notes: ${p.label}`}
                  value={note}
                  onChange={(v) => edit((d) => void (d.coherenceNotes[p.id] = v))}
                  rows={3}
                />
              </Disclosure>
            )
          })}
        </div>
      </Section>
      <Section title="Our approach">
        <Choice
          label={COHERENCE.main}
          options={COORDINATION}
          value={r.coordination}
          onChange={(coordination) => set({ coordination })}
        />
        <TextArea
          label={COHERENCE.strengthen}
          value={r.strengthenApproach}
          onChange={(strengthenApproach) => set({ strengthenApproach })}
          rows={3}
        />
      </Section>
    </>
  )
}

export function ProgrammePriorities() {
  const { review: r, set } = useProgramme()
  const prompts = programmePromptsPacket(r)
  return (
    <>
      <KeyQuestion>{PRIORITIES.heading}</KeyQuestion>
      <Intro paragraphs={PRIORITIES.intro} />
      <Section title="Reflection">
        <TextArea
          label={PRIORITIES.strengths.label}
          hint={PRIORITIES.strengths.hint}
          value={r.strengths}
          onChange={(strengths) => set({ strengths })}
        />
        <TextArea
          label={PRIORITIES.opportunities.label}
          hint={PRIORITIES.opportunities.hint}
          value={r.opportunities}
          onChange={(opportunities) => set({ opportunities })}
        />
        <ListEditor
          label={PRIORITIES.priorities.label}
          hint={PRIORITIES.priorities.hint}
          value={r.priorities}
          onChange={(priorities) => set({ priorities })}
          max={MAX_PRIORITIES}
          addLabel="Add a priority"
          itemLabel="Priority"
        />
      </Section>
      <Section title={PRIORITIES.questions.label} intro={PRIORITIES.questions.hint}>
        <ListEditor
          label="Questions or prompts (optional)"
          value={r.moduleQuestions}
          onChange={(moduleQuestions) => set({ moduleQuestions })}
          addLabel="Add a question"
          itemLabel="Question"
        />
        <div className="space-y-2 rounded-md bg-slate-50 p-3 text-sm text-slate-700">
          <p>{PRIORITIES.exportHint}</p>
          <button
            type="button"
            disabled={!prompts.prompts.length}
            className="rounded-md border border-slate-300 bg-white px-3 py-1.5 font-medium shadow-sm hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-50"
            onClick={() => downloadJson(reviewFileName(r, 'esd-programme-prompts'), prompts)}
          >
            Export priorities and questions for module teams
          </button>
        </div>
      </Section>
    </>
  )
}
