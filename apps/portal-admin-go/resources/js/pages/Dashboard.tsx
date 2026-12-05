import { Link, usePage } from '@inertiajs/react';
import {
    Activity,
    ArrowRight,
    ArrowUpRight,
    CheckCircle2,
    Clock,
    KeyRound,
    Server,
    ShieldCheck,
    Sparkles,
    TrendingUp,
    UserPlus,
    Users,
} from 'lucide-react';
import { useState } from 'react';
import { Area, AreaChart, Bar, BarChart, CartesianGrid, XAxis } from 'recharts';

import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { Badge } from '@/components/ui/badge';
import { buttonVariants } from '@/components/ui/button';
import {
    Card,
    CardAction,
    CardContent,
    CardDescription,
    CardFooter,
    CardHeader,
    CardTitle,
} from '@/components/ui/card';
import {
    type ChartConfig,
    ChartContainer,
    ChartLegend,
    ChartLegendContent,
    ChartTooltip,
    ChartTooltipContent,
} from '@/components/ui/chart';
import { Progress, ProgressLabel, ProgressValue } from '@/components/ui/progress';
import { Select, SelectContent, SelectGroup, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Separator } from '@/components/ui/separator';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '@/components/ui/tooltip';
import AppLayout from '@/layouts/AppLayout';
import type { User } from '@/types/user';

interface SharedPageProps {
    auth?: {
        user: User | null;
    };
    [key: string]: unknown;
}

const kpiStats = [
    {
        label: 'Total Users',
        value: '1,284',
        trend: '+12.5%',
        detail: '85% of Q4 target (1,500)',
        progress: 85,
        icon: Users,
    },
    {
        label: 'Active Sessions',
        value: '342',
        trend: '+4.2%',
        detail: '68% concurrent capacity',
        progress: 68,
        icon: Activity,
    },
    {
        label: 'Monthly Growth',
        value: '18.1%',
        trend: '+2.4%',
        detail: '96 new signups this month',
        progress: 74,
        icon: TrendingUp,
    },
    {
        label: 'System Uptime',
        value: '99.98%',
        trend: 'Healthy',
        detail: 'All edge & API nodes online',
        progress: 99,
        icon: Server,
    },
];

const chartDataByRange: Record<string, Array<{ period: string; active: number; signups: number }>> = {
    '7d': [
        { period: 'Mon', active: 240, signups: 18 },
        { period: 'Tue', active: 285, signups: 24 },
        { period: 'Wed', active: 310, signups: 29 },
        { period: 'Thu', active: 298, signups: 21 },
        { period: 'Fri', active: 356, signups: 34 },
        { period: 'Sat', active: 274, signups: 19 },
        { period: 'Sun', active: 342, signups: 28 },
    ],
    '30d': [
        { period: 'Wk 1', active: 890, signups: 64 },
        { period: 'Wk 2', active: 1020, signups: 78 },
        { period: 'Wk 3', active: 1150, signups: 85 },
        { period: 'Wk 4', active: 1284, signups: 96 },
    ],
    '90d': [
        { period: 'Oct', active: 940, signups: 72 },
        { period: 'Nov', active: 1120, signups: 88 },
        { period: 'Dec', active: 1284, signups: 96 },
    ],
};

const chartConfig = {
    active: {
        label: 'Active Users',
        color: 'var(--chart-1)',
    },
    signups: {
        label: 'New Signups',
        color: 'var(--chart-2)',
    },
} satisfies ChartConfig;

const recentActivities = [
    {
        id: 1,
        name: 'Alex Morgan',
        initials: 'AM',
        email: 'alex.morgan@acme.dev',
        action: 'Joined workspace',
        status: 'Verified',
        variant: 'default' as const,
        time: '12 mins ago',
        category: 'signup',
    },
    {
        id: 2,
        name: 'Jordan Lee',
        initials: 'JL',
        email: 'jordan.lee@acme.dev',
        action: 'Updated email address',
        status: 'Active',
        variant: 'secondary' as const,
        time: '1 hour ago',
        category: 'update',
    },
    {
        id: 3,
        name: 'Samira Patel',
        initials: 'SP',
        email: 'samira.patel@acme.dev',
        action: 'Completed verification',
        status: 'Verified',
        variant: 'default' as const,
        time: '3 hours ago',
        category: 'signup',
    },
    {
        id: 4,
        name: 'Marcus Chen',
        initials: 'MC',
        email: 'marcus.chen@acme.dev',
        action: 'Rotated API credentials',
        status: 'Security',
        variant: 'outline' as const,
        time: '5 hours ago',
        category: 'update',
    },
    {
        id: 5,
        name: 'Elena Rostova',
        initials: 'ER',
        email: 'elena.rostova@acme.dev',
        action: 'Invited 3 team members',
        status: 'Active',
        variant: 'secondary' as const,
        time: 'Yesterday',
        category: 'signup',
    },
];

