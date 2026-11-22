import { describe, it, expect } from 'vitest';
import { WEEK_DAYS, dayKeyOf, normalizeWeek, parseExercises, parseMeals, nextMeal } from './week';
describe('weekly plans', () => {
 it('runs from Monday to Sunday', () => { expect(WEEK_DAYS.map(d => d.key)).toEqual(['mon','tue','wed','thu','fri','sat','sun']); expect(WEEK_DAYS[0]?.label).toBe('Segunda-feira'); expect(WEEK_DAYS[6]?.label).toBe('Domingo'); });
 it('maps calendar dates to the right weekday', () => { expect(dayKeyOf(new Date(2026, 10, 22))).toBe('sun'); expect(dayKeyOf(new Date(2026, 10, 23))).toBe('mon'); });
 it('keeps an older single plan as Monday', () => { const w = normalizeWeek({ text: 'Supino' }, 'Treino A'); expect(w.mon.text).toBe('Supino'); expect(w.tue.text).toBe(''); });
 it('reads sets, reps and load from a workout line', () => expect(parseExercises('Supino Reto · 4×8–10 · 60kg')[0]).toEqual({ name: 'Supino Reto', sets: 4, reps: '8–10', weight: 60 }));
 it('reads meals with time and portions', () => { const m = parseMeals('Almoço 12:30\nFrango Grelhado · 150g\nSalada à vontade\n\nJantar 20:00\nPeixe 150g'); expect(m.map(x => [x.name, x.time])).toEqual([['Almoço','12:30'],['Jantar','20:00']]); expect(m[0]?.items[1]).toEqual({ name: 'Salada', qty: 'à vontade' }); expect(m[1]?.items[0]).toEqual({ name: 'Peixe', qty: '150g' }); });
 it('focuses the upcoming meal', () => { const m = parseMeals('Café 07:30\n\nAlmoço 12:30\n\nJantar 20:00'); expect(nextMeal(m, new Date(2026, 10, 23, 12, 50))?.name).toBe('Almoço'); expect(nextMeal(m, new Date(2026, 10, 23, 13, 10))?.name).toBe('Jantar'); });
});
