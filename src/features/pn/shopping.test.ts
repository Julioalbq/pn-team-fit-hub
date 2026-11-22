import { describe, it, expect } from 'vitest';
import { buildMarketList, formatAmount, parseQuantity } from './shopping';
import { emptyWeek } from './week';
const week = () => {
 const w = emptyWeek();
 w.mon.text = 'Almoço 12:30\nFrango Grelhado · 150g\nArroz Integral · 120g\nSalada · à vontade\n\nJantar 20:00\nOvos · 2 unidades\nLeite · 300ml';
 w.tue.text = 'Almoço 12:30\nfrango grelhado · 150g\nArroz integral · 1,2kg\n\nJantar 20:00\nOvos · 3 unidades\nLeite · 1 L\nRefeição livre · 1 prato';
 w.wed.text = 'Almoço 12:30\nFrango Grelhado · 900g';
 return w;
};
describe('market list for the weekly diet', () => {
 it('reads grams, kilos, litres and units', () => {
  expect(parseQuantity('150g')).toEqual({ amount: 150, unit: 'g' });
  expect(parseQuantity('1,5kg')).toEqual({ amount: 1500, unit: 'g' });
  expect(parseQuantity('1 L')).toEqual({ amount: 1000, unit: 'ml' });
  expect(parseQuantity('2 unidades')).toEqual({ amount: 2, unit: 'un' });
  expect(parseQuantity('à vontade')).toBeNull();
 });
 it('adds the same ingredient across every day of the week', () => {
  const list = buildMarketList(week());
  const get = (n: string) => list.items.find(i => i.name.toLowerCase() === n);
  expect(get('frango grelhado')?.amount).toBe(1200);
  expect(get('frango grelhado')?.days).toBe(3);
  expect(get('arroz integral')?.amount).toBe(1320);
  expect(get('ovos')?.amount).toBe(5);
  expect(get('leite')?.amount).toBe(1300);
  expect(list.days).toBe(3);
 });
 it('lists "à vontade" items separately and skips free meals', () => {
  const list = buildMarketList(week());
  expect(list.free.map(i => i.name)).toEqual(['Salada']);
  expect(list.items.some(i => /refei/i.test(i.name))).toBe(false);
 });
 it('shows exact amounts in g or kg, ml or L', () => {
  expect(formatAmount(700, 'g')).toBe('700 g');
  expect(formatAmount(1050, 'g')).toBe('1,05 kg');
  expect(formatAmount(1200, 'g')).toBe('1,2 kg');
  expect(formatAmount(2800, 'ml')).toBe('2,8 L');
  expect(formatAmount(14, 'un')).toBe('14 unidades');
  expect(formatAmount(1, 'colher')).toBe('1 colher');
 });
});
