// JavaScript track lessons (split from the curriculum monolith in PR2/T20).

import type { Lesson } from './schema';

export const lessons: Lesson[] = [
    {
        id: 'intro',
        title: '1. Introduction',
        icon: 'book',
        content: {
            heading: 'Welcome to JavaScript',
            intro: 'JavaScript is the language of the web. It runs in every browser, powers interactive UIs, and can be used on the server with Node.js.',
            concept:
                'JavaScript was created in 10 days in 1995 by Brendan Eich. Today, it is the most popular programming language in the world.',
            task: 'Use console.log() to print "Hello, DevStack!" to the console.',
            steps: [
                'Call the console.log() function',
                'Pass a string argument inside quotes',
                'Click Run Code to see the output',
            ],
            example: '// Your first JavaScript program\nconsole.log("Hello, DevStack!");',
            starterCode:
                '// Write your first JS program below\n// Use console.log() to print a greeting\n\n',
            syntaxTable: [
                {
                    syntax: 'console.log(val)',
                    description: 'Prints value to the console',
                },
                {
                    syntax: '// comment',
                    description: 'Single-line comment',
                },
                {
                    syntax: '/* comment */',
                    description: 'Multi-line comment',
                },
            ],
        },
    },
    {
        id: 'variables',
        title: '2. Variables',
        icon: 'box',
        content: {
            heading: 'Variables & Constants',
            intro: 'Variables are named containers for storing data. In modern JavaScript we use let for mutable values and const for constants.',
            concept:
                'JavaScript is dynamically typed — a variable can hold any type of value, and its type can change at runtime.',
            task: 'Declare a variable called name and assign your name to it. Then log it.',
            steps: [
                'Use const or let to declare a variable',
                'Assign a string value with =',
                'Use console.log() to print it',
            ],
            example: 'const name = "Alice";\nlet age = 25;\nconsole.log(name, age);',
            starterCode:
                '// Declare variables here\nconst name = "DevStack";\nlet year = 2024;\n\nconsole.log(name);\nconsole.log(year);',
            syntaxTable: [
                {
                    syntax: 'const x = val',
                    description: 'Declare a constant (cannot be reassigned)',
                },
                {
                    syntax: 'let x = val',
                    description: 'Declare a mutable variable',
                },
                {
                    syntax: 'var x = val',
                    description: 'Old-style variable declaration (avoid)',
                },
            ],
        },
    },
    {
        id: 'functions',
        title: '3. Functions',
        icon: 'gear',
        content: {
            heading: 'Functions',
            intro: 'Functions are reusable blocks of code that perform a specific task. They can accept inputs (parameters) and return outputs.',
            concept:
                'Arrow functions (=>) are a concise syntax introduced in ES6. They are widely preferred in modern JavaScript.',
            task: 'Write a function called add that takes two numbers and returns their sum. Call it and log the result.',
            steps: [
                'Define the function with function or arrow syntax',
                'Use the return keyword to return the result',
                'Call the function with two numbers',
            ],
            example:
                '// Arrow function\nconst add = (a, b) => a + b;\nconsole.log(add(3, 5)); // 8',
            starterCode:
                '// Define your add function here\nconst add = (a, b) => {\n  return a + b;\n};\n\nconsole.log(add(10, 20));\nconsole.log(add(3, 7));',
            syntaxTable: [
                {
                    syntax: 'function name() {}',
                    description: 'Traditional function declaration',
                },
                {
                    syntax: 'const f = () => {}',
                    description: 'Arrow function expression',
                },
                {
                    syntax: 'return value',
                    description: 'Returns a value from a function',
                },
                {
                    syntax: 'f(arg1, arg2)',
                    description: 'Calling a function with arguments',
                },
            ],
        },
    },
    {
        id: 'arrays',
        title: '4. Arrays',
        icon: 'list',
        content: {
            heading: 'Arrays',
            intro: 'Arrays are ordered lists of values. They can hold any type of data and their size is dynamic in JavaScript.',
            concept:
                'Arrays in JavaScript have powerful built-in methods like .map(), .filter(), and .reduce() for functional programming.',
            task: 'Create an array of your favorite languages, then log each one using forEach.',
            steps: [
                'Create an array using square brackets []',
                'Add string items separated by commas',
                'Use .forEach() to loop through the items',
            ],
            example:
                'const fruits = ["apple", "banana", "cherry"];\nfruits.forEach(f => console.log(f));',
            starterCode:
                'const langs = ["JavaScript", "Python", "Rust"];\n\n// Loop through and log each language\nlangs.forEach(lang => {\n  console.log(lang);\n});\n\nconsole.log("Total:", langs.length);',
            syntaxTable: [
                {
                    syntax: '[a, b, c]',
                    description: 'Array literal',
                },
                {
                    syntax: 'arr[0]',
                    description: 'Access element by index',
                },
                {
                    syntax: 'arr.push(x)',
                    description: 'Add element to end',
                },
                {
                    syntax: 'arr.map(fn)',
                    description: 'Transform each element',
                },
                {
                    syntax: 'arr.filter(fn)',
                    description: 'Filter elements by condition',
                },
            ],
        },
    },
    {
        id: 'objects',
        title: '5. Objects',
        icon: 'folder',
        content: {
            heading: 'Objects',
            intro: 'Objects store data as key-value pairs. They are the fundamental building block for structuring data in JavaScript.',
            concept:
                'Destructuring assignment lets you unpack values from objects into distinct variables using a clean, concise syntax.',
            task: 'Create an object describing yourself with name, age, and a hobby. Log each property.',
            steps: [
                'Use curly braces {} to define an object',
                'Add properties as key: value pairs',
                'Access properties with dot notation',
            ],
            example:
                'const person = { name: "Alice", age: 25 };\nconsole.log(person.name);\nconsole.log(person.age);',
            starterCode:
                'const person = {\n  name: "DevStack User",\n  age: 20,\n  hobby: "coding",\n};\n\nconsole.log(person.name);\nconsole.log(person.hobby);\n\n// Destructuring\nconst { name, age } = person;\nconsole.log(name, age);',
            syntaxTable: [
                {
                    syntax: '{ key: value }',
                    description: 'Object literal syntax',
                },
                {
                    syntax: 'obj.key',
                    description: 'Dot notation access',
                },
                {
                    syntax: 'obj["key"]',
                    description: 'Bracket notation access',
                },
                {
                    syntax: 'const { a } = obj',
                    description: 'Destructuring assignment',
                },
                {
                    syntax: '{ ...obj }',
                    description: 'Spread operator (shallow copy)',
                },
            ],
        },
    },
];
