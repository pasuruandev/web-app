import { Link, usePage } from '@inertiajs/react';
import {
    ArrowRight,
    Award,
    Calendar,
    CalendarCheck2,
    CalendarPlus,
    CheckCircle2,
    Clock,
    Globe,
    MapPin,
    Sparkles,
    UserCheck,
    Users,
} from 'lucide-react';
import { useState } from 'react';
import { Area, AreaChart, Bar, BarChart, CartesianGrid, XAxis } from 'recharts';

import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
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
import { ROLE_SUPER_ADMIN, getRoleAccessLabel } from '@/lib/role-access';
import type { DashboardKPI, DashboardProps } from '@/types/dashboard';
import { type EventItem, formatEventDate, formatEventTime } from '@/types/event';
import type { Member } from '@/types/member';
import type { User } from '@/types/user';

interface SharedPageProps {
    auth?: {
        user: User | null;
    };
    [key: string]: unknown;
}

const memberChartConfig = {
    members: {
        label: 'Member Baru',
        color: 'var(--chart-1)',
    },
    onboarded: {
        label: 'Sudah Onboard',
        color: 'var(--chart-2)',
    },
} satisfies ChartConfig;

const categoryChartConfig = {
    upcoming: {
        label: 'Mendatang',
        color: 'var(--chart-1)',
    },
    completed: {
        label: 'Selesai',
        color: 'var(--chart-2)',
    },
} satisfies ChartConfig;

const rangeLabels: Record<string, string> = {
    '7d': '7 hari terakhir',
    '30d': '30 hari terakhir',
    '90d': '3 bulan terakhir',
};

function calcPercent(part: number, total: number): number {
    if (total <= 0) return 0;
    return Math.min(100, Math.round((part / total) * 100));
}

function formatNumber(val: number): string {
    return new Intl.NumberFormat('id-ID').format(val);
}

function formatJoinedDate(iso: string): string {
    const d = new Date(iso);
    if (Number.isNaN(d.getTime())) return iso;
    return new Intl.DateTimeFormat('id-ID', {
        day: 'numeric',
        month: 'short',
        year: 'numeric',
    }).format(d);
}

function formatRupiah(fee: number | null): string {
    if (fee === null || fee === undefined) return 'TBA';
    if (fee === 0) return 'Gratis';
    return new Intl.NumberFormat('id-ID', {
        style: 'currency',
        currency: 'IDR',
        maximumFractionDigits: 0,
    }).format(fee);
}

function getInitials(name: string): string {
    return name
        .split(' ')
        .filter(Boolean)
        .slice(0, 2)
        .map((part) => part[0]?.toUpperCase() ?? '')
        .join('');
}

const EMPTY_KPI: DashboardKPI = {
    total_members: 0,
    onboarded_members: 0,
    verified_members: 0,
    total_mentors: 0,
    new_members_30d: 0,
    total_events: 0,
    upcoming_events: 0,
    completed_events: 0,
    online_events: 0,
    offline_events: 0,
    total_speakers: 0,
};

