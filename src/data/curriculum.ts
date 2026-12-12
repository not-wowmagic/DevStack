// All lesson content and syntax reference tables for each language.
// Typed monolith until the T20 per-language split; shapes live in ./schema.

import type { Curriculum, LanguageMeta } from './schema';

export const languages: LanguageMeta[] = [
    { id: 'javascript', label: 'JavaScript', monacoLang: 'javascript' },
    { id: 'python', label: 'Python', monacoLang: 'python' },
    { id: 'typescript', label: 'TypeScript', monacoLang: 'typescript' },
    { id: 'java', label: 'Java', monacoLang: 'java' },
    { id: 'css', label: 'CSS', monacoLang: 'css' },
];

export const curriculum: Curriculum = {
    javascript: {
        lessons: [
            {
                id: 'intro',
                title: '1. Introduction',
                icon: '📘',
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
                    example: `// Your first JavaScript program\nconsole.log("Hello, DevStack!");`,
                    starterCode: `// Write your first JS program below\n// Use console.log() to print a greeting\n\n`,
                    syntaxTable: [
                        { syntax: 'console.log(val)', description: 'Prints value to the console' },
                        { syntax: '// comment', description: 'Single-line comment' },
                        { syntax: '/* comment */', description: 'Multi-line comment' },
                    ],
                },
            },
            {
                id: 'variables',
                title: '2. Variables',
                icon: '📦',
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
                    example: `const name = "Alice";\nlet age = 25;\nconsole.log(name, age);`,
                    starterCode: `// Declare variables here\nconst name = "DevStack";\nlet year = 2024;\n\nconsole.log(name);\nconsole.log(year);`,
                    syntaxTable: [
                        {
                            syntax: 'const x = val',
                            description: 'Declare a constant (cannot be reassigned)',
                        },
                        { syntax: 'let x = val', description: 'Declare a mutable variable' },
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
                icon: '⚙️',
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
                    example: `// Arrow function\nconst add = (a, b) => a + b;\nconsole.log(add(3, 5)); // 8`,
                    starterCode: `// Define your add function here\nconst add = (a, b) => {\n  return a + b;\n};\n\nconsole.log(add(10, 20));\nconsole.log(add(3, 7));`,
                    syntaxTable: [
                        {
                            syntax: 'function name() {}',
                            description: 'Traditional function declaration',
                        },
                        { syntax: 'const f = () => {}', description: 'Arrow function expression' },
                        { syntax: 'return value', description: 'Returns a value from a function' },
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
                icon: '📋',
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
                    example: `const fruits = ["apple", "banana", "cherry"];\nfruits.forEach(f => console.log(f));`,
                    starterCode: `const langs = ["JavaScript", "Python", "Rust"];\n\n// Loop through and log each language\nlangs.forEach(lang => {\n  console.log(lang);\n});\n\nconsole.log("Total:", langs.length);`,
                    syntaxTable: [
                        { syntax: '[a, b, c]', description: 'Array literal' },
                        { syntax: 'arr[0]', description: 'Access element by index' },
                        { syntax: 'arr.push(x)', description: 'Add element to end' },
                        { syntax: 'arr.map(fn)', description: 'Transform each element' },
                        { syntax: 'arr.filter(fn)', description: 'Filter elements by condition' },
                    ],
                },
            },
            {
                id: 'objects',
                title: '5. Objects',
                icon: '🗂️',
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
                    example: `const person = { name: "Alice", age: 25 };\nconsole.log(person.name);\nconsole.log(person.age);`,
                    starterCode: `const person = {\n  name: "DevStack User",\n  age: 20,\n  hobby: "coding",\n};\n\nconsole.log(person.name);\nconsole.log(person.hobby);\n\n// Destructuring\nconst { name, age } = person;\nconsole.log(name, age);`,
                    syntaxTable: [
                        { syntax: '{ key: value }', description: 'Object literal syntax' },
                        { syntax: 'obj.key', description: 'Dot notation access' },
                        { syntax: 'obj["key"]', description: 'Bracket notation access' },
                        { syntax: 'const { a } = obj', description: 'Destructuring assignment' },
                        { syntax: '{ ...obj }', description: 'Spread operator (shallow copy)' },
                    ],
                },
            },
        ],
    },
    python: {
        lessons: [
            {
                id: 'intro',
                title: '1. Introduction',
                icon: '📘',
                content: {
                    heading: 'Welcome to Python',
                    intro: 'Python is a clear, readable programming language used for web development, data science, AI, and automation.',
                    concept:
                        '"Batteries included" — Python has a rich standard library covering almost every common task.',
                    task: 'Use print() to display "Hello, DevStack!" in the console.',
                    steps: [
                        'Call the print() function',
                        'Pass a string in quotes',
                        'Click Run Code',
                    ],
                    example: `# Your first Python program\nprint("Hello, DevStack!")`,
                    starterCode: `# Write your first Python program\nprint("Hello, DevStack!")`,
                    syntaxTable: [
                        { syntax: 'print(val)', description: 'Print value to output' },
                        { syntax: '# comment', description: 'Single-line comment' },
                        { syntax: '""" ... """', description: 'Multi-line string / docstring' },
                    ],
                },
            },
            {
                id: 'variables',
                title: '2. Variables',
                icon: '📦',
                content: {
                    heading: 'Variables',
                    intro: 'Python has no keyword to declare variables. Simply assign a value and Python infers the type.',
                    concept:
                        'Python uses dynamic typing and duck typing — if it quacks like a duck, it is a duck!',
                    task: 'Create variables for your name and age. Print them using an f-string.',
                    steps: [
                        'Assign values with =',
                        'Use f-strings for formatted output',
                        'Run the code to see results',
                    ],
                    example: `name = "Alice"\nage = 25\nprint(f"My name is {name} and I am {age} years old.")`,
                    starterCode: `name = "DevStack"\nage = 1\n\nprint(f"Name: {name}")\nprint(f"Age: {age}")`,
                    syntaxTable: [
                        { syntax: 'x = value', description: 'Variable assignment' },
                        {
                            syntax: 'f"text {var}"',
                            description: 'F-string (formatted string literal)',
                        },
                        { syntax: 'type(x)', description: 'Get the type of a variable' },
                    ],
                },
            },
            {
                id: 'functions',
                title: '3. Functions',
                icon: '⚙️',
                content: {
                    heading: 'Functions',
                    intro: 'Functions in Python are defined with the def keyword. Indentation is used instead of curly braces.',
                    concept:
                        'Python supports default parameter values and keyword arguments, making function calls very flexible.',
                    task: 'Write a function greet(name) that returns a greeting string.',
                    steps: [
                        'Use def to declare the function',
                        'Add a parameter in parentheses',
                        'Use return to return a value',
                    ],
                    example: `def greet(name):\n    return f"Hello, {name}!"\n\nprint(greet("Alice"))`,
                    starterCode: `def greet(name="World"):\n    return f"Hello, {name}!"\n\nprint(greet("DevStack"))\nprint(greet())`,
                    syntaxTable: [
                        { syntax: 'def name(params):', description: 'Define a function' },
                        { syntax: 'return value', description: 'Return a value' },
                        { syntax: 'def f(x=10):', description: 'Default parameter value' },
                    ],
                },
            },
            {
                id: 'loops',
                title: '4. Loops',
                icon: '🔄',
                content: {
                    heading: 'Loops: For & While',
                    intro: 'Loops allow you to repeat a block of code multiple times. Python has for loops for iterating over sequences and while loops for condition-based iteration.',
                    concept:
                        'Python for loops iterate directly over items in a collection, making them incredibly readable.',
                    task: 'Write a for loop that prints numbers from 0 to 4 using the range() function.',
                    steps: [
                        'Use the for keyword',
                        'Use the range(5) function',
                        'Print the loop variable',
                    ],
                    example: `for i in range(5):\n    print(i)`,
                    starterCode: `# Write a for loop that prints 0 to 4\nfor i in range(5):\n    print(i)`,
                    syntaxTable: [
                        { syntax: 'for item in sequence:', description: 'Iterate over a sequence' },
                        {
                            syntax: 'range(start, stop)',
                            description: 'Generate a sequence of numbers',
                        },
                        { syntax: 'while condition:', description: 'Loop while condition is true' },
                    ],
                },
            },
            {
                id: 'lists',
                title: '5. Lists',
                icon: '📋',
                content: {
                    heading: 'Lists',
                    intro: 'Lists are ordered, mutable collections of items. They are one of the most versatile data structures in Python.',
                    concept:
                        'List comprehensions provide a concise way to create lists based on existing lists.',
                    task: 'Create a list of 3 items, add a new one with append(), and print the second item.',
                    steps: [
                        'Define a list with []',
                        'Use .append(val) to add an item',
                        'Access the second item using index 1',
                    ],
                    example: `fruits = ["apple", "banana"]\nfruits.append("cherry")\nprint(fruits[1]) # banana`,
                    starterCode: `fruits = ["apple", "banana"]\n# Add "cherry" and print the list\nfruits.append("cherry")\nprint(fruits)`,
                    syntaxTable: [
                        { syntax: '[item1, item2]', description: 'Create a list' },
                        { syntax: 'list.append(x)', description: 'Add item to end' },
                        { syntax: 'list[index]', description: 'Access item by index' },
                        { syntax: 'len(list)', description: 'Get number of items' },
                    ],
                },
            },
            {
                id: 'dicts',
                title: '6. Dictionaries',
                icon: '🗂️',
                content: {
                    heading: 'Dictionaries',
                    intro: 'Dictionaries store data in key-value pairs. They are highly efficient for looking up data by a unique key.',
                    concept:
                        'Keys in a dictionary must be immutable (like strings or numbers) but values can be anything.',
                    task: 'Create a dictionary for a user with "name" and "email", then print the name.',
                    steps: [
                        'Define a dict with {}',
                        'Use key: value syntax',
                        'Access value with user["name"]',
                    ],
                    example: `user = {"name": "Alice", "id": 1}\nprint(user["name"])`,
                    starterCode: `user = {\n    "name": "DevStack",\n    "active": True\n}\n# Print the name attribute\nprint(user["name"])`,
                    syntaxTable: [
                        { syntax: '{key: val}', description: 'Create a dictionary' },
                        { syntax: 'dict[key]', description: 'Access value by key' },
                        {
                            syntax: 'dict.get(key)',
                            description: 'Safe access (no error if missing)',
                        },
                        { syntax: 'dict.keys()', description: 'Get all keys' },
                    ],
                },
            },
            {
                id: 'classes',
                title: '7. Classes & Objects',
                icon: '🏗️',
                content: {
                    heading: 'Classes & Objects',
                    intro: 'Object-Oriented Programming (OOP) allows you to group data and functions into reusable "classes".',
                    concept:
                        "The __init__ method is a special method called a constructor, used to initialize an object's state.",
                    task: 'Create a simple Car class with a "brand" attribute and a "drive" method.',
                    steps: [
                        'Use the class keyword',
                        'Define __init__ with self',
                        'Add a method that prints a message',
                    ],
                    example: `class Dog:\n    def __init__(self, name):\n        self.name = name\n\nd = Dog("Buddy")\nprint(d.name)`,
                    starterCode: `class Car:\n    def __init__(self, brand):\n        self.brand = brand\n\n    def drive(self):\n        print(f"{self.brand} is driving!")\n\nmy_car = Car("Tesla")\nmy_car.drive()`,
                    syntaxTable: [
                        { syntax: 'class Name:', description: 'Define a class' },
                        { syntax: 'def __init__(self, ...):', description: 'Constructor method' },
                        { syntax: 'self.attr = value', description: 'Set instance attribute' },
                        { syntax: 'obj = Class()', description: 'Create instance' },
                    ],
                },
            },
        ],
    },
    typescript: {
        lessons: [
            {
                id: 'intro',
                title: '1. Introduction',
                icon: '📘',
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
                    example: `const message: string = "Hello, TypeScript!";\nconsole.log(message);`,
                    starterCode: `const message: string = "Hello, DevStack!";\nconst version: number = 5;\n\nconsole.log(message);\nconsole.log("TypeScript v" + version);`,
                    syntaxTable: [
                        { syntax: 'let x: string', description: 'Type annotation' },
                        { syntax: 'function f(x: number): string', description: 'Typed function' },
                        { syntax: 'interface IFoo {}', description: 'Define an interface' },
                        { syntax: 'type Foo = string | number', description: 'Union type alias' },
                    ],
                },
            },
            {
                id: 'interfaces',
                title: '2. Interfaces',
                icon: '📐',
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
                    example: `interface User {\n  name: string;\n  age: number;\n}\n\nconst user: User = { name: "Alice", age: 25 };\nconsole.log(user.name);`,
                    starterCode: `interface User {\n  name: string;\n  age: number;\n  email?: string; // optional\n}\n\nconst user: User = {\n  name: "DevStack",\n  age: 1,\n};\n\nconsole.log(user.name, user.age);`,
                    syntaxTable: [
                        { syntax: 'interface I { x: T }', description: 'Define an interface' },
                        { syntax: 'prop?: Type', description: 'Optional property' },
                        { syntax: 'readonly prop: Type', description: 'Immutable property' },
                        {
                            syntax: 'interface B extends A {}',
                            description: 'Interface inheritance',
                        },
                    ],
                },
            },
        ],
    },
    java: {
        lessons: [
            {
                id: 'intro',
                title: '1. Introduction',
                icon: '📘',
                content: {
                    heading: 'Welcome to Java',
                    intro: 'Java is a strongly-typed, object-oriented language. It follows the "write once, run anywhere" philosophy using the JVM.',
                    concept:
                        'Java is verbose but explicit — its strict typing and structure make large codebases easier to maintain.',
                    task: 'Study the starter code and understand the structure of a Java class.',
                    steps: [
                        'Every Java program has a class',
                        'The main method is the entry point',
                        'System.out.println() prints to the console',
                    ],
                    example: `public class Hello {\n  public static void main(String[] args) {\n    System.out.println("Hello, Java!");\n  }\n}`,
                    starterCode: `public class Main {\n  public static void main(String[] args) {\n    String message = "Hello, DevStack!";\n    System.out.println(message);\n    System.out.println("Java is strongly typed!");\n  }\n}`,
                    syntaxTable: [
                        { syntax: 'public class Name {}', description: 'Class declaration' },
                        {
                            syntax: 'public static void main(String[] args)',
                            description: 'Program entry point',
                        },
                        { syntax: 'System.out.println(val)', description: 'Print to console' },
                        { syntax: 'String x = "val"', description: 'Typed variable' },
                    ],
                },
            },
        ],
    },
    css: {
        lessons: [
            {
                id: 'intro',
                title: '1. Introduction',
                icon: '🎨',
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
                    example: `body {\n  font-family: sans-serif;\n  background: #f0f0f0;\n}\n\nh1 {\n  color: #3b82f6;\n  font-size: 2rem;\n}`,
                    starterCode: `/* Style a button */\n.button {\n  background: #3b82f6;\n  color: white;\n  padding: 12px 24px;\n  border: none;\n  border-radius: 8px;\n  font-size: 1rem;\n  cursor: pointer;\n}\n\n.button:hover {\n  background: #2563eb;\n}`,
                    syntaxTable: [
                        { syntax: 'selector { property: value; }', description: 'Basic CSS rule' },
                        { syntax: '#id', description: 'ID selector (highest specificity)' },
                        { syntax: '.class', description: 'Class selector' },
                        { syntax: 'element', description: 'Tag/element selector' },
                        { syntax: ':hover', description: 'Pseudo-class for hover state' },
                    ],
                },
            },
            {
                id: 'flexbox',
                title: '2. Flexbox',
                icon: '📐',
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
                    example: `.container {\n  display: flex;\n  justify-content: center;\n  align-items: center;\n  gap: 16px;\n}`,
                    starterCode: `.container {\n  display: flex;\n  flex-direction: row;\n  justify-content: space-between;\n  align-items: center;\n  gap: 16px;\n  padding: 20px;\n  background: #f1f5f9;\n}\n\n.item {\n  background: #3b82f6;\n  color: white;\n  padding: 12px 20px;\n  border-radius: 8px;\n}`,
                    syntaxTable: [
                        { syntax: 'display: flex', description: 'Create flex container' },
                        {
                            syntax: 'flex-direction: row | column',
                            description: 'Main axis direction',
                        },
                        { syntax: 'justify-content: ...', description: 'Align items on main axis' },
                        { syntax: 'align-items: ...', description: 'Align items on cross axis' },
                        { syntax: 'gap: size', description: 'Space between flex items' },
                        { syntax: 'flex: 1', description: 'Allow item to grow/shrink' },
                    ],
                },
            },
        ],
    },
};