const healthMetrics = [
    { label: 'API Rate Quota', value: 42 },
    { label: 'Database Storage', value: 64 },
    { label: 'Workspace Seats', value: 78 },
];

const rangeLabels: Record<string, string> = {
    '7d': 'Last 7 days',
    '30d': 'Last 30 days',
    '90d': 'Last 90 days',
};

export default function Dashboard() {
    const page = usePage<SharedPageProps>();
    const currentUser = page.props.auth?.user ?? null;
    const firstName = currentUser?.name?.trim().split(/\s+/)[0] ?? null;

    const [timeRange, setTimeRange] = useState<string>('7d');
    const activeData = chartDataByRange[timeRange] ?? chartDataByRange['7d'];

    return (
        <AppLayout title="Dashboard">
            <TooltipProvider>
                <div className="flex flex-col gap-6">
                    {/* Hero Welcome Header */}
                    <Card>
                        <CardHeader>
                            <div className="flex flex-wrap items-center gap-2">
                                <Badge variant="secondary">
                                    <Sparkles data-icon="inline-start" />
                                    Workspace Overview
                                </Badge>
                                <Badge variant="outline">
                                    <CheckCircle2 data-icon="inline-start" />
                                    All Systems Operational
                                </Badge>
                            </div>
                            <CardTitle className="mt-2 text-2xl font-semibold tracking-tight">
                                {firstName ? `Welcome back, ${firstName}` : 'Welcome back'}
                            </CardTitle>
                            <CardDescription>
                                Monitor user growth, active sessions, and workspace health from one unified view.
                            </CardDescription>
                            <CardAction className="flex flex-wrap items-center gap-2">
                                <Link href="/users" className={buttonVariants({ variant: 'outline' })}>
                                    Manage Users
                                    <ArrowRight data-icon="inline-end" />
                                </Link>
                                <Link href="/users/create" className={buttonVariants()}>
                                    <UserPlus data-icon="inline-start" />
                                    Add New User
                                </Link>
                            </CardAction>
                        </CardHeader>
                    </Card>

                    {/* KPI Metric Cards */}
                    <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
                        {kpiStats.map((stat) => {
                            const Icon = stat.icon;
                            return (
                                <Card key={stat.label} size="sm">
                                    <CardHeader>
                                        <CardDescription>{stat.label}</CardDescription>
                                        <CardTitle className="text-2xl font-bold tracking-tight tabular-nums">
                                            {stat.value}
                                        </CardTitle>
                                        <CardAction>
                                            <Tooltip>
                                                <TooltipTrigger
                                                    render={
                                                        <div className="flex size-8 items-center justify-center rounded-lg bg-primary/10 text-primary" />
                                                    }
                                                >
                                                    <Icon className="size-4" />
                                                </TooltipTrigger>
                                                <TooltipContent>{stat.label}</TooltipContent>
                                            </Tooltip>
                                        </CardAction>
                                    </CardHeader>
                                    <CardContent className="flex flex-col gap-2">
                                        <div className="flex items-center justify-between gap-2">
                                            <Badge variant="secondary">
                                                <ArrowUpRight data-icon="inline-start" />
                                                {stat.trend}
                                            </Badge>
                                            <span className="text-xs text-muted-foreground tabular-nums">
                                                {stat.progress}%
                                            </span>
                                        </div>
                                        <Progress value={stat.progress} aria-label={`${stat.label} progress`} />
                                    </CardContent>
                                    <CardFooter className="text-xs text-muted-foreground">{stat.detail}</CardFooter>
                                </Card>
                            );
                        })}
                    </div>

                    {/* Interactive Analytics Chart + Workspace Health */}
                    <div className="grid gap-6 lg:grid-cols-3">
                        <Card className="lg:col-span-2">
                            <Tabs defaultValue="overview">
                                <CardHeader>
                                    <div>
                                        <CardTitle>Activity &amp; Growth</CardTitle>
                                        <CardDescription>
                                            Active workspace sessions and new user signups ({rangeLabels[timeRange]})
                                        </CardDescription>
                                    </div>
                                    <CardAction className="flex flex-wrap items-center gap-2">
                                        <TabsList>
                                            <TabsTrigger value="overview">Trend</TabsTrigger>
                                            <TabsTrigger value="signups">Signups</TabsTrigger>
                                        </TabsList>
                                        <Select value={timeRange} onValueChange={(val) => val && setTimeRange(val)}>
                                            <SelectTrigger size="sm" aria-label="Select time range">
                                                <SelectValue placeholder="Range" />
                                            </SelectTrigger>
                                            <SelectContent align="end">
                                                <SelectGroup>
                                                    <SelectItem value="7d">Last 7 days</SelectItem>
                                                    <SelectItem value="30d">Last 30 days</SelectItem>
                                                    <SelectItem value="90d">Last 90 days</SelectItem>
                                                </SelectGroup>
                                            </SelectContent>
                                        </Select>
                                    </CardAction>
                                </CardHeader>

                                <CardContent className="pt-2">
                                    <TabsContent value="overview">
                                        <ChartContainer config={chartConfig} className="h-[260px] w-full">
                                            <AreaChart data={activeData} margin={{ left: 8, right: 8, top: 8 }}>
                                                <defs>
                                                    <linearGradient id="fillActive" x1="0" y1="0" x2="0" y2="1">
                                                        <stop
                                                            offset="5%"
                                                            stopColor="var(--color-active)"
                                                            stopOpacity={0.35}
                                                        />
                                                        <stop
                                                            offset="95%"
                                                            stopColor="var(--color-active)"
                                                            stopOpacity={0.02}
                                                        />
                                                    </linearGradient>
                                                </defs>
                                                <CartesianGrid vertical={false} />
                                                <XAxis
                                                    dataKey="period"
                                                    tickLine={false}
                                                    axisLine={false}
                                                    tickMargin={8}
                                                />
                                                <ChartTooltip content={<ChartTooltipContent indicator="dot" />} />
                                                <ChartLegend content={<ChartLegendContent />} />
                                                <Area
                                                    dataKey="active"
                                                    type="monotone"
                                                    fill="url(#fillActive)"
                                                    stroke="var(--color-active)"
                                                    strokeWidth={2}
                                                />
                                                <Area
                                                    dataKey="signups"
                                                    type="monotone"
                                                    fill="var(--color-signups)"
                                                    fillOpacity={0.15}
                                                    stroke="var(--color-signups)"
                                                    strokeWidth={2}
                                                />
                                            </AreaChart>
                                        </ChartContainer>
                                    </TabsContent>

                                    <TabsContent value="signups">
                                        <ChartContainer config={chartConfig} className="h-[260px] w-full">
                                            <BarChart data={activeData} margin={{ left: 8, right: 8, top: 8 }}>
                                                <CartesianGrid vertical={false} />
                                                <XAxis
                                                    dataKey="period"
                                                    tickLine={false}
                                                    axisLine={false}
                                                    tickMargin={8}
                                                />
                                                <ChartTooltip content={<ChartTooltipContent />} />
                                                <ChartLegend content={<ChartLegendContent />} />
                                                <Bar dataKey="signups" fill="var(--color-signups)" radius={6} />
                                            </BarChart>
                                        </ChartContainer>
                                    </TabsContent>
                                </CardContent>

                                <CardFooter className="justify-between text-xs text-muted-foreground">
                                    <span>Sample metrics shown for layout preview</span>
                                    <Badge variant="outline">Demo Data</Badge>
                                </CardFooter>
                            </Tabs>
                        </Card>

                        {/* Workspace Health & Quick Actions */}
                        <Card>
                            <CardHeader>
                                <CardTitle>Workspace Health</CardTitle>
                                <CardDescription>Resource utilization and quick shortcuts</CardDescription>
                                <CardAction>
                                    <Badge variant="secondary">Live</Badge>
                                </CardAction>
                            </CardHeader>

                            <CardContent className="flex flex-1 flex-col gap-5">
                                <div className="flex flex-col gap-4">
                                    {healthMetrics.map((metric) => (
                                        <Progress key={metric.label} value={metric.value}>
                                            <ProgressLabel>{metric.label}</ProgressLabel>
                                            <ProgressValue />
                                        </Progress>
                                    ))}
                                </div>

                                <Separator />

                                <div className="flex flex-col gap-2">
                                    <span className="text-xs font-medium text-muted-foreground">Quick Actions</span>
                                    <Link
                                        href="/users"
                                        className={buttonVariants({
                                            variant: 'outline',
                                            className: 'w-full justify-between',
                                        })}
                                    >
                                        <span className="flex items-center gap-2">
                                            <Users className="size-4" />
                                            View all users
                                        </span>
                                        <ArrowRight data-icon="inline-end" />
                                    </Link>
                                    <Link
                                        href="/users/create"
                                        className={buttonVariants({
                                            variant: 'outline',
                                            className: 'w-full justify-between',
                                        })}
                                    >
                                        <span className="flex items-center gap-2">
                                            <UserPlus className="size-4" />
                                            Create a new user
                                        </span>
                                        <ArrowRight data-icon="inline-end" />
                                    </Link>
                                    <Link
                                        href="/forgot-password"
                                        className={buttonVariants({
                                            variant: 'outline',
                                            className: 'w-full justify-between',
                                        })}
                                    >
                                        <span className="flex items-center gap-2">
                                            <KeyRound className="size-4" />
                                            Update password
                                        </span>
                                        <ArrowRight data-icon="inline-end" />
                                    </Link>
                                </div>
                            </CardContent>

                            <CardFooter className="text-xs text-muted-foreground">
                                <ShieldCheck className="mr-1.5 size-3.5 text-primary" />
                                Protected by session authentication
                            </CardFooter>
                        </Card>
                    </div>

                    {/* Recent Activity Table */}
                    <Card>
                        <Tabs defaultValue="all">
                            <CardHeader>
                                <div>
                                    <CardTitle>Recent Workspace Activity</CardTitle>
                                    <CardDescription>
                                        Latest user registrations, profile updates, and security events
                                    </CardDescription>
                                </div>
                                <CardAction>
                                    <TabsList>
                                        <TabsTrigger value="all">All Events</TabsTrigger>
                                        <TabsTrigger value="signups">Signups</TabsTrigger>
                                    </TabsList>
                                </CardAction>
                            </CardHeader>

                            <CardContent>
                                <TabsContent value="all">
                                    <ActivityTable items={recentActivities} />
                                </TabsContent>
                                <TabsContent value="signups">
                                    <ActivityTable
                                        items={recentActivities.filter((item) => item.category === 'signup')}
                                    />
                                </TabsContent>
                            </CardContent>

                            <CardFooter className="justify-between text-xs text-muted-foreground">
                                <span className="flex items-center gap-1.5">
                                    <Clock className="size-3.5" />
                                    Updated just now
                                </span>
                                <Link href="/users" className={buttonVariants({ variant: 'link', size: 'sm' })}>
                                    Open User Directory
                                    <ArrowRight data-icon="inline-end" />
                                </Link>
                            </CardFooter>
                        </Tabs>
                    </Card>
                </div>
            </TooltipProvider>
        </AppLayout>
    );
}

function ActivityTable({ items }: { items: typeof recentActivities }) {
    return (
        <Table>
            <TableHeader>
                <TableRow>
                    <TableHead>Member</TableHead>
                    <TableHead>Activity</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead className="text-right">Time</TableHead>
                </TableRow>
            </TableHeader>
            <TableBody>
                {items.map((item) => (
                    <TableRow key={item.id}>
                        <TableCell>
                            <div className="flex items-center gap-3">
                                <Avatar size="sm">
                                    <AvatarFallback>{item.initials}</AvatarFallback>
                                </Avatar>
                                <div className="flex flex-col">
                                    <span className="font-medium">{item.name}</span>
                                    <span className="text-xs text-muted-foreground">{item.email}</span>
                                </div>
                            </div>
                        </TableCell>
                        <TableCell>{item.action}</TableCell>
                        <TableCell>
                            <Badge variant={item.variant}>{item.status}</Badge>
                        </TableCell>
                        <TableCell className="text-right text-muted-foreground">{item.time}</TableCell>
                    </TableRow>
                ))}
            </TableBody>
        </Table>
    );
}
