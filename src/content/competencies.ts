/**
 * Reference data from the SETU ESD Framework: the eight sustainability competencies (Appendix 1,
 * adapted from UNESCO 2017) and the seventeen Sustainable Development Goals.
 *
 * Competency ids key saved answers (progression map cells, module selections), so they must
 * never change once reviews have been saved.
 */

export const COMPETENCY_AREAS = [
  { id: 'thinking', label: 'Ways of Thinking (Head)' },
  { id: 'doing', label: 'Ways of Doing (Hands)' },
  { id: 'being', label: 'Ways of Being (Heart)' },
] as const
export type CompetencyAreaId = (typeof COMPETENCY_AREAS)[number]['id']

export interface Competency {
  id: string
  area: CompetencyAreaId
  label: string
  /** The fuller name used in Appendix 1, where it differs. */
  fullName?: string
  meaning: string
  question: string
}

export const COMPETENCIES = [
  {
    id: 'systems',
    area: 'thinking',
    label: 'Systems thinking',
    meaning:
      'Understanding sustainability challenges as part of interconnected environmental, social, economic and cultural systems.',
    question:
      'Can students recognise relationships, interdependencies and the wider consequences of decisions and actions?',
  },
  {
    id: 'futures',
    area: 'thinking',
    label: 'Futures thinking',
    fullName: 'Futures thinking (anticipatory competency)',
    meaning:
      'Imagining and evaluating possible futures and considering uncertainty and the long-term implications of actions and decisions.',
    question:
      'Can students explore alternative futures and consider the long-term implications of different decisions?',
  },
  {
    id: 'critical',
    area: 'thinking',
    label: 'Critical thinking',
    meaning:
      'Questioning assumptions and critically evaluating information, evidence, practices and perspectives.',
    question:
      'Can students question assumptions, evaluate evidence and consider alternative perspectives?',
  },
  {
    id: 'problem_solving',
    area: 'doing',
    label: 'Integrated problem-solving',
    meaning:
      'Drawing on different disciplines, knowledge, perspectives and sustainability competencies to develop viable, inclusive and equitable responses to complex challenges.',
    question:
      'Can students integrate knowledge and competencies to develop informed responses to complex sustainability challenges?',
  },
  {
    id: 'collaboration',
    area: 'doing',
    label: 'Collaboration',
    meaning:
      'Working constructively with others, understanding different perspectives, negotiating differences and contributing to collective learning and action.',
    question:
      'Can students work effectively with others, engage with diverse perspectives and contribute to shared solutions?',
  },
  {
    id: 'strategic',
    area: 'doing',
    label: 'Strategic action',
    fullName: 'Strategic action (strategic competency)',
    meaning:
      'Developing, implementing and evaluating informed and responsible responses to sustainability challenges.',
    question:
      'Can students identify, justify, implement or evaluate appropriate courses of action?',
  },
  {
    id: 'normative',
    area: 'being',
    label: 'Normative and cultural understanding',
    fullName: 'Normative and cultural understanding (normative competency)',
    meaning:
      'Understanding and critically reflecting on values, norms, cultural perspectives and ethical principles, including negotiating competing priorities and sustainability trade-offs.',
    question:
      'Can students critically consider values, ethical responsibilities and competing perspectives when making decisions?',
  },
  {
    id: 'self_awareness',
    area: 'being',
    label: 'Self-awareness',
    meaning:
      "Reflecting on one's own role, values, assumptions, motivations and responsibilities in relation to sustainability.",
    question:
      'Can students reflect critically on their own perspectives, responsibilities and actions?',
  },
] as const satisfies readonly Competency[]
export type CompetencyId = (typeof COMPETENCIES)[number]['id']

export const COMPETENCY_IDS = COMPETENCIES.map((c) => c.id) as [CompetencyId, ...CompetencyId[]]

export const competenciesIn = (area: CompetencyAreaId) =>
  COMPETENCIES.filter((c) => c.area === area)

export const competencyLabel = (id: string) => COMPETENCIES.find((c) => c.id === id)?.label ?? id

/** Selected competency ids as labels, in framework order (not selection order). */
export const competencyLabels = (ids: readonly string[]) =>
  COMPETENCIES.filter((c) => ids.includes(c.id)).map((c) => c.label)

export const COMPETENCY_NOTE =
  'The three areas are interconnected and should not be understood as rigid or mutually exclusive categories. They provide a reference for programme and module teams and are not intended as a checklist that every module must address.'

/** The seventeen United Nations Sustainable Development Goals. */
export const SDGS = [
  { id: 1, label: 'No poverty' },
  { id: 2, label: 'Zero hunger' },
  { id: 3, label: 'Good health and well-being' },
  { id: 4, label: 'Quality education' },
  { id: 5, label: 'Gender equality' },
  { id: 6, label: 'Clean water and sanitation' },
  { id: 7, label: 'Affordable and clean energy' },
  { id: 8, label: 'Decent work and economic growth' },
  { id: 9, label: 'Industry, innovation and infrastructure' },
  { id: 10, label: 'Reduced inequalities' },
  { id: 11, label: 'Sustainable cities and communities' },
  { id: 12, label: 'Responsible consumption and production' },
  { id: 13, label: 'Climate action' },
  { id: 14, label: 'Life below water' },
  { id: 15, label: 'Life on land' },
  { id: 16, label: 'Peace, justice and strong institutions' },
  { id: 17, label: 'Partnerships for the goals' },
] as const

export const sdgName = (id: number) => {
  const sdg = SDGS.find((s) => s.id === id)
  return sdg ? `SDG ${sdg.id} ${sdg.label}` : `SDG ${id}`
}
