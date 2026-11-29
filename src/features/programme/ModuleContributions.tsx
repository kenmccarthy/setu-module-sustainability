import { useState } from 'react'
import { Button, Callout, Disclosure, FilePicker, Section, TextArea } from '../../components/fields'
import { competencyLabels } from '../../content/competencies'
import {
  ASSESSMENT_POSITION,
  MODULE_ALIGNMENT,
  OUTCOMES_POSITION,
  STUDENT_OPPORTUNITIES,
  SUSTAINABILITY_ROLES,
  TEACHING_POSITION,
  TIMING,
  optionLabel,
} from '../../content/scales'
import {
  applyContribution,
  matchContribution,
  moduleContributionPacket,
  removeContribution,
} from '../../logic/exchange'
import { assessmentLine, moduleTitle, sdgLines } from '../../logic/moduleSummary'
import type { ModuleContribution, ModuleContributionPacket, ModuleReview } from '../../model/schema'
import { contributionFromImport } from '../../store/exchangeImport'
import { parseImport } from '../../store/importFile'
import { loadReview } from '../../store/library'
import { useWorkspace } from '../../store/workspace'
import { confirmImport } from '../review/confirmImport'
import { useProgramme } from './useProgramme'

const KEPT = 'Your programme notes on this module are kept.'

export function ModuleContributions() {
  const { review: r, edit } = useProgramme()
  const replace = useWorkspace((s) => s.replace)
  const storage = useWorkspace((s) => s.storage)
  const entries = useWorkspace((s) => s.entries)
  const [message, setMessage] = useState<{ text: string; tone: 'ok' | 'error' } | null>(null)

  const add = (packet: ModuleContributionPacket) => {
    const held = r.moduleContributions.find((c) => c.sourceReviewId === packet.sourceReviewId)
    const { apply, message } = confirmImport(
      matchContribution(r, packet),
      moduleTitle(packet.snapshot),
      held?.importedAt,
      KEPT,
    )
    if (apply) replace(applyContribution(r, packet))
    setMessage({ text: message, tone: 'ok' })
  }

  const fromFile = (text: string) => {
    const result = contributionFromImport(parseImport(text))
    if (!result.ok) setMessage({ text: result.error, tone: 'error' })
    else add(result.packet)
  }

  const savedModules = entries.filter((e) => e.kind === 'module')

  return (
    <>
      <p className="max-w-3xl text-sm text-slate-600">
        Module teams can share the findings of their Module ESD Integration Review with the
        programme team. Contributions help identify where sustainability competencies are developed
        and assessed, recognise existing strengths and consider opportunities for greater coherence
        across programme stages. They are the module teams’ own observations and proposals, not
        programme decisions, and importing them never changes the module review or the rest of this
        programme review.
      </p>

      <Section title="Add module contributions">
        <div className="flex flex-wrap gap-2">
          <FilePicker
            variant="primary"
            label="Import a module contribution file"
            onText={fromFile}
            onError={(text) => setMessage({ text, tone: 'error' })}
          />
        </div>
        {message && (
          <p
            role={message.tone === 'error' ? 'alert' : 'status'}
            className={`rounded-md px-3 py-2 text-sm ${message.tone === 'error' ? 'bg-rose-50 text-rose-800' : 'bg-brand-50 text-brand-800'}`}
          >
            {message.text}
          </p>
        )}
        {savedModules.length > 0 && (
          <Disclosure
            summary={`Add from module reviews saved in this browser (${savedModules.length})`}
          >
            <ul className="divide-y divide-slate-100">
              {savedModules.map((e) => {
                const linked = r.moduleContributions.find((c) => c.sourceReviewId === e.id)
                return (
                  <li key={e.id} className="flex flex-wrap items-center gap-3 py-2">
                    <span className="min-w-0 flex-1 truncate">
                      {[e.code, e.title].filter(Boolean).join(' ') || 'Untitled module'}
                    </span>
                    <Button
                      onClick={() => {
                        const m = loadReview(storage, e.id) as ModuleReview | undefined
                        if (m) add(moduleContributionPacket(m, m.updatedAt))
                      }}
                    >
                      {linked ? 'Update' : 'Add'}
                    </Button>
                  </li>
                )
              })}
            </ul>
          </Disclosure>
        )}
      </Section>

      {r.moduleContributions.length === 0 ? (
        <Callout title="No module contributions yet" tone="note">
          <p>
            This programme review can be completed without them. Module contributions can be added
            at any time.
          </p>
        </Callout>
      ) : (
        <Section title={`Module contributions (${r.moduleContributions.length})`}>
          <ol aria-label="Module contributions" className="space-y-3">
            {[...r.moduleContributions]
              .sort(
                (a, b) =>
                  a.snapshot.stage - b.snapshot.stage ||
                  moduleTitle(a.snapshot).localeCompare(moduleTitle(b.snapshot)),
              )
              .map((c) => (
                <li key={c.sourceReviewId}>
                  <ContributionCard
                    c={c}
                    onNotes={(programmeNotes) =>
                      edit((d) => {
                        const x = d.moduleContributions.find(
                          (y) => y.sourceReviewId === c.sourceReviewId,
                        )
                        if (x) x.programmeNotes = programmeNotes
                      })
                    }
                    onRemove={() => {
                      if (
                        confirm(
                          `Remove ${moduleTitle(c.snapshot)} from this programme review? The module review itself is not affected.`,
                        )
                      )
                        replace(removeContribution(r, c.sourceReviewId))
                    }}
                  />
                </li>
              ))}
          </ol>
        </Section>
      )}
    </>
  )
}