export default function Dashboard({
    isSuperAdmin: isSuperAdminProp,
    kpi = EMPTY_KPI,
    memberGrowth = {},
    eventCategories = [],
    topRegencies = [],
    topOccupations = [],
    upcomingEvents = [],
    recentEvents = [],
    recentMembers = [],
    generatedAt = '',
}: DashboardProps) {
    const page = usePage<SharedPageProps>();
    const currentUser = page.props.auth?.user ?? null;
    const firstName = currentUser?.name?.trim().split(/\s+/)[0] ?? null;
    const isSuperAdmin = isSuperAdminProp ?? currentUser?.role_access === ROLE_SUPER_ADMIN;

    const [timeRange, setTimeRange] = useState<string>('30d');

    if (!isSuperAdmin) {
        const roleLabel = currentUser ? getRoleAccessLabel(currentUser.role_access) : null;
        return (
            <AppLayout title="Dashboard">
                <Card>
                    <CardHeader>
                        {roleLabel && (
                            <div className="flex flex-wrap items-center gap-2">
                                <Badge variant="secondary">
                                    <Sparkles data-icon="inline-start" />
                                    {roleLabel}
                                </Badge>
                            </div>
                        )}
                        <CardTitle className="mt-2 text-2xl font-semibold tracking-tight">
                            {firstName ? `Selamat datang kembali, ${firstName}` : 'Selamat datang kembali'}
                        </CardTitle>
                        <CardDescription>
                            Silakan gunakan menu di sidebar untuk mengakses fitur sesuai hak akses Anda.
                        </CardDescription>
                    </CardHeader>
                </Card>
            </AppLayout>
        );
    }

    const activeGrowthData = memberGrowth[timeRange] ?? memberGrowth['30d'] ?? [];

    const onboardPct = calcPercent(kpi.onboarded_members, kpi.total_members);
    const verifiedPct = calcPercent(kpi.verified_members, kpi.total_members);
    const mentorPct = calcPercent(kpi.total_mentors, kpi.total_members);
    const upcomingPct = calcPercent(kpi.upcoming_events, kpi.total_events);
    const onlinePct = calcPercent(kpi.online_events, kpi.total_events);

    const nextEvent = upcomingEvents[0] ?? null;

    const kpiCards = [
        {
            label: 'Total Member',
            value: formatNumber(kpi.total_members),
            badge: `+${formatNumber(kpi.new_members_30d)} (30h)`,
            progress: onboardPct,
            progressLabel: `${onboardPct}% onboarded`,
            detail: `${formatNumber(kpi.onboarded_members)} onboarded · ${formatNumber(kpi.verified_members)} terverifikasi`,
            icon: Users,
        },
        {
            label: 'Mentor Aktif',
            value: formatNumber(kpi.total_mentors),
            badge: `${mentorPct}% member`,
            progress: mentorPct,
            progressLabel: `${mentorPct}%`,
            detail: `${formatNumber(kpi.total_speakers)} penugasan pemateri event`,
            icon: Award,
        },
        {
            label: 'Total Event',
            value: formatNumber(kpi.total_events),
            badge: `${formatNumber(kpi.completed_events)} selesai`,
            progress: upcomingPct,
            progressLabel: `${upcomingPct}% mendatang`,
            detail: `${formatNumber(kpi.online_events)} online · ${formatNumber(kpi.offline_events)} offline`,
            icon: Calendar,
        },
        {
            label: 'Event Mendatang',
            value: formatNumber(kpi.upcoming_events),
            badge: kpi.upcoming_events > 0 ? 'Terjadwal' : 'Belum ada',
            progress: upcomingPct,
            progressLabel: `${formatNumber(kpi.upcoming_events)}/${formatNumber(kpi.total_events)}`,
            detail: nextEvent ? `Terdekat: ${nextEvent.title}` : 'Belum ada event mendatang',
            icon: CalendarCheck2,
        },
    ];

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
                                    Ringkasan Komunitas
                                </Badge>
                                <Badge variant="outline">
                                    <CheckCircle2 data-icon="inline-start" />
                                    Data Realtime
                                </Badge>
                            </div>
                            <CardTitle className="mt-2 text-2xl font-semibold tracking-tight">
                                {firstName ? `Selamat datang kembali, ${firstName}` : 'Selamat datang kembali'}
                            </CardTitle>
                            <CardDescription>
                                Pantau pertumbuhan member, distribusi profil, dan jadwal event Pasuruan Dev dari satu
                                tampilan.
                            </CardDescription>
                            <CardAction className="flex flex-wrap items-center gap-2">
                                <Link href="/members" className={buttonVariants({ variant: 'outline' })}>
                                    <Users data-icon="inline-start" />
                                    Kelola Member
                                </Link>
                                <Link href="/events/create" className={buttonVariants()}>
                                    <CalendarPlus data-icon="inline-start" />
                                    Tambah Event
                                </Link>
                            </CardAction>
                        </CardHeader>
                    </Card>

                    {/* KPI Metric Cards */}
                    <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
                        {kpiCards.map((stat) => {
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
                                            <Badge variant="secondary">{stat.badge}</Badge>
                                            <span className="text-xs text-muted-foreground tabular-nums">
                                                {stat.progressLabel}
                                            </span>
                                        </div>
                                        <Progress value={stat.progress} aria-label={`${stat.label} progress`} />
                                    </CardContent>
                                    <CardFooter className="truncate text-xs text-muted-foreground">
                                        {stat.detail}
                                    </CardFooter>
                                </Card>
                            );
                        })}
                    </div>

                    {/* Interactive Analytics Chart + Community Breakdown */}
                    <div className="grid gap-6 lg:grid-cols-3">
                        <Card className="lg:col-span-2">
                            <Tabs defaultValue="growth">
                                <CardHeader>
                                    <div>
                                        <CardTitle>Analitik Member &amp; Event</CardTitle>
                                        <CardDescription>
                                            Pendaftaran member ({rangeLabels[timeRange]}) dan sebaran kategori event
                                        </CardDescription>
                                    </div>
                                    <CardAction className="flex flex-wrap items-center gap-2">
                                        <TabsList>
                                            <TabsTrigger value="growth">Member</TabsTrigger>
                                            <TabsTrigger value="categories">Kategori Event</TabsTrigger>
                                        </TabsList>
                                        <Select value={timeRange} onValueChange={(val) => val && setTimeRange(val)}>
                                            <SelectTrigger size="sm" aria-label="Pilih rentang waktu">
                                                <SelectValue placeholder="Rentang" />
                                            </SelectTrigger>
                                            <SelectContent align="end">
                                                <SelectGroup>
                                                    <SelectItem value="7d">7 hari</SelectItem>
                                                    <SelectItem value="30d">30 hari</SelectItem>
                                                    <SelectItem value="90d">3 bulan</SelectItem>
                                                </SelectGroup>
                                            </SelectContent>
                                        </Select>
                                    </CardAction>
                                </CardHeader>

                                <CardContent className="pt-2">
                                    <TabsContent value="growth">
                                        <ChartContainer config={memberChartConfig} className="h-[260px] w-full">
                                            <AreaChart data={activeGrowthData} margin={{ left: 8, right: 8, top: 8 }}>
                                                <defs>
                                                    <linearGradient id="fillMembers" x1="0" y1="0" x2="0" y2="1">
                                                        <stop
                                                            offset="5%"
                                                            stopColor="var(--color-members)"
                                                            stopOpacity={0.35}
                                                        />
                                                        <stop
                                                            offset="95%"
                                                            stopColor="var(--color-members)"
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
                                                    dataKey="members"
                                                    type="monotone"
                                                    fill="url(#fillMembers)"
                                                    stroke="var(--color-members)"
                                                    strokeWidth={2}
                                                />
                                                <Area
                                                    dataKey="onboarded"
                                                    type="monotone"
                                                    fill="var(--color-onboarded)"
                                                    fillOpacity={0.15}
                                                    stroke="var(--color-onboarded)"
                                                    strokeWidth={2}
                                                />
                                            </AreaChart>
                                        </ChartContainer>
                                    </TabsContent>

                                    <TabsContent value="categories">
                                        <ChartContainer config={categoryChartConfig} className="h-[260px] w-full">
                                            <BarChart data={eventCategories} margin={{ left: 8, right: 8, top: 8 }}>
                                                <CartesianGrid vertical={false} />
                                                <XAxis
                                                    dataKey="category"
                                                    tickLine={false}
                                                    axisLine={false}
                                                    tickMargin={8}
                                                    tickFormatter={(val: string) =>
                                                        val.length > 12 ? `${val.slice(0, 12)}…` : val
                                                    }
                                                />
                                                <ChartTooltip content={<ChartTooltipContent />} />
                                                <ChartLegend content={<ChartLegendContent />} />
                                                <Bar
                                                    dataKey="upcoming"
                                                    stackId="a"
                                                    fill="var(--color-upcoming)"
                                                    radius={[0, 0, 4, 4]}
                                                />
                                                <Bar
                                                    dataKey="completed"
                                                    stackId="a"
                                                    fill="var(--color-completed)"
                                                    radius={[4, 4, 0, 0]}
                                                />
                                            </BarChart>
                                        </ChartContainer>
                                    </TabsContent>
                                </CardContent>

                                <CardFooter className="justify-between text-xs text-muted-foreground">
                                    <span>Diperbarui langsung dari database Pasuruan Dev</span>
                                    <Badge variant="outline">Live Data</Badge>
                                </CardFooter>
                            </Tabs>
                        </Card>

                        {/* Community Breakdown & Quick Actions */}
                        <Card>
                            <CardHeader>
                                <CardTitle>Profil Komunitas</CardTitle>
                                <CardDescription>Rasio kelengkapan &amp; distribusi member</CardDescription>
                                <CardAction>
                                    <Badge variant="secondary">Live</Badge>
                                </CardAction>
                            </CardHeader>

                            <CardContent className="flex flex-1 flex-col gap-4">
                                <div className="flex flex-col gap-3">
                                    <Progress value={onboardPct}>
                                        <ProgressLabel>Onboarding Member</ProgressLabel>
                                        <ProgressValue />
                                    </Progress>
                                    <Progress value={verifiedPct}>
                                        <ProgressLabel>Email Terverifikasi</ProgressLabel>
                                        <ProgressValue />
                                    </Progress>
                                    <Progress value={onlinePct}>
                                        <ProgressLabel>Event Online</ProgressLabel>
                                        <ProgressValue />
                                    </Progress>
                                </div>

                                <Separator />

                                <Tabs defaultValue="regencies" className="w-full">
                                    <TabsList className="w-full">
                                        <TabsTrigger value="regencies" className="flex-1">
                                            Domisili
                                        </TabsTrigger>
                                        <TabsTrigger value="occupations" className="flex-1">
                                            Profesi
                                        </TabsTrigger>
                                    </TabsList>
                                    <TabsContent value="regencies" className="mt-3 flex flex-col gap-2">
                                        {topRegencies.length === 0 ? (
                                            <p className="text-xs text-muted-foreground">
                                                Belum ada data domisili member.
                                            </p>
                                        ) : (
                                            topRegencies.map((item) => (
                                                <div
                                                    key={item.name}
                                                    className="flex items-center justify-between gap-2 text-sm"
                                                >
                                                    <span className="truncate text-muted-foreground">{item.name}</span>
                                                    <Badge variant="outline" className="tabular-nums">
                                                        {item.count}
                                                    </Badge>
                                                </div>
                                            ))
                                        )}
                                    </TabsContent>
                                    <TabsContent value="occupations" className="mt-3 flex flex-col gap-2">
                                        {topOccupations.length === 0 ? (
                                            <p className="text-xs text-muted-foreground">
                                                Belum ada data profesi member.
                                            </p>
                                        ) : (
                                            topOccupations.map((item) => (
                                                <div
                                                    key={item.name}
                                                    className="flex items-center justify-between gap-2 text-sm"
                                                >
                                                    <span className="truncate text-muted-foreground">{item.name}</span>
                                                    <Badge variant="outline" className="tabular-nums">
                                                        {item.count}
                                                    </Badge>
                                                </div>
                                            ))
                                        )}
                                    </TabsContent>
                                </Tabs>

                                <Separator />

                                <div className="flex flex-col gap-2">
                                    <span className="text-xs font-medium text-muted-foreground">Aksi Cepat</span>
                                    <Link
                                        href="/members"
                                        className={buttonVariants({
                                            variant: 'outline',
                                            className: 'w-full justify-between',
                                        })}
                                    >
                                        <span className="flex items-center gap-2">
                                            <UserCheck className="size-4" />
                                            Direktori Member
                                        </span>
                                        <ArrowRight data-icon="inline-end" />
                                    </Link>
                                    <Link
                                        href="/events"
                                        className={buttonVariants({
                                            variant: 'outline',
                                            className: 'w-full justify-between',
                                        })}
                                    >
                                        <span className="flex items-center gap-2">
                                            <Calendar className="size-4" />
                                            Manajemen Event
                                        </span>
                                        <ArrowRight data-icon="inline-end" />
                                    </Link>
                                </div>
                            </CardContent>
                        </Card>
                    </div>

                    {/* Events & Recent Members */}
                    <div className="grid gap-6 xl:grid-cols-5">
                        {/* Events Card */}
                        <Card className="xl:col-span-2">
                            <Tabs defaultValue="upcoming">
                                <CardHeader>
                                    <div>
                                        <CardTitle>Agenda Event</CardTitle>
                                        <CardDescription>Jadwal mendatang &amp; riwayat terbaru</CardDescription>
                                    </div>
                                    <CardAction>
                                        <TabsList>
                                            <TabsTrigger value="upcoming">Mendatang</TabsTrigger>
                                            <TabsTrigger value="recent">Terbaru</TabsTrigger>
                                        </TabsList>
                                    </CardAction>
                                </CardHeader>

                                <CardContent>
                                    <TabsContent value="upcoming">
                                        <EventList
                                            items={upcomingEvents}
                                            emptyText="Belum ada event mendatang yang terjadwal."
                                        />
                                    </TabsContent>
                                    <TabsContent value="recent">
                                        <EventList items={recentEvents} emptyText="Belum ada event yang dibuat." />
                                    </TabsContent>
                                </CardContent>

                                <CardFooter className="justify-between text-xs text-muted-foreground">
                                    <span>{formatNumber(kpi.total_events)} total event</span>
                                    <Link href="/events" className={buttonVariants({ variant: 'link', size: 'sm' })}>
                                        Kelola Event
                                        <ArrowRight data-icon="inline-end" />
                                    </Link>
                                </CardFooter>
                            </Tabs>
                        </Card>

                        {/* Recent Members Table */}
                        <Card className="xl:col-span-3">
                            <Tabs defaultValue="all">
                                <CardHeader>
                                    <div>
                                        <CardTitle>Member Terbaru</CardTitle>
                                        <CardDescription>Pendaftar terbaru dan status profil komunitas</CardDescription>
                                    </div>
                                    <CardAction>
                                        <TabsList>
                                            <TabsTrigger value="all">Semua</TabsTrigger>
                                            <TabsTrigger value="mentor">Mentor</TabsTrigger>
                                            <TabsTrigger value="pending">Belum Onboard</TabsTrigger>
                                        </TabsList>
                                    </CardAction>
                                </CardHeader>

                                <CardContent>
                                    <TabsContent value="all">
                                        <MemberTable items={recentMembers} />
                                    </TabsContent>
                                    <TabsContent value="mentor">
                                        <MemberTable items={recentMembers.filter((m) => m.is_mentor)} />
                                    </TabsContent>
                                    <TabsContent value="pending">
                                        <MemberTable items={recentMembers.filter((m) => !m.is_onboard)} />
                                    </TabsContent>
                                </CardContent>

                                <CardFooter className="justify-between text-xs text-muted-foreground">
                                    <span className="flex items-center gap-1.5">
                                        <Clock className="size-3.5" />
                                        Diperbarui {formatJoinedDate(generatedAt)}
                                    </span>
                                    <Link href="/members" className={buttonVariants({ variant: 'link', size: 'sm' })}>
                                        Buka Direktori Member
                                        <ArrowRight data-icon="inline-end" />
                                    </Link>
                                </CardFooter>
                            </Tabs>
                        </Card>
                    </div>
                </div>
            </TooltipProvider>
        </AppLayout>
    );
}

