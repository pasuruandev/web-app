"use client"

import * as React from "react"
import { useRouter } from "next/navigation"
import {
  ArrowUpRightIcon,
  ArticleIcon,
  CircleNotchIcon,
  PencilSimpleIcon,
  PlusIcon,
  TrashIcon,
  XIcon,
} from "@phosphor-icons/react"

import { site } from "@/app/_data/content"
import { Eyebrow } from "@/components/primitives"
import type {
  MemberArticle,
  MemberArticleCategory,
  MemberArticleStatus,
} from "@/lib/member-articles"
import {
  editMemberArticle,
  getMemberArticles,
  removeMemberArticle,
  submitMemberArticle,
} from "../actions"

const STATUS_LABELS: Record<MemberArticleStatus, string> = {
  published: "Published",
  waiting_acceptance: "Waiting Acceptance",
  draft: "Draft",
  archived: "Archived",
}

const STATUS_BADGES: Record<MemberArticleStatus, string> = {
  published:
    "border-emerald-500/25 bg-emerald-500/12 text-emerald-700 dark:text-emerald-300",
  waiting_acceptance:
    "border-amber-500/25 bg-amber-500/12 text-amber-700 dark:text-amber-300",
  draft: "border-border bg-muted text-muted-foreground",
  archived:
    "border-slate-500/25 bg-slate-500/12 text-slate-700 dark:text-slate-300",
}

type FormState = {
  title: string
  categoryId: number
  summary: string
  url: string
}

const inputClass =
  "w-full rounded-lg border border-border bg-background/80 px-3.5 py-2.5 text-sm text-foreground outline-none transition-colors placeholder:text-muted-foreground/70 focus:border-primary focus-visible:ring-2 focus-visible:ring-ring"

const primaryButtonClass =
  "inline-flex h-11 shrink-0 items-center justify-center gap-2 rounded-full bg-primary px-6 text-sm font-semibold text-primary-foreground shadow-[0_12px_28px_-10px_color-mix(in_oklch,var(--brand-green-strong),transparent_35%)] transition-[transform,background-color,box-shadow] duration-200 outline-none hover:-translate-y-0.5 hover:bg-[var(--brand-green-strong)] focus-visible:ring-2 focus-visible:ring-ring disabled:pointer-events-none disabled:opacity-60"

const secondaryButtonClass =
  "chip inline-flex h-11 items-center justify-center gap-2 rounded-full px-5 text-sm font-semibold text-foreground transition-colors outline-none hover:bg-[var(--glass-bg-strong)] focus-visible:ring-2 focus-visible:ring-ring disabled:pointer-events-none disabled:opacity-60"

