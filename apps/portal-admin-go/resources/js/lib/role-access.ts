import type { RoleAccessOption } from '../types/user';

export const ROLE_SUPER_ADMIN = 1;
export const DEFAULT_ROLE_ACCESS = 3;

export const ROLE_ACCESS_OPTIONS: readonly RoleAccessOption[] = [
    { value: 1, label: 'Super Admin' },
    { value: 2, label: 'Event Division' },
    { value: 3, label: 'Publication Division' },
] as const;

export function getRoleAccessLabel(roleAccess: number, options?: readonly RoleAccessOption[]): string {
    const matched =
        options?.find((option) => option.value === roleAccess) ??
        ROLE_ACCESS_OPTIONS.find((option) => option.value === roleAccess);
    return matched ? matched.label : `Role #${roleAccess}`;
}

export function getRoleAccessBadgeClass(roleAccess: number): string {
    switch (roleAccess) {
        case 1:
            return 'bg-purple-500/10 text-purple-700 dark:text-purple-300';
        case 2:
            return 'bg-blue-500/10 text-blue-700 dark:text-blue-300';
        default:
            return 'bg-muted text-muted-foreground';
    }
}
