import { eq } from 'drizzle-orm';
import { db } from '../index';
import { toolCategories, tools } from '../schema';

function slugify(value: string): string {
  return value
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

export async function toolSeeder(): Promise<void> {
  const now = new Date();

  const categories = [
    { slug: 'development', name: 'Development', sortOrder: 10 },
    { slug: 'database', name: 'Database', sortOrder: 20 },
    { slug: 'design', name: 'Design', sortOrder: 30 },
    { slug: 'devops', name: 'DevOps', sortOrder: 40 },
    { slug: 'data-ai', name: 'Data & AI', sortOrder: 50 },
    { slug: 'productivity', name: 'Productivity', sortOrder: 60 },
  ];

  const categoryIdByName = new Map<string, number>();

  for (const cat of categories) {
    const existing = await db
      .select({ id: toolCategories.id })
      .from(toolCategories)
      .where(eq(toolCategories.slug, cat.slug))
      .limit(1);

    if (existing.length > 0 && existing[0]) {
      await db
        .update(toolCategories)
        .set({
          name: cat.name,
          sortOrder: cat.sortOrder,
          isActive: true,
          updatedAt: now,
        })
        .where(eq(toolCategories.id, existing[0].id));
      categoryIdByName.set(cat.name, existing[0].id);
      console.log(`[toolSeeder] Updated category: ${cat.name}`);
    } else {
      const [result] = await db.insert(toolCategories).values({
        slug: cat.slug,
        name: cat.name,
        sortOrder: cat.sortOrder,
        isActive: true,
        createdAt: now,
        updatedAt: now,
      });
      categoryIdByName.set(cat.name, Number(result.insertId));
      console.log(`[toolSeeder] Created category: ${cat.name}`);
    }
  }

  const initialTools = [
    {
      name: 'Git',
      description:
        'Version control terdistribusi untuk melacak perubahan kode dan berkolaborasi dalam tim. Fondasi hampir semua alur kerja developer.',
      category: 'Development',
      url: 'https://git-scm.com',
      license: 'GPL-2.0',
      repoUrl: 'https://github.com/git/git',
      useCases: [
        'Versioning kode proyek pribadi maupun tim',
        'Kolaborasi lewat branch dan pull request',
        'Melacak dan membatalkan perubahan dengan aman',
      ],
      featured: true,
    },
    {
      name: 'VSCodium',
      description:
        'Code editor dari source code VS Code, tanpa telemetri Microsoft. Ekstensinya diambil dari registry terbuka Open VSX.',
      category: 'Development',
      url: 'https://vscodium.com',
      license: 'MIT',
      repoUrl: 'https://github.com/VSCodium/vscodium',
      useCases: [
        'Menulis kode untuk hampir semua bahasa pemrograman',
        'Editor tanpa telemetri bawaan',
        'Memasang ekstensi dari registry Open VSX',
      ],
      featured: false,
    },
    {
      name: 'PostgreSQL',
      description:
        'Database relasional yang andal dan kaya fitur, dari JSON sampai full-text search. Cocok untuk proyek kecil hingga skala besar.',
      category: 'Database',
      url: 'https://www.postgresql.org',
      license: 'PostgreSQL License',
      repoUrl: 'https://github.com/postgres/postgres',
      useCases: [
        'Database untuk backend aplikasi web dan mobile',
        'Data relasional dengan transaksi yang aman',
        'Menyimpan dan mencari data JSON dalam satu database',
      ],
      featured: true,
    },
    {
      name: 'DBeaver',
      description:
        'Aplikasi desktop untuk mengelola banyak jenis database, dari MySQL, PostgreSQL, sampai SQLite, dalam satu tempat. Edisi Community-nya open source.',
      category: 'Database',
      url: 'https://dbeaver.io',
      license: 'Apache-2.0',
      repoUrl: 'https://github.com/dbeaver/dbeaver',
      useCases: [
        'Menjalankan dan menyimpan query SQL',
        'Melihat struktur tabel dan relasi lewat ER diagram',
        'Ekspor dan impor data antar database',
      ],
      featured: false,
    },
    {
      name: 'Penpot',
      description:
        'Tools desain dan prototyping berbasis web, alternatif Figma yang bisa di-self-host dan memakai standar web seperti SVG dan CSS.',
      category: 'Design',
      url: 'https://penpot.app',
      license: 'MPL-2.0',
      repoUrl: 'https://github.com/penpot/penpot',
      useCases: [
        'Mendesain UI dan membuat prototipe interaktif',
        'Kolaborasi desainer dan developer dalam satu file',
        'Menyerahkan desain ke developer lengkap dengan kode CSS',
      ],
      featured: true,
    },
    {
      name: 'Inkscape',
      description:
        'Editor grafis vektor untuk ilustrasi, ikon, logo, dan materi publikasi, dengan SVG sebagai format utamanya.',
      category: 'Design',
      url: 'https://inkscape.org',
      license: 'GPL-3.0-or-later',
      repoUrl: 'https://gitlab.com/inkscape/inkscape',
      useCases: [
        'Membuat logo, ikon, dan ilustrasi vektor',
        'Mendesain poster dan materi publikasi event',
        'Menyunting file SVG untuk web',
      ],
      featured: false,
    },
    {
      name: 'Coolify',
      description:
        'Platform self-hosting untuk deploy aplikasi, database, dan layanan di server sendiri, dengan pengalaman mirip Heroku atau Vercel.',
      category: 'DevOps',
      url: 'https://coolify.io',
      license: 'Apache-2.0',
      repoUrl: 'https://github.com/coollabsio/coolify',
      useCases: [
        'Deploy aplikasi dari repository Git ke VPS sendiri',
        'Menjalankan database dan layanan siap pakai',
        'Alternatif hemat dari platform hosting berbayar',
      ],
      featured: true,
    },
    {
      name: 'Uptime Kuma',
      description:
        'Monitoring uptime yang mudah di-self-host. Kirim notifikasi ke Telegram, Discord, dan kanal lain saat layanan sedang down.',
      category: 'DevOps',
      url: 'https://uptime.kuma.pet',
      license: 'MIT',
      repoUrl: 'https://github.com/louislam/uptime-kuma',
      useCases: [
        'Memantau website, API, dan server',
        'Notifikasi otomatis saat layanan down',
        'Membuat status page publik',
      ],
      featured: false,
    },
    {
      name: 'Jupyter',
      description:
        'Notebook interaktif untuk eksplorasi data, eksperimen machine learning, dan dokumentasi kode yang bisa langsung dijalankan.',
      category: 'Data & AI',
      url: 'https://jupyter.org',
      license: 'BSD-3-Clause',
      repoUrl: 'https://github.com/jupyterlab/jupyterlab',
      useCases: [
        'Eksplorasi dan visualisasi data',
        'Eksperimen machine learning langkah demi langkah',
        'Materi belajar dan workshop yang bisa langsung dijalankan',
      ],
      featured: false,
    },
    {
      name: 'Ollama',
      description:
        'Jalankan model bahasa besar (LLM) secara lokal di laptop sendiri, tanpa bergantung pada layanan cloud.',
      category: 'Data & AI',
      url: 'https://ollama.com',
      license: 'MIT',
      repoUrl: 'https://github.com/ollama/ollama',
      useCases: [
        'Mencoba LLM open source seperti Llama dan Gemma',
        'Membangun aplikasi AI tanpa mengirim data ke cloud',
        'Eksperimen AI secara offline',
      ],
      featured: true,
    },
    {
      name: 'LibreOffice',
      description:
        'Paket office lengkap untuk dokumen, spreadsheet, dan presentasi yang kompatibel dengan format Microsoft Office. PasuruanDev pernah berkolaborasi dengan Komunitas LibreOffice Indonesia.',
      category: 'Productivity',
      url: 'https://www.libreoffice.org',
      license: 'MPL-2.0',
      repoUrl: 'https://github.com/LibreOffice/core',
      useCases: [
        'Menulis dokumen, proposal, dan laporan',
        'Mengolah data di spreadsheet',
        'Membuat slide presentasi',
      ],
      featured: true,
    },
    {
      name: 'Excalidraw',
      description:
        'Whiteboard bergaya sketsa tangan untuk menggambar diagram, alur sistem, dan wireframe, lengkap dengan kolaborasi real-time.',
      category: 'Productivity',
      url: 'https://excalidraw.com',
      license: 'MIT',
      repoUrl: 'https://github.com/excalidraw/excalidraw',
      useCases: [
        'Menggambar arsitektur sistem dan alur data',
        'Brainstorming bersama secara real-time',
        'Membuat wireframe dengan cepat',
      ],
      featured: false,
    },
  ];

  for (const item of initialTools) {
    const categoryId = categoryIdByName.get(item.category);
    if (!categoryId) {
      throw new Error(`Missing categoryId for ${item.category}`);
    }

    const slug = slugify(item.name);
    const existing = await db
      .select({ id: tools.id })
      .from(tools)
      .where(eq(tools.slug, slug))
      .limit(1);

    if (existing.length > 0 && existing[0]) {
      await db
        .update(tools)
        .set({
          name: item.name,
          description: item.description,
          categoryId,
          url: item.url,
          license: item.license,
          repoUrl: item.repoUrl,
          useCases: item.useCases,
          featured: item.featured,
          updatedAt: now,
        })
        .where(eq(tools.id, existing[0].id));
      console.log(`[toolSeeder] Updated tool: ${item.name}`);
    } else {
      await db.insert(tools).values({
        slug,
        name: item.name,
        description: item.description,
        categoryId,
        url: item.url,
        license: item.license,
        repoUrl: item.repoUrl,
        useCases: item.useCases,
        featured: item.featured,
        userId: null,
        createdAt: now,
        updatedAt: now,
      });
      console.log(`[toolSeeder] Created tool: ${item.name}`);
    }
  }
}
