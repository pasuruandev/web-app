import { Link } from '@inertiajs/react';
import { ArrowLeft } from 'lucide-react';

import AppLayout from '../../layouts/AppLayout';
import type { EventItem, EventOption, SpeakerMemberOption } from '../../types/event';
import EventForm from './EventForm';

interface Props {
    event: EventItem;
    categories: EventOption[];
    bannerFits: EventOption[];
    speakerMembers: SpeakerMemberOption[];
}

export default function EventsEdit({ event, categories, bannerFits, speakerMembers }: Props) {
    return (
        <AppLayout title={`Edit ${event.title}`}>
            <div className="mx-auto max-w-4xl">
                <div className="mb-6">
                    <Link
                        href="/events"
                        className="inline-flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground"
                    >
                        <ArrowLeft className="size-4" />
                        Kembali ke Daftar Event
                    </Link>
                </div>

                <div className="mb-6">
                    <h2 className="text-xl font-semibold tracking-tight">Edit Event</h2>
                    <p className="mt-1 text-sm text-muted-foreground">
                        Perbarui detail untuk <span className="font-medium text-foreground">{event.title}</span>.
                    </p>
                </div>

                <EventForm
                    mode="edit"
                    event={event}
                    categories={categories}
                    bannerFits={bannerFits}
                    speakerMembers={speakerMembers}
                />
            </div>
        </AppLayout>
    );
}
