import type { EventItem } from './event';
import type { Member } from './member';

export interface DashboardKPI {
    total_members: number;
    onboarded_members: number;
    verified_members: number;
    total_mentors: number;
    new_members_30d: number;
    total_events: number;
    upcoming_events: number;
    completed_events: number;
    online_events: number;
    offline_events: number;
    total_speakers: number;
}

export interface DashboardChartPoint {
    period: string;
    members: number;
    onboarded: number;
}

export interface EventCategoryStat {
    category: string;
    total: number;
    upcoming: number;
    completed: number;
}

export interface DistributionItem {
    name: string;
    count: number;
}

export interface DashboardProps {
    isSuperAdmin?: boolean;
    kpi?: DashboardKPI;
    memberGrowth?: Record<string, DashboardChartPoint[]>;
    eventCategories?: EventCategoryStat[];
    topRegencies?: DistributionItem[];
    topOccupations?: DistributionItem[];
    upcomingEvents?: EventItem[];
    recentEvents?: EventItem[];
    recentMembers?: Member[];
    generatedAt?: string;
}
