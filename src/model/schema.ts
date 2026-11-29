/**
 * Data model: independent Programme and Module ESD Integration Reviews, the exchange packets
 * that connect them, and the Programme ESD Integration Statement.
 *
 * Every review carries its own id, timestamps, schema version and status, and is stored on its
 * own, so starting one review never overwrites another. Every review and file also carries the
 * `tool` marker, so files from the SETU AI Integration Review (which has a similar shape) are
 * never mistaken for ESD reviews.
 */
import { z } from 'zod'
import { COMPETENCY_IDS } from '../content/competencies'
import {
  ADDRESSED,
  ASSESSMENT_POSITION,
  COORDINATION,
  DEVELOPMENT_OF_LEARNING,
  EVIDENCE_OF_LEARNING,
  EVIDENT,
  MODULE_ALIGNMENT,
  OPPORTUNITIES,
  OUTCOMES_POSITION,
  PROGRESSION_PHASES,
  STATEMENT_STATUSES,
  SUSTAINABILITY_ROLES,
  TEACHING_POSITION,
  TIMING,
  VISIBILITY,
} from '../content/scales'
import { scale, str, strList } from './fields'

export const SCHEMA_VERSION = 1
export const TOOL_ID = 'setu-esd-review'

const tool = z.literal(TOOL_ID)
const ReviewStatusSchema = z.enum(['in_progress', 'complete']).default('in_progress')

const envelope = {
  tool,
  schemaVersion: z.literal(SCHEMA_VERSION).default(SCHEMA_VERSION),
  id: z.string(),
  createdAt: z.string(),
  updatedAt: z.string(),
  status: ReviewStatusSchema,
}

/** A short list item with a stable id (priorities, next steps, questions for module teams). */
export const ListItemSchema = z.object({ id: z.string(), text: str() })
export type ListItem = z.infer<typeof ListItemSchema>

const phase = z.enum(PROGRESSION_PHASES.map((p) => p.value) as [string, ...string[]])
/** Selected competencies. Unknown ids are dropped rather than rejecting the whole review. */
const competencies = () =>
  z
    .array(z.string())
    .default([])
    .transform((ids) => ids.filter((id) => (COMPETENCY_IDS as string[]).includes(id)))

/** An SDG connected to the intended learning, with a short note on how. */
export const SdgLinkSchema = z.object({ sdg: z.number().int().min(1).max(17), note: str() })
export type SdgLink = z.infer<typeof SdgLinkSchema>

// ── Module review ────────────────────────────────────────────────────────────────────────────

export const ModuleAssessmentSchema = z.object({
  id: z.string(),
  title: str(),
  weighting: str(),
  type: str(),
  semester: str(),
  role: scale(SUSTAINABILITY_ROLES),
  competencies: competencies(),
  visibility: scale(VISIBILITY),
  changes: str(),
})
export type ModuleAssessment = z.infer<typeof ModuleAssessmentSchema>

/** A question or priority sent by a programme team, imported into a module review. */
export const ProgrammePromptSchema = z.object({
  id: z.string(),
  kind: z.enum(['question', 'priority']).default('question'),
  text: str(),
})
export type ProgrammePrompt = z.infer<typeof ProgrammePromptSchema>

export const ImportedProgrammePromptsSchema = z.object({
  /** Id of the programme review that sent these prompts. */
  sourceReviewId: z.string(),
  revision: z.string(),
  importedAt: z.string(),
  programmeTitle: str(),
  prompts: z.array(ProgrammePromptSchema).default([]),
  /** The module team's optional notes against each prompt, keyed by prompt id. */
  responses: z.record(z.string(), z.string()).default({}),
})
export type ImportedProgrammePrompts = z.infer<typeof ImportedProgrammePromptsSchema>

/** Everything a module team records, apart from the envelope and imported programme prompts. */
const moduleFindings = {
  // Context
  title: str(),
  code: str(),
  stage: z.number().int().min(1).default(1),
  credits: str(),
  coordinator: str(),
  associatedProgrammes: str(),
  reviewDate: str(),
  // S1 Learning outcomes
  outcomesPosition: scale(OUTCOMES_POSITION),
  outcomesCompetencies: competencies(),
  sdgs: z.array(SdgLinkSchema).default([]),
  outcomesChanges: str(),
  // S2 Teaching and learning
  ltPosition: scale(TEACHING_POSITION),
  ltOpportunities: strList(),
  ltNotes: str(),
  ltEnhance: str(),
  // S3 Assessment
  assessments: z.array(ModuleAssessmentSchema).default([]),
  assessmentPosition: scale(ASSESSMENT_POSITION),
  assessmentEnhance: str(),
  // S4 Reflection and next steps
  workingWell: str(),
  enhance: str(),
  nextSteps: z.array(ListItemSchema).default([]),
  timing: scale(TIMING),
  programmeDiscussion: str(),
  support: strList(),
  supportOther: str(),
  alignment: scale(MODULE_ALIGNMENT),
  /** "How does this module contribute to the programme's overall approach to ESD?" */
  contribution: str(),
}

export const ModuleReviewSchema = z.object({
  ...envelope,
  kind: z.literal('module'),
  ...moduleFindings,
  programmePriorities: z.array(ImportedProgrammePromptsSchema).default([]),
})
export type ModuleReview = z.infer<typeof ModuleReviewSchema>

