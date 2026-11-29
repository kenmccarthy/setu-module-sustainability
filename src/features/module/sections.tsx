import { useState } from 'react'
import { Link } from 'react-router-dom'
import { reviewPath } from '../../components/layout/nav'
import {
  Button,
  Callout,
  CheckList,
  Choice,
  CompetencyPicker,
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
import { ASSESSMENT, MODULE_CONTEXT, OUTCOMES, REFLECTION, TEACHING } from '../../content/module'
import {
  ASSESSMENT_POSITION,
  MODULE_ALIGNMENT,
  OUTCOMES_POSITION,
  STUDENT_OPPORTUNITIES,
  SUPPORT,
  TEACHING_POSITION,
  TIMING,
} from '../../content/scales'
import { MAX_PRIORITIES, newModuleAssessment } from '../../model/defaults'
import { AssessmentCard } from './AssessmentCard'
import { useModuleReview } from './useModuleReview'

function Guidance({
  title,
  items,
  notes,
}: {
  title: string
  items: readonly string[]
  notes: readonly string[]
}) {
  return (
    <Disclosure summary={title}>
      <ul className="list-disc space-y-1 pl-5 text-slate-700">
        {items.map((g) => (
          <li key={g}>{g}</li>
        ))}
      </ul>
      {notes.map((n) => (
        <p key={n} className="text-slate-600">
          {n}
        </p>
      ))}
    </Disclosure>
  )
}

export function ModuleContext() {
  const { review: m, set } = useModuleReview()
  return (
    <>
      <Intro paragraphs={MODULE_CONTEXT.welcome} />
      <Section title="About the module" intro={MODULE_CONTEXT.lede}>
        <div className="grid gap-4 sm:grid-cols-2">
          <TextInput label="Module title" value={m.title} onChange={(title) => set({ title })} />
          <TextInput label="Module code" value={m.code} onChange={(code) => set({ code })} />
          <NumberInput
            label="Stage"
            value={m.stage}
            min={1}
            max={8}
            onChange={(n) => set({ stage: Math.min(8, Math.max(1, Math.round(n))) })}
          />
          <TextInput
            label="Credits"
            value={m.credits}
            onChange={(credits) => set({ credits })}
            placeholder="e.g. 10"
          />
          <TextInput
            label="Module coordinator"
            value={m.coordinator}
            onChange={(coordinator) => set({ coordinator })}
          />
          <TextInput
            label="Date of review"
            type="date"
            value={m.reviewDate}
            onChange={(reviewDate) => set({ reviewDate })}
          />
          <TextArea
            label="Associated programme or programmes"
            hint={MODULE_CONTEXT.programmesHint}
            value={m.associatedProgrammes}
            onChange={(associatedProgrammes) => set({ associatedProgrammes })}
            rows={2}
            className="sm:col-span-2"
          />
        </div>
      </Section>
    </>
  )
}

export function ModuleOutcomes() {
  const { review: m, set } = useModuleReview()
  return (
    <>
      <KeyQuestion>{OUTCOMES.heading}</KeyQuestion>
      <Intro paragraphs={OUTCOMES.intro} />
      <Section title="Reflection">
        <Choice
          label={OUTCOMES.main}
          options={OUTCOMES_POSITION}
          value={m.outcomesPosition}
          onChange={(outcomesPosition) => set({ outcomesPosition })}
        />
        <CompetencyPicker
          label={OUTCOMES.competencies}
          hint={OUTCOMES.competenciesHint}
          value={m.outcomesCompetencies}
          onChange={(outcomesCompetencies) => set({ outcomesCompetencies })}
        />
        <SdgPicker
          label={OUTCOMES.sdgs}
          hint={OUTCOMES.sdgsHint}
          noteLabel={OUTCOMES.sdgNote}
          value={m.sdgs}
          onChange={(sdgs) => set({ sdgs })}
        />
        <TextArea
          label={OUTCOMES.changes}
          value={m.outcomesChanges}
          onChange={(outcomesChanges) => set({ outcomesChanges })}
          rows={3}
        />
      </Section>
    </>
  )
}

export function ModuleTeaching() {
  const { review: m, set } = useModuleReview()
  return (
    <>
      <KeyQuestion>{TEACHING.heading}</KeyQuestion>
      <Intro paragraphs={TEACHING.intro} />
      <Section title="Reflection">
        <Choice
          label={TEACHING.q1}
          options={TEACHING_POSITION}
          value={m.ltPosition}
          onChange={(ltPosition) => set({ ltPosition })}
        />
        <CheckList
          label={TEACHING.q2}
          hint={TEACHING.q2Hint}
          options={STUDENT_OPPORTUNITIES}
          value={m.ltOpportunities}
          onChange={(ltOpportunities) => set({ ltOpportunities })}
          columns={1}
        />
        <TextArea
          label={TEACHING.q2Notes}
          value={m.ltNotes}
          onChange={(ltNotes) => set({ ltNotes })}
          rows={2}
        />
        <Guidance
          title={TEACHING.approaches}
          items={TEACHING.approachItems}
          notes={TEACHING.approachesNote}
        />
        <TextArea
          label={TEACHING.enhance}
          value={m.ltEnhance}
          onChange={(ltEnhance) => set({ ltEnhance })}
          rows={3}
        />
      </Section>
    </>
  )
}

export function ModuleAssessments() {
  const { review: m, set, edit } = useModuleReview()
  // The most recently added assessment opens; others start closed to keep the page short.
  const [opened, setOpened] = useState<string | null>(
    m.assessments.length === 1 ? m.assessments[0].id : null,
  )
  return (
    <>
      <KeyQuestion>{ASSESSMENT.heading}</KeyQuestion>
      <Intro paragraphs={ASSESSMENT.intro} />
      <h2 className="text-lg font-semibold text-slate-900">1. Assessment overview</h2>
      <p className="-mt-3 text-sm text-slate-600">
        Complete the following for each assessment in the module.
      </p>
      {m.assessments.length === 0 && (
        <p className="rounded-md border border-dashed border-slate-300 bg-white p-4 text-sm text-slate-600">
          {ASSESSMENT.empty}
        </p>
      )}
      {m.assessments.length > 0 && (
        <ol aria-label="Assessments" className="space-y-3">
          {m.assessments.map((a, i) => (
            <li key={a.id}>
              <AssessmentCard index={i} open={a.id === opened} />
            </li>
          ))}
        </ol>
      )}
      <div>
        <Button
          variant="primary"
          onClick={() => {
            const a = newModuleAssessment()
            edit((d) => void d.assessments.push(a))
            setOpened(a.id)
          }}
        >
          + Add {m.assessments.length ? 'another' : 'an'} assessment
        </Button>
      </div>
      <Section title="Overall reflection">
        <Choice
          label={`2. ${ASSESSMENT.overall}`}
          options={ASSESSMENT_POSITION}
          value={m.assessmentPosition}
          onChange={(assessmentPosition) => set({ assessmentPosition })}
        />
        <Guidance
          title={ASSESSMENT.approaches}
          items={ASSESSMENT.approachItems}
          notes={[ASSESSMENT.approachesNote]}
        />
        <TextArea
          label={`3. ${ASSESSMENT.enhance}`}
          value={m.assessmentEnhance}
          onChange={(assessmentEnhance) => set({ assessmentEnhance })}
          rows={3}
        />
      </Section>
      <Callout title="Important consideration" tone="note">
        {ASSESSMENT.consideration.map((p) => (
          <p key={p}>{p}</p>
        ))}
      </Callout>
    </>
  )
}

export function ModuleReflection() {
  const { review: m, set } = useModuleReview()
  const prompts = m.programmePriorities.reduce((n, p) => n + p.prompts.length, 0)
  return (
    <>
      <KeyQuestion>{REFLECTION.heading}</KeyQuestion>
      <Intro paragraphs={REFLECTION.intro} />
      {prompts > 0 && (
        <p className="rounded-md bg-slate-100 px-3 py-2 text-sm text-slate-700">
          You have {prompts} optional prompt{prompts === 1 ? '' : 's'} from a programme team to
          consider.{' '}
          <Link
            className="font-medium text-brand-700 underline"
            to={reviewPath('module', m.id, 'programme-priorities')}
          >
            See programme priorities
          </Link>
        </p>
      )}
      <Section title="Reflection">
        <TextArea
          label={REFLECTION.workingWell}
          hint={REFLECTION.workingWellHint}
          value={m.workingWell}
          onChange={(workingWell) => set({ workingWell })}
          rows={3}
        />
        <TextArea
          label={REFLECTION.enhance}
          hint={REFLECTION.enhanceHint}
          value={m.enhance}
          onChange={(enhance) => set({ enhance })}
          rows={3}
        />
      </Section>
      <Section title="Next steps">
        <ListEditor
          label={REFLECTION.nextSteps}
          hint={REFLECTION.nextStepsHint}
          value={m.nextSteps}
          onChange={(nextSteps) => set({ nextSteps })}
          max={MAX_PRIORITIES}
          addLabel="Add a next step"
          itemLabel="Next step"
        />
        <Choice
          label={REFLECTION.timing}
          options={TIMING}
          value={m.timing}
          onChange={(timing) => set({ timing })}
        />
        <TextArea
          label={REFLECTION.programmeDiscussion}
          hint={REFLECTION.programmeDiscussionHint}
          value={m.programmeDiscussion}
          onChange={(programmeDiscussion) => set({ programmeDiscussion })}
          rows={3}
        />
        <CheckList
          label={REFLECTION.support}
          options={SUPPORT}
          value={m.support}
          onChange={(support) => set({ support })}
        />
        <TextInput
          label={REFLECTION.supportOther}
          value={m.supportOther}
          onChange={(supportOther) => set({ supportOther })}
        />
      </Section>
      <Section title="Final reflection">
        <Choice
          label={REFLECTION.alignment}
          options={MODULE_ALIGNMENT}
          value={m.alignment}
          onChange={(alignment) => set({ alignment })}
        />
      </Section>
      <Callout title="Important consideration" tone="note">
        <p>{REFLECTION.consideration}</p>
      </Callout>
    </>
  )
}
