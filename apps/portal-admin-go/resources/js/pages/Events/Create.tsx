import { Link } from '@inertiajs/react';
import { ArrowLeft } from 'lucide-react';

import AppLayout from '../../layouts/AppLayout';
import type { EventOption, SpeakerMemberOption } from '../../types/event';
import EventForm from './EventForm';

interface Props {
    categories: EventOption[];
    bannerFits: EventOption[];
    speakerMembers: SpeakerMemberOption[];
}

export default function EventsCreate({ categories, bannerFits, speakerMembers }: Props) {
    return (
        <AppLayout title="Tambah Event">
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
                    <h2 className="text-xl font-semibold tracking-tight">Buat Event Baru</h2>
                    <p className="mt-1 text-sm text-muted-foreground">
                        Lengkapi detail event agar siap ditampilkan di halaman publik.
                    </p>
                </div>

                <EventForm
                    mode="create"
                    categories={categories}
                    bannerFits={bannerFits}
                    speakerMembers={speakerMembers}
                />
            </div>
        </AppLayout>
    );
}
