import { describe, expect, it } from 'vitest'
import * as competencies from '../src/content/competencies'
import * as help from '../src/content/help'
import * as home from '../src/content/home'
import * as moduleContent from '../src/content/module'
import * as programme from '../src/content/programme'
import * as scales from '../src/content/scales'
import * as statementContent from '../src/content/statement'
import { COMPETENCIES, SDGS } from '../src/content/competencies'
import { HELP_SECTIONS, HELP_SECTION_IDS } from '../src/content/help'
import { COHERENCE_PROMPTS, PROGRESSION_PHASES, STUDENT_OPPORTUNITIES } from '../src/content/scales'
import { moduleSummaryText } from '../src/logic/moduleSummary'
import { programmeSummaryText } from '../src/logic/programmeSummary'
import { statementText } from '../src/logic/statement'
import { sample } from './fixture'

/** Every string reachable from a value, however deeply nested. */
function strings(value: unknown): string[] {
  if (typeof value === 'string') return [value]
  if (typeof value === 'function') return []
  if (Array.isArray(value)) return value.flatMap(strings)
  if (value && typeof value === 'object') return Object.values(value).flatMap(strings)
  return []
}

const CONTENT = [competencies, help, home, moduleContent, programme, scales, statementContent]

describe('user-facing text', () => {
  it('contains no leftover wording from the AI Integration Review', () => {
    // Naming the other tool (to explain that its files cannot be opened here) is intended.
    for (const text of CONTENT.flatMap(strings)) {
      expect(text.replaceAll('SETU AI Integration Review', '')).not.toMatch(
        /\bAI\b|Generative|\bGenAI\b/,
      )
    }
  })

  it('spells out "section" rather than using §', () => {
    const { programme: p, modules } = sample()
    const all = [
      ...CONTENT.flatMap(strings),
      statementText(p),
      programmeSummaryText(p),
      ...modules.map(moduleSummaryText),
    ]
    for (const text of all) expect(text).not.toContain('§')
  })
})

describe('reference data', () => {
  it('has the eight competencies in three areas, with unique ids', () => {
    expect(COMPETENCIES).toHaveLength(8)
    expect(new Set(COMPETENCIES.map((c) => c.id)).size).toBe(8)
    expect(new Set(COMPETENCIES.map((c) => c.area))).toEqual(
      new Set(['thinking', 'doing', 'being']),
    )
  })
  it('has the seventeen SDGs numbered 1–17', () => {
    expect(SDGS.map((s) => s.id)).toEqual(Array.from({ length: 17 }, (_, i) => i + 1))
  })
  it('has progression indicators spelling IPEDN', () => {
    expect(PROGRESSION_PHASES.map((p) => p.short).join('')).toBe('IPEDN')
    expect(PROGRESSION_PHASES.map((p) => p.label.charAt(0)).join('')).toBe('IPEDN')
  })
  it('keeps unique ids for answers keyed by id', () => {
    for (const list of [COHERENCE_PROMPTS, STUDENT_OPPORTUNITIES]) {
      const ids = list.map((x) => x.id)
      expect(new Set(ids).size).toBe(ids.length)
    }
  })
})

describe('help guide', () => {
  it('defines every declared anchor exactly once', () => {
    expect(HELP_SECTIONS.map((s) => s.id)).toEqual([...HELP_SECTION_IDS])
  })
})
