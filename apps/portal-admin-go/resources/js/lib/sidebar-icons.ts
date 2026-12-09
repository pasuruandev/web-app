import {
    BarChart3,
    Bell,
    Calendar,
    Circle,
    FileText,
    Folder,
    KeyRound,
    LayoutDashboard,
    type LucideIcon,
    Menu,
    Settings,
    ShieldCheck,
    Tag,
    Users,
    Wrench,
} from 'lucide-react';

export interface SidebarIconOption {
    value: string;
    label: string;
    icon: LucideIcon;
}

export const SIDEBAR_ICON_OPTIONS: SidebarIconOption[] = [
    { value: 'layout-dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { value: 'users', label: 'Users', icon: Users },
    { value: 'calendar', label: 'Event', icon: Calendar },
    { value: 'menu', label: 'Menu', icon: Menu },
    { value: 'settings', label: 'Settings', icon: Settings },
    { value: 'shield-check', label: 'Shield', icon: ShieldCheck },
    { value: 'key-round', label: 'Key', icon: KeyRound },
    { value: 'folder', label: 'Folder', icon: Folder },
    { value: 'file-text', label: 'Document', icon: FileText },
    { value: 'bar-chart-3', label: 'Analytics', icon: BarChart3 },
    { value: 'bell', label: 'Notifications', icon: Bell },
    { value: 'wrench', label: 'Tools', icon: Wrench },
    { value: 'tag', label: 'Category', icon: Tag },
    { value: 'circle', label: 'Circle', icon: Circle },
];

const iconMap: Record<string, LucideIcon> = {
    ...Object.fromEntries(SIDEBAR_ICON_OPTIONS.map((option) => [option.value, option.icon])),
    '_admin._layout.icons.sidebar.dashboard': LayoutDashboard,
    '_admin._layout.icons.sidebar.user': Users,
    '_admin._layout.icons.sidebar.event': Calendar,
    '_admin._layout.icons.sidebar.data_master': Folder,
    '_admin._layout.icons.sidebar.settings': Settings,
};

export function getSidebarIcon(name?: string | null): LucideIcon {
    if (!name) return Circle;
    return iconMap[name] ?? Circle;
}
