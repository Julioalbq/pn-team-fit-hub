import { describe, it, expect } from 'vitest';
import { inviteStatus, isAwaiting, renewedExpiry } from './invites';
const now = new Date('2026-11-21T00:00:00Z');
const base = { accepted_at: null, revoked_at: null, expires_at: '2026-11-25T00:00:00Z' };
describe('team invitations', () => {
  it('a revoked invite leaves the pending list', () => { expect(inviteStatus({ ...base, revoked_at: '2026-11-20T00:00:00Z' }, now)).toBe('revoked'); expect(isAwaiting({ ...base, revoked_at: '2026-11-20T00:00:00Z' }, now)).toBe(false); });
  it('an accepted invite leaves the pending list', () => expect(isAwaiting({ ...base, accepted_at: '2026-11-20T00:00:00Z' }, now)).toBe(false));
  it('an expired invite stays listed so it can be resent', () => { const e = { ...base, expires_at: '2026-11-20T00:00:00Z' }; expect(inviteStatus(e, now)).toBe('expired'); expect(isAwaiting(e, now)).toBe(true); });
  it('resending gives 7 more days from now', () => expect(renewedExpiry(now)).toBe('2026-11-28T00:00:00.000Z'));
});
