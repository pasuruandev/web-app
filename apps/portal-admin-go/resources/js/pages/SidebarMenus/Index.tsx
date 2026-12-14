import { Link, router } from '@inertiajs/react';
import {
    ArrowDown,
    ArrowUp,
    Check,
    Copy,
    CornerDownRight,
    GripVertical,
    Menu as MenuIcon,
    Pencil,
    Plus,
    RefreshCw,
    Search,
    Trash2,
    X,
} from 'lucide-react';
import { type DragEvent, type FormEvent, useEffect, useState } from 'react';

import { Button, buttonVariants } from '../../components/ui/button';
import { toastManager } from '../../components/ui/toast';
import AppLayout from '../../layouts/AppLayout';
import { getRoleAccessLabel } from '../../lib/role-access';
import { getSidebarIcon } from '../../lib/sidebar-icons';
import type { SidebarMenu } from '../../types/sidebar-menu';
import type { AccessTypeOption } from '../../types/user';

interface Props {
    menus: SidebarMenu[];
    accessTypes?: AccessTypeOption[];
    filters: {
        search: string;
    };
}

interface MenuCardGroup {
    parent: SidebarMenu;
    children: SidebarMenu[];
}

function buildMenuGroups(items: SidebarMenu[]): { groups: MenuCardGroup[]; orphans: SidebarMenu[] } {
    const topLevel = items.filter((item) => item.parent_id === null);
    const topLevelIDs = new Set(topLevel.map((item) => item.id));
    const childrenByParent = new Map<number, SidebarMenu[]>();
    const orphans: SidebarMenu[] = [];

    for (const item of items) {
        if (item.parent_id === null) continue;
        if (topLevelIDs.has(item.parent_id)) {
            const list = childrenByParent.get(item.parent_id) ?? [];
            list.push(item);
            childrenByParent.set(item.parent_id, list);
        } else {
            orphans.push(item);
        }
    }

    return {
        groups: topLevel.map((parent) => ({
            parent,
            children: childrenByParent.get(parent.id) ?? [],
        })),
        orphans,
    };
}

