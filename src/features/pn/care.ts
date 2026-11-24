/** Pain-alert response deadline, medical notice and chat read receipts. */
export const PAIN_RESPONSE_HOURS = 2;
export const MEDICAL_NOTICE = 'Se a dor persistir ou piorar, procure atendimento médico. Esta orientação não substitui uma avaliação médica.';
export const STAFF_PAIN_GUIDANCE = 'Oriente carga, execução, pausa ou substituição do exercício. Não faça diagnósticos: se a dor persistir, encaminhe para avaliação médica.';

export interface PainLike { created_at: string; status: string; seen_at?: string | null; resolved_at?: string | null; }
export function painDeadline(e: PainLike): Date { return new Date(new Date(e.created_at).getTime() + PAIN_RESPONSE_HOURS * 3600000); }
export type PainState = { state: 'waiting'; minutesLeft: number } | { state: 'overdue'; minutesLate: number } | { state: 'answered'; minutes: number; onTime: boolean };
export function painState(e: PainLike, now: Date): PainState {
 const deadline = painDeadline(e).getTime();
 if (e.status !== 'pending') {
  const at = e.resolved_at ? new Date(e.resolved_at).getTime() : now.getTime();
  return { state: 'answered', minutes: Math.max(0, Math.round((at - new Date(e.created_at).getTime()) / 60000)), onTime: at <= deadline };
 }
 const diff = Math.round((deadline - now.getTime()) / 60000);
 return diff >= 0 ? { state: 'waiting', minutesLeft: diff } : { state: 'overdue', minutesLate: -diff };
}
export function duration(min: number) { const h = Math.floor(min / 60); const m = min % 60; return h ? `${h}h${m ? String(m).padStart(2, '0') : ''}` : `${m} min`; }

/** Words that read as a diagnosis; the personal must rephrase before sending. */
const DIAGNOSIS = /\b(tendinite|tendinose|bursite|h[eé]rnia|ruptura|rompeu|rompimento|lesão no|les[aã]o de|estiramento|luxa[cç][aã]o|fratura|condromal[aá]cia|diagn[oó]stico|voc[eê] tem (uma )?(les[aã]o|inflama[cç][aã]o))/i;
export function diagnosisTerm(text: string): string | null { return text.match(DIAGNOSIS)?.[0] ?? null; }
/** Adds the standard medical notice once. */
export function withMedicalNotice(text: string) { return /procure atendimento m[eé]dico/i.test(text) ? text : `${text.trim()}\n\n${MEDICAL_NOTICE}`; }

export interface ReadLike { student_id: string; channel: string; user_id: string; read_at: string; }
/** A message is read once someone else in the channel opened it after it was sent. */
export function isRead(m: { student_id: string; channel: string; sender_id: string; created_at: string }, reads: ReadLike[]) {
 return reads.some(r => r.student_id === m.student_id && r.channel === m.channel && r.user_id !== m.sender_id && r.read_at >= m.created_at);
}
