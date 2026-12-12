import js from '@eslint/js';
import globals from 'globals';
import react from 'eslint-plugin-react';
import reactHooks from 'eslint-plugin-react-hooks';
import tseslint from 'typescript-eslint';

// typescript-eslint is wired ready for the PR2 TS migration: the TS block
// below applies the recommended set to *.ts/tsx once those files exist.
export default tseslint.config(
    {
        ignores: [
            'dist/**',
            'node_modules/**',
            'test-results/**',
            'playwright-report/**',
            'coverage/**',
        ],
    },
    js.configs.recommended,
    react.configs.flat.recommended,
    react.configs.flat['jsx-runtime'],
    reactHooks.configs.flat?.recommended ?? reactHooks.configs.recommended,
    {
        files: ['src/**/*.{js,jsx}'],
        languageOptions: { globals: globals.browser },
    },
    {
        files: [
            'scripts/**/*.mjs',
            'tests/**/*.js',
            'e2e/**/*.js',
            '*.config.js',
            'playwright.config.js',
            'vitest.config.js',
        ],
        languageOptions: { globals: globals.node },
    },
    ...tseslint.configs.recommended.map(config => ({
        ...config,
        files: ['**/*.{ts,tsx}'],
    })),
    {
        settings: { react: { version: 'detect' } },
        rules: {
            // Waived: JS codebase in PR1. Prop shapes become TS types in PR2.
            'react/prop-types': 'off',
            // Waived per-line only in CodeSandbox.jsx (existing runner, PR4).
            'no-new-func': 'error',
            'no-console': ['warn', { allow: ['warn', 'error'] }],
            'no-unused-vars': ['error', { argsIgnorePattern: '^_' }],
        },
    },
    {
        files: ['scripts/**', 'tests/**', 'e2e/**'],
        rules: { 'no-console': 'off' },
    },
);
