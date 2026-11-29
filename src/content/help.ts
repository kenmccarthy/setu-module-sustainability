/**
 * User guide. Ships with the app so it can never drift from the deployed version.
 * Each section id is used as an anchor: pages link to `/help#<id>` via PageTitle's `helpAnchor`.
 */
import { COMPETENCIES, COMPETENCY_AREAS, COMPETENCY_NOTE } from './competencies'

export type HelpBlock =
  | { kind: 'p'; text: string }
  | { kind: 'ul'; items: string[] }
  | { kind: 'steps'; items: { title: string; text: string }[] }
  | { kind: 'note'; title: string; text: string }
  | { kind: 'faq'; items: { q: string; a: string }[] }

/** Anchor ids. `PageTitle`'s `helpAnchor` is typed against these, so a link cannot go stale. */
export const HELP_SECTION_IDS = [
  'purpose',
  'choosing',
  'programme',
  'module',
  'competencies',
  'connecting',
  'statement',
  'saving',
  'accessibility',
  'faq',
] as const
export type HelpAnchor = (typeof HELP_SECTION_IDS)[number]

export interface HelpSection {
  id: HelpAnchor
  heading: string
  blocks: HelpBlock[]
}

export const HELP_INTRO =
  'This guide explains the two reviews, the sustainability competencies they use, how the reviews connect, how the Programme ESD Integration Statement is drafted and agreed, and where your work is saved. You can print it with your browser (Ctrl/Cmd + P).'

