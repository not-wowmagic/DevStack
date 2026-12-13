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
];
