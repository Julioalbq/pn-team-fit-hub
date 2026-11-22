export const WEEK_DAYS = [
 { key: 'mon', label: 'Segunda-feira', short: 'Seg' },
 { key: 'tue', label: 'Terça-feira', short: 'Ter' },
 { key: 'wed', label: 'Quarta-feira', short: 'Qua' },
 { key: 'thu', label: 'Quinta-feira', short: 'Qui' },
 { key: 'fri', label: 'Sexta-feira', short: 'Sex' },
 { key: 'sat', label: 'Sábado', short: 'Sáb' },
 { key: 'sun', label: 'Domingo', short: 'Dom' },
] as const;
export type DayKey = (typeof WEEK_DAYS)[number]['key'];
export interface DayPlan { title: string; text: string; rest: boolean; }
export type WeekPlan = Record<DayKey, DayPlan>;
export type PlanKind = 'workout' | 'nutrition';

/** The week runs Monday → Sunday. */
export function dayKeyOf(date: Date): DayKey {
 const day = WEEK_DAYS[(date.getDay() + 6) % 7];
 return day ? day.key : 'mon';
}
export function dayLabel(key: DayKey) { return WEEK_DAYS.find(d => d.key === key)?.label ?? ''; }
export function emptyWeek(): WeekPlan {
 return Object.fromEntries(WEEK_DAYS.map(d => [d.key, { title: '', text: '', rest: false }])) as WeekPlan;
}
export function isDayFilled(day: DayPlan) { return day.rest || day.text.trim().length > 0; }

/** Reads stored plan content; older single-plan content becomes Monday's plan. */
export function normalizeWeek(content: unknown, legacyTitle = ''): WeekPlan {
 const week = emptyWeek();
 if (!content || typeof content !== 'object') return week;
 const c = content as Record<string, unknown>;
 const days = c['days'];
 if (days && typeof days === 'object') {
  for (const { key } of WEEK_DAYS) {
   const d = (days as Record<string, unknown>)[key];
   if (d && typeof d === 'object') {
    const v = d as Record<string, unknown>;
    week[key] = { title: String(v['title'] ?? ''), text: String(v['text'] ?? ''), rest: v['rest'] === true };
   }
  }
  return week;
 }
 if (typeof c['text'] === 'string') week.mon = { title: legacyTitle, text: c['text'], rest: false };
 return week;
}

export interface Exercise { name: string; sets: number; reps: string; weight: number; }
/** One exercise per line: "Supino Reto · 4×8–10 · 60kg". */
export function parseExercises(text: string): Exercise[] {
 return text.split('\n').map(l => l.trim()).filter(Boolean).map(line => {
  const parts = line.split(/\s*[·|]\s*|\s+-\s+/).filter(Boolean);
  const ex: Exercise = { name: parts[0] ?? line, sets: 3, reps: '12', weight: 0 };
  for (const part of parts.slice(1)) {
   const sr = part.match(/^(\d+)\s*[x×]\s*(.+)$/i);
   const kg = part.match(/^(\d+(?:[.,]\d+)?)\s*kg$/i);
   if (sr?.[1] && sr[2]) { ex.sets = Number(sr[1]); ex.reps = sr[2].trim(); }
   else if (kg?.[1]) ex.weight = Number(kg[1].replace(',', '.'));
  }
  return ex;
 });
}

export interface Meal { name: string; time: string; items: { name: string; qty: string }[]; }
/** Meals are separated by a blank line; first line "Almoço 12:30", then "Frango Grelhado · 150g". */
export function parseMeals(text: string): Meal[] {
 return text.split(/\n\s*\n/).map(b => b.split('\n').map(l => l.trim()).filter(Boolean)).filter(b => b.length > 0).map(block => {
  const head = block[0] ?? '';
  const t = head.match(/^(.*?)[\s·-]*(\d{1,2}[:h]\d{2})\s*$/);
  const name = (t?.[1] ?? head).trim() || 'Refeição';
  const time = t?.[2] ? t[2].replace('h', ':').padStart(5, '0') : '';
  const items = block.slice(1).map(line => {
   const parts = line.split(/\s*·\s*|\s+-\s+/);
   if (parts.length > 1) return { name: parts[0] ?? line, qty: parts.slice(1).join(' · ') };
   const q = line.match(/^(.*?)\s+(\d+(?:[.,]\d+)?\s*(?:g|kg|ml|l|un|unidades?|fatias?|colheres?)|à vontade)$/i);
   return q?.[1] && q[2] ? { name: q[1], qty: q[2] } : { name: line, qty: '' };
  });
  return { name, time, items };
 });
}
/** The meal to focus on now: the first whose time hasn't passed by more than 30 minutes. */
export function nextMeal(meals: Meal[], now: Date): Meal | undefined {
 const mins = now.getHours() * 60 + now.getMinutes();
 const toMin = (t: string) => { const [h, m] = t.split(':').map(Number); return (h ?? 0) * 60 + (m ?? 0); };
 return meals.find(m => m.time && toMin(m.time) + 30 >= mins) ?? meals.at(-1);
}
