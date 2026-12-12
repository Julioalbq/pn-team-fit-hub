import { describe, expect, it } from 'vitest';
import { localWeekFromText, mergeImportedWeek } from './pdf-plan';
import { emptyWeek, type WeekPlan } from './week';

function weekWithMonday(title: string): WeekPlan {
 const week = emptyWeek();
 week.mon = { title, text: 'Supino · 3×10 · 40kg', rest: false };
 return week;
}

describe('PDF prescription import', () => {
 it('replaces all seven days only in replacement mode', () => {
  const current = weekWithMonday('Treino atual');
  const imported = weekWithMonday('Treino do PDF');
  imported.tue = { title: 'Descanso', text: '', rest: true };
  const result = mergeImportedWeek(current, imported, 'replace');
  expect(result.mon.title).toBe('Treino do PDF');
  expect(result.tue.rest).toBe(true);
  expect(result.wed).toEqual({ title: '', text: '', rest: false });
 });
 it('keeps filled days when applying only to empty days', () => {
  const current = weekWithMonday('Treino atual');
  const imported = weekWithMonday('Treino do PDF');
  imported.tue = { title: 'Treino B', text: 'Remada · 4×10 · 35kg', rest: false };
  const result = mergeImportedWeek(current, imported, 'empty');
  expect(result.mon.title).toBe('Treino atual');
  expect(result.tue.title).toBe('Treino B');
 });
 it('maps Portuguese weekday headings and preserves meal portions in the offline demo', () => {
  const result = localWeekFromText('SEGUNDA-FEIRA\nCafé da Manhã 07:30\nOvos · 2 unidades\n\nTERÇA-FEIRA\nAlmoço 12:30\nFrango · 150g', 'nutrition');
  expect(result.mon.text).toContain('Ovos · 2 unidades');
  expect(result.tue.text).toContain('Frango · 150g');
  expect(result.wed.text).toBe('');
 });
 it('recognizes a rest day without duplicating its heading as guidance', () => {
  const result = localWeekFromText('SEGUNDA-FEIRA\nDescanso', 'workout');
  expect(result.mon).toEqual({ title: 'Descanso', text: '', rest: true });
 });
 it('uses Monday when the PDF does not name a weekday', () => {
  const result = localWeekFromText('Treino A\nSupino · 3×10 · 40kg', 'workout');
  expect(result.mon.title).toBe('Treino A');
  expect(result.mon.text).toBe('Supino · 3×10 · 40kg');
 });
});
