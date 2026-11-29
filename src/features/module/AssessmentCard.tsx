import {
  Choice,
  CompetencyPicker,
  Field,
  TextArea,
  TextInput,
  inputClass,
} from '../../components/fields'
import { ASSESSMENT } from '../../content/module'
import {
  ASSESSMENT_TYPES,
  SUSTAINABILITY_ROLES,
  VISIBILITY,
  optionLabel,
} from '../../content/scales'
import { assessmentAnswered, assessmentName } from '../../logic/moduleSummary'
import type { ModuleAssessment } from '../../model/schema'
import { useModuleReview } from './useModuleReview'

/** One assessment: identification, the role of sustainability, competencies and visibility. */
export function AssessmentCard({ index, open }: { index: number; open?: boolean }) {
  const { review: m, edit } = useModuleReview()
  const a = m.assessments[index]
  const patch = (p: Partial<ModuleAssessment>) =>
    edit((d) => void Object.assign(d.assessments[index], p))
  const typeIsPreset = ASSESSMENT_TYPES.includes(a.type as never) && a.type !== 'Other'
  const name = assessmentName(a, index)
  const status = assessmentAnswered(a)
    ? optionLabel(SUSTAINABILITY_ROLES, a.role)
    : 'Questions to answer'
  const notFocus = a.role === 'not_focus'

  return (
    <details open={open} className="group rounded-lg border border-slate-200 bg-white shadow-sm">
      <summary className="flex cursor-pointer list-none flex-wrap items-center gap-x-3 gap-y-1 px-5 py-4">
        <h3 className="text-base font-semibold text-slate-900">{name}</h3>
        <span className="text-sm text-slate-500">
          {status}
          {assessmentAnswered(a) && <span className="sr-only"> (answered)</span>}
        </span>
        <span aria-hidden="true" className="ml-auto text-slate-500 group-open:rotate-180">
          ▾
        </span>
      </summary>
      <div className="space-y-5 border-t border-slate-200 px-5 py-5">
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <TextInput
            label="Assessment title"
            value={a.title}
            onChange={(title) => patch({ title })}
            className="sm:col-span-2"
          />
          <TextInput
            label="Weighting % (optional)"
            value={a.weighting}
            onChange={(weighting) => patch({ weighting })}
            placeholder="e.g. 40"
          />
          <TextInput
            label="Semester (optional)"
            value={a.semester}
            onChange={(semester) => patch({ semester })}
            placeholder="e.g. 1"
          />
          <Field label="Assessment type (optional)" className="sm:col-span-2">
            {(id) => (
              <select
                id={id}
                className={inputClass}
                value={typeIsPreset ? a.type : a.type ? 'Other' : ''}
                onChange={(e) => patch({ type: e.target.value })}
              >
                <option value="">Select…</option>
                {ASSESSMENT_TYPES.map((t) => (
                  <option key={t} value={t}>
                    {t}
                  </option>
                ))}
              </select>
            )}
          </Field>
          {!typeIsPreset && a.type !== '' && (
            <TextInput
              label="Describe the assessment type"
              value={a.type === 'Other' ? '' : a.type}
              onChange={(type) => patch({ type: type || 'Other' })}
              className="sm:col-span-2"
            />
          )}
        </div>

        <Choice
          label={ASSESSMENT.role}
          options={SUSTAINABILITY_ROLES}
          value={a.role}
          onChange={(role) => patch({ role })}
        />
        {!notFocus && (
          <>
            <CompetencyPicker
              label={ASSESSMENT.competencies}
              hint="Select relevant competencies, where applicable."
              value={a.competencies}
              onChange={(competencies) => patch({ competencies })}
            />
            <Choice
              label={ASSESSMENT.visibility}
              options={VISIBILITY}
              value={a.visibility}
              onChange={(visibility) => patch({ visibility })}
            />
          </>
        )}
        <TextArea
          label={ASSESSMENT.changes}
          value={a.changes}
          onChange={(changes) => patch({ changes })}
          rows={3}
        />

        <div className="flex justify-end">
          <button
            type="button"
            className="rounded-md px-3 py-1.5 text-sm text-rose-700 hover:bg-rose-50"
            onClick={() => {
              if (confirm(`Remove “${name}” from this module review?`))
                edit((d) => void d.assessments.splice(index, 1))
            }}
          >
            Remove assessment
          </button>
        </div>
      </div>
    </details>
  )
}
