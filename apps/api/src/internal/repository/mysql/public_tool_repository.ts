import { asc, desc, eq } from 'drizzle-orm';
import { db } from '@/db';
import { toolCategories, tools } from '@/db/schema';
import type { PublicToolsCatalogEntity } from '@/internal/entity/public_tool_entity';

export interface IPublicToolRepository {
  getCatalog(): Promise<PublicToolsCatalogEntity>;
}

export class PublicToolRepository implements IPublicToolRepository {
  async getCatalog(): Promise<PublicToolsCatalogEntity> {
    const [categoryRows, toolRows] = await Promise.all([
      db
        .select({
          slug: toolCategories.slug,
          name: toolCategories.name,
        })
        .from(toolCategories)
        .where(eq(toolCategories.isActive, true))
        .orderBy(asc(toolCategories.sortOrder), asc(toolCategories.id)),
      db
        .select({
          slug: tools.slug,
          name: tools.name,
          description: tools.description,
          category: toolCategories.name,
          categorySlug: toolCategories.slug,
          url: tools.url,
          license: tools.license,
          repoUrl: tools.repoUrl,
          useCases: tools.useCases,
          featured: tools.featured,
        })
        .from(tools)
        .innerJoin(toolCategories, eq(tools.categoryId, toolCategories.id))
        .orderBy(desc(tools.featured), asc(tools.id)),
    ]);

    return {
      categories: categoryRows,
      tools: toolRows.map((row) => ({
        ...row,
        useCases: Array.isArray(row.useCases) ? row.useCases : [],
      })),
    };
  }
}
