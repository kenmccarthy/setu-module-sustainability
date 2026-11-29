import { SDGS } from '../../content/competencies'
import type { SdgLink } from '../../model/schema'
import { inputClass } from './styles'

/** Select any of the seventeen SDGs; each selected SDG gets a short note. */
export function SdgPicker({
  label,
  hint,
  noteLabel = 'How does this connect?',
  value,
  onChange,
}: {
  label: React.ReactNode
  hint?: React.ReactNode
  noteLabel?: string
  value: SdgLink[]
  onChange: (v: SdgLink[]) => void
}) {
  const selected = new Map(value.map((s) => [s.sdg, s]))
  const toggle = (sdg: number) =>
    onChange(
      selected.has(sdg)
        ? value.filter((s) => s.sdg !== sdg)
        : [...value, { sdg, note: '' }].sort((a, b) => a.sdg - b.sdg),
    )
  const setNote = (sdg: number, note: string) =>
    onChange(value.map((s) => (s.sdg === sdg ? { ...s, note } : s)))
  return (
    <fieldset className="space-y-2">
      <legend className="text-sm font-medium text-slate-800">{label}</legend>
      {hint && <p className="text-sm text-slate-500">{hint}</p>}
      <div className="flex flex-wrap gap-2">
        {SDGS.map((s) => {
          const on = selected.has(s.id)
          return (
            <button
              key={s.id}
              type="button"
              aria-pressed={on}
              onClick={() => toggle(s.id)}
              className={`rounded-full border px-3 py-1 text-sm transition ${
                on
                  ? 'border-brand-700 bg-brand-600 text-white'
                  : 'border-slate-300 bg-white text-slate-700 hover:border-brand-500 hover:text-brand-700'
              }`}
            >
              <span className="font-semibold">{s.id}</span> {s.label}
            </button>
          )
        })}
      </div>
      {value.length > 0 && (
        <ul className="space-y-2 pt-1">
          {value.map((link) => {
            const sdg = SDGS.find((s) => s.id === link.sdg)
            const id = `sdg-note-${link.sdg}`
            return (
              <li key={link.sdg} className="space-y-1">
                <label htmlFor={id} className="block text-sm text-slate-700">
                  <span className="font-medium">
                    SDG {link.sdg} {sdg?.label}
                  </span>
                  <span className="text-slate-500">: {noteLabel}</span>
                </label>
                <input
                  id={id}
                  className={inputClass}
                  value={link.note}
                  onChange={(e) => setNote(link.sdg, e.target.value)}
                />
              </li>
            )
          })}
        </ul>
      )}
    </fieldset>
  )
}
