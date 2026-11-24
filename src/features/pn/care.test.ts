import { describe, expect, it } from 'vitest';
import { diagnosisTerm, isRead, painState, withMedicalNotice } from './care';
const at = '2026-11-23T10:00:00.000Z';
describe('prazo de resposta da dor (2 horas)', () => {
 it('pendente com 30 minutos restantes', () => { expect(painState({ created_at: at, status: 'pending' }, new Date('2026-11-23T11:30:00Z'))).toEqual({ state: 'waiting', minutesLeft: 30 }); });
 it('passou de 2 horas sem resposta fica atrasado', () => { expect(painState({ created_at: at, status: 'pending' }, new Date('2026-11-23T12:20:00Z'))).toEqual({ state: 'overdue', minutesLate: 20 }); });
 it('respondido em 45 minutos está dentro do prazo', () => { expect(painState({ created_at: at, status: 'resolved', resolved_at: '2026-11-23T10:45:00Z' }, new Date())).toEqual({ state: 'answered', minutes: 45, onTime: true }); });
});
describe('personal não diagnostica', () => {
 it('bloqueia termos de diagnóstico', () => { expect(diagnosisTerm('Parece tendinite, descanse')).toBe('tendinite'); });
 it('aceita orientação de carga', () => { expect(diagnosisTerm('Reduza 2kg e mantenha a escápula retraída')).toBeNull(); });
 it('aviso médico é adicionado uma única vez', () => { const t = withMedicalNotice('Pare o exercício.'); expect(withMedicalNotice(t)).toBe(t); expect(t).toContain('procure atendimento médico'); });
});
describe('confirmação de leitura', () => {
 const m = { student_id: 's', channel: 'personal', sender_id: 's', created_at: at };
 it('lida quando outra pessoa abriu o canal depois do envio', () => { expect(isRead(m, [{ student_id: 's', channel: 'personal', user_id: 'p', read_at: '2026-11-23T10:05:00Z' }])).toBe(true); });
 it('a própria leitura não conta', () => { expect(isRead(m, [{ student_id: 's', channel: 'personal', user_id: 's', read_at: '2026-11-23T10:05:00Z' }])).toBe(false); });
});
