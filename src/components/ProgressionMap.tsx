import { COMPETENCY_AREAS, competenciesIn } from '../content/competencies'
import { PROGRESSION_PHASES, type ProgressionPhase } from '../content/scales'
import { progressionKey } from '../logic/progression'

/**
 * The I–P–E–D–N progression grid: one row per sustainability competency, grouped by competency
 * area, and one column per programme stage. "Not yet evident" is shown in a muted style so it
 * reads differently from the four development indicators.
 */
export function ProgressionMap({
  stages,
  value,
  onToggle,
}: {
  stages: number
  value: Record<string, string[]>
  onToggle: (competencyId: string, stage: number, phase: ProgressionPhase) => void
}) {
  const cols = Array.from({ length: stages }, (_, i) => i + 1)
  return (
    <div className="overflow-x-auto">
      <table className="w-full min-w-[40rem] border-collapse text-sm">
        <caption className="sr-only">
          Sustainability competency progression by stage. Each cell has five toggle buttons:
          Introduced, Practised, Extended, Demonstrated and Not yet evident.
        </caption>
        <thead>
          <tr className="border-b border-slate-200 text-left text-xs uppercase tracking-wide text-slate-500">
            <th scope="col" className="py-2 pr-3">
              Competency
            </th>
            {cols.map((s) => (
              <th key={s} scope="col" className="px-2 py-2 text-center">
                Stage {s}
              </th>
            ))}
          </tr>
        </thead>
        {COMPETENCY_AREAS.map((area) => (
          <tbody key={area.id}>
            <tr>
              <th
                scope="rowgroup"
                colSpan={stages + 1}
                className="bg-slate-50 px-2 py-1.5 text-left text-xs font-semibold uppercase tracking-wide text-brand-700"
              >
                {area.label}
              </th>
            </tr>
            {competenciesIn(area.id).map((c) => (
              <tr key={c.id} className="border-b border-slate-100">
                <th scope="row" className="py-2 pr-3 text-left font-medium text-slate-800">
                  {c.label}
                </th>
                {cols.map((s) => {
                  const phases = value[progressionKey(c.id, s)] ?? []
                  return (
                    <td key={s} className="px-1 py-2">
                      <div className="flex justify-center gap-0.5">
                        {PROGRESSION_PHASES.map((ph) => {
                          const on = phases.includes(ph.value)
                          const muted = ph.value === 'not_evident'
                          return (
                            <button
                              key={ph.value}
                              type="button"
                              aria-pressed={on}
                              aria-label={`${c.label}, stage ${s}: ${ph.label}`}
                              title={ph.label}
                              onClick={() => onToggle(c.id, s, ph.value)}
                              className={`h-7 w-7 rounded border text-xs font-semibold transition ${
                                on
                                  ? muted
                                    ? 'border-slate-600 bg-slate-500 text-white'
                                    : 'border-brand-700 bg-brand-600 text-white'
                                  : 'border-slate-200 bg-white text-slate-500 hover:border-brand-400'
                              } ${muted ? 'ml-1' : ''}`}
                            >
                              {ph.short}
                            </button>
                          )
                        })}
                      </div>
                    </td>
                  )
                })}
              </tr>
            ))}
          </tbody>
        ))}
      </table>
    </div>
  )
}

/** The key to the I–P–E–D–N indicators. */
export function PhaseKey() {
  return (
    <dl className="grid gap-x-6 gap-y-1 text-sm sm:grid-cols-2">
      {PROGRESSION_PHASES.map((p) => (
        <div key={p.value} className="flex gap-2">
          <dt className="w-5 shrink-0 font-semibold text-brand-700">{p.short}</dt>
          <dd className="text-slate-700">
            <span className="font-medium">{p.label}:</span> {p.description}
          </dd>
        </div>
      ))}
    </dl>
  )
}
