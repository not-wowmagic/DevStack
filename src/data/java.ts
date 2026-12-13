// Java track lessons (split from the curriculum monolith in PR2/T20).

import type { Lesson } from './schema';

export const lessons: Lesson[] = [
    {
        id: 'intro',
        title: '1. Introduction',
        icon: 'book',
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
            example:
                'public class Hello {\n  public static void main(String[] args) {\n    System.out.println("Hello, Java!");\n  }\n}',
            starterCode:
                'public class Main {\n  public static void main(String[] args) {\n    String message = "Hello, DevStack!";\n    System.out.println(message);\n    System.out.println("Java is strongly typed!");\n  }\n}',
            syntaxTable: [
                {
                    syntax: 'public class Name {}',
                    description: 'Class declaration',
                },
                {
                    syntax: 'public static void main(String[] args)',
                    description: 'Program entry point',
                },
                {
                    syntax: 'System.out.println(val)',
                    description: 'Print to console',
                },
                {
                    syntax: 'String x = "val"',
                    description: 'Typed variable',
                },
            ],
        },
        answer: 'Hello, DevStack!\nJava is strongly typed!\n\nThe class prints the String variable, then the literal text. Both come from System.out.println().',
    },
    {
        id: 'variables',
        title: '2. Variables & Types',
        icon: 'box',
        content: {
            heading: 'Variables & Types',
            intro: 'Java variables always have a declared type. The compiler checks that every assignment matches that type before the program runs.',
            concept:
                'Primitive types like int and double store simple values; String is an object type. Concatenation with + converts values to text.',
            task: 'Study the declarations and predict the two printed lines, then reveal the answer. This lesson is reading practice; Java does not run here.',
            steps: [
                'Read the declared type before each variable name',
                'Follow the concatenated println calls',
                'Reveal the answer and compare with your prediction',
            ],
            example:
                'public class Main {\n  public static void main(String[] args) {\n    String name = "Ada";\n    int age = 25;\n    double price = 9.99;\n    System.out.println(name + " is " + age);\n    System.out.println("Price: " + price);\n  }\n}',
            starterCode:
                'public class Main {\n  public static void main(String[] args) {\n    String name = "Ada";\n    int age = 25;\n    double price = 9.99;\n    System.out.println(name + " is " + age);\n    System.out.println("Price: " + price);\n  }\n}',
            syntaxTable: [
                { syntax: 'int age = 25;', description: 'Whole-number primitive' },
                { syntax: 'double price = 9.99;', description: 'Decimal primitive' },
                { syntax: 'String name = "Ada";', description: 'Text object' },
                { syntax: '"text " + value', description: 'Concatenate a value into text' },
            ],
        },
        answer: 'Ada is 25\nPrice: 9.99\n\nThe println calls concatenate text with the int and double. Java prints 25 without a decimal point and 9.99 as stored.',
    },
    {
        id: 'control-flow',
        title: '3. Conditionals & Loops',
        icon: 'refresh',
        content: {
            heading: 'Conditionals & Loops',
            intro: 'Java combines if/else with for loops for repeated decisions. The loop counter drives the condition on each pass.',
            concept:
                'The modulo operator % returns the remainder. i % 2 == 0 is true for even numbers, so the branch alternates as the loop counts.',
            task: 'Predict the three lines printed for i = 1 to 3, then reveal the answer. This is a reading lesson; the code does not run in the browser.',
            steps: [
                'Trace the for loop from 1 through 3',
                'Check i % 2 inside each pass',
                'Reveal the answer and compare',
            ],
            example:
                'public class Main {\n  public static void main(String[] args) {\n    for (int i = 1; i <= 3; i++) {\n      if (i % 2 == 0) {\n        System.out.println(i + " is even");\n      } else {\n        System.out.println(i + " is odd");\n      }\n    }\n  }\n}',
            starterCode:
                'public class Main {\n  public static void main(String[] args) {\n    for (int i = 1; i <= 3; i++) {\n      if (i % 2 == 0) {\n        System.out.println(i + " is even");\n      } else {\n        System.out.println(i + " is odd");\n      }\n    }\n  }\n}',
            syntaxTable: [
                { syntax: 'for (int i = 1; i <= 3; i++)', description: 'Count from 1 to 3' },
                { syntax: 'if (condition) { ... }', description: 'Branch on a boolean' },
                { syntax: 'else { ... }', description: 'Alternative branch' },
                { syntax: 'i % 2 == 0', description: 'True for even numbers' },
            ],
        },
        answer: '1 is odd\n2 is even\n3 is odd\n\nEach pass prints the counter and its parity: 1 % 2 is 1, 2 % 2 is 0, 3 % 2 is 1.',
    },
];
