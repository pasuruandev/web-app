import { Menu as DropdownMenu } from '@base-ui/react/menu';
import { Head, Link, router, usePage } from '@inertiajs/react';
import { cn } from 'cn';
import {
    Check,
    ChevronDown,
    ChevronsUpDown,
    KeyRound,
    LogOut,
    Menu,
    Moon,
    PanelLeftClose,
    PanelLeftOpen,
    Sun,
    X,
} from 'lucide-react';
import { type ReactNode, useEffect, useState } from 'react';

import logoDark from '../../images/logo/logo-dark.svg';
import logoLight from '../../images/logo/logo-light.svg';
import {
    AlertDialog,
    AlertDialogAction,
    AlertDialogCancel,
    AlertDialogContent,
    AlertDialogDescription,
    AlertDialogFooter,
    AlertDialogHeader,
    AlertDialogTitle,
} from '../components/ui/alert-dialog';
import { Toaster, useFlashToast } from '../components/ui/toast';
import { getSidebarIcon } from '../lib/sidebar-icons';
import type { SidebarMenu } from '../types/sidebar-menu';
import type { User } from '../types/user';

interface AppLayoutProps {
    title: string;
    children: ReactNode;
}

interface SharedPageProps {
    name?: string;
    auth?: {
        user: User | null;
    };
    sidebarMenus?: SidebarMenu[];
    [key: string]: unknown;
}

function getInitials(name: string): string {
    return name
        .trim()
        .split(/\s+/)
        .slice(0, 2)
        .map((part) => part[0]?.toUpperCase() ?? '')
        .join('');
}

