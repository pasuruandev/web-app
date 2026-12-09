import { Link } from '@inertiajs/react';
import { ArrowLeft } from 'lucide-react';

import AppLayout from '../../layouts/AppLayout';
import type { ToolCategoryOption } from '../../types/tool';
import ToolForm from './ToolForm';

interface Props {
    categories: ToolCategoryOption[];
}

export default function ToolsCreate({ categories }: Props) {
    return (
        <AppLayout title="Tambah Free Tool">
            <div className="mx-auto max-w-4xl">
                <div className="mb-6">
                    <Link
                        href="/tools"
                        className="inline-flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground"
                    >
                        <ArrowLeft className="size-4" />
                        Kembali ke Daftar Free Tools
                    </Link>
                </div>

                <div className="mb-6">
                    <h2 className="text-xl font-semibold tracking-tight">Tambah Free Tool</h2>
                    <p className="mt-1 text-sm text-muted-foreground">
                        Tambahkan rekomendasi tool open source baru untuk ditampilkan di halaman publik.
                    </p>
                </div>

                <ToolForm mode="create" categories={categories} />
            </div>
        </AppLayout>
    );
}
