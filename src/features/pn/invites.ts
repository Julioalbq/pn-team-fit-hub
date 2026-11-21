export interface InviteState { accepted_at: string | null; revoked_at: string | null; expires_at: string; }
export type InviteStatus = 'pending' | 'expired' | 'accepted' | 'revoked';
export const INVITE_DAYS = 7;
export function inviteStatus(invite: InviteState, now: Date): InviteStatus {
  if (invite.revoked_at) return 'revoked';
  if (invite.accepted_at) return 'accepted';
  return new Date(invite.expires_at).getTime() <= now.getTime() ? 'expired' : 'pending';
}
/** Pending list: invitations not accepted and not revoked, expired ones included so they can be resent. */
export function isAwaiting(invite: InviteState, now: Date) { const s = inviteStatus(invite, now); return s === 'pending' || s === 'expired'; }
export function renewedExpiry(now: Date) { return new Date(now.getTime() + INVITE_DAYS * 86400000).toISOString(); }
