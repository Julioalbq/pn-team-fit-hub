import { describe, expect, it } from 'vitest';
import { planItem, substitutesFor, itemMacros } from './foods';
import { blankLog, dayAdherence, eatenMacros, statusOf, weekAdherence } from './nutrition';
import { emptyWeek, parseMeals } from './week';
const week = emptyWeek();
week.mon = { title: '', rest: false, text: 'Almoço 12:30\nFrango Grelhado · 150g\nArroz Integral · 120g\n\nJantar 20:00\nOvos · 2 unidades' };
const lunch = parseMeals(week.mon.text)[0];
const dinner = parseMeals(week.mon.text)[1];
if (!lunch || !dinner) throw new Error('Faltam refeições do teste');
describe('calorias e macros a partir dos itens', () => {
 it('150 g de frango grelhado dão 239 kcal e 48 g de proteína', () => { expect(planItem('Frango Grelhado', '150g').macros).toMatchObject({ kcal: 239, p: 48 }); });
 it('itens em unidades usam o peso da unidade', () => { expect(planItem('Ovos', '2 unidades').macros?.kcal).toBe(143); });
 it('itens à vontade não entram na conta', () => { expect(planItem('Salada', 'à vontade').macros).toBeNull(); });
 it('só soma o que foi marcado como comido, na quantidade ajustada', () => {
  const log = blankLog('u', '2026-11-23', lunch);
  const item = log.items[0]; if (!item) throw new Error('Falta item');
  log.items[0] = { ...item, eaten: true, amount: 200 };
  expect(eatenMacros(log)).toEqual(itemMacros('Frango Grelhado', 200, 'g'));
 });
});
describe('substituições equivalentes', () => {
 it('proteínas trocam pela mesma quantidade de proteína', () => {
  const peixe = substitutesFor('Frango Grelhado', 150, 'g').find(s => s.food.key === 'peixe');
  expect(peixe?.grams).toBe(185); expect(peixe?.basis).toBe('proteína');
 });
 it('carboidratos trocam pelas mesmas calorias', () => { expect(substitutesFor('Arroz Integral', 120, 'g').find(s => s.food.key === 'batata-doce')?.grams).toBe(195); });
});
describe('aderência', () => {
 it('status segue os itens marcados', () => { expect(statusOf([{ name: 'a', planned: '', amount: 1, unit: 'g', eaten: true }, { name: 'b', planned: '', amount: 1, unit: 'g', eaten: false }])).toBe('partial'); });
 it('refeição pulada conta zero e parcial conta a fração dos itens', () => {
  const l = blankLog('u', '2026-11-23', lunch); const first = l.items[0]; if (!first) throw new Error('Falta item'); first.eaten = true; l.status = 'partial';
  const d = { ...blankLog('u', '2026-11-23', dinner), status: 'skipped' as const, reason: 'Sem fome' };
  expect(dayAdherence(week, new Date(2026, 10, 23), [l, d])).toBe(25);
 });
 it('dias futuros não entram na média da semana', () => {
  const l = blankLog('u', '2026-11-23', lunch); l.items.forEach(x => (x.eaten = true));
  const r = weekAdherence(week, new Date(2026, 10, 23, 21), [l]);
  expect(r.days[1]).toBeNull(); expect(r.average).toBe(50);
 });
});
