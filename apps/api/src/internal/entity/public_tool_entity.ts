export interface PublicToolCategoryEntity {
  slug: string;
  name: string;
}

export interface PublicToolEntity {
  slug: string;
  name: string;
  description: string;
  category: string;
  categorySlug: string;
  url: string;
  license: string;
  repoUrl: string;
  useCases: string[];
  featured: boolean;
}

export interface PublicToolsCatalogEntity {
  categories: PublicToolCategoryEntity[];
  tools: PublicToolEntity[];
}