export const HELP_SECTIONS: HelpSection[] = [
  {
    id: 'purpose',
    heading: 'What these tools are for',
    blocks: [
      {
        kind: 'p',
        text: 'Education for Sustainable Development (ESD) supports learners in developing the knowledge, skills, values and attitudes needed to make informed decisions and take responsible action towards a more sustainable and equitable world. The SETU ESD Integration Review supports programme teams and module leaders in taking a coordinated and informed approach to ESD across curriculum, teaching, learning and assessment. It is built around two questions:',
      },
      {
        kind: 'ul',
        items: [
          'Learning assurance: how does our programme support students in developing and demonstrating the knowledge, skills, values and sustainability competencies expected of our graduates?',
          'Responsible engagement: are we preparing our students to understand and respond to sustainability challenges critically, ethically and responsibly, within their discipline, profession and wider society?',
        ],
      },
      {
        kind: 'note',
        title: 'A developmental process, not a compliance exercise',
        text: 'The reviews are designed to help teams recognise existing good practice, identify opportunities for development and make collective decisions. There is no expectation that every programme should address sustainability in the same way, that every module addresses sustainability explicitly, or that ESD requires substantial curriculum redesign. The reviews do not produce a numerical score.',
      },
      {
        kind: 'p',
        text: 'They are informed by the SETU ESD Framework, which brings together SDG-aligned learning objectives, sustainability competencies, transformative pedagogies, and teaching, learning and assessment. The SDGs are used as a reference point, not as a separate mapping exercise.',
      },
    ],
  },
  {
    id: 'choosing',
    heading: 'Which review to start',
    blocks: [
      {
        kind: 'steps',
        items: [
          {
            title: 'Programme ESD Integration Review',
            text: 'For a programme team. Explores graduate capabilities, how sustainability competencies develop across the stages, curriculum and assessment, and how coordinated the programme’s approach is. An initial reflection takes about 15–20 minutes, with additional time for programme-team discussion and the progression map.',
          },
          {
            title: 'Module ESD Integration Review',
            text: 'For a module coordinator or module team, working independently or with colleagues. Reflects on learning outcomes, teaching and learning, and each assessment. An initial reflection takes about 10–15 minutes; more if you consider individual assessments.',
          },
        ],
      },
      {
        kind: 'p',
        text: 'Either can be started first, and neither needs the other. A module review does not need a programme review to exist; a programme review, and an initial statement, can be completed without any module reviews. When both exist, each can inform the other (see “Connecting programme and module reviews”).',
      },
    ],
  },
  {
    id: 'programme',
    heading: 'The Programme ESD Integration Review',
    blocks: [
      {
        kind: 'p',
        text: 'Start with the programme context. Only the title is needed to begin, and the number of stages sets the columns of the progression map. Then work through five sections; previous and next links are at the foot of each page and a tick appears in the menu when a section’s main questions are answered.',
      },
      {
        kind: 'steps',
        items: [
          {
            title: '1. Graduate capabilities',
            text: 'The sustainability challenges most relevant to your discipline (with optional connections to the SDGs), then two complementary questions: the core disciplinary knowledge and capabilities graduates need, and how the programme develops the cross-cutting sustainability competencies. A checkpoint asks whether the programme learning outcomes reflect both.',
          },
          {
            title: '2. Sustainability competency progression',
            text: 'For each stage, mark whether each of the eight competencies is Introduced (I), Practised (P), Extended (E), Demonstrated (D) or Not yet evident (N). More than one of I, P, E and D can apply at a stage; N cannot be combined with them. Then reflect on whether the map suggests a coherent progression. If module contributions are linked, you can see which modules report each competency to help refine the map.',
          },
          {
            title: '3. Curriculum and assessment',
            text: 'Whether the programme provides meaningful opportunities for students to develop sustainability learning, and to demonstrate it through assessment or other evidence. If module reviews are linked, an optional overview of their assessments is available.',
          },
          {
            title: '4. Programme coherence',
            text: 'Eight optional “consider whether…” prompts (open any to note your discussion), then how you would describe your current level of programme coherence and what would strengthen it.',
          },
          {
            title: '5. Priorities and next steps',
            text: 'Strengths, opportunities, up to three priorities, and any questions you would like module leaders to consider. These priorities and questions can be exported for module teams.',
          },
        ],
      },
      {
        kind: 'p',
        text: 'The programme review summary gathers your answers in one place, with print / save as PDF, copy as text and export. It reports only what you recorded and says “Not yet answered” where a question is blank.',
      },
    ],
  },
  {
    id: 'module',
    heading: 'The Module ESD Integration Review',
    blocks: [
      {
        kind: 'p',
        text: 'Start with the module context. The module title or code is enough to begin, and you do not need a programme review. A module shared by several programmes can list them all.',
      },
      {
        kind: 'steps',
        items: [
          {
            title: '1. Learning outcomes',
            text: 'To what extent the module learning outcomes reflect sustainability-related learning, which sustainability competencies they support, and which SDGs are meaningfully connected to the intended learning, with a short note on how.',
          },
          {
            title: '2. Teaching and learning',
            text: 'Whether teaching and learning approaches support relevant sustainability competencies, and the opportunities students have to explore, reflect on and respond to sustainability challenges. Illustrative approaches are available on request.',
          },
          {
            title: '3. Assessment',
            text: 'Add each assessment and record the role sustainability-related learning has in it, which competencies students can demonstrate, and whether this is visible in the brief and criteria. An overall question follows.',
          },
          {
            title: '4. Reflection and next steps',
            text: 'Strengths, opportunities, up to three next steps and when they might happen, anything to bring to the programme team, support that would help, and whether your decisions about ESD align with the intended learning and the wider programme approach.',
          },
        ],
      },
      {
        kind: 'note',
        title: 'Not every module needs to address sustainability explicitly',
        text: 'Some modules engage with sustainability in depth; others make a smaller, deliberate contribution or provide foundational disciplinary learning that supports sustainability capabilities elsewhere in the programme. Every question includes an answer for that, and where existing approaches are appropriate no changes may be necessary.',
      },
      {
        kind: 'p',
        text: 'The module summary reports each assessment on its own, with no totals or scores, and ends with a short contribution to the programme’s statement. From the summary you can print, copy, export the review, or export a module contribution for the programme team.',
      },
    ],
  },
  {
    id: 'competencies',
    heading: 'Key competencies for sustainability',
    blocks: [
      {
        kind: 'p',
        text: 'The eight competencies are adapted from the UNESCO (2017) sustainability competencies and organised using the Ways of Thinking, Ways of Doing and Ways of Being approach used in the SETU supporting resources.',
      },
      ...COMPETENCY_AREAS.map((area): HelpBlock => ({
        kind: 'steps',
        items: COMPETENCIES.filter((c) => c.area === area.id).map((c) => ({
          title: `${area.label}: ${'fullName' in c ? c.fullName : c.label}`,
          text: `${c.meaning} Guiding question: ${c.question}`,
        })),
      })),
      { kind: 'note', title: 'Interconnected, not a checklist', text: COMPETENCY_NOTE },
    ],
  },
  {
    id: 'connecting',
    heading: 'Connecting programme and module reviews',
    blocks: [
      {
        kind: 'steps',
        items: [
          {
            title: 'Programme to module',
            text: 'In section 5 of the programme review, choose “Export priorities and questions for module teams” and send the file to module leaders. They open Programme priorities in their module review and import it. The prompts are optional, and the module team can note a response against each.',
          },
          {
            title: 'Module to programme',
            text: 'On the module summary, choose “Export module contribution” and send the file to the programme team. They open Module contributions in their programme review and import it. They can then see the competencies and SDGs each module reports, the role of sustainability in its assessments, next steps, points for the programme team and its contribution, with the full findings on request.',
          },
          {
            title: 'In the same browser',
            text: 'If both reviews are saved in the same browser, each page offers to add them directly, without exporting a file. A whole exported review file can also be imported in place of the shorter contribution or prompts file.',
          },
        ],
      },
      {
        kind: 'ul',
        items: [
          'Importing never overwrites anything else in either review.',
          'Importing the same file twice changes nothing. If a newer version arrives, you are asked before it replaces the one you hold; your own notes on it are kept.',
          'A module can contribute to several programmes. Each programme keeps its own copy and notes, and nothing is ever written back to the module review.',
          'Module contributions are the module team’s observations and proposals. They are not treated as programme decisions, and they never change the progression map by themselves.',
        ],
      },
    ],
  },
  {
    id: 'statement',
    heading: 'The Programme ESD Integration Statement',
    blocks: [
      {
        kind: 'p',
        text: 'The statement explains the programme team’s collective approach to ESD and provides a rationale for curriculum and assessment decisions. It can support programme monitoring, Academic Unit Review and external review, and help demonstrate how the programme contributes to SETU’s wider priorities. It has five sections: our approach to ESD, graduate capabilities, curriculum and assessment, responsible engagement, and review and development. Aim for around 400–600 words where the evidence supports it.',
      },
      {
        kind: 'p',
        text: 'An initial statement is drafted from the programme review and can be refined when module reviews have been completed. Every drafted sentence comes from something your team recorded, and is labelled with what it is based on:',
      },
      {
        kind: 'ul',
        items: [
          'Existing practice: current practice, as recorded in the review.',
          'Proposed development: a priority or opportunity you identified. It is never described as already done.',
          'Programme-team decision: a judgement or position the team recorded.',
          'Module-level observation: reported by a module team. You can turn module examples off.',
          'To confirm: information that is missing. It appears as a bracketed question, for example [When will the programme team next review this statement?].',
        ],
      },
      {
        kind: 'p',
        text: 'The labels appear on screen only; the printed statement is plain text. Choose “Edit this section” to put any section into your own words. Your text is kept if review answers change later; the tool tells you when an updated draft is available and lets you keep your text or use the new draft.',
      },
      {
        kind: 'steps',
        items: [
          { title: 'Draft', text: 'The starting status. Answer or edit out any items to confirm.' },
          { title: 'Under programme-team review', text: 'Shared with the team for discussion.' },
          {
            title: 'Agreed',
            text: 'Only when you choose “Record approval” and enter the approving team or role and the date. Nothing else marks it agreed. If the text changes afterwards, the tool says so until approval is recorded again.',
          },
        ],
      },
      {
        kind: 'note',
        title: 'Final reflection',
        text: 'Can we clearly explain why we have adopted our approach to ESD, and how it supports the capabilities expected of our graduates? The statement should demonstrate that decisions are intentional, coherent and informed by the educational needs of students, the discipline and relevant sustainability challenges.',
      },
    ],
  },
  {
    id: 'saving',
    heading: 'Saving, sharing and backups',
    blocks: [
      {
        kind: 'p',
        text: 'Everything is saved automatically in this browser, on this computer. Nothing is sent to a server. A new review is saved as soon as you enter something in it.',
      },
      {
        kind: 'ul',
        items: [
          'You can keep several programme and module reviews; starting or importing one never overwrites another. They are listed under Saved reviews, where you can open, export or delete them.',
          'Use “Export review” to save a file for backup or to send to a colleague, and “Import existing review” on the home page to open one.',
          '“Export data” on the home page saves every review in this browser as one file, for example to move to another computer.',
          'Reviews do not move between browsers or computers by themselves. Export and import to do that.',
          'Files from the SETU AI Integration Review cannot be opened in this tool, and this tool’s files cannot be opened there.',
          'Clearing your browser data deletes saved reviews. In some private windows nothing can be saved at all; the tool shows a warning if so. Export regularly.',
        ],
      },
    ],
  },
  {
    id: 'accessibility',
    heading: 'Using the tool with a keyboard or screen reader',
    blocks: [
      {
        kind: 'ul',
        items: [
          'Press Tab from the top of any page to reach “Skip to content”.',
          'Every control can be reached and used with the keyboard. Choose an answer with the arrow keys or space; choose “Clear answer” to remove it.',
          'Each progression map button is announced with its competency, stage and indicator, and whether it is selected.',
          'Optional guidance and detail are in sections that open and close with Enter or space.',
          'The menu shows which sections are answered, with a tick and the words “answered” for screen readers.',
          'Summaries and the statement are laid out for printing; use your browser’s print command to save them as a PDF.',
        ],
      },
    ],
  },
  {
    id: 'faq',
    heading: 'Questions',
    blocks: [
      {
        kind: 'faq',
        items: [
          {
            q: 'Do we have to finish the programme review before module reviews?',
            a: 'No. Either can be started first and each can be completed on its own.',
          },
          {
            q: 'Does every module need to address all eight competencies?',
            a: 'No. The emphasis is on the progressive and coherent development of the competencies across the programme, not in every module.',
          },
          {
            q: 'Do we have to map our programme to the SDGs?',
            a: 'No. The SDGs are a reference point. Note connections where they are meaningful to the intended learning, not simply because a topic is present.',
          },
          {
            q: 'Does the progression map show that students have achieved the competencies?',
            a: 'No. It is a curriculum development resource that identifies intended opportunities for learning and demonstration. It does not, on its own, establish achievement.',
          },
          {
            q: 'Does importing a module contribution change our programme review?',
            a: 'It only adds the contribution to Module contributions. Your answers, progression map, priorities and statement are not changed, and module findings are never treated as programme decisions.',
          },
          {
            q: 'Can we agree a statement that still has items to confirm?',
            a: 'You will be warned first. It is better to answer the question in the review or edit the section, so that the agreed statement contains no placeholders.',
          },
          {
            q: 'Can colleagues work on the same review at the same time?',
            a: 'Not live. Each person works in their own browser; share by exporting and importing files.',
          },
        ],
      },
    ],
  },
]
