export type Block =
  | { t: 'p'; text: string }
  | { t: 'list'; items: string[]; ordered?: boolean }
  | { t: 'callout'; kind: 'idea' | 'warn' | 'exam' | 'note'; title?: string; text: string }
  | { t: 'table'; caption?: string; head: string[]; rows: string[][] }
  | { t: 'code'; title: string; code: string; input?: string; args?: string; runnable?: boolean; output?: string; note?: string; trace?: boolean }
  | { t: 'syntax'; code: string; title?: string }
  | { t: 'diagram'; id: string; caption?: string };

export type Section = { id: string; title: string; blocks: Block[] };
export type Topic = {
  id: string; module: number; title: string; summary: string; subtopics: string[]; takeaways: string[];
  sections: Section[]; anims: string[];
};
export type Module = { n: number; title: string; short: string; blurb: string; topics: Topic[] };
export type Flashcard = { id: string; m: number; topic: string; q: string; a: string };
export type QuizQ = { id: string; m: number; topic: string; kind: 'mcq' | 'output'; q: string; code?: string; options: string[]; answer: number; explain: string };
export type Slide = { title: string; points: string[]; code?: string; diagram?: string };
export type PyqCluster = { id: string; m: number; topic: string; title: string; tip: string; questions: PyqQ[] };
export type PyqQ = { q: string; marks?: number; paper?: string; no?: string; co?: string; k?: string; code?: string; key?: string };
export type TraceDemo = { id: string; title: string; topic: string; desc: string; code: string; input?: string; captions?: Record<number, string> };
