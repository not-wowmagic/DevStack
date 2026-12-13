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
    {
        id: 'grid',
        title: '4. CSS Grid',
        icon: 'ruler',
        previewHtml:
            '<div class="grid"><div class="cell">1</div><div class="cell">2</div><div class="cell">3</div><div class="cell">4</div></div>',
        content: {
            heading: 'CSS Grid',
            intro: 'Grid lays out items in rows and columns at once. It is the right tool for two-dimensional layouts.',
            concept:
                'display: grid turns the container into a grid. grid-template-columns defines the tracks and gap spaces them without margins.',
            task: 'Study the two-column grid in the preview. Change repeat(2, 1fr) to repeat(4, 1fr) and watch the row become four cells wide.',
            steps: [
                'Set display: grid on the container',
                'Define tracks with grid-template-columns',
                'Use gap for spacing between cells',
            ],
            example:
                '.grid {\n  display: grid;\n  grid-template-columns: repeat(2, 1fr);\n  gap: 12px;\n}',
            starterCode:
                '.grid {\n  display: grid;\n  grid-template-columns: repeat(2, 1fr);\n  gap: 12px;\n  padding: 16px;\n}\n\n.cell {\n  background: #3b82f6;\n  color: white;\n  padding: 24px;\n  border-radius: 8px;\n  text-align: center;\n}',
            syntaxTable: [
                { syntax: 'display: grid', description: 'Create a grid container' },
                {
                    syntax: 'grid-template-columns: repeat(2, 1fr)',
                    description: 'Two equal columns',
                },
                { syntax: 'gap: 12px', description: 'Space between rows and columns' },
                { syntax: 'grid-column: span 2', description: 'Make an item span two tracks' },
            ],
        },
    },
    {
        id: 'responsive',
        title: '5. Responsive & Media Queries',
        icon: 'refresh',
        previewHtml: '<div class="box">Resize the preview</div>',
        content: {
            heading: 'Responsive & Media Queries',
            intro: 'Media queries apply CSS only when a condition matches, such as a narrow viewport. They are how one layout adapts to phones and desktops.',
            concept:
                '@media (max-width: 600px) wraps rules that apply at 600px or narrower. The base rules stay for wider screens.',
            task: 'Study the base blue box and the green mobile override. Narrow the preview below 600px to see the media query win.',
            steps: [
                'Write the base styles first',
                'Add @media (max-width: 600px) with overrides',
                'Keep mobile changes small and intentional',
            ],
            example:
                '.box {\n  background: #3b82f6;\n}\n\n@media (max-width: 600px) {\n  .box {\n    background: #059669;\n  }\n}',
            starterCode:
                '.box {\n  background: #3b82f6;\n  color: white;\n  padding: 24px;\n  border-radius: 12px;\n}\n\n@media (max-width: 600px) {\n  .box {\n    background: #059669;\n    font-size: 14px;\n  }\n}',
            syntaxTable: [
                { syntax: '@media (max-width: 600px) { ... }', description: 'Apply below a width' },
                { syntax: '@media (min-width: 768px) { ... }', description: 'Apply above a width' },
                { syntax: 'max-width / min-width', description: 'Common breakpoint conditions' },
                { syntax: 'orientation: portrait', description: 'Condition on orientation' },
            ],
        },
    },
    {
        id: 'transitions',
        title: '6. Transitions & Animation',
        icon: 'refresh',
        previewHtml:
            '<div class="demo"><button class="pulse">Hover me</button><p class="note">Transitions ease property changes.</p></div>',
        content: {
            heading: 'Transitions & Animation',
            intro: 'Transitions animate a property between two states, such as hover. They make small interactions feel responsive without a timeline.',
            concept:
                'transition: property duration easing applies to a state change. The element still has a normal final style; the transition only interpolates the change.',
            task: 'Study the button: it is blue at rest and darkens on hover with a 200ms transition. The final resting style never depends on the animation.',
            steps: [
                'Declare the resting styles',
                'Add transition with a property and duration',
                'Override the property in :hover',
            ],
            example:
                '.pulse {\n  background: #3b82f6;\n  transition: background 200ms ease, transform 200ms ease;\n}\n\n.pulse:hover {\n  background: #2563eb;\n  transform: translateY(-2px);\n}',
            starterCode:
                '.demo {\n  padding: 24px;\n}\n\n.pulse {\n  background: #3b82f6;\n  color: white;\n  border: none;\n  padding: 12px 24px;\n  border-radius: 8px;\n  transition: background 200ms ease, transform 200ms ease;\n}\n\n.pulse:hover {\n  background: #2563eb;\n  transform: translateY(-2px);\n}\n\n.note {\n  color: #0f172a;\n  margin-top: 12px;\n}',
            syntaxTable: [
                { syntax: 'transition: property 200ms ease', description: 'Animate one property' },
                { syntax: ':hover', description: 'State that triggers the change' },
                {
                    syntax: 'transform: translateY(-2px)',
                    description: 'Move without affecting layout',
                },
                { syntax: '@keyframes name { ... }', description: 'Multi-step animation timeline' },
            ],
        },
    },
];
