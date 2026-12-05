/** Workout history, daily targets and automatic progression. */
export type Effort = 'easy' | 'ideal' | 'limit';
export const EFFORTS: { key: Effort; label: string; hint: string }[] = [
 { key: 'easy', label: 'Fácil', hint: 'Sobraram 3+ repetições' },
 { key: 'ideal', label: 'Ideal', hint: 'Sobraram 1–2 repetições' },
 { key: 'limit', label: 'No limite', hint: 'Não faria mais nenhuma' },
];
/** A load more than 30% above the recent history triggers a warning. */
export const LOAD_ALERT_RATIO = 0.3;
/** How many past sessions count as "history" for the load warning. */
export const HISTORY_SESSIONS = 3;

export interface SetLog { exercise: string; weight: number; reps: number; set: number; effort?: Effort | undefined; session: string; at: string; }
interface EventLike { kind: string; content: Record<string, unknown>; created_at: string; student_id: string; }

const same = (a: string, b: string) => a.trim().toLowerCase() === b.trim().toLowerCase();
const isEffort = (v: unknown): v is Effort => v === 'easy' || v === 'ideal' || v === 'limit';

/** Reads "set" events; older events without a session use their calendar day. */
export function toSetLogs(events: EventLike[], studentId: string): SetLog[] {
 const out: SetLog[] = [];
 const counters = new Map<string, number>();
 for (const e of [...events].filter(x => x.kind === 'set' && x.student_id === studentId).sort((a, b) => a.created_at.localeCompare(b.created_at))) {
  const c = e.content;
  const exercise = String(c['exercise'] ?? '');
  if (!exercise) continue;
  const session = typeof c['session'] === 'string' ? c['session'] : e.created_at.slice(0, 10);
  const k = `${session}|${exercise.toLowerCase()}`;
  const n = typeof c['set'] === 'number' ? c['set'] : (counters.get(k) ?? 0) + 1;
  counters.set(k, n);
  out.push({ exercise, weight: Number(c['weight'] ?? 0), reps: Number(c['reps'] ?? 0), set: n, effort: isEffort(c['effort']) ? c['effort'] : undefined, session, at: e.created_at });
 }
 return out;
}

/** Past sessions for one exercise, newest first, excluding the session in progress. */
export function pastSessions(logs: SetLog[], exercise: string, current: string): SetLog[][] {
 const by = new Map<string, SetLog[]>();
 for (const l of logs) if (same(l.exercise, exercise) && l.session !== current) by.set(l.session, [...(by.get(l.session) ?? []), l]);
 return [...by.values()].map(s => s.sort((a, b) => a.set - b.set)).sort((a, b) => (b[0]?.at ?? '').localeCompare(a[0]?.at ?? ''));
}
export function lastSession(logs: SetLog[], exercise: string, current: string): SetLog[] { return pastSessions(logs, exercise, current)[0] ?? []; }

/** Heaviest load across the most recent sessions (0 when there is no history). */
export function recentMax(logs: SetLog[], exercise: string, current: string): number {
 return Math.max(0, ...pastSessions(logs, exercise, current).slice(0, HISTORY_SESSIONS).flat().map(x => x.weight));
}
/** True when the load is more than 30% above the reference. */
export function isLoadOutlier(weight: number, reference: number): boolean {
 return reference > 0 && weight > reference * (1 + LOAD_ALERT_RATIO);
}

/** "8–10" → [8,10]; "10 a 12 reps" → [10,12]; "12" → [12,12]. Time-based reps return null. */
export function repRange(reps: string): [number, number] | null {
 if (/\d\s*(min|seg|s)\b/i.test(reps)) return null;
 const n = reps.match(/\d+/g)?.map(Number) ?? [];
 if (!n.length) return null;
 const lo = n[0] ?? 0; const hi = n[1] ?? lo;
 return [Math.min(lo, hi), Math.max(lo, hi)];
}
const roundHalf = (n: number) => Math.round(n * 2) / 2;

export interface Target { weight: number; reps: number; reason: string; }
/**
 * Daily target from the last session's effort:
 * - all sets "Fácil" → +5% load (at least +1 kg), bodyweight → +2 reps;
 * - any set "No limite" → keep load and reps;
 * - otherwise ("Ideal") → +1 rep up to the top of the range, then +2,5% load (at least +1 kg) back to the bottom.
 */
export function suggestTarget(plan: { weight: number; reps: string }, last: SetLog[]): Target {
 const range = repRange(plan.reps) ?? [0, 0];
 const [lo, hi] = range;
 if (!last.length) return { weight: plan.weight, reps: lo, reason: 'Meta do plano' };
 const base = Math.max(...last.map(x => x.weight));
 const lastReps = Math.max(...last.filter(x => x.weight === base).map(x => x.reps));
 const efforts = last.map(x => x.effort).filter(isEffort);
 const clamp = (r: number) => (hi ? Math.min(Math.max(r, lo), hi) : r);
 if (efforts.includes('limit')) return { weight: base, reps: clamp(lastReps), reason: 'Mantida: última vez foi no limite' };
 if (efforts.length && efforts.every(x => x === 'easy')) {
  if (base === 0) return { weight: 0, reps: lastReps + 2, reason: '+2 repetições: última vez foi fácil' };
  return { weight: Math.max(roundHalf(base * 1.05), base + 1), reps: clamp(lastReps), reason: '+5% de carga: última vez foi fácil' };
 }
 if (!hi || lastReps < hi) return { weight: base, reps: hi ? clamp(lastReps + 1) : lastReps + 1, reason: '+1 repetição: última vez foi ideal' };
 if (base === 0) return { weight: 0, reps: lastReps + 1, reason: '+1 repetição: última vez foi ideal' };
 return { weight: Math.max(roundHalf(base * 1.025), base + 1), reps: lo, reason: '+2,5% de carga: topo da faixa atingido' };
}

export interface Record_ { exercise: string; weight: number; previous: number; }
/** Each series progresses from its own effort and load, not the heaviest series. */
export function suggestSetTarget(plan: { weight: number; reps: string }, last: SetLog[], set: number): Target {
 const previous = last.find(log => log.set === set);
 return suggestTarget(plan, previous ? [previous] : []);
}
export interface Summary { volume: number; sets: number; exercises: number; records: Record_[]; }
/** Total volume (kg × reps), sets, and personal records (heaviest load ever for an exercise already done before). */
export function sessionSummary(logs: SetLog[], session: string): Summary {
 const now = logs.filter(x => x.session === session);
 const names = [...new Set(now.map(x => x.exercise.toLowerCase()))];
 const records: Record_[] = [];
 for (const n of names) {
  const cur = now.filter(x => x.exercise.toLowerCase() === n);
  const before = logs.filter(x => x.session !== session && x.exercise.toLowerCase() === n);
  if (!before.length) continue;
  const best = Math.max(...cur.map(x => x.weight)); const previous = Math.max(...before.map(x => x.weight));
  if (best > previous) records.push({ exercise: cur[0]?.exercise ?? n, weight: best, previous });
 }
 return { volume: now.reduce((s, x) => s + x.weight * x.reps, 0), sets: now.length, exercises: names.length, records };
}
export const kg = (n: number) => `${n.toLocaleString('pt-BR', { maximumFractionDigits: 1 })} kg`;
