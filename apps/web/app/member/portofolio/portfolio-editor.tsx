"use client"

import { useState, type FormEvent } from "react"
import Link from "next/link"
import { useRouter } from "next/navigation"
import { XIcon } from "@phosphor-icons/react"
import { Button } from "@workspace/ui/components/button"
import { Field, fieldClassName, describedBy } from "@/components/form-field"
import { SkillsInput } from "@/components/skills-input"
import { GlassCard } from "@/components/primitives"
import { PortfolioThumbnail } from "@/components/portfolio-section"
import { useMockPortfolios, type Portfolio } from "@/lib/mock-portfolios"
import { notify } from "@/lib/notify"
import { ProfileFormActions } from "../profil/_components/profile-form-actions"
import { ProfileBackLink } from "../profil/_components/profile-back-link"
import { useMember } from "../_components/member-session-provider"

const portfolioPath = "/member/portofolio"
const technologyHint = "Tekan Enter atau koma (,) untuk memisahkan teknologi."

export function PortfolioEditor({ edit }: { edit?: string }) {
  const { profile } = useMember()
  const username = profile?.username ?? ""
  const { items, update } = useMockPortfolios(username)
  const item = items.find((entry) => entry.id === edit)
  if (!username || (edit && !item))
    return (
      <GlassCard className="space-y-3 p-6">
        <p>Portofolio belum tersedia.</p>
        <Link href={portfolioPath}>Kembali ke portofolio</Link>
      </GlassCard>
    )
  return (
    <EditorForm
      key={item?.id ?? "new"}
      item={item}
      save={(next) =>
        update((current) =>
          item
            ? current.map((entry) => (entry.id === item.id ? next : entry))
            : [next, ...current]
        )
      }
    />
  )
}

function EditorForm({
  item,
  save,
}: {
  item?: Portfolio
  save: (item: Portfolio) => void
}) {
  const router = useRouter()
  const [tags, setTags] = useState(item?.tags ?? [])
  const [link, setLink] = useState(item?.link ?? "")
  const [image, setImage] = useState(item?.image ?? "")
  const [imageError, setImageError] = useState("")
  const [reading, setReading] = useState(false)
  const hint = "JPG, PNG, atau WebP. Maksimal 2 MB."
  async function selectImage(file?: File) {
    if (!file) return
    if (
      !["image/jpeg", "image/png", "image/webp"].includes(file.type) ||
      file.size > 2 * 1024 * 1024
    ) {
      setImageError("Pilih gambar JPG, PNG, atau WebP maksimal 2 MB.")
      return
    }
    setImageError("")
    setReading(true)
    const reader = new FileReader()
    reader.onload = () => setImage(String(reader.result))
    reader.onerror = () =>
      setImageError("Gambar gagal dibaca. Pilih ulang gambarnya.")
    reader.onloadend = () => setReading(false)
    reader.readAsDataURL(file)
  }
  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (imageError || reading) return
    const data = new FormData(event.currentTarget)
    const title = String(data.get("title")).trim()
    const description = String(data.get("description")).trim()
    if (!title || !description) {
      notify.failed("Isi judul dan deskripsi karya.")
      return
    }
    save({
      id: item?.id ?? crypto.randomUUID(),
      title,
      description,
      tags,
      link: link.trim(),
      image,
    })
    if (item) notify.updated("Portofolio")
    else notify.created("Portofolio")
    router.push(portfolioPath)
  }
  return (
    <GlassCard strong className="flex flex-col gap-8 p-5 sm:p-6">
      <div className="flex items-center gap-3">
        <ProfileBackLink
          href={portfolioPath}
          aria-label="Kembali ke Portofolio"
        />
        <h2 id="portfolio-form-title" className="text-xl font-extrabold">
          {item ? "Edit portofolio" : "Tambah portofolio"}
        </h2>
      </div>
      <form
        onSubmit={submit}
        aria-labelledby="portfolio-form-title"
        className="grid items-start gap-5 sm:grid-cols-2"
      >
        <Field id="title" label="Judul" required>
          <input
            id="title"
            name="title"
            required
            defaultValue={item?.title}
            className={fieldClassName(false)}
          />
        </Field>
        <Field id="link" label="Link karya (opsional)">
          <input
            id="link"
            type="url"
            pattern="https?://.+"
            placeholder="https://"
            value={link}
            onChange={(event) => setLink(event.target.value)}
            className={fieldClassName(false)}
          />
        </Field>
        <Field
          id="description"
          label="Deskripsi"
          required
          className="sm:col-span-2"
        >
          <textarea
            id="description"
            name="description"
            required
            rows={4}
            defaultValue={item?.description}
            className={fieldClassName(false)}
          />
        </Field>
        <Field id="tags" label="Teknologi" hint={technologyHint}>
          <SkillsInput
            id="tags"
            value={tags}
            onChange={setTags}
            tagLabel="teknologi"
            placeholder="Tambah teknologi"
            hint={technologyHint}
          />
        </Field>
        <Field
          id="image"
          label="Thumbnail (opsional)"
          error={imageError}
          hint={hint}
        >
          <div className="relative">
            <input
              id="image"
              type="file"
              accept="image/jpeg,image/png,image/webp"
              disabled={reading}
              aria-invalid={!!imageError}
              aria-describedby={describedBy("image", {
                error: imageError,
                hint,
              })}
              onChange={(event) => {
                const file = event.target.files?.[0]
                event.target.value = ""
                void selectImage(file)
              }}
              className="peer sr-only"
            />
            <label
              htmlFor="image"
              className="relative block cursor-pointer overflow-hidden rounded-lg border border-dashed border-input transition-colors peer-focus-visible:ring-2 peer-focus-visible:ring-ring peer-disabled:cursor-wait peer-aria-invalid:border-destructive hover:border-primary"
            >
              <PortfolioThumbnail image={image} link={link} />
              <span className="absolute inset-x-0 bottom-3 mx-auto w-fit rounded-full border border-border bg-background px-4 py-1.5 text-sm font-semibold text-foreground shadow-sm">
                {reading
                  ? "Memuat gambar…"
                  : image
                    ? "Ganti gambar"
                    : "Pilih gambar"}
              </span>
            </label>
            {(image || imageError) && (
              <Button
                type="button"
                variant="destructive"
                size="icon"
                aria-label={image ? "Hapus gambar" : "Batalkan pilihan gambar"}
                className="absolute top-2 right-2 rounded-full shadow-sm"
                disabled={reading}
                onClick={() => {
                  setImage("")
                  setImageError("")
                }}
              >
                <XIcon weight="bold" aria-hidden="true" />
              </Button>
            )}
          </div>
        </Field>
        <ProfileFormActions
          backHref={portfolioPath}
          saveLabel="Simpan portofolio"
          disabled={reading || !!imageError}
        />
      </form>
    </GlassCard>
  )
}
