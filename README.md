# SETU ESD Integration Review

A browser-based tool that supports SETU programme teams and module leaders to take a coordinated
and informed approach to Education for Sustainable Development (ESD) across curriculum, teaching,
learning and assessment. It implements the _SETU Programme ESD Integration Review_ document and is
adapted from the SETU AI Integration Review (`kenmccarthy/setu-module-review`), so it looks and
works the same way.

It offers two reviews that can be used separately or together, and one shared output:

- **Programme ESD Integration Review**: programme context plus five sections (graduate
  capabilities, sustainability competency progression with the I–P–E–D–N map, curriculum and
  assessment, programme coherence, priorities and next steps) and a programme review summary.
- **Module ESD Integration Review**: module context plus four sections (learning outcomes,
  teaching and learning, assessment, reflection and next steps), a module summary and a
  contribution to the statement. Sections 3 and 4 follow the draft in
  [content/drafts/module-review-sections-3-4.md](content/drafts/module-review-sections-3-4.md).
- **Programme ESD Integration Statement**: five sections drafted from the programme review (and,
  optionally, linked module contributions). Every drafted sentence is labelled with its basis, the
  team can rewrite any section, and the statement is marked agreed only when an approval is
  recorded.

Both reviews use the eight sustainability competencies (Ways of Thinking, Doing and Being, adapted
from UNESCO 2017) and the seventeen SDGs, defined once in `src/content/competencies.ts`.

The reviews connect both ways: a programme team can export priorities and questions for module
teams, and module teams can export a module contribution for the programme review. Linked module
contributions are also shown beside the progression map (which competencies each module's learning
outcomes support and its assessments demonstrate), to help refine it; they never change the map.

A user guide is built into the app at `/help`.

## How data is stored

Everything is client-side; no data is sent to a server.

- Each review is saved to its own `localStorage` entry (`setu-esd:v1:review:<id>`), with an index
  in `setu-esd:v1:index`. The prefix keeps it apart from the AI Integration Review if both are
  served from the same origin.
- Every review and exported file carries `"tool": "setu-esd-review"`. Files without it (including
  AI Integration Review files, which have a similar shape) are rejected with an explanation.
- Files from a newer schema version are rejected rather than downgraded, and invalid files are
  rejected without changing anything.

| File                                | Written by                                    | Read by                                   |
| ----------------------------------- | --------------------------------------------- | ----------------------------------------- |
| programme or module review (`kind`) | "Export review"                               | Import; Module contributions / priorities |
| bundle (`packetType: library`)      | "Export data" / "Export all reviews"          | Import                                    |
| `module-contribution`               | module summary → "Export module contribution" | programme review → Module contributions   |
| `programme-prompts`                 | programme section 5 → export for module teams | module review → Programme priorities      |
| `programme-statement`               | statement → "Export statement (JSON)"         | (for records; not re-imported)            |

## Development

```bash
npm install
npm run dev           # local dev server
npm run lint          # oxlint
npm run typecheck     # tsc
npm test              # vitest
npm run format:check  # prettier
npm run build         # production build to dist/
```

Stack: Vite, React, TypeScript, Tailwind CSS, Zustand (+ immer), Zod, react-router (hash routing
so deep links work on GitHub Pages), Vitest.

## Architecture

Business logic is in pure functions; components are thin.

```
src/content/        question text, response options, competencies and SDGs, user guide
src/model/          schemas (programme review, module review, statement, exchange packets)
src/logic/          summaries, progress, progression map rules, exchange, statement drafting
src/store/          saved-review library, workspace store, import/export, downloads
src/features/       home, programme, module, statement and review-routing pages
src/components/     form fields, progression map, app shell and navigation
tests/              vitest specs
content/drafts/     draft wording awaiting sign-off
```

## Deployment (GitHub Pages)

`.github/workflows/deploy.yml` runs on every push to `main` (or manually via "Run workflow"),
builds with `VITE_BASE=/<repo-name>/` and publishes to `https://<owner>.github.io/<repo-name>/`.

One-time repository settings:

1. **Settings → General → Default branch: `main`.**
2. **Settings → Pages → Build and deployment → Source: "GitHub Actions".**
3. **Settings → Environments → `github-pages` → Deployment branches and tags: allow `main`.**
