import type { Module } from './types';
import { M1 } from './m1';
import { M2 } from './m2';
import { M3 } from './m3';
import { M4 } from './m4';

export const MODULES: Module[] = [
  { n: 1, title: 'Introduction to Java & OOP', short: 'Java & OOP Basics', blurb: 'Program structure, JVM, data types, operators, control flow, arrays, strings, Vector, OOP concepts, classes, objects and constructors.', topics: M1 },
  { n: 2, title: 'Polymorphism & Inheritance', short: 'Polymorphism & Inheritance', blurb: 'Overloading, objects as parameters, recursion, static and final, inner classes, inheritance, super, overriding and dynamic dispatch.', topics: M2 },
  { n: 3, title: 'Packages, Interfaces & Exceptions', short: 'Packages, Interfaces, Exceptions', blurb: 'Packages and CLASSPATH, interfaces vs abstract classes, exception handling and the Singleton and Adapter patterns.', topics: M3 },
  { n: 4, title: 'SOLID, Swing, Events & JDBC', short: 'SOLID, Swing, Events, JDBC', blurb: 'SOLID principles, Swing fundamentals and MVC, the delegation event model and database programming with JDBC.', topics: M4 },
];
export const ALL_TOPICS = MODULES.flatMap(m => m.topics);
