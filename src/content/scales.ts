/**
 * Response options for the Programme and Module ESD Integration Reviews, transcribed from the
 * "SETU Programme ESD Integration Review" document. These are reflective responses, not quality
 * scores, so they carry no colour tone. Option values key saved answers and must not change.
 */

export interface ResponseOption<T extends string = string> {
  value: T
  label: string
  description?: string
}

export function optionLabel<T extends string>(
  options: readonly { value: T; label: string }[],
  value: T | '' | undefined | null,
): string {
  if (!value) return ''
  return options.find((o) => o.value === value)?.label ?? value
}

// ── Programme review ─────────────────────────────────────────────────────────────────────────

/** Programme S1 checkpoint: "Yes / Partially / Not yet addressed". */
export const ADDRESSED = [
  { value: 'yes', label: 'Yes' },
  { value: 'partially', label: 'Partially / worth exploring further' },
  { value: 'not_yet', label: 'Not yet addressed' },
] as const satisfies readonly ResponseOption[]

/** Programme S2: does the map suggest a coherent progression? */
export const EVIDENT = [
  { value: 'yes', label: 'Yes' },
  { value: 'partially', label: 'Partially / worth exploring further' },
  { value: 'not_yet', label: 'Not yet evident' },
] as const satisfies readonly ResponseOption[]

/** Programme S2: sufficient opportunities to apply and demonstrate competencies? */
export const OPPORTUNITIES = [
  { value: 'yes', label: 'Yes' },
  { value: 'partially', label: 'Partially / worth exploring further' },
  { value: 'further', label: 'Further development needed' },
] as const satisfies readonly ResponseOption[]

/** Programme S3 Q1: development of learning. */
export const DEVELOPMENT_OF_LEARNING = [
  { value: 'appropriate', label: 'Existing opportunities are appropriate' },
  { value: 'enhance', label: 'There are opportunities for enhancement' },
  { value: 'further', label: 'Further consideration is needed' },
] as const satisfies readonly ResponseOption[]

/** Programme S3 Q2: evidence of learning. */
export const EVIDENCE_OF_LEARNING = [
  { value: 'appropriate', label: 'Existing approaches are appropriate' },
  {
    value: 'strengthen',
    label: 'There are opportunities to strengthen the evidence of sustainability-related learning',
  },
  { value: 'further', label: 'Further consideration is needed' },
] as const satisfies readonly ResponseOption[]

/** Programme S4 main question. */
export const COORDINATION = [
  { value: 'established', label: 'We have an established coordinated approach' },
  { value: 'some', label: 'Some coordination exists, but further discussion would be useful' },
  { value: 'not_yet', label: 'We have not yet developed a coordinated approach' },
] as const satisfies readonly ResponseOption[]

/** Programme S2: the I–P–E–D–N progression indicators. "Not yet evident" excludes the others. */
export const PROGRESSION_PHASES = [
  {
    value: 'introduced',
    short: 'I',
    label: 'Introduced',
    description: 'Students encounter and begin to understand the competency.',
  },
  {
    value: 'practised',
    short: 'P',
    label: 'Practised',
    description: 'Students have opportunities to apply the competency within their learning.',
  },
  {
    value: 'extended',
    short: 'E',
    label: 'Extended',
    description:
      'Students develop greater sophistication, independence or disciplinary application of the competency.',
  },
  {
    value: 'demonstrated',
    short: 'D',
    label: 'Demonstrated',
    description:
      'Students provide evidence of the competency at the expected level through assessment or other appropriate evidence of learning.',
  },
  {
    value: 'not_evident',
    short: 'N',
    label: 'Not yet evident',
    description: 'Development of the competency is not currently evident at this programme stage.',
  },
] as const
export type ProgressionPhase = (typeof PROGRESSION_PHASES)[number]['value']
export const NOT_EVIDENT: ProgressionPhase = 'not_evident'

// ── Module review ────────────────────────────────────────────────────────────────────────────

/** Module S1 Q1. */
export const OUTCOMES_POSITION = [
  { value: 'appropriate', label: 'Existing learning outcomes are appropriate' },
  {
    value: 'explicit',
    label: 'There are opportunities to make sustainability-related learning more explicit',
  },
  {
    value: 'strengthen',
    label: 'There are opportunities to strengthen sustainability-related learning',
  },
  {
    value: 'explore',
    label: 'Further exploration of the relevance of sustainability to the module is needed',
  },
  {
    value: 'not_focus',
    label:
      'Sustainability-related learning is not a direct focus of the current module learning outcomes',
  },
] as const satisfies readonly ResponseOption[]

/** Module S2 Q1. */
export const TEACHING_POSITION = [
  { value: 'appropriate', label: 'Existing approaches are appropriate' },
  {
    value: 'explicit',
    label: 'There are opportunities to make sustainability-related learning more explicit',
  },
  {
    value: 'strengthen',
    label: 'There are opportunities to strengthen sustainability-related learning',
  },
  {
    value: 'explore',
    label: 'Further exploration of the relevance of sustainability to the module is needed',
  },
] as const satisfies readonly ResponseOption[]

/** Module S2 Q2: opportunities for students (a checklist). */
export const STUDENT_OPPORTUNITIES = [
  { id: 'complex', label: 'Explore complex issues and interconnected systems' },
  { id: 'assumptions', label: 'Question assumptions and consider alternative perspectives' },
  { id: 'values', label: 'Reflect on values, ethics and responsibilities' },
  {
    id: 'collaborate',
    label: 'Collaborate with others to explore challenges and develop responses',
  },
  { id: 'futures', label: 'Envision alternative futures and consider possible courses of action' },
  { id: 'apply', label: 'Apply disciplinary knowledge and skills to real-world challenges' },
] as const

