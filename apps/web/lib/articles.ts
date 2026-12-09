import "server-only"

import {
  articleCategories,
  articles,
  type ArticleItem,
} from "@/app/_data/content"
import { apiUrl } from "@/lib/api-url"

export const ARTICLES_REVALIDATE_SECONDS = 60

type ApiArticleCategory = {
  id: number
  slug: string
  name: string
}

type ApiArticle = {
  id: number
  title: string
  summary: string
  url: string
  category: string
  categorySlug: string
  categoryId: number
  authorName: string
  authorUsername: string | null
  authorImage: string | null
}

export type PublicArticlesCatalog = {
  categories: string[]
  articles: ArticleItem[]
}

function toArticleItem(item: ApiArticle): ArticleItem {
  return {
    id: item.id,
    title: item.title,
    category: item.category,
    authorName: item.authorName,
    authorUsername: item.authorUsername ?? null,
    authorImage: item.authorImage ?? null,
    summary: item.summary,
    url: item.url,
  }
}

export async function fetchPublicArticlesCatalog(): Promise<PublicArticlesCatalog> {
  try {
    const response = await fetch(`${apiUrl}/articles?status=published`, {
      next: { revalidate: ARTICLES_REVALIDATE_SECONDS, tags: ["articles"] },
    })
    if (!response.ok) {
      return { categories: articleCategories, articles }
    }

    const body = (await response.json()) as {
      data?: {
        categories?: ApiArticleCategory[]
        articles?: ApiArticle[]
      }
    }

    const rawArticles = body.data?.articles
    const rawCategories = body.data?.categories
    if (!Array.isArray(rawArticles) || !Array.isArray(rawCategories)) {
      return { categories: articleCategories, articles }
    }

    return {
      categories: rawCategories.map((c) => c.name),
      articles: rawArticles.map(toArticleItem),
    }
  } catch {
    return { categories: articleCategories, articles }
  }
}
