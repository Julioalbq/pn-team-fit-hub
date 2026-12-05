import { describe, expect, it } from 'vitest';
import { isLoadOutlier, recentMax, repRange, sessionSummary, suggestTarget, suggestSetTarget, toSetLogs, type SetLog } from './progression';
const s = (weight: number, reps: number, effort: SetLog['effort'], set = 1, session = 'a'): SetLog => ({ exercise: 'Supino', weight, reps, set, effort, session, at: `2026-11-1${session === 'a' ? 0 : 1}T10:00:00Z` });
describe('progressão automática', () => {
 it('cada série usa a própria última carga e esforço', () => {
  const last = [s(70, 12, 'easy', 1), s(60, 10, 'limit', 2)];
  expect(suggestSetTarget({weight:50,reps:'10–12'},last,1)).toMatchObject({weight:73.5,reps:12});
  expect(suggestSetTarget({weight:50,reps:'10–12'},last,2)).toMatchObject({weight:60,reps:10});
 });
 it('sobe 5% de carga quando todas as séries foram fáceis', () => { expect(suggestTarget({ weight: 60, reps: '8–12' }, [s(70, 10, 'easy'), s(70, 10, 'easy', 2)]).weight).toBe(73.5); });
 it('mantém carga e repetições quando alguma série foi no limite', () => { const t = suggestTarget({ weight: 60, reps: '10–12' }, [s(70, 10, 'ideal'), s(70, 10, 'limit', 2)]); expect([t.weight, t.reps]).toEqual([70, 10]); });
 it('com esforço ideal soma 1 repetição até o topo da faixa', () => { const t = suggestTarget({ weight: 60, reps: '10–12' }, [s(70, 11, 'ideal')]); expect([t.weight, t.reps]).toEqual([70, 12]); });
 it('no topo da faixa com esforço ideal sobe 2,5% e volta ao início da faixa', () => { const t = suggestTarget({ weight: 60, reps: '10–12' }, [s(70, 12, 'ideal')]); expect([t.weight, t.reps]).toEqual([72, 10]); });
 it('sem histórico usa a carga do plano', () => { expect(suggestTarget({ weight: 60, reps: '8–10' }, [])).toMatchObject({ weight: 60, reps: 8 }); });
 it('lê faixas de repetições', () => { expect(repRange('10 a 12 reps')).toEqual([10, 12]); expect(repRange('40s')).toBeNull(); });
});
describe('alerta de carga', () => {
 it('avisa acima de 30% do histórico', () => { expect(isLoadOutlier(92, 70)).toBe(true); expect(isLoadOutlier(91, 70)).toBe(false); });
 it('o histórico é a maior carga das sessões anteriores', () => { expect(recentMax([s(70, 10, 'ideal'), s(80, 8, 'ideal', 1, 'b')], 'supino', 'c')).toBe(80); });
});
describe('resumo do treino', () => {
 it('soma o volume e aponta recordes pessoais', () => {
  const logs = [s(70, 10, 'ideal'), s(75, 10, 'ideal', 1, 'b'), s(75, 8, 'ideal', 2, 'b')];
  const r = sessionSummary(logs, 'b');
  expect(r.volume).toBe(1350); expect(r.records).toEqual([{ exercise: 'Supino', weight: 75, previous: 70 }]);
 });
 it('numera as séries de registros antigos pela ordem do dia', () => {
  const ev = (at: string) => ({ kind: 'set', student_id: 'u', created_at: at, content: { exercise: 'Remada', weight: 40, reps: 10 } });
  expect(toSetLogs([ev('2026-11-10T10:00:00Z'), ev('2026-11-10T10:03:00Z')], 'u').map(x => x.set)).toEqual([1, 2]);
 });
});
