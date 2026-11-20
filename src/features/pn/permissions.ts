export type Role = 'student' | 'personal' | 'nutritionist' | 'admin';
export type Permission = 'workout.write' | 'pain.resolve' | 'nutrition.write' | 'meal.resolve' | 'team.manage' | 'care.read' | 'chat.send';
const grants: Record<Role, readonly Permission[]> = {
 student: ['care.read', 'chat.send'],
 personal: ['workout.write', 'pain.resolve', 'care.read', 'chat.send'],
 nutritionist: ['nutrition.write', 'meal.resolve', 'care.read', 'chat.send'],
 admin: ['team.manage'],
};
export function can(roles: readonly Role[], permission: Permission) { return roles.some(role => grants[role].includes(permission)); }
export function requiresRetention(lastCheckin: string, now: Date) { return now.getTime() - new Date(lastCheckin).getTime() >= 3 * 86400000; }
export const publicSignupRole: Role = 'student';
export const WATER_STEP_ML = 250;
