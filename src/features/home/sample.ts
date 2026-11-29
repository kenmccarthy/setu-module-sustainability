import { applyContribution, moduleContributionPacket } from '../../logic/exchange'
import {
  newListItem,
  newModuleAssessment,
  newModuleReview,
  newProgrammeReview,
} from '../../model/defaults'
import type { ModuleReview, ProgrammeReview } from '../../model/schema'
import { saveReview } from '../../store/library'

/**
 * A worked example: one programme review with two linked module reviews. Every title starts
 * "Sample:" so it is never mistaken for a real review.
 */
export function buildSample(): { programme: ProgrammeReview; modules: ModuleReview[] } {
  const ts = new Date().toISOString()
  const modules = [
    newModuleReview({
      title: 'Sample: Principles of Management',
      code: 'BUS1001',
      stage: 1,
      credits: '5',
      coordinator: 'Module coordinator',
      associatedProgrammes: 'BSc (Hons) in Business',
      outcomesPosition: 'explicit',
      outcomesCompetencies: ['systems', 'critical'],
      sdgs: [{ sdg: 8, note: 'Students consider decent work in organisational decisions.' }],
      ltPosition: 'explicit',
      ltOpportunities: ['complex', 'assumptions'],
      ltEnhance: 'Use one local business case study across the module to introduce trade-offs.',
      assessments: [
        newModuleAssessment({
          title: 'Organisational analysis report',
          type: 'Essay or report',
          weighting: '60',
          role: 'context',
          competencies: ['critical'],
          visibility: 'partially',
          changes: 'Add a criterion on environmental and social impacts.',
        }),
        newModuleAssessment({
          title: 'End-of-semester examination',
          type: 'Examination',
          weighting: '40',
          role: 'not_focus',
        }),
      ],
      assessmentPosition: 'visible',
      workingWell: 'Students engage well with real organisations and their stakeholders.',
      enhance: 'Make the sustainability dimension of the report explicit in the brief.',
      nextSteps: [newListItem('Revise the report brief and criteria')],
      timing: 'next_delivery',
      programmeDiscussion: 'How systems thinking introduced here is picked up in later stages.',
      support: ['examples'],
      alignment: 'yes',
      contribution:
        'Introduces systems and critical thinking about organisations and their stakeholders.',
      updatedAt: ts,
    }),
    newModuleReview({
      title: 'Sample: Sustainable Operations',
      code: 'BUS3004',
      stage: 3,
      credits: '10',
      coordinator: 'Module coordinator',
      associatedProgrammes: 'BSc (Hons) in Business',
      outcomesPosition: 'appropriate',
      outcomesCompetencies: ['systems', 'futures', 'problem_solving', 'strategic', 'normative'],
      sdgs: [
        { sdg: 12, note: 'Students redesign a supply chain for responsible production.' },
        { sdg: 13, note: 'Students estimate and reduce an operation’s emissions.' },
      ],
      ltPosition: 'appropriate',
      ltOpportunities: ['complex', 'values', 'collaborate', 'futures', 'apply'],
      ltNotes: 'Live project with a regional manufacturer.',
      assessments: [
        newModuleAssessment({
          title: 'Group consultancy project',
          type: 'Project',
          weighting: '70',
          role: 'central',
          competencies: ['problem_solving', 'collaboration', 'strategic'],
          visibility: 'yes',
        }),
        newModuleAssessment({
          title: 'Reflective log',
          type: 'Reflective task',
          weighting: '30',
          role: 'integrated',
          competencies: ['self_awareness', 'normative'],
          visibility: 'partially',
        }),
      ],
      assessmentPosition: 'appropriate',
      workingWell: 'Authentic project with an external partner; strong student engagement.',
      enhance: 'Reflective log criteria could name the competencies being assessed.',
      nextSteps: [newListItem('Align reflective log criteria with the competencies')],
      timing: 'academic_year',
      support: ['assessment'],
      alignment: 'discuss',
      programmeDiscussion: 'Whether this is the only place collaboration is assessed.',
      contribution:
        'Provides the main opportunity for students to demonstrate strategic action through an authentic project.',
      updatedAt: ts,
    }),
  ]
  let programme = newProgrammeReview({
    title: 'Sample: BSc (Hons) in Business',
    nfqLevel: '8',
    stages: 4,
    academicUnit: 'Faculty of Business and Humanities',
    challenges:
      'Responsible supply chains, climate risk and decarbonisation, fair work, and corporate accountability to communities.',
    sdgs: [
      { sdg: 8, note: '' },
      { sdg: 12, note: '' },
      { sdg: 13, note: '' },
    ],
    disciplinaryText:
      'Understanding of how management, finance and operations decisions affect people, communities and the environment, and the regulatory and reporting context.',
    competenciesText:
      'Systems and critical thinking are introduced in stage 1 and extended through case-based learning; strategic action and collaboration are demonstrated in stage 3 and the final-year project.',
    outcomesAdequate: 'partially',
    outcomesComments: 'Programme outcomes do not yet name values or self-awareness.',
    progression: {
      'systems:1': ['introduced'],
      'systems:2': ['practised'],
      'systems:3': ['extended', 'demonstrated'],
      'critical:1': ['introduced', 'practised'],
      'critical:4': ['demonstrated'],
      'strategic:3': ['practised', 'demonstrated'],
      'collaboration:3': ['demonstrated'],
      'futures:1': ['not_evident'],
      'self_awareness:2': ['not_evident'],
    },
    progressionCoherent: 'partially',
    progressionOpportunities: 'partially',
    progressionGaps: 'Futures thinking and self-awareness are not yet developed before stage 3.',
    developmentOfLearning: 'enhance',
    evidenceOfLearning: 'strengthen',
    enhancementAreas: 'Making sustainability visible in assessment criteria in stages 1 and 2.',
    coordination: 'some',
    strengthenApproach: 'A short programme-team session each year to review the progression map.',
    strengths: 'Authentic projects with regional partners.',
    opportunities: 'Earlier development of futures thinking and self-awareness.',
    priorities: [
      newListItem('Make sustainability visible in stage 1 and 2 assessment criteria'),
      newListItem('Introduce futures thinking in stage 2'),
    ],
    moduleQuestions: [
      newListItem('Where could students reflect on their own values and responsibilities?'),
    ],
    statement: {
      approach:
        'The programme integrates ESD through discipline-relevant case studies and authentic projects, rather than separate sustainability modules.',
      sections: {},
      sectionBasis: {},
      includeModuleExamples: true,
      includeEvidenceAppendix: false,
      agreedSnapshot: '',
      status: 'draft',
      programmeName: '',
      approvalDate: '',
      approvedBy: '',
      nextReviewDate: '',
    },
    updatedAt: ts,
  })
  for (const m of modules) programme = applyContribution(programme, moduleContributionPacket(m), ts)
  return { programme, modules }
}

export function saveSample(storage: Storage): ProgrammeReview {
  const { programme, modules } = buildSample()
  for (const r of [...modules, programme]) saveReview(storage, r)
  return programme
}
