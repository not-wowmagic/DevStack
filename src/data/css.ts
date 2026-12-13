// CSS track lessons (split from the curriculum monolith in PR2/T20).

import type { Lesson } from './schema';

export const lessons: Lesson[] = [
    {
        id: 'intro',
        title: '1. Introduction',
        icon: 'palette',
        previewHtml: '<button class="button">Click me</button>',
        content: {
            heading: 'Welcome to CSS',
            intro: 'CSS (Cascading Style Sheets) controls the visual presentation of HTML. It defines colors, layout, typography, and animations.',
            concept:
                'The "cascade" means styles inherit and override — specificity rules determine which styles win.',
            task: 'Study the example CSS and understand selectors, properties, and values.',
            steps: [
                'Select an HTML element',
                'Write property: value pairs inside {}',
                'Link the stylesheet to your HTML',
            ],
            example:
                'body {\n  font-family: sans-serif;\n  background: #f0f0f0;\n}\n\nh1 {\n  color: #3b82f6;\n  font-size: 2rem;\n}',
            starterCode:
                '/* Style a button */\n.button {\n  background: #3b82f6;\n  color: white;\n  padding: 12px 24px;\n  border: none;\n  border-radius: 8px;\n  font-size: 1rem;\n  cursor: pointer;\n}\n\n.button:hover {\n  background: #2563eb;\n}',
            syntaxTable: [
                {
                    syntax: 'selector { property: value; }',
                    description: 'Basic CSS rule',
                },
                {
                    syntax: '#id',
                    description: 'ID selector (highest specificity)',
                },
                {
                    syntax: '.class',
                    description: 'Class selector',
                },
                {
                    syntax: 'element',
                    description: 'Tag/element selector',
                },
                {
                    syntax: ':hover',
                    description: 'Pseudo-class for hover state',
                },
            ],
        },
    },
    {
        id: 'flexbox',
        title: '2. Flexbox',
        icon: 'ruler',
        previewHtml:
            '<div class="container"><div class="item">1</div><div class="item">2</div><div class="item">3</div></div>',
        content: {
            heading: 'CSS Flexbox',
            intro: 'Flexbox is a one-dimensional layout model for distributing space and aligning items along a row or column.',
            concept:
                'Flexbox makes it trivially easy to center elements, create nav bars, and build responsive card layouts.',
            task: 'Study the flex container properties and understand how flex children arrange themselves.',
            steps: [
                'Set display: flex on the container',
                'Use justify-content for main axis alignment',
                'Use align-items for cross axis alignment',
            ],
            example:
                '.container {\n  display: flex;\n  justify-content: center;\n  align-items: center;\n  gap: 16px;\n}',
            starterCode:
                '.container {\n  display: flex;\n  flex-direction: row;\n  justify-content: space-between;\n  align-items: center;\n  gap: 16px;\n  padding: 20px;\n  background: #f1f5f9;\n}\n\n.item {\n  background: #3b82f6;\n  color: white;\n  padding: 12px 20px;\n  border-radius: 8px;\n}',
            syntaxTable: [
                {
                    syntax: 'display: flex',
                    description: 'Create flex container',
                },
                {
                    syntax: 'flex-direction: row | column',
                    description: 'Main axis direction',
                },
                {
                    syntax: 'justify-content: ...',
                    description: 'Align items on main axis',
                },
                {
                    syntax: 'align-items: ...',
                    description: 'Align items on cross axis',
                },
                {
                    syntax: 'gap: size',
                    description: 'Space between flex items',
                },
                {
                    syntax: 'flex: 1',
                    description: 'Allow item to grow/shrink',
                },
            ],
        },
    },
    {
        id: 'variables',
        title: '3. CSS Variables',
        icon: 'palette',
        previewHtml:
            '<div class="card"><h2>DevStack</h2><p>CSS variables keep colours and spacing consistent.</p></div>',
        content: {
            heading: 'CSS Variables',
            intro: 'Custom properties (CSS variables) store values once and reuse them. Change the variable and every rule that reads it updates.',
            concept:
                'Declare a variable inside a selector, usually :root, as --name: value. Read it with var(--name) anywhere in the cascade.',
            task: 'Study how --brand and --pad are declared on :root and consumed by .card. The preview uses the starter CSS.',
            steps: [
                'Declare the variables in :root',
                'Read a value with var(--brand)',
                'Reuse the same variable in several properties',
            ],
            example:
                ':root {\n  --brand: #3b82f6;\n  --pad: 16px;\n}\n\n.card {\n  background: var(--brand);\n  color: white;\n  padding: var(--pad);\n}',
            starterCode:
                ':root {\n  --brand: #3b82f6;\n  --pad: 16px;\n}\n\n.card {\n  background: var(--brand);\n  color: white;\n  padding: var(--pad);\n  border-radius: 12px;\n}',
            syntaxTable: [
                { syntax: '--name: value', description: 'Declare a custom property' },
                { syntax: 'var(--name)', description: 'Read a custom property' },
                { syntax: ':root { ... }', description: 'Document-wide variable scope' },
                { syntax: 'var(--name, fallback)', description: 'Fallback when unset' },
            ],
        },
    },
];