// ── Exchange: module → programme ─────────────────────────────────────────────────────────────

/** The part of a module review a programme team sees: all of its findings. */
export const ModuleSnapshotSchema = z.object(moduleFindings)
export type ModuleSnapshot = z.infer<typeof ModuleSnapshotSchema>

export const ModuleContributionPacketSchema = z.object({
  tool,
  packetType: z.literal('module-contribution'),
  schemaVersion: z.literal(SCHEMA_VERSION),
  /** Id of the module review this came from: the stable key for duplicate detection. */
  sourceReviewId: z.string(),
  /** The module review's updatedAt when exported; a later value is a newer revision. */
  revision: z.string(),
  exportedAt: z.string(),
  snapshot: ModuleSnapshotSchema,
})
export type ModuleContributionPacket = z.infer<typeof ModuleContributionPacketSchema>

/** A module contribution as held by a programme review. */
export const ModuleContributionSchema = z.object({
  sourceReviewId: z.string(),
  revision: z.string(),
  importedAt: z.string(),
  snapshot: ModuleSnapshotSchema,
  /** The programme team's own notes; never written back to the module review. */
  programmeNotes: str(),
})
export type ModuleContribution = z.infer<typeof ModuleContributionSchema>

// ── Statement ────────────────────────────────────────────────────────────────────────────────

export const StatementSchema = z.object({
  /** A sentence or two on the programme's overall approach to integrating ESD. */
  approach: str(),
  /** Team-edited text per section id. Empty means "use the generated draft". */
  sections: z.record(z.string(), z.string()).default({}),
  /** The generated draft of each section when the team first edited it, to tell when it changes. */
  sectionBasis: z.record(z.string(), z.string()).default({}),
  /** Include supporting examples drawn from module contributions in the draft. */
  includeModuleExamples: z.boolean().default(true),
  includeEvidenceAppendix: z.boolean().default(false),
  /** The full statement text at the moment it was marked agreed. */
  agreedSnapshot: str(),
  status: scale(STATEMENT_STATUSES).default('draft'),
  programmeName: str(),
  approvalDate: str(),
  approvedBy: str(),
  nextReviewDate: str(),
})
export type Statement = z.infer<typeof StatementSchema>

// ── Programme review ─────────────────────────────────────────────────────────────────────────

export const ProgrammeReviewSchema = z.object({
  ...envelope,
  kind: z.literal('programme'),
  // Context
  title: str(),
  nfqLevel: str(),
  duration: str(),
  coordinator: str(),
  academicUnit: str(),
  reviewDate: str(),
  team: str(),
  stages: z.number().int().min(1).max(8).default(4),
  // S1 Graduate capabilities
  challenges: str(),
  sdgs: z.array(SdgLinkSchema).default([]),
  disciplinaryText: str(),
  competenciesText: str(),
  outcomesAdequate: scale(ADDRESSED),
  outcomesComments: str(),
  // S2 Progression: key `${competencyId}:${stage}` → phases
  progression: z.record(z.string(), z.array(phase)).default({}),
  progressionCoherent: scale(EVIDENT),
  progressionOpportunities: scale(OPPORTUNITIES),
  progressionGaps: str(),
  // S3 Curriculum and assessment
  developmentOfLearning: scale(DEVELOPMENT_OF_LEARNING),
  evidenceOfLearning: scale(EVIDENCE_OF_LEARNING),
  enhancementAreas: str(),
  modulesForConsideration: str(),
  // S4 Coherence
  coherenceNotes: z.record(z.string(), z.string()).default({}),
  coordination: scale(COORDINATION),
  strengthenApproach: str(),
  // S5 Priorities and next steps
  strengths: str(),
  opportunities: str(),
  priorities: z.array(ListItemSchema).default([]),
  moduleQuestions: z.array(ListItemSchema).default([]),
  // Connected workflow
  moduleContributions: z.array(ModuleContributionSchema).default([]),
  statement: StatementSchema.default(() => StatementSchema.parse({})),
})
export type ProgrammeReview = z.infer<typeof ProgrammeReviewSchema>

// ── Exchange: programme → module ─────────────────────────────────────────────────────────────

export const ProgrammePromptsPacketSchema = z.object({
  tool,
  packetType: z.literal('programme-prompts'),
  schemaVersion: z.literal(SCHEMA_VERSION),
  sourceReviewId: z.string(),
  revision: z.string(),
  exportedAt: z.string(),
  programmeTitle: str(),
  prompts: z.array(ProgrammePromptSchema).default([]),
})
export type ProgrammePromptsPacket = z.infer<typeof ProgrammePromptsPacketSchema>

// ── Any review, and a bundle of several ──────────────────────────────────────────────────────

export const AnyReviewSchema = z.discriminatedUnion('kind', [
  ProgrammeReviewSchema,
  ModuleReviewSchema,
])
export type AnyReview = z.infer<typeof AnyReviewSchema>
export type ReviewKind = AnyReview['kind']

export const LibraryBundleSchema = z.object({
  tool,
  packetType: z.literal('library'),
  schemaVersion: z.literal(SCHEMA_VERSION),
  exportedAt: z.string(),
  reviews: z.array(AnyReviewSchema).default([]),
})
export type LibraryBundle = z.infer<typeof LibraryBundleSchema>
