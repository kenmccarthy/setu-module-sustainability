import { describe, expect, it } from 'vitest'

const workflows = import.meta.glob('../.github/workflows/*.yml', {
  query: '?raw',
  import: 'default',
  eager: true,
}) as Record<string, string>

describe('deployment workflows', () => {
  it('build the app for the repository’s GitHub Pages path', () => {
    const w = workflows['../.github/workflows/deploy.yml']
    expect(w).toContain('VITE_BASE: /${{ github.event.repository.name }}/')
    expect(w).toContain('deploy-pages')
  })
  it('run lint, type-check, tests and build in CI', () => {
    const w = workflows['../.github/workflows/ci.yml']
    for (const step of ['npm run lint', 'npm run typecheck', 'npm test', 'npm run build'])
      expect(w).toContain(step)
  })
})