/** Module S3, per assessment: the role of sustainability-related learning. */
export const SUSTAINABILITY_ROLES = [
  {
    value: 'central',
    label: 'Central focus',
    description:
      'The assessment directly addresses a sustainability challenge or sustainability-related learning outcome.',
  },
  {
    value: 'integrated',
    label: 'Integrated element',
    description: 'Sustainability-related learning forms part of the task or assessment criteria.',
  },
  {
    value: 'context',
    label: 'Context or application',
    description: 'Sustainability provides a context or example, but is not explicitly assessed.',
  },
  { value: 'not_focus', label: 'Not a focus of this assessment' },
] as const satisfies readonly ResponseOption[]

/** Module S3, per assessment: is the intended learning visible in the brief and criteria? */
export const VISIBILITY = [
  { value: 'yes', label: 'Yes – it is explicit in the brief and criteria' },
  { value: 'partially', label: 'Partially – it is implied but could be made more explicit' },
  { value: 'no', label: 'Not currently' },
  { value: 'na', label: 'Not applicable' },
] as const satisfies readonly ResponseOption[]

/** Module S3 overall question. */
export const ASSESSMENT_POSITION = [
  { value: 'appropriate', label: 'Existing assessment approaches are appropriate' },
  {
    value: 'visible',
    label:
      'There are opportunities to make sustainability-related learning more visible in assessment',
  },
  {
    value: 'align',
    label:
      'There are opportunities to strengthen alignment between assessment and intended learning',
  },
  {
    value: 'explore',
    label:
      "Further exploration of the relevance of sustainability to the module's assessment is needed",
  },
  {
    value: 'not_focus',
    label: "Sustainability-related learning is not a direct focus of the module's assessment",
  },
] as const satisfies readonly ResponseOption[]

export const ASSESSMENT_TYPES = [
  'Examination',
  'Essay or report',
  'Project',
  'Presentation',
  'Portfolio',
  'Practical or laboratory',
  'Reflective task',
  'Group work',
  'Other',
] as const

/** Module S4: when the next steps might be implemented. */
export const TIMING = [
  { value: 'next_delivery', label: 'Next delivery of the module' },
  { value: 'academic_year', label: 'Within the next academic year' },
  { value: 'future_review', label: 'Through a future module or programme review' },
  { value: 'no_changes', label: 'No changes planned at this time' },
] as const satisfies readonly ResponseOption[]

/** Module S4: support that would help. */
export const SUPPORT = [
  { id: 'colleagues', label: 'Discussion with programme colleagues' },
  { id: 'examples', label: 'Guidance or examples from the discipline' },
  { id: 'cpd', label: 'Professional development opportunities' },
  { id: 'assessment', label: 'Support with assessment design' },
] as const

/** Module final reflection. */
export const MODULE_ALIGNMENT = [
  { value: 'yes', label: 'Yes' },
  { value: 'discuss', label: 'Further programme discussion would be useful' },
  { value: 'review', label: 'Alignment needs to be reviewed' },
] as const satisfies readonly ResponseOption[]

// ── Statement ────────────────────────────────────────────────────────────────────────────────

export const STATEMENT_STATUSES = [
  { value: 'draft', label: 'Draft' },
  { value: 'under_review', label: 'Under programme-team review' },
  { value: 'agreed', label: 'Agreed' },
] as const satisfies readonly ResponseOption[]
export type StatementStatus = (typeof STATEMENT_STATUSES)[number]['value']

/** Programme ESD Integration Statement: five sections. */
export const STATEMENT_SECTIONS = [
  {
    id: 'approach',
    title: 'Our Approach to ESD',
    question:
      'How is sustainability relevant to our discipline, and what overall approach have we adopted to integrating ESD?',
  },
  {
    id: 'capabilities',
    title: 'Graduate Capabilities',
    question:
      'What sustainability knowledge, skills, values and competencies should our graduates develop?',
  },
  {
    id: 'curriculum',
    title: 'Curriculum and Assessment',
    question:
      'How does our programme develop these capabilities and provide appropriate opportunities for students to demonstrate their learning?',
  },
  {
    id: 'responsible',
    title: 'Responsible Engagement',
    question:
      'How do we prepare students to engage with sustainability challenges critically, ethically and responsibly?',
  },
  {
    id: 'review',
    title: 'Review and Development',
    question: 'What are our priorities, and how will we keep our approach to ESD under review?',
  },
] as const
export type StatementSectionId = (typeof STATEMENT_SECTIONS)[number]['id']

/** Programme S4 prompts for discussion ("Consider whether…"). */
export const COHERENCE_PROMPTS = [
  {
    id: 'relevance',
    label:
      'Students understand the relevance of sustainability to their discipline and future professional practice',
  },
  {
    id: 'progressive',
    label:
      'Sustainability competencies are developed progressively rather than through isolated activities',
  },
  {
    id: 'sdgs',
    label:
      'Relevant Sustainable Development Goals (SDGs) are meaningfully connected to programme learning',
  },
  {
    id: 'tla',
    label:
      'Teaching, learning and assessment provide opportunities for students to explore sustainability challenges and apply their learning',
  },
  {
    id: 'staff',
    label: 'Staff have opportunities to discuss and coordinate their approaches to ESD',
  },
  {
    id: 'connections',
    label:
      'Students can recognise connections between sustainability-related learning across modules and programme stages',
  },
  {
    id: 'stakeholders',
    label:
      'Relevant student, graduate, employer, community or professional stakeholder perspectives inform programme development, where appropriate',
  },
  {
    id: 'resources',
    label:
      'Programme teams have access to the guidance, resources and professional development needed to support ESD',
  },
] as const
