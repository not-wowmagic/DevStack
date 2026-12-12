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
            'public/pyodide/**',
        ],
    },
    js.configs.recommended,
    react.configs.flat.recommended,
    react.configs.flat['jsx-runtime'],
    reactHooks.configs.flat?.recommended ?? reactHooks.configs.recommended,
    {
        files: ['src/**/*.{js,jsx,ts,tsx}'],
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
            // Off: TS prop types (PR2) replace runtime prop-types checks.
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
    {
        // Browser-context classic scripts (pre-paint theme init) and
        // Playwright evaluate callbacks reference window/document.
        files: ['public/**/*.js', 'e2e/**/*.js'],
        languageOptions: { globals: globals.browser },
    },
    {
        // TS files: typescript-eslint owns unused-var analysis (core rule
        // false-positives on interface parameter names).
        files: ['**/*.{ts,tsx}'],
        rules: {
            'no-unused-vars': 'off',
            '@typescript-eslint/no-unused-vars': ['error', { argsIgnorePattern: '^_' }],
        },
    },
);
