import { describe, it, expect } from 'vitest';
import { ageFrom, validateMetrics, formatHeight, formatWeight } from './body';
const now = new Date(2026, 10, 22);
describe('student body details', () => {
 it('calculates age from the birth date', () => {
  expect(ageFrom('1992-11-22', now)).toBe(34);
  expect(ageFrom('1992-11-23', now)).toBe(33);
 });
 it('accepts realistic values', () => expect(validateMetrics({ birth_date: '1992-05-10', height_cm: 178, weight_kg: 82.5 }, now)).toBeNull());
 it('rejects children under 10 and missing birth dates', () => {
  expect(validateMetrics({ birth_date: '2020-01-01', height_cm: 178, weight_kg: 82 }, now)).not.toBeNull();
  expect(validateMetrics({ birth_date: '', height_cm: 178, weight_kg: 82 }, now)).not.toBeNull();
 });
 it('rejects height outside 100–250 cm and weight outside 25–350 kg', () => {
  expect(validateMetrics({ birth_date: '1992-05-10', height_cm: 1.78, weight_kg: 82 }, now)).not.toBeNull();
  expect(validateMetrics({ birth_date: '1992-05-10', height_cm: 178, weight_kg: 400 }, now)).not.toBeNull();
 });
 it('shows height in metres and weight in kilos', () => { expect(formatHeight(178)).toBe('1,78 m'); expect(formatWeight(82.5)).toBe('82,5 kg'); });
});
