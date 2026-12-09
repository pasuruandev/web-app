import { Link } from '@inertiajs/react';
import { ArrowLeft } from 'lucide-react';

import AppLayout from '../../layouts/AppLayout';
import type { ToolCategoryOption, ToolItem } from '../../types/tool';
import ToolForm from './ToolForm';

interface Props {
    tool: ToolItem;
    categories: ToolCategoryOption[];
}

export default function ToolsEdit({ tool, categories }: Props) {
    return (
        <AppLayout title={`Edit ${tool.name}`}>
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
                    <h2 className="text-xl font-semibold tracking-tight">Edit Free Tool</h2>
                    <p className="mt-1 text-sm text-muted-foreground">
                        Perbarui detail untuk <span className="font-medium text-foreground">{tool.name}</span>.
                    </p>
                </div>

                <ToolForm mode="edit" tool={tool} categories={categories} />
            </div>
        </AppLayout>
    );
}
