import A1 from './pyq-answers-1.md';
import A2 from './pyq-answers-2.md';
import A3 from './pyq-answers-3.md';

// Model answers for the PYQ patterns. Keys: "p7" is the answer for the whole pattern,
// "p7.5" is the answer for the question at index 5 of that pattern (programs and one-off questions).
const MAP: Record<string, string> = {};
for (const raw of [A1, A2, A3]) {
  const parts = (raw as unknown as string).split(/^@@ (.+)$/m);
  for (let i = 1; i < parts.length; i += 2) for (const k of parts[i].split(',')) MAP[k.trim()] = parts[i + 1].trim();
}
export const patternAnswer = (id: string): string | undefined => MAP[id];
export const questionAnswer = (id: string, i: number): string | undefined => MAP[id + '.' + i];
export const paperAnswer = (key?: string): string | undefined => (key ? MAP[key] : undefined);
