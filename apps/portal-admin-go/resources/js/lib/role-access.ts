import type { RoleAccessOption } from '../types/user';

export const DEFAULT_ROLE_ACCESS = 3;

const FALLBACK_ROLE_LABELS: Record<number, string> = {
    1: 'Super Admin',
    2: 'Admin',
    3: 'User',
};

export function getRoleAccessLabel(roleAccess: number, options?: RoleAccessOption[]): string {
    const matched = options?.find((option) => option.value === roleAccess);
    if (matched) return matched.label;
    return FALLBACK_ROLE_LABELS[roleAccess] ?? `Role #${roleAccess}`;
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
