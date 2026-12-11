import { ESLint } from 'eslint';
import { describe, expect, it } from 'vitest';

/**
 * Proves the architecture lint rules fire (G-1). The snippets are linted in memory under a
 * virtual file path, so the real config (eslint.config.mjs) decides which rules apply.
 * Typed rules are switched off because the virtual files belong to no tsconfig project.
 */
const eslint = new ESLint({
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

  it('[G-1] .only and .skip are rejected in tests', async () => {
    const code = "import { it } from 'vitest';\nit.only('x', () => {});\nit.skip('y', () => {});";
    const ids = await ruleIds(code, 'src/ui/sample.test.ts');
    expect(ids.filter((id) => id === 'no-restricted-properties')).toHaveLength(2);
  });

  it('[G-1] default exports are rejected in application code', async () => {
    expect(await ruleIds('export default 1;', 'src/ui/sample.ts')).toContain(
      'no-restricted-syntax',
    );
  });
});
