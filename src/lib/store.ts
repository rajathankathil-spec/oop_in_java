import { useEffect, useState } from 'react';

export const store = {
  get<T>(k: string, d: T): T { try { const v = localStorage.getItem('oop-' + k); return v === null ? d : JSON.parse(v); } catch { return d; } },
  set(k: string, v: unknown) { try { localStorage.setItem('oop-' + k, JSON.stringify(v)); } catch { /* storage unavailable */ } },
};
export function usePersist<T>(k: string, d: T): [T, (v: T | ((p: T) => T)) => void] {
  const [v, setV] = useState<T>(() => store.get(k, d));
  useEffect(() => { store.set(k, v); }, [k, v]);
  return [v, setV];
}

// hash routing with plain #name values (no slashes)
export function useHash(): string {
  const [h, setH] = useState(() => location.hash.slice(1));
  useEffect(() => { const f = () => setH(location.hash.slice(1)); addEventListener('hashchange', f); return () => removeEventListener('hashchange', f); }, []);
  return h;
}
export function go(h: string) {
  if (location.hash.slice(1) === h) { window.scrollTo({ top: 0 }); return; }
  location.hash = h;
  window.scrollTo({ top: 0 });
}

// a tiny shared slot used to hand a program to the compiler page
type Pending = { code: string; input?: string; args?: string; title?: string; visualize?: boolean } | null;
let pending: Pending = null;
export const handoff = { set(p: Pending) { pending = p; store.set('compiler-pending', p); }, take(): Pending { const p = pending || store.get<Pending>('compiler-pending', null); pending = null; store.set('compiler-pending', null); return p; } };
export function openInCompiler(p: NonNullable<Pending>) { handoff.set(p); go('compiler'); }
