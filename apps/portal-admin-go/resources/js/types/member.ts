import type { PaginationLink } from './user';

export interface Member {
    id: string;
    name: string;
    email: string;
    email_verified: boolean;
    image: string | null;
    is_onboard: boolean;
    is_mentor: boolean;
    created_at: string;
    updated_at: string;
    profile_user_id: string | null;
    username: string | null;
    occupation_id: number | null;
    occupation_name: string | null;
    job_level: string | null;
    institution: string | null;
    work_experience_years: number | null;
    province: string | null;
    regency: string | null;
    bio: string | null;
    skills: string | null;
    instagram: string | null;
    github: string | null;
    linkedin: string | null;
    joined_year: number | null;
}

export interface OccupationOption {
    id: number;
    name: string;
}

export interface JobLevelOption {
    value: string;
    label: string;
}

export interface MemberFilters {
    keywords: string;
    is_onboard: string;
    province: string;
    regency: string;
}

export interface PaginatedMembers {
    data: Member[];
    links: PaginationLink[];
    current_page: number;
    last_page: number;
    per_page: number;
    total: number;
    from: number | null;
    to: number | null;
}
