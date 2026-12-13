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
        check: { expectStdoutEquals: 'Hello, DevStack!' },
        hints: [
            'Call console.log() with the exact greeting inside quotes.',
            'One line is enough: console.log("Hello, DevStack!").',
        ],
        solution: 'console.log("Hello, DevStack!");',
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
            task: 'Declare a variable called name, assign the string "DevStack", then log the variable.',
            steps: [
                'Use const or let to declare a variable',
                'Assign "DevStack" with =',
                'Use console.log(name); only that one line is checked',
            ],
            example: 'const name = "DevStack";\nconsole.log(name);',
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
        check: { expectStdoutEquals: 'DevStack' },
        hints: [
            'Declare the value once, e.g. const name = "DevStack".',
            'Log the variable itself, not the year: console.log(name).',
        ],
        solution: 'const name = "DevStack";\nconsole.log(name);',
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
            task: 'Write a function called add that returns the sum of two numbers. Call add(10, 20) and add(3, 7), logging each result.',
            steps: [
                'Define the function with function or arrow syntax',
                'Use the return keyword to return the sum',
                'Log add(10, 20) then add(3, 7) — the check expects 30 and 10',
            ],
            example:
                '// Arrow function\nconst add = (a, b) => a + b;\nconsole.log(add(10, 20));\nconsole.log(add(3, 7));',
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
        check: { expectStdoutEquals: '30\n10' },
        hints: [
            'Define add(a, b) and return a + b, not the arguments themselves.',
            'Call add(10, 20) then add(3, 7), logging each result.',
        ],
        solution:
            'const add = (a, b) => a + b;\nconsole.log(add(10, 20));\nconsole.log(add(3, 7));',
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
            task: 'Create langs = ["JavaScript", "Python", "Rust"], then log each one using forEach.',
            steps: [
                'Create an array using square brackets []',
                'Add the three languages in that order',
                'Log each item with langs.forEach(lang => console.log(lang))',
            ],
            example:
                'const langs = ["JavaScript", "Python", "Rust"];\nlangs.forEach(lang => console.log(lang));',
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
        check: { expectStdoutContains: ['JavaScript', 'Python', 'Rust'] },
        hints: [
            'Keep the three languages in an array.',
            'forEach runs a function once per item: langs.forEach(lang => console.log(lang)).',
        ],
        solution:
            'const langs = ["JavaScript", "Python", "Rust"];\nlangs.forEach(lang => console.log(lang));',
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
            task: 'Create person = { name: "DevStack User", age: 20, hobby: "coding" }, then log each property on its own line.',
            steps: [
                'Use curly braces {} to define an object',
                'Use exactly the three values in the task',
                'Log name, age and hobby — one value per line',
            ],
            example:
                'const person = { name: "DevStack User", age: 20, hobby: "coding" };\nconsole.log(person.name);\nconsole.log(person.age);\nconsole.log(person.hobby);',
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
        check: { expectStdoutEquals: 'DevStack User\n20\ncoding' },
        hints: [
            'Give the object name, age and hobby properties.',
            'Log name, age and hobby in that order, one value per line — the check compares all three lines.',
        ],
        solution:
            'const person = { name: "DevStack User", age: 20, hobby: "coding" };\nconsole.log(person.name);\nconsole.log(person.age);\nconsole.log(person.hobby);',
    },
    {
        id: 'conditionals',
        title: '6. Conditionals',
        icon: 'list',
        content: {
            heading: 'Conditionals',
            intro: 'Conditionals let a program choose a path. if runs code when a condition is true; else covers everything else.',
            concept:
                'Comparisons like >= produce a boolean. JavaScript treats an if body as one statement, so braces keep multi-line branches clear.',
            task: 'For score = 72, print "Pass" when score is at least 60, otherwise "Fail".',
            steps: [
                'Compare score with 60 using >=',
                'Print "Pass" in the if branch',
                'Print "Fail" in the else branch',
            ],
            example:
                'const score = 72;\n\nif (score >= 60) {\n  console.log("Pass");\n} else {\n  console.log("Fail");\n}',
            starterCode:
                'const score = 72;\n\n// Print "Pass" when score is at least 60; otherwise print "Fail"\n',
            syntaxTable: [
                { syntax: 'if (condition) {}', description: 'Run code when the condition is true' },
                { syntax: 'else {}', description: 'Run code when the if did not match' },
                { syntax: 'else if (condition) {}', description: 'Check another condition first' },
                { syntax: 'a >= b', description: 'Comparison producing true or false' },
            ],
        },
        check: { expectStdoutEquals: 'Pass' },
        hints: [
            'Use if (score >= 60) as the condition.',
            'Both branches need a console.log; only one line should print.',
        ],
        solution:
            'const score = 72;\n\nif (score >= 60) {\n  console.log("Pass");\n} else {\n  console.log("Fail");\n}',
    },
    {
        id: 'loops',
        title: '7. Loops',
        icon: 'refresh',
        content: {
            heading: 'Loops',
            intro: 'Loops repeat a block of code. A for loop is ideal when you know how many times to run, such as counting from 1 to 5.',
            concept:
                'A for loop has three parts: start (let i = 1), condition (i <= 5), and step (i++). The body runs while the condition is true.',
            task: 'Use a for loop to print the numbers 1, 2, 3, 4 and 5, one per line.',
            steps: [
                'Start the counter at 1',
                'Loop while the counter is <= 5',
                'Increment with i++ and print each value',
            ],
            example: 'for (let i = 1; i <= 5; i++) {\n  console.log(i);\n}',
            starterCode: '// Print 1 through 5 with a for loop\n',
            syntaxTable: [
                {
                    syntax: 'for (start; condition; step)',
                    description: 'Repeat while condition is true',
                },
                { syntax: 'i++', description: 'Increase i by one' },
                { syntax: 'while (condition)', description: 'Repeat until the condition is false' },
                { syntax: 'break', description: 'Leave the loop immediately' },
            ],
        },
        check: { expectStdoutEquals: '1\n2\n3\n4\n5' },
        hints: [
            'Use for (let i = 1; i <= 5; i++).',
            'Print i inside the braces; five lines are expected.',
        ],
        solution: 'for (let i = 1; i <= 5; i++) {\n  console.log(i);\n}',
    },
    {
        id: 'strings',
        title: '8. Strings & Template Literals',
        icon: 'book',
        content: {
            heading: 'Strings & Template Literals',
            intro: 'Strings hold text. Template literals use backticks and ${} to insert values without clumsy concatenation.',
            concept:
                'A template literal is written with backticks: `${name}` inserts a variable. It keeps spaces and multi-line text readable.',
            task: 'Given firstName = "Ada" and lastName = "Lovelace", print Hello, Ada Lovelace! using one template literal.',
            steps: [
                'Keep the two name variables',
                'Write a backtick string containing ${firstName} and ${lastName}',
                'Log the completed greeting',
            ],
            example:
                'const firstName = "Ada";\nconst lastName = "Lovelace";\n\nconsole.log(`Hello, ${firstName} ${lastName}!`);',
            starterCode:
                'const firstName = "Ada";\nconst lastName = "Lovelace";\n\n// Log the greeting with a template literal\n',
            syntaxTable: [
                { syntax: '`text ${value}`', description: 'Template literal with interpolation' },
                { syntax: '"text"', description: 'Double-quoted string' },
                { syntax: 'text.length', description: 'Number of characters' },
                { syntax: 'text.toUpperCase()', description: 'Uppercase copy of a string' },
            ],
        },
        check: { expectStdoutEquals: 'Hello, Ada Lovelace!' },
        hints: [
            'Use backticks, not quotes: `Hello, ${firstName} ${lastName}!`.',
            'Put a single space between the two interpolated names.',
        ],
        solution:
            'const firstName = "Ada";\nconst lastName = "Lovelace";\n\nconsole.log(`Hello, ${firstName} ${lastName}!`);',
    },
    {
        id: 'errors',
        title: '9. Errors & try/catch',
        icon: 'gear',
        content: {
            heading: 'Errors & try/catch',
            intro: 'Some failures are expected, such as invalid JSON from a user. try/catch lets a program handle them instead of crashing.',
            concept:
                'Code in try runs normally. If it throws, control jumps to catch with the error. A catch block can return a safe fallback.',
            task: 'Write getName(text) that returns the parsed name, or "Invalid" when JSON.parse throws. Print it for \'{"name":"DevStack"}\' and for \'not json\'.',
            steps: [
                'Parse the text inside try',
                'Return parsed.name',
                'Return "Invalid" from catch',
            ],
            example:
                'function getName(text) {\n  try {\n    return JSON.parse(text).name;\n  } catch {\n    return "Invalid";\n  }\n}\n\nconsole.log(getName(\'{"name":"DevStack"}\'));\nconsole.log(getName("not json"));',
            starterCode:
                'function getName(text) {\n  // Parse text and return its name; return "Invalid" on failure\n}\n\nconsole.log(getName(\'{"name":"DevStack"}\'));\nconsole.log(getName("not json"));',
            syntaxTable: [
                { syntax: 'try {}', description: 'Run code that might throw' },
                { syntax: 'catch (error) {}', description: 'Handle a thrown error' },
                { syntax: 'throw new Error("msg")', description: 'Raise an error deliberately' },
                { syntax: 'JSON.parse(text)', description: 'Parse JSON, throws when invalid' },
            ],
        },
        check: { expectStdoutEquals: 'DevStack\nInvalid' },
        hints: [
            'Put JSON.parse(text).name inside try and return it.',
            'The catch branch should return the exact string "Invalid".',
        ],
        solution:
            'function getName(text) {\n  try {\n    return JSON.parse(text).name;\n  } catch {\n    return "Invalid";\n  }\n}\n\nconsole.log(getName(\'{"name":"DevStack"}\'));\nconsole.log(getName("not json"));',
    },
    {
        id: 'input',
        title: '10. Reading Input',
        icon: 'box',
        content: {
            heading: 'Reading Input',
            intro: 'Programs become interactive when they read input. In DevStack, input() consumes one line from the Input lines panel in the console.',
            concept:
                'input() pauses conceptually and returns the next queued line as a string. Each call consumes exactly one line; add as many lines as you expect calls.',
            task: 'Read a name with input(), then print Hello, <name>! using a template literal. The check supplies the line Ada.',
            steps: [
                'Call input() once and store the result',
                'Put "Ada" in the Input lines panel when running yourself',
                'Log `Hello, ${name}!`',
            ],
            example: 'const name = input();\n\nconsole.log(`Hello, ${name}!`);',
            starterCode:
                '// Read one line with input(), then log the greeting\n// const name = input();\n',
            syntaxTable: [
                { syntax: 'input()', description: 'Read the next queued input line' },
                { syntax: 'const name = input()', description: 'Store the line in a variable' },
                {
                    syntax: '`Hello, ${name}!`',
                    description: 'Insert the value into a template literal',
                },
                {
                    syntax: 'Input lines panel',
                    description: 'One line per input() call, below the editor',
                },
            ],
        },
        check: { stdin: ['Ada'], expectStdoutEquals: 'Hello, Ada!' },
        hints: [
            'Store input() in a variable; it returns the line as a string.',
            'The check queues one line, Ada, so call input() exactly once.',
        ],
        solution: 'const name = input();\n\nconsole.log(`Hello, ${name}!`);',
    },
];
