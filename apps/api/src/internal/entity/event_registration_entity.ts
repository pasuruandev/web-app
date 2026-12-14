import { t } from 'elysia';
import type { EventRegistrationStatus } from '@/db/event-schema';

export const EventRegistrationIdParamsSchema = t.Object({
  id: t.String({
    pattern: '^[0-9]+$',
  }),
});

export const RegisterEventBodySchema = t.Object({
  notes: t.String({
    minLength: 1,
    maxLength: 500,
  }),
});

export type RegisterEventInput = {
  notes: string;
};

export type EventRegistrationEntity = {
  id: number;
  eventId: number;
  eventSlug: string;
  eventTitle: string;
  userId: string;
  status: EventRegistrationStatus;
  amount: number;
  ticketCode: string;
  notes?: string;
  requiresVerification: boolean;
  registeredAt: string;
  cancelledAt?: string;
  attendedAt?: string;
};
