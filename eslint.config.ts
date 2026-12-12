// ESLint 10 flat config (https://eslint.org/docs/latest/use/configure/configuration-files)
// with typescript-eslint typed linting (https://typescript-eslint.io/getting-started/typed-linting).
// TypeScript config file, loaded by Node's built-in type stripping: every ESLint call passes
// the unstable_native_nodejs_ts_config flag, so no `jiti` dependency is needed
// (https://eslint.org/docs/latest/use/configure/configuration-files#native-typescript-support).
// Rule sources: NFR-15 (no dynamic code), NFR-16 (no network), NFR-20 (pure domain),
// ADR-0005 (decimal.js only behind src/domain/decimal.ts), QUALITY-GATES §8 (gate protection).
import js from '@eslint/js';
import { defineConfig } from 'eslint/config';
import reactHooks from 'eslint-plugin-react-hooks';
import tseslint from 'typescript-eslint';

// NFR-20: what no domain file may import. Shared by the domain block and the decimal.ts override.
const domainReactPaths = ['react', 'react-dom'].map((name) => ({
  name,
  message: 'The domain must not depend on React (NFR-20).',
}));
const domainImportPatterns = [
  { group: ['react/*', 'react-dom/*'], message: 'The domain must not depend on React (NFR-20).' },
  {
    group: ['**/ui', '**/ui/**'],
    message: 'The UI depends on the domain, never the reverse (NFR-20).',
  },
];

const namedExportsOnly = {
  selector: 'ExportDefaultDeclaration',
  message: 'Use named exports (CLAUDE.md).',
};

// Focused or disabled tests, one or two levels down a Vitest or Playwright chain:
// it.skip, it.concurrent.skip, it.skipIf(…), describe.runIf(…), test.describe.skip, test.fixme.
// `.todo` stays allowed: it is a visible placeholder, not a disabled test (code review R2, PR #1).
const TEST_ROOT = '/^(describe|it|test)$/';
const FOCUS_OR_DISABLE = '/^(only|skip|skipIf|runIf|fixme)$/';
const focusedOrDisabledTests = [
  `MemberExpression[object.name=${TEST_ROOT}][property.name=${FOCUS_OR_DISABLE}]`,
  `MemberExpression[object.object.name=${TEST_ROOT}][property.name=${FOCUS_OR_DISABLE}]`,
].map((selector) => ({
  selector,
  message: '.only, .skip, .skipIf, .runIf and .fixme are not allowed (QUALITY-GATES §8).',
}));

export default defineConfig([
  {
    ignores: [
      'dist/',
      'coverage/',
      'playwright-report/',
      'test-results/',
      'node_modules/',
      '.devcontainer/',
    ],
  },
  {
    // Inline `eslint-disable` comments are ignored, so a gate can't be switched off in code.
    linterOptions: { noInlineConfig: true },
  },
  {
    files: ['**/*.{ts,tsx,mjs}'],
    extends: [
      js.configs.recommended,
      tseslint.configs.strictTypeChecked,
      tseslint.configs.stylisticTypeChecked,
    ],
    languageOptions: {
      parserOptions: {
        projectService: true,
        tsconfigRootDir: import.meta.dirname,
      },
    },
    rules: {
      // NFR-15: no dynamic code execution.
      'no-eval': 'error',
      'no-new-func': 'error',
      '@typescript-eslint/no-implied-eval': 'error',
      // No @ts-ignore / @ts-expect-error / @ts-nocheck, not even with a description (CLAUDE.md).
      '@typescript-eslint/ban-ts-comment': [
        'error',
        { 'ts-ignore': true, 'ts-expect-error': true, 'ts-nocheck': true, 'ts-check': false },
      ],
      // Every switch over a union is exhaustive (CLAUDE.md: assertNever).
      '@typescript-eslint/switch-exhaustiveness-check': [
        'error',
        { considerDefaultExhaustiveForUnions: false, requireDefaultForNonUnion: true },
      ],
      // ADR-0005: only src/domain/decimal.ts may import decimal.js (overridden below).
      'no-restricted-imports': [
        'error',
        {
          paths: [
            {
              name: 'decimal.js',
              message: 'Import the adapter src/domain/decimal.ts instead (ADR-0005).',
            },
          ],
        },
      ],
    },
  },
  {
    // Application code: named exports only, no network (NFR-16), React hook rules.
    files: ['src/**/*.{ts,tsx}'],
    extends: [reactHooks.configs.flat.recommended],
    rules: {
      'no-restricted-syntax': ['error', namedExportsOnly],
      'no-restricted-globals': [
        'error',
        ...['fetch', 'XMLHttpRequest', 'WebSocket', 'EventSource'].map((name) => ({
          name,
          message: 'No network requests at runtime (NFR-16).',
        })),
      ],
    },
  },
  {
    // NFR-20: the domain is pure TypeScript. No React, DOM, UI or float maths (ADR-0005).
    files: ['src/domain/**/*.{ts,tsx}'],
    rules: {
      'no-restricted-imports': [
        'error',
        {
          paths: [
            {
              name: 'decimal.js',
              message: 'Import the adapter src/domain/decimal.ts instead (ADR-0005).',
            },
            ...domainReactPaths,
          ],
          patterns: domainImportPatterns,
        },
      ],
      'no-restricted-globals': [
        'error',
        ...[
          'window',
          'document',
          'navigator',
          'localStorage',
          'sessionStorage',
          'fetch',
          'XMLHttpRequest',
          'WebSocket',
          'EventSource',
        ].map((name) => ({
          name,
          message: 'The domain is pure: no DOM, browser or I/O globals (NFR-16, NFR-20).',
        })),
        ...['Number', 'parseFloat', 'parseInt', 'Math'].map((name) => ({
          name,
          message: 'No JS number maths in the domain; use src/domain/decimal.ts (ADR-0005).',
        })),
      ],
    },
  },
  {
    // The adapter may import decimal.js; every other domain rule still applies (review R3, PR #1).
    files: ['src/domain/decimal.ts'],
    rules: {
      'no-restricted-imports': [
        'error',
        { paths: domainReactPaths, patterns: domainImportPatterns },
      ],
    },
  },
  {
    // Test files (Vitest and Playwright). This block's no-restricted-syntax replaces the one above
    // for src/ test files, so it repeats the named-exports rule.
    files: ['**/*.{test,spec}.{ts,tsx}'],
    rules: {
      'no-restricted-syntax': ['error', namedExportsOnly, ...focusedOrDisabledTests],
    },
  },
  {
    // Plain JS files (none today) are not part of a tsconfig project.
    files: ['**/*.mjs'],
    extends: [tseslint.configs.disableTypeChecked],
  },
]);
