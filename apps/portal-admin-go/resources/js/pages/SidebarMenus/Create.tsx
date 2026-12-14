import { Link, useForm } from '@inertiajs/react';
import { ArrowLeft } from 'lucide-react';
import type { FormEvent } from 'react';

import { Button, buttonVariants } from '../../components/ui/button';
import AppLayout from '../../layouts/AppLayout';
import { SIDEBAR_ICON_OPTIONS } from '../../lib/sidebar-icons';
import type { SidebarMenu, SidebarMenuGroup } from '../../types/sidebar-menu';
import type { AccessTypeOption } from '../../types/user';

interface Props {
    parentOptions: SidebarMenu[];
    groups: SidebarMenuGroup[];
    accessTypes: AccessTypeOption[];
}

export default function SidebarMenusCreate({ parentOptions, groups, accessTypes }: Props) {
    const { data, setData, post, processing, errors } = useForm({
        parent_id: null as number | null,
        label: '',
        route_name: '',
        href: '',
        icon: 'layout-dashboard',
        group: groups[0]?.key ?? 'utama',
        sort_order: 0,
        is_active: true,
        access_types: [1] as number[],
    });

    function toggleAccessType(value: number) {
        if (data.access_types.includes(value)) {
            setData(
                'access_types',
                data.access_types.filter((item) => item !== value),
            );
        } else {
            setData('access_types', [...data.access_types, value]);
        }
    }

    function handleSubmit(e: FormEvent) {
        e.preventDefault();
        post('/sidebar-menus');
    }

    return (
        <AppLayout title="Create Sidebar Menu">
            <div className="mx-auto max-w-2xl">
                <div className="mb-6">
                    <Link
                        href="/sidebar-menus"
                        className="inline-flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground"
                    >
                        <ArrowLeft className="size-4" />
                        Back to Sidebar Menus
                    </Link>
                </div>

                <div className="rounded-xl border border-border bg-card p-6 shadow-xs">
                    <div>
                        <h2 className="text-lg font-semibold tracking-tight">New Sidebar Menu</h2>
                        <p className="mt-1 text-sm text-muted-foreground">
                            Add a navigation item and choose which access types can view it.
                        </p>
                    </div>

                    <form onSubmit={handleSubmit} className="mt-6 flex flex-col gap-5">
                        <div className="grid gap-5 sm:grid-cols-2">
                            <div className="flex flex-col gap-1.5">
                                <label htmlFor="label" className="text-sm font-medium">
                                    Label
                                </label>
                                <input
                                    id="label"
                                    type="text"
                                    required
                                    autoFocus
                                    value={data.label}
                                    onChange={(e) => setData('label', e.target.value)}
                                    placeholder="e.g. Reports"
                                    aria-invalid={Boolean(errors.label)}
                                    className="h-9 w-full rounded-lg border border-input bg-background px-3 text-sm outline-none focus:border-ring focus:ring-3 focus:ring-ring/30 aria-invalid:border-destructive aria-invalid:ring-destructive/20"
                                />
                                {errors.label && <p className="text-xs text-destructive">{errors.label}</p>}
                            </div>

                            <div className="flex flex-col gap-1.5">
                                <label htmlFor="route_name" className="text-sm font-medium">
                                    Route Name <span className="font-normal text-muted-foreground">(optional)</span>
                                </label>
                                <input
                                    id="route_name"
                                    type="text"
                                    value={data.route_name}
                                    onChange={(e) => setData('route_name', e.target.value)}
                                    placeholder="e.g. admin.dashboard"
                                    aria-invalid={Boolean(errors.route_name)}
                                    className="h-9 w-full rounded-lg border border-input bg-background px-3 font-mono text-sm outline-none focus:border-ring focus:ring-3 focus:ring-ring/30 aria-invalid:border-destructive aria-invalid:ring-destructive/20"
                                />
                                {errors.route_name && <p className="text-xs text-destructive">{errors.route_name}</p>}
                            </div>
                        </div>

                        <div className="flex flex-col gap-1.5">
                            <label htmlFor="href" className="text-sm font-medium">
                                Href / Path <span className="font-normal text-muted-foreground">(optional)</span>
                            </label>
                            <input
                                id="href"
                                type="text"
                                value={data.href}
                                onChange={(e) => setData('href', e.target.value)}
                                placeholder="e.g. /dashboard (overrides route name if set)"
                                aria-invalid={Boolean(errors.href)}
                                className="h-9 w-full rounded-lg border border-input bg-background px-3 font-mono text-sm outline-none focus:border-ring focus:ring-3 focus:ring-ring/30 aria-invalid:border-destructive aria-invalid:ring-destructive/20"
                            />
                            {errors.href && <p className="text-xs text-destructive">{errors.href}</p>}
                        </div>

                        <div className="grid gap-5 sm:grid-cols-3">
                            <div className="flex flex-col gap-1.5">
                                <label htmlFor="group" className="text-sm font-medium">
                                    Group
                                </label>
                                <select
                                    id="group"
                                    value={data.group}
                                    onChange={(e) => setData('group', e.target.value)}
                                    className="h-9 w-full rounded-lg border border-input bg-background px-3 text-sm outline-none focus:border-ring focus:ring-3 focus:ring-ring/30"
                                >
                                    {groups.length > 0 ? (
                                        groups.map((group) => (
                                            <option key={group.key} value={group.key}>
                                                {group.label}
                                            </option>
                                        ))
                                    ) : (
                                        <option value="utama">Utama</option>
                                    )}
                                </select>
                                {errors.group && <p className="text-xs text-destructive">{errors.group}</p>}
                            </div>

                            <div className="flex flex-col gap-1.5">
                                <label htmlFor="parent_id" className="text-sm font-medium">
                                    Parent Menu <span className="font-normal text-muted-foreground">(optional)</span>
                                </label>
                                <select
                                    id="parent_id"
                                    value={data.parent_id ?? ''}
                                    onChange={(e) =>
                                        setData('parent_id', e.target.value ? Number(e.target.value) : null)
                                    }
                                    className="h-9 w-full rounded-lg border border-input bg-background px-3 text-sm outline-none focus:border-ring focus:ring-3 focus:ring-ring/30"
                                >
                                    <option value="">None (Top-level menu)</option>
                                    {parentOptions.map((option) => (
                                        <option key={option.id} value={option.id}>
                                            {option.label}
                                        </option>
                                    ))}
                                </select>
                                {errors.parent_id && <p className="text-xs text-destructive">{errors.parent_id}</p>}
                            </div>

                            <div className="flex flex-col gap-1.5">
                                <label htmlFor="sort_order" className="text-sm font-medium">
                                    Sort Order
                                </label>
                                <input
                                    id="sort_order"
                                    type="number"
                                    min={0}
                                    value={data.sort_order}
                                    onChange={(e) => setData('sort_order', Number(e.target.value) || 0)}
                                    className="h-9 w-full rounded-lg border border-input bg-background px-3 text-sm outline-none focus:border-ring focus:ring-3 focus:ring-ring/30"
                                />
                                {errors.sort_order && <p className="text-xs text-destructive">{errors.sort_order}</p>}
                            </div>
                        </div>

                        <div className="flex flex-col gap-2">
                            <span className="text-sm font-medium">Icon</span>
                            <div className="grid grid-cols-3 gap-2 sm:grid-cols-4">
                                {SIDEBAR_ICON_OPTIONS.map((option) => {
                                    const Icon = option.icon;
                                    const selected = data.icon === option.value;
                                    return (
                                        <button
                                            key={option.value}
                                            type="button"
                                            onClick={() => setData('icon', option.value)}
                                            className={`flex items-center gap-2 rounded-lg border px-2.5 py-2 text-xs font-medium transition-colors ${
                                                selected
                                                    ? 'border-primary bg-primary/10 text-primary'
                                                    : 'border-border bg-background text-muted-foreground hover:bg-muted/60 hover:text-foreground'
                                            }`}
                                        >
                                            <Icon className="size-4 shrink-0" />
                                            <span className="truncate">{option.label}</span>
                                        </button>
                                    );
                                })}
                            </div>
                            {errors.icon && <p className="text-xs text-destructive">{errors.icon}</p>}
                        </div>

                        <div className="flex flex-col gap-2">
                            <span className="text-sm font-medium">Access Types</span>
                            <div className="grid gap-2 sm:grid-cols-3">
                                {accessTypes.map((option) => (
                                    <label
                                        key={option.value}
                                        className="flex cursor-pointer items-center gap-2.5 rounded-lg border border-border px-3 py-2 text-sm hover:bg-muted/40"
                                    >
                                        <input
                                            type="checkbox"
                                            checked={data.access_types.includes(option.value)}
                                            onChange={() => toggleAccessType(option.value)}
                                            className="size-4 rounded border-input accent-primary"
                                        />
                                        <span className="truncate font-medium">{option.label}</span>
                                    </label>
                                ))}
                            </div>
                        </div>

                        <label className="flex cursor-pointer items-center gap-2.5 text-sm">
                            <input
                                type="checkbox"
                                checked={data.is_active}
                                onChange={(e) => setData('is_active', e.target.checked)}
                                className="size-4 rounded border-input accent-primary"
                            />
                            <span className="font-medium">Active</span>
                            <span className="text-muted-foreground">(visible in sidebar)</span>
                        </label>

                        <div className="flex items-center justify-end gap-2.5 border-t border-border pt-5">
                            <Link href="/sidebar-menus" className={buttonVariants({ variant: 'outline' })}>
                                Cancel
                            </Link>
                            <Button type="submit" disabled={processing}>
                                {processing ? 'Creating...' : 'Create Menu'}
                            </Button>
                        </div>
                    </form>
                </div>
            </div>
        </AppLayout>
    );
}