export default function AppLayout({ title, children }: AppLayoutProps) {
    const page = usePage<SharedPageProps>();
    const appName = typeof page.props.name === 'string' && page.props.name ? page.props.name : 'Admin Panel';
    const currentUser = page.props.auth?.user ?? null;
    const navItems = Array.isArray(page.props.sidebarMenus) ? page.props.sidebarMenus : [];
    const displayUser = currentUser ?? {
        name: 'Workspace Admin',
        email: 'admin@example.com',
    };

    const [sidebarOpen, setSidebarOpen] = useState(false);
    const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
    const [logoutDialogOpen, setLogoutDialogOpen] = useState(false);
    const [openSubmenus, setOpenSubmenus] = useState<Record<number, boolean>>({});
    const [theme, setTheme] = useState<'light' | 'dark'>(() => {
        if (typeof document !== 'undefined' && document.documentElement.classList.contains('dark')) {
            return 'dark';
        }
        return 'light';
    });

    useEffect(() => {
        if (typeof document === 'undefined') return;
        document.documentElement.classList.toggle('dark', theme === 'dark');
        localStorage.setItem('theme', theme);
    }, [theme]);

    useFlashToast();

    return (
        <>
            <Head title={title} />

            <div className="flex min-h-screen bg-muted/40 text-foreground">
                {/* Mobile sidebar backdrop */}
                {sidebarOpen && (
                    <div
                        className="fixed inset-0 z-40 bg-black/45 backdrop-blur-xs lg:hidden"
                        onClick={() => setSidebarOpen(false)}
                    />
                )}

                {/* Floating Collapsible Sidebar */}
                <div
                    className={cn(
                        'fixed inset-y-0 left-0 z-50 flex transition-all duration-300 ease-out lg:sticky lg:top-0 lg:h-screen lg:p-3 lg:pr-0',
                        sidebarOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0',
                    )}
                >
                    <aside
                        className={cn(
                            'flex h-full w-68 flex-col border-r border-sidebar-border/80 bg-sidebar/95 text-sidebar-foreground backdrop-blur-md transition-all duration-300 ease-out',
                            'lg:rounded-2xl lg:border lg:shadow-xl lg:shadow-black/[0.05] dark:lg:shadow-black/30',
                            sidebarCollapsed ? 'lg:w-[76px]' : 'lg:w-64',
                        )}
                    >
                        {/* Brand Header */}
                        <div
                            className={cn(
                                'flex h-16 items-center border-b border-sidebar-border/70 px-4',
                                sidebarCollapsed ? 'lg:justify-center lg:px-2' : 'justify-between',
                            )}
                        >
                            <Link
                                href="/dashboard"
                                className={cn(
                                    'flex items-center gap-3 font-semibold tracking-tight',
                                    sidebarCollapsed && 'lg:justify-center',
                                )}
                                title={appName}
                            >
                                {sidebarCollapsed ? (
                                    <>
                                        <img
                                            src={logoLight}
                                            alt={appName}
                                            className="h-8 w-8 shrink-0 object-cover object-left dark:hidden"
                                        />
                                        <img
                                            src={logoDark}
                                            alt={appName}
                                            className="hidden h-8 w-8 shrink-0 object-cover object-left dark:block"
                                        />
                                    </>
                                ) : (
                                    <>
                                        <img
                                            src={logoLight}
                                            alt={appName}
                                            className="h-8 w-auto max-w-[168px] object-contain dark:hidden"
                                        />
                                        <img
                                            src={logoDark}
                                            alt={appName}
                                            className="hidden h-8 w-auto max-w-[168px] object-contain dark:block"
                                        />
                                    </>
                                )}
                            </Link>

                            {/* Desktop collapse toggle */}
                            {!sidebarCollapsed && (
                                <button
                                    type="button"
                                    onClick={() => setSidebarCollapsed(true)}
                                    className="hidden rounded-lg p-1.5 text-muted-foreground transition-colors hover:bg-sidebar-accent hover:text-sidebar-accent-foreground lg:inline-flex"
                                    title="Collapse sidebar"
                                    aria-label="Collapse sidebar"
                                >
                                    <PanelLeftClose className="size-4" />
                                </button>
                            )}

                            {/* Mobile close button */}
                            <button
                                type="button"
                                onClick={() => setSidebarOpen(false)}
                                className="rounded-lg p-1.5 text-muted-foreground hover:bg-sidebar-accent hover:text-sidebar-accent-foreground lg:hidden"
                                aria-label="Close navigation menu"
                            >
                                <X className="size-5" />
                            </button>
                        </div>

                        {/* Expand button when collapsed on desktop */}
                        {sidebarCollapsed && (
                            <div className="hidden justify-center border-b border-sidebar-border/60 py-2 lg:flex">
                                <button
                                    type="button"
                                    onClick={() => setSidebarCollapsed(false)}
                                    className="rounded-lg p-1.5 text-muted-foreground transition-colors hover:bg-sidebar-accent hover:text-sidebar-accent-foreground"
                                    title="Expand sidebar"
                                    aria-label="Expand sidebar"
                                >
                                    <PanelLeftOpen className="size-4" />
                                </button>
                            </div>
                        )}

                        {/* Navigation */}
                        <nav className="flex flex-1 flex-col gap-1.5 p-3" aria-label="Main Navigation">
                            <p
                                className={cn(
                                    'px-3 py-1 text-[11px] font-semibold tracking-wider text-muted-foreground/80 uppercase',
                                    sidebarCollapsed && 'lg:hidden',
                                )}
                            >
                                Menu
                            </p>
                            {navItems.map((item) => {
                                const hasChildren = Boolean(item.children && item.children.length > 0);
                                const childActive =
                                    item.children?.some((child) =>
                                        page.url.startsWith(child.active_prefix || child.href),
                                    ) ?? false;
                                const prefix = item.active_prefix || item.href;
                                const active =
                                    childActive || (prefix !== '#' && prefix !== '' && page.url.startsWith(prefix));
                                const isOpen = openSubmenus[item.id] ?? childActive;
                                const Icon = getSidebarIcon(item.icon);

                                return (
                                    <div key={item.id} className="flex flex-col gap-1">
                                        {hasChildren ? (
                                            <button
                                                type="button"
                                                aria-expanded={isOpen}
                                                onClick={() => {
                                                    if (sidebarCollapsed) {
                                                        setSidebarCollapsed(false);
                                                        setOpenSubmenus((prev) => ({ ...prev, [item.id]: true }));
                                                        return;
                                                    }
                                                    setOpenSubmenus((prev) => ({ ...prev, [item.id]: !isOpen }));
                                                }}
                                                title={sidebarCollapsed ? item.label : undefined}
                                                className={cn(
                                                    'group relative flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-left text-sm font-medium transition-all duration-200',
                                                    sidebarCollapsed && 'lg:justify-center lg:px-0',
                                                    active
                                                        ? 'bg-gradient-to-r from-primary/18 via-primary/10 to-primary/5 font-semibold text-primary ring-1 ring-primary/20 dark:from-primary/25 dark:via-primary/15 dark:to-primary/5 dark:text-sidebar-primary dark:ring-primary/30'
                                                        : 'text-sidebar-foreground/80 hover:bg-sidebar-accent/90 hover:text-sidebar-accent-foreground dark:text-sidebar-foreground/85',
                                                )}
                                            >
                                                <Icon
                                                    className={cn(
                                                        'size-4.5 shrink-0 transition-transform duration-200',
                                                        !active && 'group-hover:scale-105',
                                                    )}
                                                />
                                                <span
                                                    className={cn('flex-1 truncate', sidebarCollapsed && 'lg:hidden')}
                                                >
                                                    {item.label}
                                                </span>
                                                <ChevronDown
                                                    className={cn(
                                                        'size-4 shrink-0 text-muted-foreground transition-transform duration-200',
                                                        sidebarCollapsed && 'lg:hidden',
                                                        !isOpen && '-rotate-90',
                                                    )}
                                                />
                                            </button>
                                        ) : (
                                            <Link
                                                href={item.href}
                                                onClick={() => setSidebarOpen(false)}
                                                title={sidebarCollapsed ? item.label : undefined}
                                                className={cn(
                                                    'group relative flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-all duration-200',
                                                    sidebarCollapsed && 'lg:justify-center lg:px-0',
                                                    active
                                                        ? 'bg-gradient-to-r from-primary/18 via-primary/10 to-primary/5 font-semibold text-primary ring-1 ring-primary/20 dark:from-primary/25 dark:via-primary/15 dark:to-primary/5 dark:text-sidebar-primary dark:ring-primary/30'
                                                        : 'text-sidebar-foreground/80 hover:bg-sidebar-accent/90 hover:text-sidebar-accent-foreground dark:text-sidebar-foreground/85',
                                                )}
                                            >
                                                <Icon
                                                    className={cn(
                                                        'size-4.5 shrink-0 transition-transform duration-200',
                                                        !active && 'group-hover:scale-105',
                                                    )}
                                                />
                                                <span
                                                    className={cn('flex-1 truncate', sidebarCollapsed && 'lg:hidden')}
                                                >
                                                    {item.label}
                                                </span>
                                            </Link>
                                        )}

                                        {!sidebarCollapsed && hasChildren && (
                                            <div
                                                aria-hidden={!isOpen}
                                                className={cn(
                                                    'grid transition-[grid-template-rows,opacity] duration-250 ease-out',
                                                    isOpen
                                                        ? 'grid-rows-[1fr] opacity-100'
                                                        : 'pointer-events-none grid-rows-[0fr] opacity-0',
                                                )}
                                            >
                                                <div className="overflow-hidden">
                                                    <div
                                                        className={cn(
                                                            'ml-4 flex flex-col gap-1 border-l border-sidebar-border/70 py-0.5 pl-3 transition-transform duration-250 ease-out',
                                                            isOpen ? 'translate-y-0' : '-translate-y-1',
                                                        )}
                                                    >
                                                        {item.children!.map((child) => {
                                                            const childPrefix = child.active_prefix || child.href;
                                                            const isChildActive =
                                                                childPrefix !== '#' &&
                                                                childPrefix !== '' &&
                                                                page.url.startsWith(childPrefix);
                                                            return (
                                                                <Link
                                                                    key={child.id}
                                                                    href={child.href}
                                                                    tabIndex={isOpen ? 0 : -1}
                                                                    onClick={() => setSidebarOpen(false)}
                                                                    className={cn(
                                                                        'flex items-center rounded-lg px-2.5 py-2 text-xs font-medium transition-colors',
                                                                        isChildActive
                                                                            ? 'bg-primary/12 font-semibold text-primary dark:bg-primary/20 dark:text-sidebar-primary'
                                                                            : 'text-sidebar-foreground/75 hover:bg-sidebar-accent/80 hover:text-sidebar-accent-foreground',
                                                                    )}
                                                                >
                                                                    <span className="truncate">{child.label}</span>
                                                                </Link>
                                                            );
                                                        })}
                                                    </div>
                                                </div>
                                            </div>
                                        )}
                                    </div>
                                );
                            })}
                        </nav>

                        {/* User Profile Dropdown */}
                        <div className="border-t border-sidebar-border/70 p-3">
                            <DropdownMenu.Root>
                                <DropdownMenu.Trigger
                                    className={cn(
                                        'flex w-full items-center gap-2.5 rounded-xl border border-sidebar-border/60 bg-muted/50 p-2 text-left transition-all hover:bg-sidebar-accent hover:text-sidebar-accent-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sidebar-ring',
                                        sidebarCollapsed ? 'lg:justify-center lg:p-2' : 'justify-between',
                                    )}
                                    aria-label="User menu"
                                >
                                    <div
                                        className={cn(
                                            'flex min-w-0 items-center gap-2.5',
                                            sidebarCollapsed && 'lg:justify-center',
                                        )}
                                    >
                                        <div className="flex size-8 shrink-0 items-center justify-center rounded-lg bg-gradient-to-br from-primary/20 to-primary/10 text-xs font-bold text-primary ring-1 ring-primary/25">
                                            {getInitials(displayUser.name)}
                                        </div>
                                        <div className={cn('min-w-0', sidebarCollapsed && 'lg:hidden')}>
                                            <p className="truncate text-sm font-semibold text-foreground">
                                                {displayUser.name}
                                            </p>
                                            <p className="truncate text-xs text-muted-foreground">
                                                {displayUser.email}
                                            </p>
                                        </div>
                                    </div>
                                    <ChevronsUpDown
                                        className={cn(
                                            'size-4 shrink-0 text-muted-foreground',
                                            sidebarCollapsed && 'lg:hidden',
                                        )}
                                    />
                                </DropdownMenu.Trigger>

                                <DropdownMenu.Portal>
                                    <DropdownMenu.Positioner
                                        side={sidebarCollapsed ? 'right' : 'top'}
                                        align={sidebarCollapsed ? 'end' : 'start'}
                                        sideOffset={8}
                                        className="z-50"
                                    >
                                        <DropdownMenu.Popup className="w-60 rounded-xl border border-border bg-popover p-1.5 text-popover-foreground shadow-xl ring-1 ring-black/5 outline-none dark:ring-white/10">
                                            <div className="px-2.5 py-2">
                                                <p className="truncate text-sm font-semibold">{displayUser.name}</p>
                                                <p className="truncate text-xs text-muted-foreground">
                                                    {displayUser.email}
                                                </p>
                                            </div>

                                            <DropdownMenu.Separator className="my-1 h-px bg-border" />

                                            <div className="px-2.5 py-1 text-[11px] font-semibold tracking-wider text-muted-foreground uppercase">
                                                Appearance
                                            </div>
                                            <DropdownMenu.Item
                                                onClick={() => setTheme('light')}
                                                className="flex cursor-pointer items-center justify-between rounded-lg px-2.5 py-2 text-sm transition-colors outline-none data-[highlighted]:bg-accent data-[highlighted]:text-accent-foreground"
                                            >
                                                <span className="flex items-center gap-2.5">
                                                    <Sun className="size-4 text-muted-foreground" />
                                                    Light Mode
                                                </span>
                                                {theme === 'light' && <Check className="size-4 text-primary" />}
                                            </DropdownMenu.Item>
                                            <DropdownMenu.Item
                                                onClick={() => setTheme('dark')}
                                                className="flex cursor-pointer items-center justify-between rounded-lg px-2.5 py-2 text-sm transition-colors outline-none data-[highlighted]:bg-accent data-[highlighted]:text-accent-foreground"
                                            >
                                                <span className="flex items-center gap-2.5">
                                                    <Moon className="size-4 text-muted-foreground" />
                                                    Dark Mode
                                                </span>
                                                {theme === 'dark' && <Check className="size-4 text-primary" />}
                                            </DropdownMenu.Item>

                                            {currentUser && (
                                                <>
                                                    <DropdownMenu.Separator className="my-1 h-px bg-border" />

                                                    <DropdownMenu.Item
                                                        onClick={() => {
                                                            setSidebarOpen(false);
                                                            router.visit('/change-password');
                                                        }}
                                                        className="flex cursor-pointer items-center gap-2.5 rounded-lg px-2.5 py-2 text-sm transition-colors outline-none data-[highlighted]:bg-accent data-[highlighted]:text-accent-foreground"
                                                    >
                                                        <KeyRound className="size-4 text-muted-foreground" />
                                                        Change Password
                                                    </DropdownMenu.Item>

                                                    <DropdownMenu.Separator className="my-1 h-px bg-border" />

                                                    <DropdownMenu.Item
                                                        onClick={() => setLogoutDialogOpen(true)}
                                                        className="flex cursor-pointer items-center gap-2.5 rounded-lg px-2.5 py-2 text-sm text-destructive transition-colors outline-none data-[highlighted]:bg-destructive/10 data-[highlighted]:text-destructive"
                                                    >
                                                        <LogOut className="size-4" />
                                                        Sign out
                                                    </DropdownMenu.Item>
                                                </>
                                            )}
                                        </DropdownMenu.Popup>
                                    </DropdownMenu.Positioner>
                                </DropdownMenu.Portal>
                            </DropdownMenu.Root>
                        </div>
                    </aside>
                </div>

                {/* Main content */}
                <main className="min-w-0 flex-1 p-4 sm:p-6 lg:p-8">
                    <div className="mb-4 flex items-center lg:hidden">
                        <button
                            type="button"
                            onClick={() => setSidebarOpen(true)}
                            className="inline-flex items-center gap-2 rounded-xl border border-border bg-background/90 px-3 py-2 text-sm font-medium text-muted-foreground shadow-xs backdrop-blur-xs hover:bg-muted hover:text-foreground"
                            aria-label="Open navigation menu"
                        >
                            <Menu className="size-4.5" />
                            <span>Menu</span>
                        </button>
                    </div>
                    <div className="mx-auto max-w-6xl">{children}</div>
                </main>
            </div>

            <AlertDialog open={logoutDialogOpen} onOpenChange={setLogoutDialogOpen}>
                <AlertDialogContent>
                    <AlertDialogHeader>
                        <AlertDialogTitle>Sign out from your account?</AlertDialogTitle>
                        <AlertDialogDescription>
                            You will need to sign in again to access the admin dashboard.
                        </AlertDialogDescription>
                    </AlertDialogHeader>
                    <AlertDialogFooter>
                        <AlertDialogCancel>Cancel</AlertDialogCancel>
                        <AlertDialogAction
                            variant="destructive"
                            onClick={() => {
                                setLogoutDialogOpen(false);
                                router.post('/logout');
                            }}
                        >
                            Sign out
                        </AlertDialogAction>
                    </AlertDialogFooter>
                </AlertDialogContent>
            </AlertDialog>

            <Toaster />
        </>
    );
}
