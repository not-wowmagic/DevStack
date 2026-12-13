// Python track lessons (split from the curriculum monolith in PR2/T20).

import type { Lesson } from './schema';

export const lessons: Lesson[] = [
    {
        id: 'intro',
        title: '1. Introduction',
        icon: 'book',
        content: {
            heading: 'Welcome to Python',
            intro: 'Python is a clear, readable programming language used for web development, data science, AI, and automation.',
            concept:
                '"Batteries included" — Python has a rich standard library covering almost every common task.',
            task: 'Use print() to display "Hello, DevStack!" in the console.',
            steps: ['Call the print() function', 'Pass a string in quotes', 'Click Run Code'],
            example: '# Your first Python program\nprint("Hello, DevStack!")',
            starterCode: '# Write your first Python program\nprint("Hello, DevStack!")',
            syntaxTable: [
                {
                    syntax: 'print(val)',
                    description: 'Print value to output',
                },
                {
                    syntax: '# comment',
                    description: 'Single-line comment',
                },
                {
                    syntax: '""" ... """',
                    description: 'Multi-line string / docstring',
                },
            ],
        },
        check: { expectStdoutEquals: 'Hello, DevStack!' },
        hints: [
            'Use print() with the greeting inside quotes.',
            'The whole program can be one line: print("Hello, DevStack!").',
        ],
        solution: 'print("Hello, DevStack!")',
    },
    {
        id: 'variables',
        title: '2. Variables',
        icon: 'box',
        content: {
            heading: 'Variables',
            intro: 'Python has no keyword to declare variables. Simply assign a value and Python infers the type.',
            concept:
                'Python uses dynamic typing and duck typing — if it quacks like a duck, it is a duck!',
            task: 'Create variables for a name and age. Print two labelled lines: "Name: <name>" and "Age: <age>" using f-strings.',
            steps: [
                'Assign values with =',
                'Use f-strings for formatted output',
                'Print the Name: and Age: labels',
            ],
            example: 'name = "DevStack"\nage = 1\nprint(f"Name: {name}")\nprint(f"Age: {age}")',
            starterCode:
                'name = "DevStack"\nage = 1\n\nprint(f"Name: {name}")\nprint(f"Age: {age}")',
            syntaxTable: [
                {
                    syntax: 'x = value',
                    description: 'Variable assignment',
                },
                {
                    syntax: 'f"text {var}"',
                    description: 'F-string (formatted string literal)',
                },
                {
                    syntax: 'type(x)',
                    description: 'Get the type of a variable',
                },
            ],
        },
        check: { expectStdoutContains: ['Name:', 'Age:'] },
        hints: [
            'Assign name and age, then use an f-string to include both.',
            'Print two labelled lines such as f"Name: {name}" and f"Age: {age}".',
        ],
        solution: 'name = "DevStack"\nage = 1\nprint(f"Name: {name}")\nprint(f"Age: {age}")',
    },
    {
        id: 'functions',
        title: '3. Functions',
        icon: 'gear',
        content: {
            heading: 'Functions',
            intro: 'Functions in Python are defined with the def keyword. Indentation is used instead of curly braces.',
            concept:
                'Python supports default parameter values and keyword arguments, making function calls very flexible.',
            task: 'Write greet(name) returning "Hello, <name>!". Print greet("DevStack") then greet() so the default World is used.',
            steps: [
                'Use def to declare the function',
                'Add a parameter and a default of "World"',
                'Print greet("DevStack") and greet() — two lines are checked',
            ],
            example:
                'def greet(name="World"):\n    return f"Hello, {name}!"\n\nprint(greet("DevStack"))\nprint(greet())',
            starterCode:
                'def greet(name="World"):\n    return f"Hello, {name}!"\n\nprint(greet("DevStack"))\nprint(greet())',
            syntaxTable: [
                {
                    syntax: 'def name(params):',
                    description: 'Define a function',
                },
                {
                    syntax: 'return value',
                    description: 'Return a value',
                },
                {
                    syntax: 'def f(x=10):',
                    description: 'Default parameter value',
                },
            ],
        },
        check: { expectStdoutEquals: 'Hello, DevStack!\nHello, World!' },
        hints: [
            'use def greet(name) and return an f-string that includes the name.',
            'Call greet("DevStack") and greet() so the default is used for the second line.',
        ],
        solution:
            'def greet(name="World"):\n    return f"Hello, {name}!"\n\nprint(greet("DevStack"))\nprint(greet())',
    },
    {
        id: 'loops',
        title: '4. Loops',
        icon: 'refresh',
        content: {
            heading: 'Loops: For & While',
            intro: 'Loops allow you to repeat a block of code multiple times. Python has for loops for iterating over sequences and while loops for condition-based iteration.',
            concept:
                'Python for loops iterate directly over items in a collection, making them incredibly readable.',
            task: 'Write a for loop that prints numbers from 0 to 4 using the range() function.',
            steps: ['Use the for keyword', 'Use the range(5) function', 'Print the loop variable'],
            example: 'for i in range(5):\n    print(i)',
            starterCode: '# Write a for loop that prints 0 to 4\nfor i in range(5):\n    print(i)',
            syntaxTable: [
                {
                    syntax: 'for item in sequence:',
                    description: 'Iterate over a sequence',
                },
                {
                    syntax: 'range(start, stop)',
                    description: 'Generate a sequence of numbers',
                },
                {
                    syntax: 'while condition:',
                    description: 'Loop while condition is true',
                },
            ],
        },
        check: { expectStdoutEquals: '0\n1\n2\n3\n4' },
        hints: ['range(5) produces 0 through 4.', 'The loop body must print the loop variable i.'],
        solution: 'for i in range(5):\n    print(i)',
    },
    {
        id: 'lists',
        title: '5. Lists',
        icon: 'list',
        content: {
            heading: 'Lists',
            intro: 'Lists are ordered, mutable collections of items. They are one of the most versatile data structures in Python.',
            concept:
                'List comprehensions provide a concise way to create lists based on existing lists.',
            task: 'Create fruits = ["apple", "banana"], append "cherry", then print the second item.',
            steps: [
                'Define the list with the two starter fruits',
                'Use .append("cherry") to add the third',
                'Print index 1 with print(fruits[1]) — the check expects banana',
            ],
            example:
                'fruits = ["apple", "banana"]\nfruits.append("cherry")\nprint(fruits[1]) # banana',
            starterCode:
                'fruits = ["apple", "banana"]\n# Add "cherry" and print the list\nfruits.append("cherry")\nprint(fruits)',
            syntaxTable: [
                {
                    syntax: '[item1, item2]',
                    description: 'Create a list',
                },
                {
                    syntax: 'list.append(x)',
                    description: 'Add item to end',
                },
                {
                    syntax: 'list[index]',
                    description: 'Access item by index',
                },
                {
                    syntax: 'len(list)',
                    description: 'Get number of items',
                },
            ],
        },
        check: { expectStdoutEquals: 'banana' },
        hints: [
            'After fruits.append("cherry"), the list is ["apple", "banana", "cherry"].',
            'Print the second item with index 1: print(fruits[1]).',
        ],
        solution: 'fruits = ["apple", "banana"]\nfruits.append("cherry")\nprint(fruits[1])',
    },
    {
        id: 'dicts',
        title: '6. Dictionaries',
        icon: 'folder',
        content: {
            heading: 'Dictionaries',
            intro: 'Dictionaries store data in key-value pairs. They are highly efficient for looking up data by a unique key.',
            concept:
                'Keys in a dictionary must be immutable (like strings or numbers) but values can be anything.',
            task: 'Create a dictionary with "name": "DevStack" and an "email" key, then print the name.',
            steps: [
                'Define a dict with {}',
                'Use the exact name DevStack and an email value',
                'Print user["name"] — the check expects DevStack',
            ],
            example: 'user = {"name": "DevStack", "email": "dev@example.com"}\nprint(user["name"])',
            starterCode:
                'user = {\n    "name": "DevStack",\n    "email": "dev@example.com"\n}\n# Print the name attribute\nprint(user["name"])',
            syntaxTable: [
                {
                    syntax: '{key: val}',
                    description: 'Create a dictionary',
                },
                {
                    syntax: 'dict[key]',
                    description: 'Access value by key',
                },
                {
                    syntax: 'dict.get(key)',
                    description: 'Safe access (no error if missing)',
                },
                {
                    syntax: 'dict.keys()',
                    description: 'Get all keys',
                },
            ],
        },
        check: { expectStdoutEquals: 'DevStack' },
        hints: [
            'The value lives under the "name" key.',
            'Access it with user["name"] and print that value.',
        ],
        solution: 'user = {"name": "DevStack", "email": "dev@example.com"}\nprint(user["name"])',
    },
    {
        id: 'classes',
        title: '7. Classes & Objects',
        icon: 'building',
        content: {
            heading: 'Classes & Objects',
            intro: 'Object-Oriented Programming (OOP) allows you to group data and functions into reusable "classes".',
            concept:
                "The __init__ method is a special method called a constructor, used to initialize an object's state.",
            task: 'Create a Car class with a brand attribute and drive(). drive() must print "<brand> is driving!"; call it on Car("Tesla").',
            steps: [
                'Use the class keyword',
                'Define __init__ with self and store brand',
                'Print f"{self.brand} is driving!" and call it with "Tesla"',
            ],
            example:
                'class Car:\n    def __init__(self, brand):\n        self.brand = brand\n\n    def drive(self):\n        print(f"{self.brand} is driving!")\n\nmy_car = Car("Tesla")\nmy_car.drive()',
            starterCode:
                'class Car:\n    def __init__(self, brand):\n        self.brand = brand\n\n    def drive(self):\n        print(f"{self.brand} is driving!")\n\nmy_car = Car("Tesla")\nmy_car.drive()',
            syntaxTable: [
                {
                    syntax: 'class Name:',
                    description: 'Define a class',
                },
                {
                    syntax: 'def __init__(self, ...):',
                    description: 'Constructor method',
                },
                {
                    syntax: 'self.attr = value',
                    description: 'Set instance attribute',
                },
                {
                    syntax: 'obj = Class()',
                    description: 'Create instance',
                },
            ],
        },
        check: { expectStdoutEquals: 'Tesla is driving!' },
        hints: [
            'Define Car with __init__(self, brand) and store self.brand.',
            'drive() should print f"{self.brand} is driving!" and be called on a Car("Tesla").',
        ],
        solution:
            'class Car:\n    def __init__(self, brand):\n        self.brand = brand\n\n    def drive(self):\n        print(f"{self.brand} is driving!")\n\nmy_car = Car("Tesla")\nmy_car.drive()',
    },
    {
        id: 'conditionals',
        title: '8. Conditionals',
        icon: 'list',
        content: {
            heading: 'Conditionals',
            intro: 'Python chooses a path with if, elif and else. Indentation defines which lines belong to each branch.',
            concept:
                'A condition is any expression that evaluates to True or False. The colon opens a block, and consistent indentation keeps it together.',
            task: 'For score = 72, print Pass when score is at least 60, otherwise print Fail.',
            steps: [
                'Compare score with 60 using >=',
                'Print Pass in the if block',
                'Print Fail in the else block',
            ],
            example: 'score = 72\n\nif score >= 60:\n    print("Pass")\nelse:\n    print("Fail")',
            starterCode: 'score = 72\n\n# Print Pass when score is at least 60; otherwise Fail\n',
            syntaxTable: [
                { syntax: 'if condition:', description: 'Run an indented block when true' },
                { syntax: 'elif condition:', description: 'Check another condition next' },
                { syntax: 'else:', description: 'Fallback when nothing matched' },
                { syntax: 'a >= b', description: 'Comparison returning True or False' },
            ],
        },
        check: { expectStdoutEquals: 'Pass' },
        hints: [
            'Use if score >= 60: and indent the print by four spaces.',
            'The else block prints Fail; only one line should appear.',
        ],
        solution: 'score = 72\n\nif score >= 60:\n    print("Pass")\nelse:\n    print("Fail")',
    },
    {
        id: 'strings',
        title: '9. String Methods',
        icon: 'book',
        content: {
            heading: 'String Methods',
            intro: 'Strings carry methods for common cleanup: strip removes surrounding whitespace, upper changes case, replace swaps text.',
            concept:
                'Methods return a new string; the original is unchanged. Chain them left to right to clean then format in one line.',
            task: 'Given raw = "  DevStack  ", print DEVSTACK using strip() and upper() together.',
            steps: [
                'Call raw.strip() to remove the spaces',
                'Chain .upper() for uppercase',
                'Print the final string',
            ],
            example: 'raw = "  DevStack  "\nprint(raw.strip().upper())',
            starterCode: 'raw = "  DevStack  "\n\n# Clean the spaces and print uppercase\n',
            syntaxTable: [
                { syntax: 'text.strip()', description: 'Remove leading/trailing whitespace' },
                { syntax: 'text.upper()', description: 'Uppercase copy' },
                { syntax: 'text.replace(a, b)', description: 'Replace one substring with another' },
                { syntax: 'text.split(sep)', description: 'Split into a list' },
            ],
        },
        check: { expectStdoutEquals: 'DEVSTACK' },
        hints: [
            'strip() first, then upper(); either order works for this example.',
            'Print the chained result, not the original raw string.',
        ],
        solution: 'raw = "  DevStack  "\nprint(raw.strip().upper())',
    },
    {
        id: 'comprehensions',
        title: '10. Comprehensions',
        icon: 'list',
        content: {
            heading: 'List Comprehensions',
            intro: 'A list comprehension builds a list in one expression. It is the idiomatic Python way to transform or filter a sequence.',
            concept:
                'The shape is [expression for item in iterable if condition]. The optional if filters before the expression is evaluated.',
            task: 'Given numbers = [1, 2, 3, 4], print their squares as a list using a comprehension.',
            steps: [
                'Write [n * n for n in numbers]',
                'Keep the brackets so the result is a list',
                'Print the resulting list',
            ],
            example: 'numbers = [1, 2, 3, 4]\nprint([n * n for n in numbers])',
            starterCode:
                'numbers = [1, 2, 3, 4]\n\n# Build and print the list of squares with a comprehension\n',
            syntaxTable: [
                { syntax: '[expr for x in items]', description: 'Transform every item' },
                {
                    syntax: '[expr for x in items if cond]',
                    description: 'Filter while transforming',
                },
                { syntax: 'sum(items)', description: 'Add numeric items together' },
                { syntax: 'range(n)', description: 'Numbers 0 through n-1' },
            ],
        },
        check: { expectStdoutEquals: '[1, 4, 9, 16]' },
        hints: [
            'The expression is n * n inside the brackets.',
            'Print the list itself; Python formats it with commas and spaces.',
        ],
        solution: 'numbers = [1, 2, 3, 4]\nprint([n * n for n in numbers])',
    },
    {
        id: 'errors',
        title: '11. Errors & try/except',
        icon: 'gear',
        content: {
            heading: 'Errors & try/except',
            intro: 'Invalid data is normal. try/except lets a function recover instead of crashing the whole program.',
            concept:
                'Run risky code in try. If a matching exception is raised, the except block runs; return a safe fallback from there.',
            task: 'Write safe_int(text) returning int(text), or 0 when ValueError is raised. Print safe_int("42") and safe_int("x").',
            steps: [
                'Put int(text) inside try and return it',
                'Catch ValueError specifically',
                'Return 0 from the except block',
            ],
            example:
                'def safe_int(text):\n    try:\n        return int(text)\n    except ValueError:\n        return 0\n\nprint(safe_int("42"))\nprint(safe_int("x"))',
            starterCode:
                'def safe_int(text):\n    # Return int(text), or 0 when conversion fails\n    pass\n\nprint(safe_int("42"))\nprint(safe_int("x"))',
            syntaxTable: [
                { syntax: 'try:', description: 'Run code that may raise' },
                { syntax: 'except ValueError:', description: 'Handle a specific exception' },
                { syntax: 'raise ValueError("msg")', description: 'Raise deliberately' },
                {
                    syntax: 'int(text)',
                    description: 'Convert text, raises ValueError when invalid',
                },
            ],
        },
        check: { expectStdoutEquals: '42\n0' },
        hints: [
            'Return int(text) inside try.',
            'Catch ValueError and return 0; two lines should print.',
        ],
        solution:
            'def safe_int(text):\n    try:\n        return int(text)\n    except ValueError:\n        return 0\n\nprint(safe_int("42"))\nprint(safe_int("x"))',
    },
    {
        id: 'modules',
        title: '12. Modules',
        icon: 'building',
        content: {
            heading: 'Modules',
            intro: 'A module is a ready-made toolkit. import math gives access to functions like sqrt and factorial without writing them yourself.',
            concept:
                'Import a module once, then call its functions with dot notation: math.sqrt(81). The standard library ships with Python.',
            task: 'Import math, then print math.sqrt(81) and math.factorial(5), one per line.',
            steps: [
                'Write import math at the top',
                'Print math.sqrt(81)',
                'Print math.factorial(5)',
            ],
            example: 'import math\n\nprint(math.sqrt(81))\nprint(math.factorial(5))',
            starterCode: '# Import math, then print sqrt(81) and factorial(5)\n',
            syntaxTable: [
                { syntax: 'import math', description: 'Load the math module' },
                { syntax: 'math.sqrt(x)', description: 'Square root (returns a float)' },
                { syntax: 'math.factorial(n)', description: 'Product of 1..n' },
                { syntax: 'from math import sqrt', description: 'Import one function directly' },
            ],
        },
        check: { expectStdoutEquals: '9.0\n120' },
        hints: [
            'Use import math, not from math import *.',
            'sqrt returns a float, so the first line is 9.0; factorial(5) is 120.',
        ],
        solution: 'import math\n\nprint(math.sqrt(81))\nprint(math.factorial(5))',
    },
];
