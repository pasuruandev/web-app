import "server-only"

import {
  FEATURED_TOOLS_LIMIT,
  openSourceTools,
  toolCategories,
  type OpenSourceTool,
} from "@/app/_data/content"
import { apiUrl } from "@/lib/api-url"

export const TOOLS_REVALIDATE_SECONDS = 300

type ApiToolCategory = {
  slug: string
  name: string
}

type ApiTool = {
  slug: string
  name: string
  description: string
  category: string
  categorySlug: string
  url: string
  license: string
  repoUrl: string
  useCases: string[]
  featured: boolean
}

export type PublicToolsCatalog = {
  categories: string[]
  tools: OpenSourceTool[]
}

function toOpenSourceTool(item: ApiTool): OpenSourceTool {
  return {
    name: item.name,
    description: item.description,
    category: item.category,
    url: item.url,
    license: item.license,
    repoUrl: item.repoUrl,
    useCases: Array.isArray(item.useCases) ? item.useCases : [],
    featured: Boolean(item.featured),
  }
}

export async function fetchPublicToolsCatalog(): Promise<PublicToolsCatalog> {
  try {
    const response = await fetch(`${apiUrl}/tools`, {
      next: { revalidate: TOOLS_REVALIDATE_SECONDS, tags: ["tools"] },
    })
    if (!response.ok) {
      return { categories: toolCategories, tools: openSourceTools }
    }

    const body = (await response.json()) as {
      data?: {
        categories?: ApiToolCategory[]
        tools?: ApiTool[]
      }
    }

    const rawTools = body.data?.tools
    const rawCategories = body.data?.categories
    if (!Array.isArray(rawTools) || !Array.isArray(rawCategories)) {
      return { categories: toolCategories, tools: openSourceTools }
    }

    return {
      categories: rawCategories.map((c) => c.name),
      tools: rawTools.map(toOpenSourceTool),
    }
  } catch {
    return { categories: toolCategories, tools: openSourceTools }
  }
}

export async function fetchFeaturedTools(): Promise<{
  featured: OpenSourceTool[]
  totalCount: number
}> {
  const { tools } = await fetchPublicToolsCatalog()
  return {
    featured: tools
      .filter((tool) => tool.featured)
      .slice(0, FEATURED_TOOLS_LIMIT),
    totalCount: tools.length,
  }
}
