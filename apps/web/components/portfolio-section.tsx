"use client"

import { useRef, useState } from "react"
import Image from "next/image"
import Link from "next/link"
import {
  ArrowUpRightIcon,
  FolderSimpleIcon,
  PencilSimpleIcon,
  TrashIcon,
} from "@phosphor-icons/react"
import { Button } from "@workspace/ui/components/button"
import {
  AlertDialog,
  AlertDialogTrigger,
  AlertDialogContent,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogAction,
  AlertDialogCancel,
} from "@workspace/ui/components/alert-dialog"
import { CommunityCard } from "./community-card"
import { GlassCard, IconTile, ButtonPrimary } from "@/components/primitives"
import {
  githubThumbnail,
  useMockPortfolios,
  type Portfolio,
} from "@/lib/mock-portfolios"
import { notify } from "@/lib/notify"

export function PortfolioThumbnail({
  image,
  link,
}: Pick<Portfolio, "image" | "link">) {
  const src = image || githubThumbnail(link)
  const [failed, setFailed] = useState("")
  return (
    <div className="relative aspect-[2/1] overflow-hidden rounded-lg bg-background">
      {src && src !== failed ? (
        <Image
          unoptimized
          fill
          sizes="(min-width: 1024px) 33vw, 100vw"
          src={src}
          alt=""
          className="object-cover"
          onError={() => setFailed(src)}
        />
      ) : (
        <IconTile className="absolute inset-0 size-full rounded-lg">
          <FolderSimpleIcon className="size-10" />
        </IconTile>
      )}
    </div>
  )
}

function Tags({ tags }: { tags: string[] }) {
  return (
    <ul className="flex flex-wrap gap-1.5">
      {tags.map((tag) => (
        <li
          key={tag}
          className="chip rounded-full px-2.5 py-1 text-xs font-semibold text-foreground/75"
        >
          {tag}
        </li>
      ))}
    </ul>
  )
}

const formPath = "/member/portofolio/form"

function PortfolioActions({
  item,
  onDelete,
  withLabels = false,
}: {
  item: Portfolio
  onDelete: () => void
  withLabels?: boolean
}) {
  const deleteTrigger = useRef<HTMLButtonElement>(null)
  return (
    <div className="flex flex-wrap gap-2">
      <Button
        variant="outline"
        size={withLabels ? "lg" : "icon"}
        className="rounded-full bg-card data-[size=lg]:h-11 dark:bg-card dark:hover:bg-muted"
        asChild
      >
        <Link
          href={formPath + "?edit=" + encodeURIComponent(item.id)}
          aria-label={`Edit ${item.title}`}
          title="Edit portofolio"
        >
          <PencilSimpleIcon weight="bold" aria-hidden="true" />
          {withLabels && "Edit"}
        </Link>
      </Button>
      <AlertDialog>
        <AlertDialogTrigger asChild>
          <Button
            variant="outline"
            size={withLabels ? "lg" : "icon"}
            className="rounded-full bg-card text-destructive data-[size=lg]:h-11 dark:bg-card dark:hover:bg-muted"
            aria-label={`Hapus ${item.title}`}
            title="Hapus portofolio"
            onClick={(event) => {
              deleteTrigger.current = event.currentTarget
              event.currentTarget.closest("dialog")?.close()
            }}
          >
            <TrashIcon weight="bold" aria-hidden="true" />
            {withLabels && "Hapus"}
          </Button>
        </AlertDialogTrigger>
        <AlertDialogContent
          onCloseAutoFocus={(event) => {
            const trigger = deleteTrigger.current
            const detail = trigger?.closest("dialog")
            if (detail?.isConnected) {
              event.preventDefault()
              detail.showModal()
              trigger?.focus()
            }
          }}
        >
          <AlertDialogHeader>
            <AlertDialogTitle>Hapus portofolio?</AlertDialogTitle>
            <AlertDialogDescription>
              “{item.title}” akan dihapus dari profilmu.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Batal</AlertDialogCancel>
            <AlertDialogAction
              variant="destructive"
              onClick={() => {
                deleteTrigger.current = null
                onDelete()
              }}
            >
              Hapus portofolio
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  )
}

export function PortfolioSection({
  username,
  manage = false,
}: {
  username: string
  manage?: boolean
}) {
  const { items, update } = useMockPortfolios(username)
  const [expanded, setExpanded] = useState(false)
  function remove(id: string) {
    update((current) => current.filter((entry) => entry.id !== id))
    notify.deleted("Portofolio")
  }
  const visibleItems = manage || expanded ? items : items.slice(0, 3)
  return (
    <section
      aria-label={manage ? "Daftar karya" : undefined}
      aria-labelledby={manage ? undefined : "portfolio-heading"}
      className="space-y-4"
    >
      {!manage && (
        <header>
          <h2 id="portfolio-heading" className="text-2xl font-extrabold">
            Portofolio
          </h2>
          <p className="text-xs text-muted-foreground">
            Pratinjau dengan data contoh
          </p>
        </header>
      )}
      {!items.length && (
        <GlassCard className="p-6">
          {manage ? "Tambahkan karya pertamamu." : "Belum ada portofolio."}
        </GlassCard>
      )}
      <ul
        id="portfolio-list"
        className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3"
      >
        {visibleItems.map((item) => (
          <li className="min-w-0" key={item.id}>
            <CommunityCard
              showDetailLabel={false}
              title={item.title}
              summary={item.description}
              label="Portofolio"
              detail={<PortfolioThumbnail {...item} />}
              detailFooter={<Tags tags={item.tags} />}
              detailActions={
                manage && (
                  <PortfolioActions
                    withLabels
                    item={item}
                    onDelete={() => remove(item.id)}
                  />
                )
              }
              linkAction={
                item.link && (
                  <ButtonPrimary
                    href={item.link}
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    {githubThumbnail(item.link)
                      ? "Buka repositori"
                      : "Buka tautan proyek"}{" "}
                    <ArrowUpRightIcon aria-hidden="true" className="size-4" />
                  </ButtonPrimary>
                )
              }
              actions={
                manage && (
                  <PortfolioActions
                    item={item}
                    onDelete={() => remove(item.id)}
                  />
                )
              }
            >
              <PortfolioThumbnail {...item} />
              <Tags tags={item.tags} />
            </CommunityCard>
          </li>
        ))}
      </ul>
      {!manage && items.length > 3 && (
        <Button
          variant="outline"
          aria-expanded={expanded}
          aria-controls="portfolio-list"
          onClick={() => setExpanded(!expanded)}
        >
          {expanded ? "Tampilkan lebih sedikit" : "Lihat semua karya"}
        </Button>
      )}
    </section>
  )
}
