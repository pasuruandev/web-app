"use client"

import { useSyncExternalStore } from "react"
import poster from "@/assets/pasuruandev/poster-uiux-figma-2018.jpg"

export type Portfolio = {
  id: string
  title: string
  description: string
  tags: string[]
  link: string
  image: string
}

const examples: Portfolio[] = [
  {
    id: "workshop",
    title: "Poster Workshop UI/UX",
    description:
      "Desain poster untuk sesi belajar UI/UX komunitas PasuruanDev.",
    tags: ["Figma", "Desain UI"],
    image: poster.src,
    link: "",
  },
  {
    id: "web",
    title: "Web Komunitas PasuruanDev",
    description: "Aplikasi web untuk kegiatan dan profil anggota komunitas.",
    tags: ["Next.js", "TypeScript"],
    image: "",
    link: "https://github.com/pasuruandev/web-app",
  },
  {
    id: "katalog",
    title: "Katalog Banyu Biru",
    description: "Katalog produk usaha lokal di sekitar Pasuruan.",
    tags: ["Laravel", "Tailwind CSS"],
    image: "",
    link: "",
  },
  {
    id: "agenda",
    title: "Agenda Komunitas",
    description: "Kalender kegiatan untuk anggota komunitas.",
    tags: ["React"],
    link: "",
    image: "",
  },
]

const profiles = new Map<string, Portfolio[]>()
const listeners = new Set<() => void>()
function subscribe(listener: () => void) {
  listeners.add(listener)
  return () => {
    listeners.delete(listener)
  }
}

export function useMockPortfolios(username: string) {
  const key = username.toLowerCase()
  const items = useSyncExternalStore(
    subscribe,
    () => profiles.get(key) ?? examples,
    () => examples
  )
  function update(change: (current: Portfolio[]) => Portfolio[]) {
    profiles.set(key, change(profiles.get(key) ?? examples))
    listeners.forEach((listener) => listener())
  }
  return { items, update }
}

export function githubThumbnail(link: string) {
  const repo = /^https:\/\/github\.com\/([a-z\d-]+)\/([\w.-]+)\/?$/i.exec(link)
  if (!repo || repo[2] === "." || repo[2] === "..") return ""
  return `https://opengraph.githubassets.com/1/${repo[1]}/${repo[2]}`
}
