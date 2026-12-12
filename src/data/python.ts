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
            task: 'Create variables for your name and age. Print them using an f-string.',
            steps: [
                'Assign values with =',
                'Use f-strings for formatted output',
                'Run the code to see results',
            ],
            example:
                'name = "Alice"\nage = 25\nprint(f"My name is {name} and I am {age} years old.")',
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
            task: 'Write a function greet(name) that returns a greeting string.',
            steps: [
                'Use def to declare the function',
                'Add a parameter in parentheses',
                'Use return to return a value',
            ],
            example: 'def greet(name):\n    return f"Hello, {name}!"\n\nprint(greet("Alice"))',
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
            task: 'Create a list of 3 items, add a new one with append(), and print the second item.',
            steps: [
                'Define a list with []',
                'Use .append(val) to add an item',
                'Access the second item using index 1',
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
            task: 'Create a dictionary for a user with "name" and "email", then print the name.',
            steps: [
                'Define a dict with {}',
                'Use key: value syntax',
                'Access value with user["name"]',
            ],
            example: 'user = {"name": "Alice", "id": 1}\nprint(user["name"])',
            starterCode:
                'user = {\n    "name": "DevStack",\n    "active": True\n}\n# Print the name attribute\nprint(user["name"])',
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
            task: 'Create a simple Car class with a "brand" attribute and a "drive" method.',
            steps: [
                'Use the class keyword',
                'Define __init__ with self',
                'Add a method that prints a message',
            ],
            example:
                'class Dog:\n    def __init__(self, name):\n        self.name = name\n\nd = Dog("Buddy")\nprint(d.name)',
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
    },
];
