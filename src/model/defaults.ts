import {
  ListItemSchema,
  ModuleAssessmentSchema,
  ModuleReviewSchema,
  ProgrammeReviewSchema,
  TOOL_ID,
  type ListItem,
  type ModuleAssessment,
  type ModuleReview,
  type ProgrammeReview,
} from './schema'

export function uid(): string {
  if (typeof crypto !== 'undefined' && 'randomUUID' in crypto) return crypto.randomUUID()
  return Math.random().toString(36).slice(2) + Date.now().toString(36)
}

const now = () => new Date().toISOString()

export function newProgrammeReview(partial: Partial<ProgrammeReview> = {}): ProgrammeReview {
  const ts = now()
  return ProgrammeReviewSchema.parse({
    id: uid(),
    createdAt: ts,
    updatedAt: ts,
    ...partial,
    tool: TOOL_ID,
    kind: 'programme',
  })
}

export function newModuleReview(partial: Partial<ModuleReview> = {}): ModuleReview {
  const ts = now()
  return ModuleReviewSchema.parse({
    id: uid(),
    createdAt: ts,
    updatedAt: ts,
    ...partial,
    tool: TOOL_ID,
    kind: 'module',
  })
}

export function newModuleAssessment(partial: Partial<ModuleAssessment> = {}): ModuleAssessment {
  return ModuleAssessmentSchema.parse({ id: uid(), ...partial })
}

export function newListItem(text = ''): ListItem {
  return ListItemSchema.parse({ id: uid(), text })
}

/** Maximum entries for "Our priorities" (programme) and "Our next steps" (module). */
export const MAX_PRIORITIES = 3
