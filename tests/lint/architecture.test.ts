import { ESLint } from 'eslint';
import { describe, expect, it } from 'vitest';

/**
 * Proves the architecture lint rules fire (G-1). The snippets are linted in memory under a
 * virtual file path, so the real config (eslint.config.ts) decides which rules apply.
 * Typed rules are switched off because the virtual files belong to no tsconfig project.
 */
const eslint = new ESLint({
  // Same flag as `pnpm lint`: load eslint.config.ts with Node's type stripping, not jiti.
  flags: ['unstable_native_nodejs_ts_config'],
  overrideConfig: {
    languageOptions: { parserOptions: { projectService: false, project: null } },
  },
  ruleFilter: ({ ruleId }) => !ruleId.startsWith('@typescript-eslint/'),
});

async function ruleIds(code: string, filePath: string): Promise<string[]> {
  const [result] = await eslint.lintText(code, { filePath });
  return (result?.messages ?? []).map((m) => m.ruleId ?? 'fatal');
}

describe('architecture lint rules', () => {
  it.each([
    ["import { useState } from 'react';\nexport const x = useState;", 'no-restricted-imports'],
    [
      "import { createRoot } from 'react-dom/client';\nexport const x = createRoot;",
      'no-restricted-imports',
    ],
    ["import { App } from '../ui/App.tsx';\nexport const x = App;", 'no-restricted-imports'],
    ['export const w = window.innerWidth;', 'no-restricted-globals'],
    ["export const el = document.getElementById('x');", 'no-restricted-globals'],
  ])('[NFR-20] the domain rejects React, UI and DOM access: %s', async (code, rule) => {
    expect(await ruleIds(code, 'src/domain/sample.ts')).toContain(rule);
  });

  it.each([
    ["export const n = Number('1.5');"],
    ["export const n = parseFloat('1.5');"],
    ['export const n = Math.round(1.5);'],
    ["import Decimal from 'decimal.js';\nexport const d = Decimal;"],
  ])('[NFR-20] the domain rejects float maths outside decimal.ts: %s', async (code) => {
    const ids = await ruleIds(code, 'src/domain/sample.ts');
    expect(ids.some((id) => id === 'no-restricted-globals' || id === 'no-restricted-imports')).toBe(
      true,
    );
  });

  it('[NFR-20] decimal.ts may import decimal.js', async () => {
    const code = "import Decimal from 'decimal.js';\nexport const d = Decimal;";
    expect(await ruleIds(code, 'src/domain/decimal.ts')).toEqual([]);
  });

  it.each([
    ["import { App } from '../ui/App.tsx';\nexport const x = App;", 'src/domain/decimal.ts'],
    [
      "import { createRoot } from 'react-dom/client';\nexport const x = createRoot;",
      'src/domain/decimal.ts',
    ],
    ["import { useState } from 'react';\nexport const x = useState;", 'src/domain/sample.tsx'],
    ['export const w = window.innerWidth;', 'src/domain/sample.tsx'],
  ])('[NFR-20] no domain file escapes the purity rules: %s in %s', async (code, filePath) => {
    const ids = await ruleIds(code, filePath);
    expect(ids.some((id) => id === 'no-restricted-imports' || id === 'no-restricted-globals')).toBe(
      true,
    );
  });

  it.each([["eval('1 + 1');"], ["export const f = new Function('return 1');"]])(
    '[NFR-15] dynamic code is rejected: %s',
    async (code) => {
      const ids = await ruleIds(code, 'src/ui/sample.ts');
      expect(ids.some((id) => id === 'no-eval' || id === 'no-new-func')).toBe(true);
    },
  );

  it("[NFR-16] application code can't call fetch", async () => {
    expect(await ruleIds("export const p = fetch('/x');", 'src/ui/sample.ts')).toContain(
      'no-restricted-globals',
    );
  });

  it('[G-1] inline eslint-disable comments are ignored', async () => {
    const code = "// eslint-disable-next-line no-eval\neval('1');";
    expect(await ruleIds(code, 'src/ui/sample.ts')).toContain('no-eval');
  });

  it.each([
    ["it.only('x', () => {});", 'src/ui/sample.test.tsx'],
    ["it.skip('x', () => {});", 'src/domain/sample.test.ts'],
    ["describe.skip('x', () => {});", 'tests/golden/sample.test.ts'],
    ["it.concurrent.skip('x', () => {});", 'scripts/sample.test.ts'],
    ["it.skipIf(true)('x', () => {});", 'src/ui/sample.test.ts'],
    ["describe.runIf(false)('x', () => {});", 'tests/lint/sample.test.ts'],
    ["test.describe.skip('x', () => {});", 'e2e/sample.spec.ts'],
    ["test.describe.only('x', () => {});", 'e2e/sample.spec.ts'],
    ["test.fixme('x', async () => {});", 'e2e/sample.spec.ts'],
    ["test.skip('x', async () => {});", 'e2e/sample.spec.ts'],
  ])('[G-1] focused or disabled tests are rejected: %s in %s', async (code, filePath) => {
    expect(await ruleIds(code, filePath)).toContain('no-restricted-syntax');
  });

  it.each([
    ["it.each([[1]])('row %s', () => {});", 'src/domain/sample.test.ts'],
    ["it.todo('later');", 'src/domain/sample.test.ts'],
    ["test.describe('x', () => {});", 'e2e/sample.spec.ts'],
  ])('[G-1] ordinary and placeholder tests are allowed: %s', async (code, filePath) => {
    expect(await ruleIds(code, filePath)).not.toContain('no-restricted-syntax');
  });

  it('[G-1] default exports are rejected in application code', async () => {
    expect(await ruleIds('export default 1;', 'src/ui/sample.ts')).toContain(
      'no-restricted-syntax',
    );
  });
});
