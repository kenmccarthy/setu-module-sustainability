/** Programme ESD Integration Statement text, from the "SETU Programme ESD Integration Review" document. */

export const STATEMENT = {
  title: 'Programme ESD Integration Statement',
  lede: 'A concise statement explaining the programme team’s collective approach to ESD, drafted from your programme review for the team to edit and agree. It provides a rationale for curriculum and assessment decisions and can support programme monitoring, Academic Unit Review and external review.',
  priorities:
    'It can also help demonstrate how the programme contributes to SETU’s wider priorities in global citizenship, internationalisation, sustainability, climate action, equality, diversity and inclusion, and graduate employability.',
  provisional:
    'An initial statement can be drafted now from the programme review responses and refined when module reviews have been completed. Where module contributions have been added, they can provide supporting examples.',
  approachQuestion:
    'In a sentence or two, what overall approach to integrating ESD has the programme adopted? (optional)',
  approachHint: 'Used in section 1 of the statement.',
  wordGuide: 'Around 400–600 words, where the evidence supports that length.',
  moduleExamples: 'Include supporting examples from module contributions',
  finalReflection: {
    title: 'Final reflection',
    question:
      'Can we clearly explain why we have adopted our approach to ESD, and how it supports the capabilities expected of our graduates?',
    text: 'The statement should demonstrate that decisions are intentional, coherent and informed by the educational needs of students, the discipline and relevant sustainability challenges.',
  },
}

/** What each generated sentence is based on. */
export const PROVENANCE = {
  existing: {
    label: 'Existing practice',
    description: 'Describes current practice, as recorded in the programme review.',
  },
  proposed: {
    label: 'Proposed development',
    description: 'A priority or opportunity the team has identified; not yet implemented.',
  },
  decision: {
    label: 'Programme-team decision',
    description: 'A judgement or position recorded by the programme team.',
  },
  module: {
    label: 'Module-level observation',
    description: 'Reported by a module team. Not a programme decision.',
  },
  confirm: {
    label: 'To confirm',
    description: 'Missing information. Edit or remove before agreeing.',
  },
} as const
export type Provenance = keyof typeof PROVENANCE

export const APPROVAL = {
  heading: 'Status and approval',
  sendForReview: 'Send for programme-team review',
  record: 'Record approval',
  recordIntro:
    'The statement is marked agreed only when you record who approved it and when. Selecting an option elsewhere in the review never approves it.',
  approvedBy: 'Programme team approval (name or role)',
  approvalDate: 'Approval date',
  nextReview: 'Review date',
  programmeName: 'Programme name',
  markAgreed: 'Mark as agreed',
  returnToDraft: 'Return to draft',
  changedSinceAgreed:
    'The statement has changed since it was agreed. Record approval again, or return it to draft.',
}
