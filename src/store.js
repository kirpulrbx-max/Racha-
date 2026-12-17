import { useSyncExternalStore, useEffect, useState } from 'react';

const KEY = 'racha.v1';
const EMPTY = { since: {}, attempts: {}, running: {}, log: {}, counts: {}, checks: {}, goals: {} };

// One-time changes to saved data. Each runs once and only adds; it never removes progress.
function migrate(st) {
  const done = st.migrations || {};
  let out = st;
  if (!done.dulce1) {
    // "Sin dulce" starts with the day the owner already had
    if (!out.since.dulce) out = { ...out, since: { ...out.since, dulce: Date.now() - 864e5 } };
    out = { ...out, migrations: { ...done, dulce1: true } };
  }
  return out;
}

function load() {
  let st;
  try {
    st = { ...EMPTY, ...JSON.parse(localStorage.getItem(KEY) || '{}') };
  } catch {
    st = { ...EMPTY };
  }
  const m = migrate(st);
  if (m !== st) {
    try { localStorage.setItem(KEY, JSON.stringify(m)); } catch { /* keep in memory */ }
  }
  return m;
}

let state = load();
const subs = new Set();

export function getState() {
  return state;
}
export function setState(fn) {
  state = typeof fn === 'function' ? fn(state) : fn;
  try {
    localStorage.setItem(KEY, JSON.stringify(state));
  } catch {
    /* storage full or blocked: keep working in memory */
  }
  subs.forEach((f) => f());
}
export function useStore(sel = (s) => s) {
  return useSyncExternalStore(
    (f) => (subs.add(f), () => subs.delete(f)),
    () => sel(state),
  );
}

// Re-render every `ms` while `on` is true.
export function useNow(on = true, ms = 1000) {
  const [now, setNow] = useState(Date.now);
  useEffect(() => {
    if (!on) return;
    setNow(Date.now());
    const t = setInterval(() => setNow(Date.now()), ms);
    return () => clearInterval(t);
  }, [on, ms]);
  return now;
}

// ---------- dates ----------
export const dayKey = (d = new Date()) => {
  const x = new Date(d);
  return `${x.getFullYear()}-${String(x.getMonth() + 1).padStart(2, '0')}-${String(x.getDate()).padStart(2, '0')}`;
};
export const daysAgo = (n) => {
  const d = new Date();
  d.setDate(d.getDate() - n);
  return dayKey(d);
};
const WD = ['D', 'L', 'M', 'M', 'J', 'V', 'S'];
export const weekLetter = (n) => {
  const d = new Date();
  d.setDate(d.getDate() - n);
  return WD[d.getDay()];
};

// Consecutive days ending today (or yesterday, if today isn't done yet).
export function streak(done) {
  let n = 0;
  let i = done(daysAgo(0)) ? 0 : 1;
  while (done(daysAgo(i))) {
    n++;
    i++;
  }
  return n;
}
export function bestStreak(keys) {
  const set = [...new Set(keys)].sort();
  let best = 0, run = 0, prev = null;
  for (const k of set) {
    const t = Date.parse(k + 'T12:00:00');
    run = prev != null && Math.round((t - prev) / 864e5) === 1 ? run + 1 : 1;
    best = Math.max(best, run);
    prev = t;
  }
  return best;
}

// ---------- formatting ----------
export const fmt = (n) => new Intl.NumberFormat('es-MX').format(n);
export function split(ms) {
  const s = Math.max(0, Math.floor(ms / 1000));
  return { d: Math.floor(s / 86400), h: Math.floor((s % 86400) / 3600), m: Math.floor((s % 3600) / 60), s: s % 60 };
}
export const pad = (n) => String(n).padStart(2, '0');
export function human(ms) {
  const { d, h, m } = split(ms);
  if (d) return `${d} d ${h} h`;
  if (h) return `${h} h ${m} min`;
  return `${m} min`;
}

// Total ms logged on a given day (sessions are attributed to the day they started).
export function msOnDay(log = [], key, running) {
  let t = log.filter((x) => dayKey(x.start) === key).reduce((a, x) => a + (x.end - x.start), 0);
  if (running && dayKey(running) === key) t += Date.now() - running;
  return t;
}

// ---------- backup ----------
// A plain text code with everything, to move data between installs.
export function exportData() {
  const json = JSON.stringify({ app: 'racha', v: 1, data: state });
  return btoa(String.fromCharCode(...new TextEncoder().encode(json)));
}
export function importData(code) {
  const bytes = Uint8Array.from(atob(code.trim().replace(/\s+/g, '')), (c) => c.charCodeAt(0));
  const parsed = JSON.parse(new TextDecoder().decode(bytes));
  if (parsed?.app !== 'racha' || typeof parsed.data !== 'object') throw new Error('not racha');
  setState(migrate({ ...EMPTY, ...parsed.data, running: {} }));
}
