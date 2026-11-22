export interface BodyMetrics { birth_date: string; height_cm: number; weight_kg: number; updated_at?: string; }
export const HEIGHT_RANGE = [100, 250] as const;
export const WEIGHT_RANGE = [25, 350] as const;
export const MIN_AGE = 10;

/** Whole years between the birth date (YYYY-MM-DD) and now. */
export function ageFrom(birthDate: string, now: Date): number {
 const [y, m, d] = birthDate.split('-').map(Number);
 if (!y || !m || !d) return NaN;
 let age = now.getFullYear() - y;
 if (now.getMonth() + 1 < m || (now.getMonth() + 1 === m && now.getDate() < d)) age--;
 return age;
}
export const parseNumber = (v: string) => Number(v.replace(',', '.'));

/** Returns a message for the student when a value is missing or unrealistic. */
export function validateMetrics(m: { birth_date: string; height_cm: number; weight_kg: number }, now: Date): string | null {
 const age = ageFrom(m.birth_date, now);
 if (!m.birth_date || Number.isNaN(age)) return 'Informe sua data de nascimento.';
 if (age < MIN_AGE || age > 120) return 'Confira sua data de nascimento.';
 if (!Number.isFinite(m.height_cm) || m.height_cm < HEIGHT_RANGE[0] || m.height_cm > HEIGHT_RANGE[1]) return 'Informe sua altura em centímetros, entre 100 e 250.';
 if (!Number.isFinite(m.weight_kg) || m.weight_kg < WEIGHT_RANGE[0] || m.weight_kg > WEIGHT_RANGE[1]) return 'Informe seu peso em quilos, entre 25 e 350.';
 return null;
}
const n = (v: number) => v.toLocaleString('pt-BR', { maximumFractionDigits: 1 });
export function formatHeight(cm: number) { return `${(cm / 100).toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 })} m`; }
export function formatWeight(kg: number) { return `${n(kg)} kg`; }
export function formatAge(age: number) { return `${age} ${age === 1 ? 'ano' : 'anos'}`; }
