import "server-only"

import { headers } from "next/headers"
import { apiUrl } from "@/lib/api-url"

export type MemberArticleStatus =
  "published" | "waiting_acceptance" | "draft" | "archived"

export type MemberArticleCategory = {
  id: number
  slug: string
  name: string
}

export type MemberArticle = {
  id: number
  title: string
  summary: string
  url: string
  category: string
  categorySlug: string
  categoryId: number
  authorName: string
  status: MemberArticleStatus
  createdAt: string
  updatedAt: string
}

export type MemberArticlesPayload = {
  categories: MemberArticleCategory[]
  articles: MemberArticle[]
}

export type SaveMemberArticleInput = {
  title: string
  summary: string
  url: string
  categoryId: number
}

export type MemberArticleActionResult<T = void> =
  | { status: "success"; data?: T }
  | { status: "unauthorized" }
  | { status: "error"; message: string }

type ApiEnvelope<T> = {
  data?: T
  message?: string
}

async function forwardedCookie() {
  return (await headers()).get("cookie") ?? ""
}

export async function fetchMyArticles(): Promise<MemberArticlesPayload | null> {
  try {
    const response = await fetch(`${apiUrl}/articles/me`, {
      headers: { cookie: await forwardedCookie() },
      cache: "no-store",
    })
    if (response.status === 401) {
      return null
    }
    if (!response.ok) {
      return null
    }
    const body = (await response.json()) as ApiEnvelope<MemberArticlesPayload>
    if (!body.data) return null
    return {
      categories: Array.isArray(body.data.categories)
        ? body.data.categories
        : [],
      articles: Array.isArray(body.data.articles) ? body.data.articles : [],
    }
  } catch {
    return null
  }
}

export async function createMyArticle(
  input: SaveMemberArticleInput
): Promise<MemberArticleActionResult<MemberArticle>> {
  try {
    const response = await fetch(`${apiUrl}/articles`, {
      method: "POST",
      headers: {
        "content-type": "application/json",
        cookie: await forwardedCookie(),
      },
      body: JSON.stringify({
        ...input,
        status: "waiting_acceptance",
      }),
      cache: "no-store",
    })

    if (response.status === 401) {
      return { status: "unauthorized" }
    }

    const body = (await response
      .json()
      .catch(() => ({}))) as ApiEnvelope<MemberArticle>
    if (!response.ok) {
      return {
        status: "error",
        message: body.message ?? "Gagal mengirim artikel. Periksa data kamu.",
      }
    }

    return { status: "success", data: body.data }
  } catch {
    return {
      status: "error",
      message: "Tidak dapat terhubung ke server. Silakan coba lagi.",
    }
  }
}

export async function updateMyArticle(
  id: number,
  input: SaveMemberArticleInput
): Promise<MemberArticleActionResult<MemberArticle>> {
  try {
    const response = await fetch(`${apiUrl}/articles/${id}`, {
      method: "PUT",
      headers: {
        "content-type": "application/json",
        cookie: await forwardedCookie(),
      },
      body: JSON.stringify(input),
      cache: "no-store",
    })

    if (response.status === 401) {
      return { status: "unauthorized" }
    }

    const body = (await response
      .json()
      .catch(() => ({}))) as ApiEnvelope<MemberArticle>
    if (!response.ok) {
      return {
        status: "error",
        message:
          body.message ?? "Gagal memperbarui artikel. Periksa data kamu.",
      }
    }

    return { status: "success", data: body.data }
  } catch {
    return {
      status: "error",
      message: "Tidak dapat terhubung ke server. Silakan coba lagi.",
    }
  }
}

export async function deleteMyArticle(
  id: number
): Promise<MemberArticleActionResult> {
  try {
    const response = await fetch(`${apiUrl}/articles/${id}`, {
      method: "DELETE",
      headers: {
        cookie: await forwardedCookie(),
      },
      cache: "no-store",
    })

    if (response.status === 401) {
      return { status: "unauthorized" }
    }

    const body = (await response
      .json()
      .catch(() => ({}))) as ApiEnvelope<unknown>
    if (!response.ok) {
      return {
        status: "error",
        message: body.message ?? "Gagal menghapus artikel.",
      }
    }

    return { status: "success" }
  } catch {
    return {
      status: "error",
      message: "Tidak dapat terhubung ke server. Silakan coba lagi.",
    }
  }
}
