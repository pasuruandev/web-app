import {
  BadRequestError,
  ConflictError,
  ForbiddenError,
  NotFoundError,
} from '@/common/errors/app-error';
import type { EventRegistrationStatus } from '@/db/event-schema';
import type {
  EventRegistrationEntity,
  RegisterEventInput,
} from '@/internal/entity/event_registration_entity';
import type { IEventRegistrationRepository } from '@/internal/repository/mysql/event_registration_repository';

export interface IEventRegistrationUseCase {
  getMyRegistration(
    slug: string,
    userId: string,
  ): Promise<EventRegistrationEntity | null>;
  listMyRegistrations(userId: string): Promise<EventRegistrationEntity[]>;
  register(
    slug: string,
    user: { id: string; isOnboard?: boolean | null },
    input?: RegisterEventInput,
  ): Promise<EventRegistrationEntity>;
  cancel(
    registrationId: number,
    userId: string,
  ): Promise<EventRegistrationEntity>;
}

function isEventUpcoming(date: string, endDate: string | null): boolean {
  const today = new Date().toISOString().slice(0, 10);
  const compareDate = endDate?.trim() || date.trim();
  return compareDate >= today;
}

function generateTicketCode(): string {
  const token = crypto.randomUUID().replace(/-/g, '').slice(0, 8).toUpperCase();
  return `PASDEV-${token}`;
}

export class EventRegistrationUseCase implements IEventRegistrationUseCase {
  constructor(private readonly repository: IEventRegistrationRepository) {}

  async getMyRegistration(
    slug: string,
    userId: string,
  ): Promise<EventRegistrationEntity | null> {
    const event = await this.repository.findEventBySlug(
      slug.trim().toLowerCase(),
    );
    if (!event) {
      throw new NotFoundError('Event not found');
    }

    const registration = await this.repository.findByEventAndUser(
      event.id,
      userId,
    );
    if (!registration || registration.status === 'cancelled') {
      return null;
    }
    return registration;
  }

  async listMyRegistrations(
    userId: string,
  ): Promise<EventRegistrationEntity[]> {
    return this.repository.listByUser(userId);
  }

  async register(
    slug: string,
    user: { id: string; isOnboard?: boolean | null },
    input?: RegisterEventInput,
  ): Promise<EventRegistrationEntity> {
    if (user.isOnboard !== true) {
      throw new ForbiddenError(
        'Lengkapi profil member terlebih dahulu sebelum mendaftar event',
      );
    }

    const event = await this.repository.findEventBySlug(
      slug.trim().toLowerCase(),
    );
    if (!event) {
      throw new NotFoundError('Event not found');
    }

    if (!isEventUpcoming(event.date, event.endDate)) {
      throw new BadRequestError('Pendaftaran event sudah ditutup');
    }

    const existing = await this.repository.findByEventAndUser(
      event.id,
      user.id,
    );
    if (existing && existing.status !== 'cancelled') {
      throw new ConflictError('Kamu sudah terdaftar di event ini');
    }

    if (event.capacity !== null && event.capacity !== undefined) {
      const activeCount = await this.repository.countActiveRegistrations(
        event.id,
      );
      if (activeCount >= event.capacity) {
        throw new BadRequestError('Kuota peserta event sudah penuh');
      }
    }

    const amount = event.fee ?? 0;
    let status: EventRegistrationStatus = 'registered';
    if (amount > 0) {
      status = 'pending_payment';
    } else if (event.requiresVerification) {
      status = 'pending_verification';
    }

    const notes = input?.notes?.trim();
    if (!notes) {
      throw new BadRequestError('Alasan mengikuti event ini wajib diisi');
    }

    return this.repository.createOrReactivate({
      eventId: event.id,
      userId: user.id,
      status,
      amount,
      ticketCode: generateTicketCode(),
      notes,
    });
  }

  async cancel(
    registrationId: number,
    userId: string,
  ): Promise<EventRegistrationEntity> {
    const existing = await this.repository.findByIdAndUser(
      registrationId,
      userId,
    );
    if (!existing) {
      throw new NotFoundError('Tiket pendaftaran tidak ditemukan');
    }
    if (existing.status === 'cancelled') {
      throw new BadRequestError('Pendaftaran sudah dibatalkan');
    }
    if (existing.status === 'attended') {
      throw new BadRequestError(
        'Tiket yang sudah digunakan tidak dapat dibatalkan',
      );
    }

    return this.repository.cancelRegistration(existing.id);
  }
}
