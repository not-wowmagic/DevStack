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
            task: 'Declare message: string = "Hello, DevStack!" and version: number = 5. Log message, then "TypeScript v" + version.',
            steps: [
                'Add type annotations with : Type',
                'Assign the exact message and version from the task',
                'Log the message and the concatenated version line',
            ],
            example:
                'const message: string = "Hello, DevStack!";\nconst version: number = 5;\nconsole.log(message);\nconsole.log("TypeScript v" + version);',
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
        check: { expectStdoutEquals: 'Hello, DevStack!\nTypeScript v5' },
        hints: [
            'Add type annotations such as const message: string = "...".',
            'Log the message and then "TypeScript v" + version.',
        ],
        solution:
            'const message: string = "Hello, DevStack!";\nconst version: number = 5;\nconsole.log(message);\nconsole.log("TypeScript v" + version);',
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
            task: 'Define a User interface with name: string and age: number. Create { name: "DevStack", age: 1 } and log both on one line.',
            steps: [
                'Use the interface keyword with both properties',
                'Create an object with the exact values from the task',
                'Log user.name and user.age together — one line is checked',
            ],
            example:
                'interface User {\n  name: string;\n  age: number;\n}\n\nconst user: User = { name: "DevStack", age: 1 };\nconsole.log(user.name, user.age);',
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
        check: { expectStdoutEquals: 'DevStack 1' },
        hints: [
            'Declare interface User with name: string and age: number.',
            'Create a User object and log user.name and user.age together.',
        ],
        solution:
            'interface User {\n  name: string;\n  age: number;\n}\n\nconst user: User = { name: "DevStack", age: 1 };\nconsole.log(user.name, user.age);',
    },
    {
        id: 'functions',
        title: '3. Function Return Types',
        icon: 'gear',
        content: {
            heading: 'Function Return Types',
            intro: 'A return type makes a function contract explicit: callers know the shape of the value they get back.',
            concept:
                'Write the parameter type after the name and the return type after the closing parenthesis: function greet(name: string): string. The types are erased before running.',
            task: 'Write greet(name: string): string returning Hello, <name>!, then log greet("DevStack").',
            steps: [
                'Annotate the parameter as string',
                'Annotate the return type as string',
                'Return a template literal and log the call',
            ],
            example:
                'function greet(name: string): string {\n  return `Hello, ${name}!`;\n}\n\nconsole.log(greet("DevStack"));',
            starterCode:
                'function greet(name: string): string {\n  // Return the greeting\n}\n\nconsole.log(greet("DevStack"));',
            syntaxTable: [
                { syntax: 'function f(x: T): R', description: 'Typed parameter and return' },
                { syntax: ': string', description: 'Return type annotation' },
                { syntax: 'return value', description: 'Return before the closing brace' },
                { syntax: 'f("text")', description: 'Call with a string argument' },
            ],
        },
        check: { expectStdoutEquals: 'Hello, DevStack!' },
        hints: [
            'The function signature already has : string; return the greeting from the body.',
            'Use a template literal and pass "DevStack".',
        ],
        solution:
            'function greet(name: string): string {\n  return `Hello, ${name}!`;\n}\n\nconsole.log(greet("DevStack"));',
    },
    {
        id: 'unions',
        title: '4. Unions & Narrowing',
        icon: 'ruler',
        content: {
            heading: 'Unions & Narrowing',
            intro: 'A union type accepts more than one shape. TypeScript narrows it inside a typeof check so each branch is safe.',
            concept:
                'string | number means either. if (typeof value === "number") narrows the type in that branch; the else branch knows it is a string.',
            task: 'Write describe(value: string | number): string returning "number:<v>" or "string:<v>". Log describe(5) then describe("x").',
            steps: [
                'Declare the parameter as string | number',
                'Use typeof value === "number" to narrow',
                'Return the prefixed string and log both calls',
            ],
            example:
                'function describe(value: string | number): string {\n  if (typeof value === "number") {\n    return "number:" + value;\n  }\n  return "string:" + value;\n}\n\nconsole.log(describe(5));\nconsole.log(describe("x"));',
            starterCode:
                'function describe(value: string | number): string {\n  // Return "number:<v>" for numbers and "string:<v>" for strings\n}\n\nconsole.log(describe(5));\nconsole.log(describe("x"));',
            syntaxTable: [
                { syntax: 'string | number', description: 'Union of two types' },
                { syntax: 'typeof value === "number"', description: 'Narrow by runtime type' },
                { syntax: 'value.toFixed()', description: 'Safe after number narrowing' },
                { syntax: 'return ...', description: 'Both paths must return a string' },
            ],
        },
        check: { expectStdoutEquals: 'number:5\nstring:x' },
        hints: [
            'Check typeof value === "number" first.',
            'Return "number:" + value or "string:" + value; two lines are expected.',
        ],
        solution:
            'function describe(value: string | number): string {\n  if (typeof value === "number") {\n    return "number:" + value;\n  }\n  return "string:" + value;\n}\n\nconsole.log(describe(5));\nconsole.log(describe("x"));',
    },
    {
        id: 'typed-collections',
        title: '5. Typed Arrays & Objects',
        icon: 'folder',
        content: {
            heading: 'Typed Arrays & Objects',
            intro: 'Interfaces describe object shapes, and Type[] describes arrays of them. This keeps collections consistent as they grow.',
            concept:
                'const products: Product[] declares an array where every item matches Product. map can then read name and price safely.',
            task: 'Define Product { name: string; price: number }. Create two products, Book 12 and Pen 2, then log "Book:12, Pen:2" from a map.',
            steps: [
                'Declare the Product interface',
                'Type the array as Product[] with the exact two items',
                'Map to name + ":" + price and join with ", "',
            ],
            example:
                'interface Product {\n  name: string;\n  price: number;\n}\n\nconst products: Product[] = [\n  { name: "Book", price: 12 },\n  { name: "Pen", price: 2 },\n];\n\nconsole.log(products.map(p => p.name + ":" + p.price).join(", "));',
            starterCode:
                'interface Product {\n  name: string;\n  price: number;\n}\n\n// Create Book/12 and Pen/2, then log the joined map\n',
            syntaxTable: [
                { syntax: 'interface Name { ... }', description: 'Describe an object shape' },
                { syntax: 'Product[]', description: 'Array of Product objects' },
                { syntax: 'items.map(fn)', description: 'Transform each item' },
                { syntax: 'items.join(", ")', description: 'Join values into one string' },
            ],
        },
        check: { expectStdoutEquals: 'Book:12, Pen:2' },
        hints: [
            'Type the array as Product[] and use exactly Book/12 then Pen/2.',
            'Map to p.name + ":" + p.price, then .join(", ").',
        ],
        solution:
            'interface Product {\n  name: string;\n  price: number;\n}\n\nconst products: Product[] = [\n  { name: "Book", price: 12 },\n  { name: "Pen", price: 2 },\n];\n\nconsole.log(products.map(p => p.name + ":" + p.price).join(", "));',
    },
    {
        id: 'generics',
        title: '6. Generics Intro',
        icon: 'box',
        content: {
            heading: 'Generics Intro',
            intro: 'A generic function works with many types while keeping their relationship. <T> is a type parameter, filled in by the caller.',
            concept:
                'first<T>(items: T[]): T | undefined accepts any array and returns the same element type. TypeScript infers T from the argument.',
            task: 'Write first<T>(items: T[]): T | undefined returning items[0]. Log first([10, 20]) then first(["a", "b"]).',
            steps: [
                'Add <T> before the parameter list',
                'Type the parameter as T[] and the return as T | undefined',
                'Return items[0] and log both calls',
            ],
            example:
                'function first<T>(items: T[]): T | undefined {\n  return items[0];\n}\n\nconsole.log(first([10, 20]));\nconsole.log(first(["a", "b"]));',
            starterCode:
                'function first<T>(items: T[]): T | undefined {\n  // Return the first item\n}\n\nconsole.log(first([10, 20]));\nconsole.log(first(["a", "b"]));',
            syntaxTable: [
                { syntax: 'function f<T>(x: T)', description: 'Generic type parameter' },
                { syntax: 'T[]', description: 'Array of T' },
                { syntax: 'T | undefined', description: 'The element or undefined' },
                { syntax: 'first<number>(xs)', description: 'Explicit type argument' },
            ],
        },
        check: { expectStdoutEquals: '10\na' },
        hints: [
            'Return items[0] from the generic function.',
            'The calls infer number then string; two lines should print.',
        ],
        solution:
            'function first<T>(items: T[]): T | undefined {\n  return items[0];\n}\n\nconsole.log(first([10, 20]));\nconsole.log(first(["a", "b"]));',
    },
];
