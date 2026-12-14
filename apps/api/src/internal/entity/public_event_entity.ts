import { t } from 'elysia';
import type {
  EventAgendaItem,
  EventBannerFit,
  EventCategory,
  EventPartnerGroup,
  EventStatus,
} from '@/db/event-schema';

export const EventSlugParamsSchema = t.Object({
  slug: t.String({
    minLength: 1,
    maxLength: 150,
    pattern: '^[a-z0-9-]+$',
  }),
});

export type PublicEventSpeaker = {
  name: string;
  role: string;
  topic?: string;
  image?: string;
  username?: string;
};

export type PublicEventEntity = {
  slug: string;
  title: string;
  category: EventCategory;
  status: EventStatus;
  date: string;
  endDate?: string;
  startTime?: string;
  endTime?: string;
  location: string;
  address?: string;
  isOnline: boolean;
  description: string;
  longDescription?: string[];
  benefits?: string[];
  notes?: string[];
  speakers?: PublicEventSpeaker[];
  agenda?: EventAgendaItem[];
  partners?: EventPartnerGroup[];
  bannerUrl?: string;
  bannerFit?: EventBannerFit;
  hashtag?: string;
  organizer?: string;
  fee?: number;
  capacity?: number;
  requiresVerification: boolean;
  registration?: {
    label: string;
    url: string;
  };
};
