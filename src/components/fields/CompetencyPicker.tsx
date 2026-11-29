import { COMPETENCY_AREAS, competenciesIn } from '../../content/competencies'

/**
 * Checkboxes for the eight sustainability competencies, grouped by Ways of Thinking, Doing and
 * Being. Each competency's guiding question is shown as its description.
 */
export function CompetencyPicker({
  label,
  hint,
  value,
  onChange,
}: {
  label: React.ReactNode
  hint?: React.ReactNode
  value: string[]
  onChange: (v: string[]) => void
}) {
  const toggle = (id: string) =>
    onChange(value.includes(id) ? value.filter((v) => v !== id) : [...value, id])
  return (
    <fieldset className="space-y-2">
      <legend className="text-sm font-medium text-slate-800">{label}</legend>
      {hint && <p className="text-sm text-slate-500">{hint}</p>}
      <div className="grid gap-3 md:grid-cols-3">
        {COMPETENCY_AREAS.map((area) => (
          <fieldset key={area.id} className="space-y-1.5 rounded-md border border-slate-200 p-3">
            <legend className="px-1 text-xs font-semibold uppercase tracking-wide text-brand-700">
              {area.label}
            </legend>
            {competenciesIn(area.id).map((c) => (
              <label
                key={c.id}
                className="flex cursor-pointer items-start gap-2 text-sm text-slate-700"
              >
                <input
                  type="checkbox"
                  className="mt-0.5 h-4 w-4 shrink-0 accent-brand-600"
                  checked={value.includes(c.id)}
                  onChange={() => toggle(c.id)}
                />
                <span>
                  <span className="font-medium text-slate-800">{c.label}</span>
                  <span className="block text-xs text-slate-500">{c.question}</span>
                </span>
              </label>
            ))}
          </fieldset>
        ))}
      </div>
    </fieldset>
  )
}