function sqlString(value: string | null | undefined): string {
    if (value === null || value === undefined || value === '') return 'NULL';
    const escaped = value.replace(/\\/g, '\\\\').replace(/'/g, "''");
    return `'${escaped}'`;
}

function buildMenuInsertSQL(parent: SidebarMenu, children: SidebarMenu[]): string {
    const lines: string[] = [
        `-- Menu: ${parent.label}`,
        'INSERT INTO `sidebar_menus` (`parent_id`, `label`, `route_name`, `href`, `icon`, `group`, `sort_order`, `is_active`, `created_at`, `updated_at`)',
        `VALUES (NULL, ${sqlString(parent.label)}, ${sqlString(parent.route_name)}, ${sqlString(parent.href)}, ${sqlString(parent.icon)}, ${sqlString(parent.group)}, ${parent.sort_order}, ${parent.is_active ? 1 : 0}, NOW(), NOW());`,
        'SET @parent_menu_id = LAST_INSERT_ID();',
    ];

    if (parent.accesses && parent.accesses.length > 0) {
        const accessValues = parent.accesses.map((a) => `(@parent_menu_id, ${a.access_type}, NOW())`).join(', ');
        lines.push(
            `INSERT INTO \`sidebar_menu_accesses\` (\`sidebar_menu_id\`, \`access_type\`, \`created_at\`) VALUES ${accessValues};`,
        );
    }

    for (const child of children) {
        lines.push('');
        lines.push(`-- Submenu: ${child.label}`);
        lines.push(
            'INSERT INTO `sidebar_menus` (`parent_id`, `label`, `route_name`, `href`, `icon`, `group`, `sort_order`, `is_active`, `created_at`, `updated_at`)',
        );
        lines.push(
            `VALUES (@parent_menu_id, ${sqlString(child.label)}, ${sqlString(child.route_name)}, ${sqlString(child.href)}, ${sqlString(child.icon)}, ${sqlString(child.group)}, ${child.sort_order}, ${child.is_active ? 1 : 0}, NOW(), NOW());`,
        );

        if (child.accesses && child.accesses.length > 0) {
            lines.push('SET @child_menu_id = LAST_INSERT_ID();');
            const childAccessValues = child.accesses.map((a) => `(@child_menu_id, ${a.access_type}, NOW())`).join(', ');
            lines.push(
                `INSERT INTO \`sidebar_menu_accesses\` (\`sidebar_menu_id\`, \`access_type\`, \`created_at\`) VALUES ${childAccessValues};`,
            );
        }
    }

    return lines.join('\n');
}

export default function SidebarMenusIndex({ menus, accessTypes, filters }: Props) {
    const [items, setItems] = useState<SidebarMenu[]>(menus);
    const [search, setSearch] = useState(filters.search ?? '');
    const [draggedItem, setDraggedItem] = useState<{ id: number; parentId: number | null } | null>(null);
    const [dragOverId, setDragOverId] = useState<number | null>(null);
    const [reordering, setReordering] = useState(false);
    const [refreshing, setRefreshing] = useState(false);
    const [menuToDelete, setMenuToDelete] = useState<SidebarMenu | null>(null);
    const [deleting, setDeleting] = useState(false);
    const [copiedMenuId, setCopiedMenuId] = useState<number | null>(null);

    useEffect(() => {
        setItems(menus);
    }, [menus]);

    const canReorder = !filters.search && !reordering;
    const { groups, orphans } = buildMenuGroups(items);

    function handleSearch(e: FormEvent) {
        e.preventDefault();
        router.get('/sidebar-menus', search.trim() ? { search: search.trim() } : {}, {
            preserveState: true,
            replace: true,
        });
    }

    function handleClearSearch() {
        setSearch('');
        router.get('/sidebar-menus', {}, { preserveState: true, replace: true });
    }

    function persistSubsetOrder(reorderedSubset: SidebarMenu[]) {
        const subsetIDs = new Set(reorderedSubset.map((item) => item.id));
        const remaining = items.filter((item) => !subsetIDs.has(item.id));
        const nextItems = [...reorderedSubset, ...remaining];

        setItems(nextItems);
        setReordering(true);
        router.post(
            '/sidebar-menus/reorder',
            { ordered_ids: reorderedSubset.map((item) => item.id) },
            {
                preserveScroll: true,
                onFinish: () => setReordering(false),
                onError: () => setItems(menus),
            },
        );
    }

    function handleDragStart(e: DragEvent<HTMLDivElement>, menu: SidebarMenu) {
        if (!canReorder) return;
        e.stopPropagation();
        setDraggedItem({ id: menu.id, parentId: menu.parent_id });
        e.dataTransfer.effectAllowed = 'move';
        e.dataTransfer.setData('text/plain', String(menu.id));
    }

    function handleDragOver(e: DragEvent<HTMLDivElement>, target: SidebarMenu) {
        if (!canReorder || !draggedItem || draggedItem.parentId !== target.parent_id) return;
        e.preventDefault();
        e.stopPropagation();
        e.dataTransfer.dropEffect = 'move';
        if (dragOverId !== target.id) {
            setDragOverId(target.id);
        }
    }

    function handleDrop(e: DragEvent<HTMLDivElement>, target: SidebarMenu, siblings: SidebarMenu[]) {
        e.preventDefault();
        e.stopPropagation();
        if (!canReorder || !draggedItem || draggedItem.parentId !== target.parent_id || draggedItem.id === target.id) {
            setDraggedItem(null);
            setDragOverId(null);
            return;
        }

        const fromIndex = siblings.findIndex((item) => item.id === draggedItem.id);
        const toIndex = siblings.findIndex((item) => item.id === target.id);
        setDraggedItem(null);
        setDragOverId(null);

        if (fromIndex === -1 || toIndex === -1) return;

        const nextSiblings = [...siblings];
        const [moved] = nextSiblings.splice(fromIndex, 1);
        nextSiblings.splice(toIndex, 0, moved);
        persistSubsetOrder(nextSiblings);
    }

    function handleDragEnd() {
        setDraggedItem(null);
        setDragOverId(null);
    }

    function moveSibling(siblings: SidebarMenu[], index: number, direction: -1 | 1) {
        if (!canReorder) return;
        const targetIndex = index + direction;
        if (targetIndex < 0 || targetIndex >= siblings.length) return;

        const nextSiblings = [...siblings];
        const [moved] = nextSiblings.splice(index, 1);
        nextSiblings.splice(targetIndex, 0, moved);
        persistSubsetOrder(nextSiblings);
    }

    function handleRefreshCache() {
        setRefreshing(true);
        router.post(
            '/sidebar-menus/refresh-cache',
            {},
            {
                preserveScroll: true,
                onFinish: () => setRefreshing(false),
            },
        );
    }

    function confirmDelete() {
        if (!menuToDelete) return;
        setDeleting(true);
        router.delete(`/sidebar-menus/${menuToDelete.id}`, {
            onFinish: () => {
                setDeleting(false);
                setMenuToDelete(null);
            },
        });
    }

    const childrenByParentId = new Map(groups.map((g) => [g.parent.id, g.children]));

    async function handleCopySQL(parent: SidebarMenu) {
        const children = childrenByParentId.get(parent.id) ?? [];
        const sql = buildMenuInsertSQL(parent, children);
        try {
            await navigator.clipboard.writeText(sql);
            setCopiedMenuId(parent.id);
            toastManager.add({
                title: 'SQL Copied',
                description: `Query SQL untuk "${parent.label}"${children.length > 0 ? ` (+${children.length} submenu)` : ''} berhasil disalin.`,
                type: 'success',
            });
            window.setTimeout(() => {
                setCopiedMenuId((current) => (current === parent.id ? null : current));
            }, 2000);
        } catch {
            toastManager.add({
                title: 'Copy Failed',
                description: 'Gagal menyalin SQL ke clipboard.',
                type: 'error',
            });
        }
    }

    function renderMenuRow(menu: SidebarMenu, index: number, siblings: SidebarMenu[], isChild = false) {
        const Icon = getSidebarIcon(menu.icon);
        const isDragging = draggedItem?.id === menu.id;
        const isDragOver =
            dragOverId === menu.id &&
            draggedItem !== null &&
            draggedItem.id !== menu.id &&
            draggedItem.parentId === menu.parent_id;

        return (
            <div
                key={menu.id}
                draggable={canReorder}
                onDragStart={(e) => handleDragStart(e, menu)}
                onDragOver={(e) => handleDragOver(e, menu)}
                onDrop={(e) => handleDrop(e, menu, siblings)}
                onDragEnd={handleDragEnd}
                className={`flex flex-col gap-3 rounded-xl border p-4 transition-all sm:flex-row sm:items-center sm:justify-between ${
                    isChild ? 'bg-muted/30' : 'bg-card shadow-xs'
                } ${
                    isDragOver
                        ? 'border-primary ring-2 ring-primary/25'
                        : 'border-border hover:border-border/80 hover:bg-muted/20'
                } ${isDragging ? 'opacity-50' : ''} ${canReorder ? 'cursor-grab active:cursor-grabbing' : ''}`}
            >
                <div className="flex min-w-0 items-center gap-3">
                    <span
                        className={`shrink-0 text-muted-foreground ${
                            canReorder ? 'hover:text-foreground' : 'opacity-30'
                        }`}
                        title={canReorder ? 'Drag to reorder' : 'Clear search to reorder'}
                    >
                        <GripVertical className="size-4.5" />
                    </span>

                    {isChild && <CornerDownRight className="size-4 shrink-0 text-muted-foreground" />}

                    <span
                        className={`flex shrink-0 items-center justify-center rounded-xl bg-primary/10 text-primary ${
                            isChild ? 'size-8' : 'size-10'
                        }`}
                    >
                        <Icon className={isChild ? 'size-4' : 'size-5'} />
                    </span>

                    <div className="min-w-0 flex-1">
                        <div className="flex flex-wrap items-center gap-2">
                            <span className="font-semibold text-foreground">{menu.label}</span>
                            <span className="rounded-md bg-muted px-1.5 py-0.5 font-mono text-[11px] text-muted-foreground">
                                #{index + 1}
                            </span>
                            {menu.parent && isChild === false && (
                                <span className="rounded-md bg-muted px-2 py-0.5 text-xs text-muted-foreground">
                                    Submenu of {menu.parent.label}
                                </span>
                            )}
                            {menu.is_active ? (
                                <span className="inline-flex items-center rounded-full bg-emerald-500/10 px-2 py-0.5 text-[11px] font-medium text-emerald-700 dark:text-emerald-300">
                                    Active
                                </span>
                            ) : (
                                <span className="inline-flex items-center rounded-full bg-muted px-2 py-0.5 text-[11px] font-medium text-muted-foreground">
                                    Inactive
                                </span>
                            )}
                        </div>

                        <div className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-muted-foreground">
                            <span className="font-mono">{menu.route_name || menu.href}</span>
                            <span>&middot;</span>
                            <span className="rounded bg-muted px-1.5 py-0.5 text-[11px] font-medium uppercase">
                                {menu.group}
                            </span>
                            <span>&middot;</span>
                            {menu.accesses && menu.accesses.length > 0 ? (
                                <div className="flex flex-wrap items-center gap-1">
                                    {menu.accesses.map((access) => (
                                        <span
                                            key={access.id}
                                            className="inline-flex items-center rounded-md bg-muted px-1.5 py-0.5 text-[11px] font-medium text-foreground"
                                        >
                                            {getRoleAccessLabel(access.access_type, accessTypes)}
                                        </span>
                                    ))}
                                </div>
                            ) : (
                                <span>No access assigned</span>
                            )}
                        </div>
                    </div>
                </div>

                <div className="flex items-center justify-end gap-1 border-t border-border/60 pt-3 sm:border-t-0 sm:pt-0">
                    {!isChild && menu.parent_id === null && (
                        <Button
                            type="button"
                            variant="ghost"
                            size="icon-sm"
                            onClick={() => handleCopySQL(menu)}
                            title="Copy SQL Query"
                            aria-label={`Copy SQL query for ${menu.label}`}
                        >
                            {copiedMenuId === menu.id ? (
                                <Check className="size-4 text-emerald-600 dark:text-emerald-400" />
                            ) : (
                                <Copy className="size-4" />
                            )}
                        </Button>
                    )}
                    <Button
                        type="button"
                        variant="ghost"
                        size="icon-sm"
                        disabled={!canReorder || index === 0}
                        onClick={() => moveSibling(siblings, index, -1)}
                        title="Move up"
                        aria-label={`Move ${menu.label} up`}
                    >
                        <ArrowUp className="size-4" />
                    </Button>
                    <Button
                        type="button"
                        variant="ghost"
                        size="icon-sm"
                        disabled={!canReorder || index === siblings.length - 1}
                        onClick={() => moveSibling(siblings, index, 1)}
                        title="Move down"
                        aria-label={`Move ${menu.label} down`}
                    >
                        <ArrowDown className="size-4" />
                    </Button>
                    <Link
                        href={`/sidebar-menus/${menu.id}/edit`}
                        className={buttonVariants({
                            variant: 'ghost',
                            size: 'icon-sm',
                        })}
                        title="Edit menu"
                        aria-label={`Edit ${menu.label}`}
                    >
                        <Pencil className="size-4" />
                    </Link>
                    <Button
                        type="button"
                        variant="ghost"
                        size="icon-sm"
                        className="text-destructive hover:bg-destructive/10 hover:text-destructive"
                        onClick={() => setMenuToDelete(menu)}
                        title="Delete menu"
                        aria-label={`Delete ${menu.label}`}
                    >
                        <Trash2 className="size-4" />
                    </Button>
                </div>
            </div>
        );
    }

    const parentList = groups.map((group) => group.parent);

    return (
        <AppLayout title="Sidebar Menus">
            <div className="flex flex-col gap-6">
                {/* Page Header */}
                <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
                    <div>
                        <h2 className="text-xl font-semibold tracking-tight">Sidebar Menus</h2>
                        <p className="mt-1 text-sm text-muted-foreground">
                            Drag and drop cards to reorder top-level menus or submenus, and assign access levels.
                        </p>
                    </div>
                    <div className="flex flex-wrap items-center gap-2">
                        <Button type="button" variant="outline" disabled={refreshing} onClick={handleRefreshCache}>
                            <RefreshCw className={`size-4 ${refreshing ? 'animate-spin' : ''}`} />
                            Refresh Cache
                        </Button>
                        <Link href="/sidebar-menus/create" className={buttonVariants()}>
                            <Plus className="size-4" />
                            Add Menu
                        </Link>
                    </div>
                </div>

                {/* Search Bar */}
                <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
                    <form onSubmit={handleSearch} className="flex flex-wrap items-center gap-2">
                        <div className="relative min-w-64 flex-1 sm:max-w-sm">
                            <Search className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" />
                            <input
                                type="text"
                                value={search}
                                onChange={(e) => setSearch(e.target.value)}
                                placeholder="Search by label or href..."
                                className="h-9 w-full rounded-lg border border-input bg-background pr-8 pl-9 text-sm outline-none focus:border-ring focus:ring-3 focus:ring-ring/30"
                            />
                            {search && (
                                <button
                                    type="button"
                                    onClick={handleClearSearch}
                                    className="absolute top-1/2 right-2.5 -translate-y-1/2 text-muted-foreground hover:text-foreground"
                                    aria-label="Clear search"
                                >
                                    <X className="size-4" />
                                </button>
                            )}
                        </div>
                        <Button type="submit" variant="outline">
                            Search
                        </Button>
                    </form>

                    {filters.search ? (
                        <p className="text-xs text-muted-foreground">Clear search to drag and reorder items.</p>
                    ) : (
                        <p className="text-xs text-muted-foreground">
                            {reordering ? 'Saving new order...' : `${items.length} menu item(s)`}
                        </p>
                    )}
                </div>

                {/* Card-Based Draggable List */}
                {items.length === 0 ? (
                    <div className="flex flex-col items-center justify-center rounded-xl border border-border bg-card px-6 py-14 text-center shadow-xs">
                        <span className="flex size-12 items-center justify-center rounded-full bg-muted text-muted-foreground">
                            <MenuIcon className="size-6" />
                        </span>
                        <h3 className="mt-4 text-base font-semibold">No sidebar menus found</h3>
                        <p className="mt-1 max-w-sm text-sm text-muted-foreground">
                            {filters.search
                                ? `No menus matched "${filters.search}". Try a different search term.`
                                : 'Get started by creating your first sidebar menu item.'}
                        </p>
                        <div className="mt-5 flex items-center gap-2.5">
                            {filters.search && (
                                <Button variant="outline" onClick={handleClearSearch}>
                                    Clear Search
                                </Button>
                            )}
                            <Link href="/sidebar-menus/create" className={buttonVariants()}>
                                <Plus className="size-4" />
                                Add Menu
                            </Link>
                        </div>
                    </div>
                ) : (
                    <div className="flex flex-col gap-3">
                        {groups.map((group, groupIndex) => (
                            <div key={group.parent.id} className="flex flex-col gap-2">
                                {renderMenuRow(group.parent, groupIndex, parentList, false)}
                                {group.children.length > 0 && (
                                    <div className="ml-6 flex flex-col gap-2 border-l-2 border-border/70 pl-4">
                                        {group.children.map((child, childIndex) =>
                                            renderMenuRow(child, childIndex, group.children, true),
                                        )}
                                    </div>
                                )}
                            </div>
                        ))}

                        {orphans.map((orphan, index) => renderMenuRow(orphan, index, orphans, false))}
                    </div>
                )}
            </div>

            {/* Delete Confirmation Modal */}
            {menuToDelete && (
                <div
                    className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-xs"
                    role="dialog"
                    aria-modal="true"
                    aria-labelledby="delete-modal-title"
                >
                    <div className="w-full max-w-md rounded-xl border border-border bg-card p-6 shadow-lg">
                        <h3 id="delete-modal-title" className="text-lg font-semibold">
                            Delete Sidebar Menu
                        </h3>
                        <p className="mt-2 text-sm text-muted-foreground">
                            Are you sure you want to delete{' '}
                            <span className="font-medium text-foreground">{menuToDelete.label}</span>? Any submenus
                            under it will also be removed.
                        </p>
                        <div className="mt-6 flex items-center justify-end gap-2.5">
                            <Button
                                type="button"
                                variant="outline"
                                onClick={() => setMenuToDelete(null)}
                                disabled={deleting}
                            >
                                Cancel
                            </Button>
                            <Button type="button" variant="destructive" onClick={confirmDelete} disabled={deleting}>
                                {deleting ? 'Deleting...' : 'Delete Menu'}
                            </Button>
                        </div>
                    </div>
                </div>
            )}
        </AppLayout>
    );
}