function ContributionCard({
  c,
  onNotes,
  onRemove,
}: {
  c: ModuleContribution
  onNotes: (v: string) => void
  onRemove: () => void
}) {
  const s = c.snapshot
  const outcomeComps = competencyLabels(s.outcomesCompetencies)
  const assessedComps = competencyLabels(s.assessments.flatMap((a) => a.competencies))
  const roles = [
    ...new Set(s.assessments.map((a) => optionLabel(SUSTAINABILITY_ROLES, a.role)).filter(Boolean)),
  ]
  const discussion = [
    s.programmeDiscussion.trim(),
    s.alignment && s.alignment !== 'yes'
      ? `Alignment: ${optionLabel(MODULE_ALIGNMENT, s.alignment)}`
      : '',
  ].filter(Boolean)

  return (
    <article className="rounded-md border border-slate-200 p-4">
      <header className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
        <h3 className="font-semibold text-slate-900">{moduleTitle(s)}</h3>
        <span className="text-sm text-slate-500">Stage {s.stage}</span>
        <span className="text-xs text-slate-500">
          Imported {new Date(c.importedAt).toLocaleDateString()} · module review last changed{' '}
          {new Date(c.revision).toLocaleDateString()}
        </span>
      </header>
      <dl className="mt-3 grid gap-x-6 gap-y-2 text-sm sm:grid-cols-2">
        <Item label="Competencies supported by learning outcomes">
          {outcomeComps.join(', ') || 'None selected'}
        </Item>
        <Item label="Competencies demonstrated through assessment">
          {assessedComps.join(', ') || 'None selected'}
        </Item>
        <Item label="Connected SDGs">{sdgLines(s.sdgs).join('; ') || 'None selected'}</Item>
        <Item label="Role of sustainability in assessment">
          {roles.join(', ') || 'Not recorded'}
        </Item>
        <Item label="Next steps">
          {[...s.nextSteps.map((n) => n.text), s.timing ? `(${optionLabel(TIMING, s.timing)})` : '']
            .filter(Boolean)
            .join('; ') || 'None recorded'}
        </Item>
        <Item label="Programme-level considerations">{discussion.join('; ') || 'None noted'}</Item>
        <Item label="Contribution to the integration statement" wide>
          {s.contribution.trim() || 'Not written yet'}
        </Item>
      </dl>
      <div className="mt-3 space-y-3">
        <Disclosure summary="See the full module findings">
          <dl className="space-y-2 text-sm">
            <Item label="Learning outcomes">
              {optionLabel(OUTCOMES_POSITION, s.outcomesPosition) || 'Not answered'}
              {s.outcomesChanges.trim() && ` — ${s.outcomesChanges.trim()}`}
            </Item>
            <Item label="Teaching and learning">
              {optionLabel(TEACHING_POSITION, s.ltPosition) || 'Not answered'}
              {s.ltEnhance.trim() && ` — ${s.ltEnhance.trim()}`}
            </Item>
            <Item label="Students have opportunities to">
              {STUDENT_OPPORTUNITIES.filter((o) => s.ltOpportunities.includes(o.id))
                .map((o) => o.label.toLowerCase())
                .join('; ') || '—'}
            </Item>
            {s.assessments.map((a, i) => (
              <Item key={a.id} label={`Assessment ${i + 1}`}>
                {assessmentLine(a, i)}
              </Item>
            ))}
            <Item label="Assessment overall">
              {optionLabel(ASSESSMENT_POSITION, s.assessmentPosition) || 'Not answered'}
            </Item>
            <Item label="Strengths">{s.workingWell.trim() || '—'}</Item>
            <Item label="Opportunities">{s.enhance.trim() || '—'}</Item>
            {s.associatedProgrammes.trim() && (
              <Item label="Associated programmes">{s.associatedProgrammes}</Item>
            )}
          </dl>
        </Disclosure>
        <TextArea
          label="Programme team notes (optional, kept with this programme review only)"
          value={c.programmeNotes}
          onChange={onNotes}
          rows={2}
        />
        <div className="flex justify-end">
          <button
            type="button"
            className="rounded-md px-3 py-1.5 text-sm text-rose-700 hover:bg-rose-50"
            onClick={onRemove}
          >
            Remove from this programme review
          </button>
        </div>
      </div>
    </article>
  )
}

function Item({
  label,
  children,
  wide,
}: {
  label: string
  children: React.ReactNode
  wide?: boolean
}) {
  return (
    <div className={wide ? 'sm:col-span-2' : ''}>
      <dt className="font-medium text-slate-800">{label}</dt>
      <dd className="whitespace-pre-line text-slate-700">{children}</dd>
    </div>
  )
}