export function MemberArticles() {
  const router = useRouter()
  const [articles, setArticles] = React.useState<MemberArticle[] | null>(null)
  const [categories, setCategories] = React.useState<MemberArticleCategory[]>(
    []
  )

  const formDialogRef = React.useRef<HTMLDialogElement>(null)
  const deleteDialogRef = React.useRef<HTMLDialogElement>(null)

  const [editing, setEditing] = React.useState<MemberArticle | null>(null)
  const [deletingTarget, setDeletingTarget] =
    React.useState<MemberArticle | null>(null)
  const [form, setForm] = React.useState<FormState>({
    title: "",
    categoryId: 0,
    summary: "",
    url: "",
  })
  const [submitting, setSubmitting] = React.useState(false)
  const [deleting, setDeleting] = React.useState(false)
  const [errorMessage, setErrorMessage] = React.useState<string | null>(null)

  const loadArticles = React.useCallback(async () => {
    const result = await getMemberArticles()
    if (result === null) {
      router.replace(site.signInUrl)
      return
    }
    setCategories(result.categories)
    setArticles(result.articles)
  }, [router])

  React.useEffect(() => {
    void loadArticles()
  }, [loadArticles])

  function openCreate() {
    setEditing(null)
    setErrorMessage(null)
    setForm({
      title: "",
      categoryId: categories[0]?.id ?? 0,
      summary: "",
      url: "",
    })
    formDialogRef.current?.showModal()
  }

  function openEdit(article: MemberArticle) {
    setEditing(article)
    setErrorMessage(null)
    setForm({
      title: article.title,
      categoryId: article.categoryId,
      summary: article.summary,
      url: article.url,
    })
    formDialogRef.current?.showModal()
  }

  function openDelete(article: MemberArticle) {
    setDeletingTarget(article)
    setErrorMessage(null)
    deleteDialogRef.current?.showModal()
  }

  async function handleSubmit(event: React.FormEvent) {
    event.preventDefault()
    setErrorMessage(null)

    if (!form.title.trim() || form.title.trim().length < 3) {
      setErrorMessage("Judul artikel minimal 3 karakter.")
      return
    }
    if (!form.categoryId) {
      setErrorMessage("Pilih kategori artikel terlebih dahulu.")
      return
    }
    if (!form.summary.trim() || form.summary.trim().length < 10) {
      setErrorMessage("Penjelasan singkat minimal 10 karakter.")
      return
    }
    if (!form.url.trim()) {
      setErrorMessage("Link artikel wajib diisi.")
      return
    }

    setSubmitting(true)
    const payload = {
      title: form.title.trim(),
      categoryId: form.categoryId,
      summary: form.summary.trim(),
      url: form.url.trim(),
    }

    const result = editing
      ? await editMemberArticle(editing.id, payload)
      : await submitMemberArticle(payload)

    setSubmitting(false)

    if (result.status === "unauthorized") {
      router.replace(site.signInUrl)
      return
    }

    if (result.status === "error") {
      setErrorMessage(result.message)
      return
    }

    formDialogRef.current?.close()
    await loadArticles()
  }

  async function handleConfirmDelete() {
    if (!deletingTarget) return
    setDeleting(true)
    setErrorMessage(null)

    const result = await removeMemberArticle(deletingTarget.id)
    setDeleting(false)

    if (result.status === "unauthorized") {
      router.replace(site.signInUrl)
      return
    }

    if (result.status === "error") {
      setErrorMessage(result.message)
      return
    }

    deleteDialogRef.current?.close()
    setDeletingTarget(null)
    await loadArticles()
  }

  return (
    <div className="flex flex-col gap-8">
      <header className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div className="flex flex-col gap-3">
          <Eyebrow>Share Artikel</Eyebrow>
          <h1 className="text-3xl leading-[1.1] font-extrabold sm:text-4xl">
            Artikel Saya
          </h1>
          <p className="max-w-2xl text-base leading-relaxed text-muted-foreground sm:text-lg">
            Bagikan tulisan atau catatan teknis kamu ke komunitas.
          </p>
        </div>

        <button
          type="button"
          onClick={openCreate}
          disabled={articles === null || categories.length === 0}
          className={primaryButtonClass}
        >
          <PlusIcon weight="bold" className="size-4" />
          Share Artikel
        </button>
      </header>

      {articles === null ? (
        <div className="glass flex items-center justify-center gap-2 rounded-lg p-10 text-sm text-muted-foreground">
          <CircleNotchIcon
            weight="bold"
            aria-hidden="true"
            className="size-4 animate-spin motion-reduce:animate-none"
          />
          Memuat daftar artikel…
        </div>
      ) : articles.length === 0 ? (
        <div className="glass flex flex-col items-center gap-4 rounded-xl px-6 py-14 text-center">
          <span
            aria-hidden="true"
            className="inline-flex size-14 items-center justify-center rounded-2xl border border-primary/15 bg-primary/10 text-primary"
          >
            <ArticleIcon weight="duotone" className="size-7" />
          </span>
          <div className="flex max-w-md flex-col gap-1.5">
            <h2 className="text-lg font-bold text-foreground">
              Belum ada artikel yang dibagikan
            </h2>
            <p className="text-sm leading-relaxed text-muted-foreground">
              Mulai bagikan tulisan pertamamu agar bisa dibaca oleh member
              PasuruanDev lainnya.
            </p>
          </div>
          <button
            type="button"
            onClick={openCreate}
            disabled={categories.length === 0}
            className={primaryButtonClass}
          >
            <PlusIcon weight="bold" className="size-4" />
            Share Artikel Pertamamu
          </button>
        </div>
      ) : (
        <ul className="grid gap-4 md:grid-cols-2">
          {articles.map((article) => (
            <li key={article.id}>
              <article className="glass flex h-full flex-col gap-4 rounded-lg p-5">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="chip rounded-full px-2.5 py-1 text-xs font-semibold text-foreground/80">
                    {article.category}
                  </span>
                  <span
                    className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-semibold ${STATUS_BADGES[article.status]}`}
                  >
                    {STATUS_LABELS[article.status]}
                  </span>
                </div>

                <div className="flex flex-col gap-1.5">
                  <h2 className="text-base leading-snug font-bold text-foreground">
                    {article.title}
                  </h2>
                  <p className="line-clamp-3 text-sm leading-relaxed text-muted-foreground">
                    {article.summary}
                  </p>
                </div>

                <div className="mt-auto flex flex-wrap items-center justify-between gap-2 border-t border-[var(--glass-hairline)] pt-3.5">
                  <a
                    href={article.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 text-xs font-semibold text-[var(--brand-green-ink)] underline-offset-4 hover:text-[var(--brand-orange-ink)] hover:underline"
                  >
                    Buka Artikel
                    <ArrowUpRightIcon weight="bold" className="size-3.5" />
                  </a>

                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => openEdit(article)}
                      aria-label={`Edit ${article.title}`}
                      className="chip inline-flex h-8 items-center gap-1 rounded-full px-3 text-xs font-semibold text-foreground transition-colors outline-none hover:bg-[var(--glass-bg-strong)] focus-visible:ring-2 focus-visible:ring-ring"
                    >
                      <PencilSimpleIcon weight="bold" className="size-3.5" />
                      Edit
                    </button>
                    <button
                      type="button"
                      onClick={() => openDelete(article)}
                      aria-label={`Hapus ${article.title}`}
                      className="inline-flex h-8 items-center gap-1 rounded-full border border-destructive/25 bg-destructive/10 px-3 text-xs font-semibold text-destructive transition-colors outline-none hover:bg-destructive/20 focus-visible:ring-2 focus-visible:ring-ring"
                    >
                      <TrashIcon weight="bold" className="size-3.5" />
                      Hapus
                    </button>
                  </div>
                </div>
              </article>
            </li>
          ))}
        </ul>
      )}

      {/* Create / Edit Modal */}
      <dialog
        ref={formDialogRef}
        onClick={(event) => {
          if (event.target === formDialogRef.current) {
            formDialogRef.current?.close()
          }
        }}
        className="m-0 size-full max-h-none max-w-none items-center justify-center overscroll-contain bg-transparent p-4 text-foreground backdrop:bg-[rgb(7_19_12/0.6)] backdrop:backdrop-blur-sm open:flex"
      >
        <div className="glass-strong max-h-full w-full max-w-lg overflow-y-auto rounded-lg bg-card">
          <header className="flex items-start justify-between gap-4 border-b border-border bg-foreground/5 px-5 py-4 sm:px-6">
            <div>
              <h2 className="text-lg font-extrabold">
                {editing ? "Edit Artikel" : "Share Artikel"}
              </h2>
              <p className="mt-0.5 text-xs text-muted-foreground">
                {editing
                  ? "Perbarui informasi artikel yang sudah kamu kirim."
                  : "Artikel baru akan berstatus Waiting Acceptance untuk ditinjau admin."}
              </p>
            </div>
            <button
              type="button"
              onClick={() => formDialogRef.current?.close()}
              aria-label="Tutup modal"
              className="chip inline-flex size-9 shrink-0 items-center justify-center rounded-full text-foreground transition-colors outline-none hover:bg-[var(--glass-bg-strong)]"
            >
              <XIcon weight="bold" className="size-4" />
            </button>
          </header>

          <form
            onSubmit={handleSubmit}
            className="flex flex-col gap-4 px-5 py-5 sm:px-6"
          >
            {errorMessage && (
              <p className="rounded-lg border border-destructive/30 bg-destructive/10 px-3.5 py-2.5 text-xs font-medium text-destructive">
                {errorMessage}
              </p>
            )}

            <div className="flex flex-col gap-1.5">
              <label
                htmlFor="article-title"
                className="text-xs font-semibold text-foreground"
              >
                Judul Artikel
              </label>
              <input
                id="article-title"
                type="text"
                required
                minLength={3}
                maxLength={200}
                value={form.title}
                onChange={(e) =>
                  setForm((prev) => ({ ...prev, title: e.target.value }))
                }
                placeholder="Contoh: Memahami Server Actions di Next.js"
                className={inputClass}
              />
            </div>

            <div className="flex flex-col gap-1.5">
              <label
                htmlFor="article-category"
                className="text-xs font-semibold text-foreground"
              >
                Kategori
              </label>
              <select
                id="article-category"
                required
                value={form.categoryId}
                onChange={(e) =>
                  setForm((prev) => ({
                    ...prev,
                    categoryId: Number(e.target.value),
                  }))
                }
                className={inputClass}
              >
                <option value={0} disabled>
                  Pilih kategori…
                </option>
                {categories.map((cat) => (
                  <option key={cat.id} value={cat.id}>
                    {cat.name}
                  </option>
                ))}
              </select>
            </div>

            <div className="flex flex-col gap-1.5">
              <label
                htmlFor="article-summary"
                className="text-xs font-semibold text-foreground"
              >
                Penjelasan Singkat
              </label>
              <textarea
                id="article-summary"
                required
                minLength={10}
                maxLength={500}
                rows={3}
                value={form.summary}
                onChange={(e) =>
                  setForm((prev) => ({ ...prev, summary: e.target.value }))
                }
                placeholder="Ringkasan singkat mengenai isi tulisan kamu…"
                className={inputClass}
              />
            </div>

            <div className="flex flex-col gap-1.5">
              <label
                htmlFor="article-url"
                className="text-xs font-semibold text-foreground"
              >
                Link Artikel
              </label>
              <input
                id="article-url"
                type="url"
                required
                maxLength={500}
                value={form.url}
                onChange={(e) =>
                  setForm((prev) => ({ ...prev, url: e.target.value }))
                }
                placeholder="https://medium.com/@kamu/judul-artikel"
                className={inputClass}
              />
            </div>

            <footer className="mt-2 flex flex-col-reverse gap-2.5 border-t border-[var(--glass-hairline)] pt-4 sm:flex-row sm:justify-end">
              <button
                type="button"
                onClick={() => formDialogRef.current?.close()}
                disabled={submitting}
                className={secondaryButtonClass}
              >
                Batal
              </button>
              <button
                type="submit"
                disabled={submitting}
                className={primaryButtonClass}
              >
                {submitting
                  ? "Menyimpan…"
                  : editing
                    ? "Simpan Perubahan"
                    : "Kirim Artikel"}
              </button>
            </footer>
          </form>
        </div>
      </dialog>

      {/* Delete Confirmation Modal */}
      <dialog
        ref={deleteDialogRef}
        onClick={(event) => {
          if (event.target === deleteDialogRef.current) {
            deleteDialogRef.current?.close()
          }
        }}
        className="m-0 size-full max-h-none max-w-none items-center justify-center overscroll-contain bg-transparent p-4 text-foreground backdrop:bg-[rgb(7_19_12/0.6)] backdrop:backdrop-blur-sm open:flex"
      >
        <div className="glass-strong w-full max-w-md rounded-lg bg-card p-6">
          <h2 className="text-lg font-extrabold">Hapus Artikel</h2>
          <p className="mt-2 text-sm text-muted-foreground">
            Yakin ingin menghapus artikel{" "}
            <span className="font-semibold text-foreground">
              {deletingTarget?.title}
            </span>
            ? Tindakan ini tidak dapat dibatalkan.
          </p>

          {errorMessage && (
            <p className="mt-3 rounded-lg border border-destructive/30 bg-destructive/10 px-3.5 py-2.5 text-xs font-medium text-destructive">
              {errorMessage}
            </p>
          )}

          <div className="mt-6 flex flex-col-reverse gap-2.5 sm:flex-row sm:justify-end">
            <button
              type="button"
              onClick={() => deleteDialogRef.current?.close()}
              disabled={deleting}
              className={secondaryButtonClass}
            >
              Batal
            </button>
            <button
              type="button"
              onClick={handleConfirmDelete}
              disabled={deleting}
              className="inline-flex h-11 items-center justify-center rounded-full bg-destructive px-5 text-sm font-semibold text-white transition-opacity outline-none hover:opacity-90 disabled:opacity-60"
            >
              {deleting ? "Menghapus…" : "Hapus"}
            </button>
          </div>
        </div>
      </dialog>
    </div>
  )
}