function EventList({ items, emptyText }: { items: EventItem[]; emptyText: string }) {
    if (items.length === 0) {
        return (
            <div className="flex flex-col items-center justify-center gap-3 rounded-lg border border-dashed p-6 text-center">
                <p className="text-sm text-muted-foreground">{emptyText}</p>
                <Link href="/events/create" className={buttonVariants({ variant: 'outline', size: 'sm' })}>
                    <CalendarPlus data-icon="inline-start" />
                    Buat Event Baru
                </Link>
            </div>
        );
    }

    return (
        <div className="flex flex-col gap-3">
            {items.map((event) => {
                const timeLabel = formatEventTime(event.start_time, event.end_time);
                const isUpcoming = event.status === 'upcoming';
                return (
                    <Link
                        key={event.id}
                        href={`/events/${event.id}`}
                        className="group flex flex-col gap-2 rounded-lg border p-3 transition-colors hover:bg-muted/50"
                    >
                        <div className="flex items-start justify-between gap-2">
                            <div className="min-w-0 flex-1">
                                <p className="truncate font-medium group-hover:text-primary">{event.title}</p>
                                <div className="mt-1 flex flex-wrap items-center gap-1.5">
                                    <Badge variant="outline">{event.category}</Badge>
                                    <Badge variant={isUpcoming ? 'default' : 'secondary'}>
                                        {isUpcoming ? 'Upcoming' : 'Completed'}
                                    </Badge>
                                </div>
                            </div>
                            <span className="shrink-0 text-xs font-medium text-muted-foreground">
                                {formatRupiah(event.fee)}
                            </span>
                        </div>
                        <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-muted-foreground">
                            <span className="flex items-center gap-1">
                                <Calendar className="size-3.5" />
                                {formatEventDate(event.date, event.end_date)}
                                {timeLabel ? ` · ${timeLabel}` : ''}
                            </span>
                            <span className="flex items-center gap-1">
                                {event.is_online ? <Globe className="size-3.5" /> : <MapPin className="size-3.5" />}
                                {event.location}
                            </span>
                        </div>
                    </Link>
                );
            })}
        </div>
    );
}

