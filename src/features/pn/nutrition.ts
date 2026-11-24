import { parseMeals, dayKeyOf, type Meal, type WeekPlan } from './week';
import { addMacros, itemMacros, planItem, ZERO, type Macros } from './foods';
/** One student's record for one meal on one day. */
export type MealStatus = 'eaten' | 'partial' | 'skipped' | 'pending';
export interface LoggedItem { name: string; planned: string; amount: number | null; unit: string; eaten: boolean; swappedFrom?: string; }
export interface MealLog { id?: string; student_id: string; day: string; meal: string; status: MealStatus; reason: string | null; items: LoggedItem[]; updated_at?: string; }
export const SKIP_REASONS = ['Sem fome', 'Sem tempo', 'Fora de casa', 'Passei mal', 'Treino mudou de horário'];

/** Local calendar day as YYYY-MM-DD. */
export function isoDay(d: Date) { return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`; }
export function mealMacros(meal: Meal): Macros { return meal.items.reduce((s, it) => addMacros(s, planItem(it.name, it.qty).macros ?? ZERO), ZERO); }
export function dayTarget(meals: Meal[]): Macros { return meals.reduce((s, m) => addMacros(s, mealMacros(m)), ZERO); }

/** Fresh log for a meal: every planned item, none marked yet. */
export function blankLog(studentId: string, day: string, meal: Meal): MealLog {
 return { student_id: studentId, day, meal: meal.name, status: 'pending', reason: null, items: meal.items.map(it => { const p = planItem(it.name, it.qty); return { name: it.name, planned: it.qty, amount: p.amount, unit: p.unit, eaten: false }; }) };
}
/** Status follows the items: all eaten → eaten, some → partial, none → pending. Skipped stays skipped. */
export function statusOf(items: LoggedItem[], skipped = false): MealStatus {
 if (skipped) return 'skipped';
 const n = items.filter(x => x.eaten).length;
 return n === 0 ? 'pending' : n === items.length ? 'eaten' : 'partial';
}
export function eatenMacros(log: MealLog | undefined): Macros {
 if (!log || log.status === 'skipped') return ZERO;
 return log.items.filter(x => x.eaten && x.amount !== null).reduce((s, x) => addMacros(s, itemMacros(x.name, x.amount ?? 0, x.unit) ?? ZERO), ZERO);
}
/** 1 for an eaten meal, the eaten share of items for a partial one, 0 for skipped or not logged. */
export function mealScore(log: MealLog | undefined): number {
 if (!log || log.status === 'skipped' || !log.items.length) return 0;
 return log.items.filter(x => x.eaten).length / log.items.length;
}
/** Adherence for one day, 0–100, or null when the day has no planned meals. */
export function dayAdherence(week: WeekPlan, date: Date, logs: MealLog[]): number | null {
 const meals = parseMeals(week[dayKeyOf(date)].text).filter(m => m.items.length > 0);
 if (!meals.length) return null;
 const day = isoDay(date);
 const score = meals.reduce((s, m) => s + mealScore(logs.find(l => l.day === day && l.meal === m.name)), 0);
 return Math.round(score / meals.length * 100);
}
/** Monday-to-Sunday dates of the week containing `now`. */
export function weekDates(now: Date, offsetWeeks = 0): Date[] {
 const monday = new Date(now.getFullYear(), now.getMonth(), now.getDate() - ((now.getDay() + 6) % 7) + offsetWeeks * 7);
 return Array.from({ length: 7 }, (_, i) => new Date(monday.getFullYear(), monday.getMonth(), monday.getDate() + i));
}
/** Average adherence of the days up to today (future days don't count). */
export function weekAdherence(week: WeekPlan, now: Date, logs: MealLog[], offsetWeeks = 0): { days: (number | null)[]; average: number | null } {
 const today = isoDay(now);
 const days = weekDates(now, offsetWeeks).map(d => (isoDay(d) > today ? null : dayAdherence(week, d, logs)));
 const counted = days.filter((x): x is number => x !== null);
 return { days, average: counted.length ? Math.round(counted.reduce((a, b) => a + b, 0) / counted.length) : null };
}
