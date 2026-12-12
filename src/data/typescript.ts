// TypeScript track lessons (split from the curriculum monolith in PR2/T20).

import type { Lesson } from './schema';

export const lessons: Lesson[] = [
    {
        id: 'intro',
        title: '1. Introduction',
        icon: 'book',
        content: {
            heading: 'Welcome to TypeScript',
            intro: 'TypeScript is JavaScript with static type annotations. It catches errors at compile time and improves IDE support.',
            concept:
                'TypeScript compiles to plain JavaScript, so it runs anywhere JavaScript runs.',
            task: 'Declare a typed variable and log it.',
            steps: [
                'Add a type annotation with : Type',
                'Assign a compatible value',
                'Log it to the console',
            ],
            example: 'const message: string = "Hello, TypeScript!";\nconsole.log(message);',
            starterCode:
                'const message: string = "Hello, DevStack!";\nconst version: number = 5;\n\nconsole.log(message);\nconsole.log("TypeScript v" + version);',
            syntaxTable: [
                {
                    syntax: 'let x: string',
                    description: 'Type annotation',
                },
                {
                    syntax: 'function f(x: number): string',
                    description: 'Typed function',
                },
                {
                    syntax: 'interface IFoo {}',
                    description: 'Define an interface',
                },
                {
                    syntax: 'type Foo = string | number',
                    description: 'Union type alias',
                },
            ],
        },
    },
    {
        id: 'interfaces',
        title: '2. Interfaces',
        icon: 'ruler',
        content: {
            heading: 'Interfaces',
            intro: "Interfaces define the shape of an object. They are TypeScript's primary way to enforce structure.",
            concept:
                'Interfaces support optional properties (?) and readonly modifiers for immutable fields.',
            task: 'Define a User interface with name (string) and age (number). Create an object matching it.',
            steps: [
                'Use the interface keyword',
                'List all required properties with types',
                'Create an object that implements the interface',
            ],
            example:
                'interface User {\n  name: string;\n  age: number;\n}\n\nconst user: User = { name: "Alice", age: 25 };\nconsole.log(user.name);',
            starterCode:
                'interface User {\n  name: string;\n  age: number;\n  email?: string; // optional\n}\n\nconst user: User = {\n  name: "DevStack",\n  age: 1,\n};\n\nconsole.log(user.name, user.age);',
            syntaxTable: [
                {
                    syntax: 'interface I { x: T }',
                    description: 'Define an interface',
                },
                {
                    syntax: 'prop?: Type',
                    description: 'Optional property',
                },
                {
                    syntax: 'readonly prop: Type',
                    description: 'Immutable property',
                },
                {
                    syntax: 'interface B extends A {}',
                    description: 'Interface inheritance',
                },
            ],
        },
    },
];
