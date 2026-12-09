import { Link, useForm } from '@inertiajs/react';
import { Check, Search, X } from 'lucide-react';
import { type FormEvent, type KeyboardEvent, useEffect, useMemo, useRef, useState } from 'react';

import { Button, buttonVariants } from '../../components/ui/button';
import type {
    ArticleCategoryOption,
    ArticleItem,
    ArticleMemberOption,
    ArticleStatus,
    ArticleStatusOption,
} from '../../types/article';

interface Props {
    mode: 'create' | 'edit';
    article?: ArticleItem;
    categories: ArticleCategoryOption[];
    members: ArticleMemberOption[];
    statusOptions: ArticleStatusOption[];
}

export default function ArticleForm({ mode, article, categories, members, statusOptions }: Props) {
    const initialMember = useMemo(() => {
        if (!article?.user_id) return null;
        return members.find((m) => m.id === article.user_id) ?? null;
    }, [article?.user_id, members]);

    const { data, setData, post, put, processing, errors } = useForm({
        title: article?.title ?? '',
        user_id: article?.user_id ?? '',
        category_id: article?.category_id ?? categories[0]?.id ?? 0,
        status: (article?.status ?? 'draft') as ArticleStatus,
        summary: article?.summary ?? '',
        url: article?.url ?? '',
    });

    const [memberQuery, setMemberQuery] = useState(initialMember?.name ?? article?.author_name ?? '');
    const [open, setOpen] = useState(false);
    const [highlightedIndex, setHighlightedIndex] = useState(0);
    const containerRef = useRef<HTMLDivElement>(null);

    const selectedMember = useMemo(
        () => members.find((m) => m.id === data.user_id) ?? null,
        [members, data.user_id],
    );

    const filteredMembers = useMemo(() => {
        const q = memberQuery.trim().toLowerCase();
        if (!q) return members.slice(0, 50);
        return members
            .filter((member) => {
                const nameMatch = member.name.toLowerCase().includes(q);
                const usernameMatch = member.username?.toLowerCase().includes(q) ?? false;
                const emailMatch = member.email.toLowerCase().includes(q);
                return nameMatch || usernameMatch || emailMatch;
            })
            .slice(0, 50);
    }, [memberQuery, members]);

    useEffect(() => {
        function handlePointerDown(event: PointerEvent) {
            if (!containerRef.current?.contains(event.target as Node)) {
                setOpen(false);
            }
        }
        document.addEventListener('pointerdown', handlePointerDown);
        return () => document.removeEventListener('pointerdown', handlePointerDown);
    }, []);

    function selectMember(member: ArticleMemberOption) {
        setData('user_id', member.id);
        setMemberQuery(member.name);
        setOpen(false);
    }

    function clearMember() {
        setData('user_id', '');
        setMemberQuery('');
        setHighlightedIndex(0);
        setOpen(true);
    }

    function handleMemberKeyDown(e: KeyboardEvent<HTMLInputElement>) {
        if (!open && (e.key === 'ArrowDown' || e.key === 'ArrowUp')) {
            setOpen(true);
            return;
        }
        if (!open) return;

        if (e.key === 'ArrowDown') {
            e.preventDefault();
            setHighlightedIndex((prev) =>
                filteredMembers.length === 0 ? 0 : Math.min(prev + 1, filteredMembers.length - 1),
            );
        } else if (e.key === 'ArrowUp') {
            e.preventDefault();
            setHighlightedIndex((prev) => Math.max(prev - 1, 0));
        } else if (e.key === 'Enter' && filteredMembers[highlightedIndex]) {
            e.preventDefault();
            selectMember(filteredMembers[highlightedIndex]);
        } else if (e.key === 'Escape') {
            setOpen(false);
        }
    }

    function handleSubmit(e: FormEvent) {
        e.preventDefault();
        if (mode === 'create') {
            post('/articles');
        } else if (article) {
            put(`/articles/${article.id}`);
        }
    }

    return (
        <form
            onSubmit={handleSubmit}
            className="flex flex-col gap-6 rounded-xl border border-border bg-card p-6 shadow-xs"
        >
            <div className="flex flex-col gap-1.5">
                <label htmlFor="title" className="text-sm font-medium">
                    Judul Artikel <span className="text-destructive">*</span>
                </label>
                <input
                    id="title"
                    type="text"
                    value={data.title}
                    onChange={(e) => setData('title', e.target.value)}
                    placeholder="contoh: Memahami Server Actions di Next.js App Router"
                    aria-invalid={Boolean(errors.title)}
                    className="h-9 w-full rounded-lg border border-input bg-background px-3 text-sm outline-none focus:border-ring focus:ring-3 focus:ring-ring/30 aria-invalid:border-destructive aria-invalid:ring-destructive/20"
                />
                {errors.title && <p className="text-xs text-destructive">{errors.title}</p>}
            </div>

            <div className="grid gap-5 sm:grid-cols-2">
                <div ref={containerRef} className="relative flex flex-col gap-1.5">
                    <label htmlFor="member_search" className="text-sm font-medium">
                        Penulis (Member) <span className="text-destructive">*</span>
                    </label>
                    <div className="relative">
                        <Search className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" />
                        <input
                            id="member_search"
                            type="text"
                            role="combobox"
                            aria-expanded={open}
                            aria-autocomplete="list"
                            aria-controls="member-autocomplete-list"
                            aria-invalid={Boolean(errors.user_id)}
                            autoComplete="off"
                            value={memberQuery}
                            onFocus={() => setOpen(true)}
                            onKeyDown={handleMemberKeyDown}
                            onChange={(e) => {
                                const next = e.target.value;
                                setMemberQuery(next);
                                setHighlightedIndex(0);
                                setOpen(true);
                                if (selectedMember && next !== selectedMember.name) {
                                    setData('user_id', '');
                                }
                            }}
                            placeholder="Cari nama, username, atau email member..."
                            className="h-9 w-full rounded-lg border border-input bg-background pr-9 pl-9 text-sm outline-none focus:border-ring focus:ring-3 focus:ring-ring/30 aria-invalid:border-destructive aria-invalid:ring-destructive/20"
                        />
                        {(memberQuery || data.user_id) && (
                            <button
                                type="button"
                                onClick={clearMember}
                                aria-label="Hapus pilihan member"
                                className="absolute top-1/2 right-2 -translate-y-1/2 rounded p-1 text-muted-foreground hover:bg-muted hover:text-foreground"
                            >
                                <X className="size-3.5" />
                            </button>
                        )}
                    </div>

                    {open && (
                        <ul
                            id="member-autocomplete-list"
                            role="listbox"
                            className="absolute top-full left-0 z-30 mt-1 max-h-60 w-full overflow-y-auto rounded-lg border border-border bg-popover p-1 shadow-lg"
                        >
                            {filteredMembers.length === 0 ? (
                                <li className="px-3 py-2 text-xs text-muted-foreground">
                                    Member tidak ditemukan.
                                </li>
                            ) : (
                                filteredMembers.map((member, index) => {
                                    const isSelected = member.id === data.user_id;
                                    const isHighlighted = index === highlightedIndex;
                                    return (
                                        <li
                                            key={member.id}
                                            role="option"
                                            aria-selected={isSelected}
                                            onMouseDown={(e) => {
                                                e.preventDefault();
                                                selectMember(member);
                                            }}
                                            onMouseEnter={() => setHighlightedIndex(index)}
                                            className={`flex cursor-pointer items-center justify-between gap-2 rounded-md px-3 py-2 text-sm transition-colors ${
                                                isHighlighted ? 'bg-accent text-accent-foreground' : 'hover:bg-accent/60'
                                            }`}
                                        >
                                            <div className="min-w-0">
                                                <div className="truncate font-medium">{member.name}</div>
                                                <div className="truncate text-xs text-muted-foreground">
                                                    {member.username ? `@${member.username} · ` : ''}
                                                    {member.email}
                                                </div>
                                            </div>
                                            {isSelected && <Check className="size-4 shrink-0 text-primary" />}
                                        </li>
                                    );
                                })
                            )}
                        </ul>
                    )}

                    {selectedMember && (
                        <p className="text-xs text-muted-foreground">
                            Terpilih: <span className="font-medium text-foreground">{selectedMember.name}</span>
                            {selectedMember.username ? ` (@${selectedMember.username})` : ''}
                        </p>
                    )}
                    {errors.user_id && <p className="text-xs text-destructive">{errors.user_id}</p>}
                </div>

                <div className="flex flex-col gap-1.5">
                    <label htmlFor="category_id" className="text-sm font-medium">
                        Kategori <span className="text-destructive">*</span>
                    </label>
                    <select
                        id="category_id"
                        value={data.category_id}
                        onChange={(e) => setData('category_id', Number(e.target.value))}
                        aria-invalid={Boolean(errors.category_id)}
                        className="h-9 w-full rounded-lg border border-input bg-background px-3 text-sm outline-none focus:border-ring focus:ring-3 focus:ring-ring/30 aria-invalid:border-destructive aria-invalid:ring-destructive/20"
                    >
                        <option value={0} disabled>
                            Pilih kategori...
                        </option>
                        {categories.map((cat) => (
                            <option key={cat.id} value={cat.id}>
                                {cat.name}
                                {!cat.is_active ? ' (Nonaktif)' : ''}
                            </option>
                        ))}
                    </select>
                    {errors.category_id && <p className="text-xs text-destructive">{errors.category_id}</p>}
                </div>
            </div>

            <div className="flex flex-col gap-1.5">
                <label htmlFor="summary" className="text-sm font-medium">
                    Penjelasan Singkat <span className="text-destructive">*</span>
                </label>
                <textarea
                    id="summary"
                    rows={3}
                    value={data.summary}
                    onChange={(e) => setData('summary', e.target.value)}
                    placeholder="Ringkasan singkat terkait isi artikel..."
                    aria-invalid={Boolean(errors.summary)}
                    className="w-full rounded-lg border border-input bg-background px-3 py-2 text-sm outline-none focus:border-ring focus:ring-3 focus:ring-ring/30 aria-invalid:border-destructive aria-invalid:ring-destructive/20"
                />
                {errors.summary && <p className="text-xs text-destructive">{errors.summary}</p>}
            </div>

            <div className="grid gap-5 sm:grid-cols-2">
                <div className="flex flex-col gap-1.5">
                    <label htmlFor="status" className="text-sm font-medium">
                        Status <span className="text-destructive">*</span>
                    </label>
                    <select
                        id="status"
                        value={data.status}
                        onChange={(e) => setData('status', e.target.value as ArticleStatus)}
                        aria-invalid={Boolean(errors.status)}
                        className="h-9 w-full rounded-lg border border-input bg-background px-3 text-sm outline-none focus:border-ring focus:ring-3 focus:ring-ring/30 aria-invalid:border-destructive aria-invalid:ring-destructive/20"
                    >
                        {statusOptions.map((option) => (
                            <option key={option.value} value={option.value}>
                                {option.label}
                            </option>
                        ))}
                    </select>
                    {errors.status && <p className="text-xs text-destructive">{errors.status}</p>}
                </div>

                <div className="flex flex-col gap-1.5">
                    <label htmlFor="url" className="text-sm font-medium">
                        Link Artikel <span className="text-destructive">*</span>
                    </label>
                    <input
                        id="url"
                        type="url"
                        value={data.url}
                        onChange={(e) => setData('url', e.target.value)}
                        placeholder="https://medium.com/pasuruandev/..."
                        aria-invalid={Boolean(errors.url)}
                        className="h-9 w-full rounded-lg border border-input bg-background px-3 text-sm outline-none focus:border-ring focus:ring-3 focus:ring-ring/30 aria-invalid:border-destructive aria-invalid:ring-destructive/20"
                    />
                    {errors.url && <p className="text-xs text-destructive">{errors.url}</p>}
                </div>
            </div>

            <div className="flex items-center justify-end gap-2 border-t border-border pt-4">
                <Link href="/articles" className={buttonVariants({ variant: 'outline' })}>
                    Batal
                </Link>
                <Button type="submit" disabled={processing}>
                    {processing ? 'Menyimpan...' : mode === 'create' ? 'Simpan Artikel' : 'Simpan Perubahan'}
                </Button>
            </div>
        </form>
    );
}
