/** Student health profile, evolution log, notification preferences and privacy consent. */
export interface Goal { title: string; target: string; deadline: string; }
export interface Health { injuries: string; restrictions: string; routine: string; goals: Goal[]; updated_at?: string | undefined; }
export interface BodyLog { id: string; student_id: string; logged_on: string; weight_kg: number | null; waist_cm: number | null; hip_cm: number | null; chest_cm: number | null; arm_cm: number | null; thigh_cm: number | null; photo_path: string | null; note: string; created_at: string; }
export const MEASURES = [
 { key: 'waist_cm', label: 'Cintura', range: [30, 250] },
 { key: 'hip_cm', label: 'Quadril', range: [30, 250] },
 { key: 'chest_cm', label: 'Peito', range: [30, 250] },
 { key: 'arm_cm', label: 'Braço', range: [10, 100] },
 { key: 'thigh_cm', label: 'Coxa', range: [20, 150] },
] as const;
export type MeasureKey = (typeof MEASURES)[number]['key'];
export const NOTIFICATIONS = [
 { key: 'team_replies', label: 'Respostas da equipe', hint: 'Personal e Nutri responderam você' },
 { key: 'pain_updates', label: 'Alertas de dor', hint: 'Quando seu relato for visto e respondido' },
 { key: 'workout_reminder', label: 'Lembrete de treino', hint: 'No horário do seu treino' },
 { key: 'meal_reminder', label: 'Lembrete de refeições', hint: 'Nos horários do cardápio' },
 { key: 'water_reminder', label: 'Lembrete de água', hint: 'A cada 2 horas, das 8h às 20h' },
] as const;
export type NotificationKey = (typeof NOTIFICATIONS)[number]['key'];
export type NotificationPrefs = Record<NotificationKey, boolean>;
export const DEFAULT_NOTIFICATIONS: NotificationPrefs = { team_replies: true, pain_updates: true, workout_reminder: true, meal_reminder: false, water_reminder: false };
export function readNotifications(preferences: unknown): NotificationPrefs {
 const n = preferences && typeof preferences === 'object' ? (preferences as Record<string, unknown>)['notifications'] : undefined;
 const out = { ...DEFAULT_NOTIFICATIONS };
 if (n && typeof n === 'object') for (const k of Object.keys(out) as NotificationKey[]) { const v = (n as Record<string, unknown>)[k]; if (typeof v === 'boolean') out[k] = v; }
 return out;
}
export function readGoals(v: unknown): Goal[] {
 return Array.isArray(v) ? v.filter((g): g is Record<string, unknown> => !!g && typeof g === 'object').map(g => ({ title: String(g['title'] ?? ''), target: String(g['target'] ?? ''), deadline: String(g['deadline'] ?? '') })).filter(g => g.title) : [];
}
/** Whole days from today to the goal deadline (negative when overdue). */
export function daysUntil(deadline: string, now: Date): number {
 const [y, m, d] = deadline.split('-').map(Number);
 if (!y || !m || !d) return NaN;
 const end = new Date(y, m - 1, d).getTime(); const start = new Date(now.getFullYear(), now.getMonth(), now.getDate()).getTime();
 return Math.round((end - start) / 86400000);
}
export const CONSENT_VERSION = '2026-11';
export interface Consent { version: string; accepted_at: string; }