function MemberTable({ items }: { items: Member[] }) {
    if (items.length === 0) {
        return (
            <div className="rounded-lg border border-dashed p-6 text-center text-sm text-muted-foreground">
                Tidak ada member pada kategori ini.
            </div>
        );
    }

    return (
        <Table>
            <TableHeader>
                <TableRow>
                    <TableHead>Member</TableHead>
                    <TableHead>Profesi &amp; Domisili</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead className="text-right">Bergabung</TableHead>
                </TableRow>
            </TableHeader>
            <TableBody>
                {items.map((member) => (
                    <TableRow key={member.id}>
                        <TableCell>
                            <Link href={`/members/${member.id}`} className="group flex items-center gap-3">
                                <Avatar size="sm">
                                    {member.image ? <AvatarImage src={member.image} alt={member.name} /> : null}
                                    <AvatarFallback>{getInitials(member.name)}</AvatarFallback>
                                </Avatar>
                                <div className="flex min-w-0 flex-col">
                                    <span className="truncate font-medium group-hover:text-primary">{member.name}</span>
                                    <span className="truncate text-xs text-muted-foreground">
                                        {member.username ? `@${member.username}` : member.email}
                                    </span>
                                </div>
                            </Link>
                        </TableCell>
                        <TableCell>
                            <div className="flex flex-col text-xs">
                                <span className="font-medium text-foreground">
                                    {member.occupation_name ?? 'Belum diisi'}
                                </span>
                                <span className="text-muted-foreground">
                                    {member.regency ?? member.province ?? '-'}
                                </span>
                            </div>
                        </TableCell>
                        <TableCell>
                            <div className="flex flex-wrap gap-1">
                                {member.is_mentor ? <Badge variant="default">Mentor</Badge> : null}
                                <Badge variant={member.is_onboard ? 'secondary' : 'outline'}>
                                    {member.is_onboard ? 'Onboarded' : 'Pending'}
                                </Badge>
                            </div>
                        </TableCell>
                        <TableCell className="text-right text-xs text-muted-foreground tabular-nums">
                            {formatJoinedDate(member.created_at)}
                        </TableCell>
                    </TableRow>
                ))}
            </TableBody>
        </Table>
    );
}
