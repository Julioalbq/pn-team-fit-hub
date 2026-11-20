import { describe, it, expect } from 'vitest';
import { can, publicSignupRole, requiresRetention, WATER_STEP_ML } from './permissions';
describe('PN TEAM access rules', () => {
 it('public signup never creates a professional', () => expect(publicSignupRole).toBe('student'));
 it('personal prescribes workouts but cannot validate meals or manage invitations', () => { expect(can(['personal'],'workout.write')).toBe(true); expect(can(['personal'],'meal.resolve')).toBe(false); expect(can(['personal'],'team.manage')).toBe(false); });
 it('nutritionist validates meals but cannot resolve pain', () => { expect(can(['nutritionist'],'meal.resolve')).toBe(true); expect(can(['nutritionist'],'pain.resolve')).toBe(false); });
 it('admin manages access without automatic health access', () => { expect(can(['admin'],'team.manage')).toBe(true); expect(can(['admin'],'care.read')).toBe(false); });
 it('flags retention at three days, not before', () => { expect(requiresRetention('2026-11-17T09:00:00Z',new Date('2026-11-20T09:00:00Z'))).toBe(true); expect(requiresRetention('2026-11-17T09:00:01Z',new Date('2026-11-20T09:00:00Z'))).toBe(false); });
 it('adds exactly 250ml per water action', () => expect(WATER_STEP_ML).toBe(250));
});
