import type { StaticImageData } from "next/image"
import type { Icon } from "@phosphor-icons/react"
import {
  BooksIcon,
  BrainIcon,
  BriefcaseIcon,
  CalendarDotsIcon,
  ChalkboardTeacherIcon,
  ChatsCircleIcon,
  CloudIcon,
  CodeIcon,
  CoffeeIcon,
  DeviceMobileIcon,
  HandshakeIcon,
  HeartIcon,
  LaptopIcon,
  LightbulbIcon,
  MicrophoneStageIcon,
  PaintBrushIcon,
  ShareNetworkIcon,
  ShieldCheckIcon,
  TrophyIcon,
  UsersThreeIcon,
} from "@phosphor-icons/react/ssr"

import photoNgabuburit from "@/assets/pasuruandev/ngabuburit-2019-panel.jpg"
import photoLaunching from "@/assets/pasuruandev/meetup-1-launching.webp"
import photoWorkshop from "@/assets/pasuruandev/workshop-praktik.webp"
import photoSharing from "@/assets/pasuruandev/sharing-session.webp"
import photoKolaborasi from "@/assets/pasuruandev/kolaborasi-libreoffice.webp"
import photoSertifikat from "@/assets/pasuruandev/penyerahan-sertifikat.webp"
import posterBackendWar from "@/assets/pasuruandev/poster-backend-war-2017.jpg"
import posterNgabuburit from "@/assets/pasuruandev/poster-ngabuburit-2019.jpg"
import posterUiux from "@/assets/pasuruandev/poster-uiux-figma-2018.jpg"
import posterHackathon from "@/assets/pasuruandev/poster-hackathon-bncc-2022.jpg"
import posterDevWorkshop from "@/assets/pasuruandev/poster-developer-workshop-2022.jpg"
import mentorRaka from "@/assets/pasuruandev/mentors/mentor-raka.jpg"
import mentorDimas from "@/assets/pasuruandev/mentors/mentor-dimas.jpg"
import mentorNadia from "@/assets/pasuruandev/mentors/mentor-nadia.jpg"
import mentorFajar from "@/assets/pasuruandev/mentors/mentor-fajar.jpg"
import mentorAulia from "@/assets/pasuruandev/mentors/mentor-aulia.jpg"
import mentorBagus from "@/assets/pasuruandev/mentors/mentor-bagus.jpg"

/* -------------------------------------------------------------------------- */
/* Types                                                                      */
/* -------------------------------------------------------------------------- */

export type NavItem = { label: string; href: string }

export type ArticleCategory =
  "Frontend" | "Backend" | "UI/UX Design" | "Mobile" | "Data & AI" | "DevOps"

export type ArticleItem = {
  id?: number
  title: string
  category: string
  authorName: string
  authorUsername?: string | null
  authorImage?: string | null
  summary: string
  url: string
}

export type EventCategory =
  | "Tech Meetup"
  | "Workshop"
  | "Tech Talk"
  | "Sharing Session"
  | "Hackathon"
  | "Community Gathering"

export type EventItem = {
  slug: string
  title: string
  category: EventCategory
  status: "upcoming" | "completed"
  /** ISO date of the first day, used for <time dateTime> */
  date: string
  dateLabel: string
  timeLabel?: string
  location: string
  isOnline: boolean
  description: string
  banner?: StaticImageData | string
  /** "poster" keeps the whole flyer visible instead of cropping it */
  bannerFit?: "cover" | "poster"

  /* --- Detail page ------------------------------------------------------ */
  /** ISO date of the last day, for multi-day events */
  endDate?: string
  /** 24-hour clock in WIB (UTC+7), used for structured data */
  startTime?: string
  endTime?: string
  /** Full street address of the venue (offline events) */
  address?: string
  hashtag?: string
  organizer?: string
  /** Long-form description, one entry per paragraph. Falls back to `description`. */
  longDescription?: string[]
  benefits?: string[]
  /** Practical notes for attendees, e.g. what to bring */
  notes?: string[]
  /** Leave empty while speakers have not been announced */
  speakers?: EventSpeaker[]
  agenda?: EventAgendaItem[]
  partners?: EventPartnerGroup[]
  /** Registration fee in rupiah. 0 means free; omit when unknown or tiered. */
  fee?: number
  /** Maximum number of participants; omit when unlimited. */
  capacity?: number
  /** Whether member registrations require manual admin verification. */
  requiresVerification?: boolean
  /** Only for events that can still be joined */
  registration?: { label: string; url: string }
}

export type EventSpeaker = {
  name: string
  role: string
  /** Session or topic the speaker covers */
  topic?: string
  image?: string | null
  username?: string | null
}

export type EventAgendaItem = {
  time: string
  title: string
  description?: string
}

export type EventPartnerGroup = { label: string; names: string[] }

export type GalleryCategory =
  | "Tech Meetup"
  | "Workshop"
  | "Sharing Session"
  | "Community Gathering"
  | "Kolaborasi"
  | "Dokumentasi Event"

export type GalleryItem = {
  id: string
  image: StaticImageData
  alt: string
  event: string
  category: GalleryCategory
  dateLabel?: string
  location?: string
  /** Tile size in the photo grid */
  layout?: "large" | "tall" | "wide"
}

export type MentorItem = {
  username: string
  name: string
  role: string
  bio: string
  expertise: string[]
  image?: StaticImageData
}

/* -------------------------------------------------------------------------- */
/* Site                                                                       */
/* -------------------------------------------------------------------------- */

export const site = {
  name: "Pasuruan.dev",
  tagline: "Learn, Code, Share",
  location: "Pasuruan, Jawa Timur, Indonesia",
  description:
    "Komunitas pegiat teknologi di Pasuruan untuk belajar, berbagi pengalaman, membangun koneksi, dan berkembang bersama.",
  /** Official community chat */
  joinUrl: "https://t.me/pasuruandev",
  /** Combined sign-in / sign-up page, the destination of "Gabung Komunitas" */
  signInUrl: "/masuk",
  /** Beranda of the member area, where a signed-in member lands */
  memberUrl: "/member",
  /** Two-step profile setup every new member goes through before the member area */
  onboardingUrl: "/onboarding",
  /** Page listing every event, with search and filters */
  eventsUrl: "/events",
  /** Page listing every recommended open source tool, with filters */
  toolsUrl: "/tools",
  /** Page listing articles written by community members */
  articlesUrl: "/artikel",
  email: "pasuruandev@gmail.com",
  /**
   * Public origin, used for canonical URLs, Open Graph and structured data.
   * Set NEXT_PUBLIC_SITE_URL in production, e.g. https://pasuruan.dev
   */
  url: (process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3010").replace(
    /\/$/,
    ""
  ),
}

export const socials = [
  {
    label: "Instagram",
    handle: "@pasuruan.dev",
    href: "https://instagram.com/pasuruan.dev",
  },
  {
    label: "GitHub",
    handle: "github.com/pasuruandev",
    href: "https://github.com/pasuruandev",
  },
  {
    label: "Medium",
    handle: "medium.com/pasuruandev",
    href: "https://medium.com/pasuruandev",
  },
  // TODO: tambahkan LinkedIn / WhatsApp / Discord jika sudah tersedia.
] as const

export const navItems: NavItem[] = [
  { label: "Home", href: "#home" },
  { label: "Tentang", href: "#tentang" },
  { label: "Event", href: site.eventsUrl },
  { label: "Mentor", href: "#mentor" },
  { label: "Free Tools", href: site.toolsUrl },
  { label: "Artikel", href: site.articlesUrl },
]

/**
 * Link for a nav item on the current page. "#event" is a section of the
 * landing page, so on other pages it needs the landing page's path in front
 * of it (`base` is "" on the landing page and "/" elsewhere). A path such as
 * "/tools" is already absolute and is returned as is.
 */
export function resolveNavHref(href: string, base: string) {
  return href.startsWith("#") ? `${base}${href}` : href
}

/* -------------------------------------------------------------------------- */
/* Hero                                                                       */
/* -------------------------------------------------------------------------- */

export const stats = [
  // Jumlah anggota grup Telegram resmi (584 per 19 Nov 2026).
  { value: "580+", label: "Total Member" },
  // Minimal 8 meetup mandiri (2017–2019) + 3 event partner (2022).
  // TODO: ganti dengan angka resmi dari pengurus.
  { value: "10+", label: "Event" },
  { value: "6", label: "Bidang " },
  // Ulang tahun ke-2 dirayakan Mei 2019.
  { value: "2017", label: "Tahun Berdiri" },
]

export const heroPhoto = {
  image: photoNgabuburit,
  alt: "Enam pembicara dan moderator berbincang di panggung NgabuburIT, dengan banner PasuruanDev di belakang mereka.",
  caption: "NgabuburIT · Ulang tahun ke-2 PasuruanDev",
  dateLabel: "26 Mei 2019",
}

/* -------------------------------------------------------------------------- */
/* About                                                                      */
/* -------------------------------------------------------------------------- */

export const about = {
  paragraphs: [
    "PasuruanDev merupakan komunitas yang dibangun untuk menghubungkan individu dengan minat yang sama dalam dunia teknologi, khususnya di wilayah Pasuruan dan sekitarnya.",
    "Kami percaya bahwa perkembangan teknologi akan lebih bermakna ketika pengetahuan, pengalaman, dan kesempatan dapat dibagikan bersama.",
  ],
  vision:
    "Menjadi ekosistem komunitas teknologi yang aktif, inklusif, dan kolaboratif dalam mendukung perkembangan talenta digital di Pasuruan.",
  missions: [
    "Membangun jaringan antarpegiat teknologi",
    "Menyelenggarakan kegiatan edukasi dan berbagi pengetahuan",
    "Mendorong kolaborasi dalam pengembangan teknologi",
    "Membantu anggota meningkatkan kemampuan teknis dan profesional",
    "Membuka akses terhadap peluang dan informasi di industri teknologi",
  ],
  photo: {
    image: photoLaunching,
    alt: "Foto bersama puluhan peserta di depan banner #1 MeetUp & Launching PasuruanDev.",
    caption: "#1 Meetup & Launching PasuruanDev",
  },
}

export const values: { title: string; description: string; icon: Icon }[] = [
  {
    title: "Collaboration",
    description: "Berkembang melalui kerja sama",
    icon: HandshakeIcon,
  },
  {
    title: "Knowledge Sharing",
    description: "Berbagi ilmu dan pengalaman",
    icon: BooksIcon,
  },
  {
    title: "Innovation",
    description: "Mendorong kreativitas dan inovasi",
    icon: LightbulbIcon,
  },
  {
    title: "Inclusivity",
    description: "Terbuka untuk semua tingkat pengalaman",
    icon: HeartIcon,
  },
]

/* -------------------------------------------------------------------------- */
/* Events                                                                     */
/* -------------------------------------------------------------------------- */

export const eventCategories: { name: EventCategory; icon: Icon }[] = [
  { name: "Tech Meetup", icon: UsersThreeIcon },
  { name: "Workshop", icon: LaptopIcon },
  { name: "Tech Talk", icon: MicrophoneStageIcon },
  { name: "Sharing Session", icon: ChatsCircleIcon },
  { name: "Hackathon", icon: TrophyIcon },
  { name: "Community Gathering", icon: CoffeeIcon },
]

export const events: EventItem[] = [
  // CONTOH: tiga event "upcoming" di bawah ini (termasuk agenda, benefit, dan
  // catatan) hanya data contoh untuk desain. Ganti dengan event yang benar-benar
  // dijadwalkan sebelum dipublikasikan. Kosongkan `speakers` sampai pemateri
  // diumumkan; halaman detail akan menampilkan "akan diumumkan".
  {
    slug: "meetup-web-modern-nextjs",
    title: "Meetup: Membangun Web Modern dengan Next.js",
    category: "Tech Meetup",
    status: "upcoming",
    date: "2026-12-05",
    startTime: "09:00",
    endTime: "12:00",
    dateLabel: "Sabtu, 5 Desember 2026",
    timeLabel: "09.00 – 12.00 WIB",
    location: "Pasuruan (lokasi diumumkan di Telegram)",
    isOnline: false,
    description:
      "Ngobrol santai seputar arsitektur web modern, dari routing sampai deployment, ditutup dengan sesi tanya jawab.",
    longDescription: [
      "Ngobrol santai seputar arsitektur web modern: bagaimana routing, rendering di server, dan deployment bekerja bersama di Next.js.",
      "Cocok untuk developer yang sudah mengenal React dan ingin memahami praktik terbaru, maupun pemula yang penasaran dengan ekosistemnya. Acara ditutup dengan sesi tanya jawab dan networking.",
    ],
    benefits: [
      "Memahami alur kerja web modern dari routing sampai deployment",
      "Tanya jawab langsung dengan sesama developer",
      "Memperluas jaringan dengan komunitas teknologi Pasuruan",
    ],
    notes: [
      "Bawa laptop jika ingin mengikuti sambil mencoba kode.",
      "Lokasi akan diumumkan di grup Telegram resmi.",
    ],
    agenda: [
      { time: "08.30", title: "Registrasi dan networking" },
      { time: "09.00", title: "Pembukaan" },
      {
        time: "09.15",
        title: "Sesi 1: Routing dan rendering",
        description: "Cara kerja routing, server component, dan data fetching.",
      },
      {
        time: "10.15",
        title: "Sesi 2: Deployment dan performa",
        description: "Membawa aplikasi ke produksi dengan tetap cepat.",
      },
      { time: "11.15", title: "Tanya jawab dan diskusi" },
      { time: "12.00", title: "Penutup" },
    ],
    fee: 0,
    registration: {
      label: "Daftar via Telegram",
      url: site.joinUrl,
    },
  },
  {
    slug: "workshop-figma-untuk-pemula",
    title: "Workshop UI/UX: Figma untuk Pemula",
    category: "Workshop",
    status: "upcoming",
    date: "2026-12-19",
    startTime: "13:00",
    endTime: "16:00",
    dateLabel: "Sabtu, 19 Desember 2026",
    timeLabel: "13.00 – 16.00 WIB",
    location: "Online via Zoom",
    isOnline: true,
    description:
      "Praktik langsung merancang wireframe hingga prototipe interaktif. Cocok untuk yang baru mulai belajar desain.",
    longDescription: [
      "Praktik langsung merancang wireframe hingga prototipe interaktif di Figma, dari nol.",
      "Tidak perlu pengalaman desain sebelumnya. Peserta akan mengikuti langkah demi langkah sampai punya prototipe sederhana yang bisa dibagikan.",
    ],
    benefits: [
      "Menguasai dasar Figma: frame, komponen, dan auto layout",
      "Membuat prototipe interaktif pertama kamu",
      "Mendapat umpan balik langsung saat sesi praktik",
    ],
    notes: [
      "Siapkan laptop dan mouse.",
      "Daftar akun Figma gratis di figma.com sebelum acara dimulai.",
      "Tautan Zoom dikirim lewat grup Telegram menjelang acara.",
    ],
    agenda: [
      { time: "13.00", title: "Pembukaan dan pengenalan Figma" },
      {
        time: "13.30",
        title: "Wireframe: dari sketsa ke layout",
        description: "Menyusun layout dan hierarki informasi.",
      },
      { time: "14.30", title: "Istirahat" },
      {
        time: "14.45",
        title: "Prototipe interaktif",
        description: "Menghubungkan layar dan menambahkan interaksi.",
      },
      { time: "15.45", title: "Review dan tanya jawab" },
    ],
    fee: 0,
    registration: {
      label: "Daftar via Telegram",
      url: site.joinUrl,
    },
  },
  {
    slug: "tech-talk-ai-untuk-developer",
    title: "Tech Talk: AI dalam Workflow Developer",
    category: "Tech Talk",
    status: "upcoming",
    date: "2027-01-16",
    startTime: "19:00",
    endTime: "21:00",
    dateLabel: "Sabtu, 16 Januari 2027",
    timeLabel: "19.00 – 21.00 WIB",
    location: "Online via Zoom",
    isOnline: true,
    description:
      "Berbagi pengalaman memakai AI untuk menulis, me-review, dan menguji kode dengan tetap menjaga kualitas.",
    longDescription: [
      "Berbagi pengalaman memakai AI untuk menulis, me-review, dan menguji kode, dengan tetap menjaga kualitas dan keamanan.",
      "Sesi ini membahas kapan AI membantu, kapan perlu hati-hati, dan kebiasaan kerja yang membuat hasilnya bisa diandalkan.",
    ],
    benefits: [
      "Contoh nyata memakai AI di pekerjaan sehari-hari",
      "Tips menjaga kualitas kode yang dibantu AI",
      "Diskusi terbuka bersama sesama developer",
    ],
    notes: ["Tautan Zoom dikirim lewat grup Telegram menjelang acara."],
    agenda: [
      { time: "19.00", title: "Pembukaan" },
      { time: "19.10", title: "Memakai AI untuk menulis kode" },
      { time: "19.50", title: "Review dan pengujian dengan bantuan AI" },
      { time: "20.30", title: "Tanya jawab" },
      { time: "21.00", title: "Penutup" },
    ],
    fee: 0,
    registration: {
      label: "Daftar via Telegram",
      url: site.joinUrl,
    },
  },

  // Event yang sudah berlangsung. Data pemateri, lokasi, biaya, dan mitra
  // diambil dari poster resmi masing-masing event.
  {
    slug: "ngabuburit-diskusi-startup-industri-4-0",
    title: "NgabuburIT: Diskusi Startup dan Industri 4.0",
    category: "Tech Talk",
    status: "completed",
    date: "2019-05-26",
    startTime: "15:00",
    dateLabel: "Minggu, 26 Mei 2019",
    timeLabel: "15.00 WIB",
    location: "STMIK Yadika Bangil, Pasuruan",
    address: "Jl. Bader No.9, Kwangsan, Kalirejo, Bangil, Pasuruan",
    isOnline: false,
    hashtag: "#2ndAnniversaryPasdev",
    organizer: "PasuruanDev",
    description:
      "Diskusi menjelang berbuka bersama praktisi startup dan industri, sekaligus merayakan ulang tahun ke-2 PasuruanDev.",
    longDescription: [
      "NgabuburIT adalah diskusi menjelang berbuka puasa bersama praktisi startup dan industri, sekaligus perayaan ulang tahun ke-2 PasuruanDev.",
      "Empat pemateri dari dunia startup dan pengembangan perangkat lunak berbagi pandangan tentang peluang dan tantangan di era Industri 4.0, ditutup dengan buka puasa bersama.",
    ],
    benefits: ["Takjil dan ifthor", "Knowledge", "Relation"],
    speakers: [
      {
        name: "Doni Rubiagatra",
        role: "Software Engineer, kumparan",
      },
      { name: "M. Irsyad", role: "Founder, Lazday Indonesia" },
      { name: "M. Amirul Ihsan", role: "Founder, Kawan Koding" },
      { name: "Arfian Adam", role: "Front End Engineer, Sherpany" },
    ],
    partners: [
      { label: "Didukung oleh", names: ["Niagahoster", "Dicoding"] },
      { label: "Media partner", names: ["Kawan Koding", "Petani Kode"] },
    ],
    fee: 0,
    banner: posterNgabuburit,
    bannerFit: "poster",
  },
  {
    slug: "learn-ui-ux-design-figma",
    title: "Learn UI/UX Design: Build Prototype with Figma",
    category: "Workshop",
    status: "completed",
    date: "2018-11-25",
    startTime: "09:00",
    dateLabel: "Minggu, 25 November 2018",
    timeLabel: "09.00 WIB",
    location: "Lab Komputer STMIK Yadika Bangil",
    address: "Jl. Bader No.9, Kwangsan, Kalirejo, Bangil, Pasuruan",
    isOnline: false,
    hashtag: "#Meetup7th",
    organizer: "PasuruanDev",
    description:
      "Meetup ke-7: praktik merancang tampilan aplikasi dan membuat prototipe langsung di Figma.",
    longDescription: [
      "Meetup ke-7 PasuruanDev berupa workshop praktik merancang tampilan aplikasi dan membuat prototipe langsung di Figma.",
      "Peserta belajar alur kerja desainer UI/UX, dari menyusun tampilan hingga menghubungkannya menjadi prototipe yang bisa dicoba.",
    ],
    benefits: ["E-Certificate", "Knowledge", "Snack", "Relation"],
    notes: [
      "Bawa laptop dan mouse.",
      "Daftar akun di figma.com sebelum acara.",
      "Gratis untuk umum.",
    ],
    speakers: [
      {
        name: "Muhammad Wildan Wari",
        role: "UI/UX Designer, Rumah Koding Bersama",
        topic: "Build Prototype with Figma",
      },
    ],
    partners: [
      { label: "Didukung oleh", names: ["Greatcode"] },
      {
        label: "Media partner",
        names: ["Pojok Media", "Tekno Event", "Kawan Koding"],
      },
      { label: "Community partner", names: ["IndUX"] },
    ],
    fee: 0,
    banner: posterUiux,
    bannerFit: "poster",
  },
  {
    slug: "backend-war-nodejs-vs-php",
    title: "Backend War: Node.js vs PHP",
    category: "Tech Meetup",
    status: "completed",
    date: "2017-05-13",
    startTime: "09:00",
    dateLabel: "Minggu, 13 Mei 2017",
    timeLabel: "09.00 WIB",
    location: "Universitas Yudharta, Purwosari",
    address: "Jl. Yudharta No.7, Sengonagung, Purwosari, Pasuruan",
    isOnline: false,
    organizer: "PasuruanDev",
    description:
      "Adu argumen seru antara dua teknologi backend populer, dibawakan oleh dua developer lokal.",
    longDescription: [
      "Backend War mempertemukan dua teknologi backend populer, Node.js dan PHP, dalam adu argumen yang seru namun tetap santai.",
      "Dua developer lokal membela pilihannya masing-masing. Peserta bisa membandingkan kelebihan, kekurangan, dan kapan masing-masing cocok dipakai.",
    ],
    speakers: [
      {
        name: "M. Dayu Anwar",
        role: "Backend Developer",
        topic: "Node.js",
      },
      {
        name: "Adam Maulana D.",
        role: "Freelance Web Developer",
        topic: "PHP",
      },
    ],
    partners: [
      { label: "Media partner", names: ["Pojok Media", "Tekno Event"] },
    ],
    banner: posterBackendWar,
    bannerFit: "poster",
  },
  {
    slug: "hackathon-5-0-technoscape",
    title: "Hackathon 5.0 · Technoscape BNCC",
    category: "Hackathon",
    status: "completed",
    date: "2022-06-18",
    endDate: "2022-06-20",
    dateLabel: "18 – 20 Juni 2022",
    location: "Online via Zoom",
    isOnline: true,
    organizer: "BNCC Binus University · Technoscape",
    description:
      "Envision an idea and actualize it through your code. PasuruanDev turut mendukung sebagai media partner.",
    longDescription: [
      'Hackathon 5.0 adalah bagian dari Technoscape yang diselenggarakan BNCC (Computer Club) Binus University, dengan tema "Envision an Idea and Actualize It through Your Code".',
      "Peserta membentuk tim beranggotakan 1 sampai 4 orang, lalu mewujudkan ide menjadi kode selama tiga hari lewat Zoom. PasuruanDev turut mendukung sebagai media partner.",
    ],
    benefits: [
      "Mentoring bersama para ahli",
      "Menambah nilai CV",
      "Peluang wawancara kerja",
      "Menambah koneksi",
      "Meningkatkan keterampilan",
    ],
    notes: [
      "Total hadiah (prize pool) Rp7.000.000.",
      "Tim beranggotakan 1 sampai 4 orang.",
      "Early Bird (20 Mei – 3 Juni 2022): Binusian Rp85.000, Non-Binusian Rp105.000 per tim.",
      "General (4 – 12 Juni 2022): Binusian Rp100.000, Non-Binusian Rp120.000 per tim.",
    ],
    partners: [
      { label: "Platinum sponsor", names: ["Brick"] },
      {
        label: "Official partner",
        names: ["Gojek (Learning Partner)", "tiket.com (Empowering Affiliate)"],
      },
      {
        label: "Disponsori oleh",
        names: ["Brick", "SanDisk", "Astro", "Pinhome", "Dewaweb"],
      },
      { label: "Media partner", names: ["PasuruanDev"] },
    ],
    banner: posterHackathon,
    bannerFit: "poster",
  },
  {
    slug: "developer-workshop-technoscape",
    title: "Developer Workshop · Technoscape BNCC",
    category: "Workshop",
    status: "completed",
    date: "2022-06-09",
    endDate: "2022-06-12",
    startTime: "17:10",
    endTime: "21:00",
    dateLabel: "9 – 12 Juni 2022",
    location: "Online via Zoom",
    isOnline: true,
    organizer: "BNCC Binus University · Technoscape",
    description:
      "Workshop Golang + Docker dan REST API dengan ExpressJS & Firestore. PasuruanDev sebagai media partner.",
    longDescription: [
      'Developer Workshop dari Technoscape BNCC Binus University dengan tema "Scale Up Your Technology Skills and Boost Your Career".',
      "Ada dua topik, masing-masing dibawakan engineer dari Brick dalam dua sesi online: membangun proyek Golang dan men-deploy-nya dengan Docker, serta membuat REST API untuk aplikasi web memakai ExpressJS dan Firestore. PasuruanDev turut mendukung sebagai media partner.",
    ],
    speakers: [
      {
        name: "Rayhan Shidqi",
        role: "Back End Engineer, Brick",
        topic: "Build a Project with Golang and Deploy It with Docker",
      },
      {
        name: "Muhammad Abdulloh",
        role: "Software Engineer, Brick",
        topic: "Develop RestAPI for Web App Using ExpressJS and Firestore",
      },
    ],
    agenda: [
      {
        time: "Kamis, 9 Juni · 17.10 – 20.20 WIB",
        title: "Golang dan Docker, sesi 1",
        description: "Rayhan Shidqi",
      },
      {
        time: "Jumat, 10 Juni · 18.20 – 21.00 WIB",
        title: "Golang dan Docker, sesi 2",
        description: "Rayhan Shidqi",
      },
      {
        time: "Sabtu, 11 Juni · 17.10 – 20.20 WIB",
        title: "REST API dengan ExpressJS dan Firestore, sesi 1",
        description: "Muhammad Abdulloh",
      },
      {
        time: "Minggu, 12 Juni · 18.20 – 21.00 WIB",
        title: "REST API dengan ExpressJS dan Firestore, sesi 2",
        description: "Muhammad Abdulloh",
      },
    ],
    partners: [
      { label: "Platinum sponsor", names: ["Brick"] },
      {
        label: "Official partner",
        names: ["Gojek (Learning Partner)", "tiket.com (Empowering Affiliate)"],
      },
      {
        label: "Disponsori oleh",
        names: ["Brick", "SanDisk", "Astro", "Pinhome", "Dewaweb"],
      },
      { label: "Media partner", names: ["PasuruanDev"] },
    ],
    fee: 45000,
    banner: posterDevWorkshop,
    bannerFit: "poster",
  },
]

export function getEventBySlug(slug: string) {
  return events.find((event) => event.slug === slug)
}

/** Other events to suggest on a detail page: upcoming first, then newest. */
export function getRelatedEvents(slug: string, limit = 3) {
  const rank = (e: EventItem) => (e.status === "upcoming" ? 0 : 1)
  return events
    .filter((event) => event.slug !== slug)
    .sort((a, b) => rank(a) - rank(b) || b.date.localeCompare(a.date))
    .slice(0, limit)
}

/* -------------------------------------------------------------------------- */
/* Open source tools                                                          */
/* -------------------------------------------------------------------------- */

export type ToolCategory =
  | "Development"
  | "Database"
  | "Design"
  | "DevOps"
  | "Data & AI"
  | "Productivity"

/** Category order for the filter buttons on the tools page. */
export const toolCategories: ToolCategory[] = [
  "Development",
  "Database",
  "Design",
  "DevOps",
  "Data & AI",
  "Productivity",
]

export type OpenSourceTool = {
  name: string
  description: string
  category: string
  /** Official website */
  url: string
  /** Main license, as an SPDX id where one exists */
  license: string
  /** Source code repository (an official mirror is fine) */
  repoUrl: string
  /** What members use it for, shown in the detail popup. Two to four items. */
  useCases: string[]
  /** Shown in the landing page section (up to `FEATURED_TOOLS_LIMIT`) */
  featured?: boolean
}

/**
 * Proven open source tools recommended by PasuruanDev members, shown on the
 * landing page. Keep each description to one or two sentences.
 */
export const openSourceTools: OpenSourceTool[] = [
  {
    name: "Git",
    description:
      "Version control terdistribusi untuk melacak perubahan kode dan berkolaborasi dalam tim. Fondasi hampir semua alur kerja developer.",
    category: "Development",
    url: "https://git-scm.com",
    license: "GPL-2.0",
    repoUrl: "https://github.com/git/git",
    useCases: [
      "Versioning kode proyek pribadi maupun tim",
      "Kolaborasi lewat branch dan pull request",
      "Melacak dan membatalkan perubahan dengan aman",
    ],
    featured: true,
  },
  {
    name: "VSCodium",
    description:
      "Code editor dari source code VS Code, tanpa telemetri Microsoft. Ekstensinya diambil dari registry terbuka Open VSX.",
    category: "Development",
    url: "https://vscodium.com",
    license: "MIT",
    repoUrl: "https://github.com/VSCodium/vscodium",
    useCases: [
      "Menulis kode untuk hampir semua bahasa pemrograman",
      "Editor tanpa telemetri bawaan",
      "Memasang ekstensi dari registry Open VSX",
    ],
  },
  {
    name: "PostgreSQL",
    description:
      "Database relasional yang andal dan kaya fitur, dari JSON sampai full-text search. Cocok untuk proyek kecil hingga skala besar.",
    category: "Database",
    url: "https://www.postgresql.org",
    license: "PostgreSQL License",
    repoUrl: "https://github.com/postgres/postgres",
    useCases: [
      "Database untuk backend aplikasi web dan mobile",
      "Data relasional dengan transaksi yang aman",
      "Menyimpan dan mencari data JSON dalam satu database",
    ],
    featured: true,
  },
  {
    name: "DBeaver",
    description:
      "Aplikasi desktop untuk mengelola banyak jenis database, dari MySQL, PostgreSQL, sampai SQLite, dalam satu tempat. Edisi Community-nya open source.",
    category: "Database",
    url: "https://dbeaver.io",
    license: "Apache-2.0",
    repoUrl: "https://github.com/dbeaver/dbeaver",
    useCases: [
      "Menjalankan dan menyimpan query SQL",
      "Melihat struktur tabel dan relasi lewat ER diagram",
      "Ekspor dan impor data antar database",
    ],
  },
  {
    name: "Penpot",
    description:
      "Tools desain dan prototyping berbasis web, alternatif Figma yang bisa di-self-host dan memakai standar web seperti SVG dan CSS.",
    category: "Design",
    url: "https://penpot.app",
    license: "MPL-2.0",
    repoUrl: "https://github.com/penpot/penpot",
    useCases: [
      "Mendesain UI dan membuat prototipe interaktif",
      "Kolaborasi desainer dan developer dalam satu file",
      "Menyerahkan desain ke developer lengkap dengan kode CSS",
    ],
    featured: true,
  },
  {
    name: "Inkscape",
    description:
      "Editor grafis vektor untuk ilustrasi, ikon, logo, dan materi publikasi, dengan SVG sebagai format utamanya.",
    category: "Design",
    url: "https://inkscape.org",
    license: "GPL-3.0-or-later",
    repoUrl: "https://gitlab.com/inkscape/inkscape",
    useCases: [
      "Membuat logo, ikon, dan ilustrasi vektor",
      "Mendesain poster dan materi publikasi event",
      "Menyunting file SVG untuk web",
    ],
  },
  {
    name: "Coolify",
    description:
      "Platform self-hosting untuk deploy aplikasi, database, dan layanan di server sendiri, dengan pengalaman mirip Heroku atau Vercel.",
    category: "DevOps",
    url: "https://coolify.io",
    license: "Apache-2.0",
    repoUrl: "https://github.com/coollabsio/coolify",
    useCases: [
      "Deploy aplikasi dari repository Git ke VPS sendiri",
      "Menjalankan database dan layanan siap pakai",
      "Alternatif hemat dari platform hosting berbayar",
    ],
    featured: true,
  },
  {
    name: "Uptime Kuma",
    description:
      "Monitoring uptime yang mudah di-self-host. Kirim notifikasi ke Telegram, Discord, dan kanal lain saat layanan sedang down.",
    category: "DevOps",
    url: "https://uptime.kuma.pet",
    license: "MIT",
    repoUrl: "https://github.com/louislam/uptime-kuma",
    useCases: [
      "Memantau website, API, dan server",
      "Notifikasi otomatis saat layanan down",
      "Membuat status page publik",
    ],
  },
  {
    name: "Jupyter",
    description:
      "Notebook interaktif untuk eksplorasi data, eksperimen machine learning, dan dokumentasi kode yang bisa langsung dijalankan.",
    category: "Data & AI",
    url: "https://jupyter.org",
    license: "BSD-3-Clause",
    repoUrl: "https://github.com/jupyterlab/jupyterlab",
    useCases: [
      "Eksplorasi dan visualisasi data",
      "Eksperimen machine learning langkah demi langkah",
      "Materi belajar dan workshop yang bisa langsung dijalankan",
    ],
  },
  {
    name: "Ollama",
    description:
      "Jalankan model bahasa besar (LLM) secara lokal di laptop sendiri, tanpa bergantung pada layanan cloud.",
    category: "Data & AI",
    url: "https://ollama.com",
    license: "MIT",
    repoUrl: "https://github.com/ollama/ollama",
    useCases: [
      "Mencoba LLM open source seperti Llama dan Gemma",
      "Membangun aplikasi AI tanpa mengirim data ke cloud",
      "Eksperimen AI secara offline",
    ],
    featured: true,
  },
  {
    name: "LibreOffice",
    description:
      "Paket office lengkap untuk dokumen, spreadsheet, dan presentasi yang kompatibel dengan format Microsoft Office. PasuruanDev pernah berkolaborasi dengan Komunitas LibreOffice Indonesia.",
    category: "Productivity",
    url: "https://www.libreoffice.org",
    license: "MPL-2.0",
    repoUrl: "https://github.com/LibreOffice/core",
    useCases: [
      "Menulis dokumen, proposal, dan laporan",
      "Mengolah data di spreadsheet",
      "Membuat slide presentasi",
    ],
    featured: true,
  },
  {
    name: "Excalidraw",
    description:
      "Whiteboard bergaya sketsa tangan untuk menggambar diagram, alur sistem, dan wireframe, lengkap dengan kolaborasi real-time.",
    category: "Productivity",
    url: "https://excalidraw.com",
    license: "MIT",
    repoUrl: "https://github.com/excalidraw/excalidraw",
    useCases: [
      "Menggambar arsitektur sistem dan alur data",
      "Brainstorming bersama secara real-time",
      "Membuat wireframe dengan cepat",
    ],
  },
]

/** How many tools the landing page section shows. */
export const FEATURED_TOOLS_LIMIT = 6

/** Tools for the landing page section, in data order. */
export function getFeaturedTools() {
  return openSourceTools
    .filter((tool) => tool.featured)
    .slice(0, FEATURED_TOOLS_LIMIT)
}

/* -------------------------------------------------------------------------- */
/* Technology categories                                                      */
/* -------------------------------------------------------------------------- */

export const techCategories: {
  title: string
  description: string
  topics: string[]
  icon: Icon
}[] = [
  {
    title: "Web Development",
    description:
      "Mempelajari dan mengembangkan aplikasi berbasis web, baik frontend maupun backend.",
    topics: [
      "Frontend Development",
      "Backend Development",
      "Full Stack Development",
    ],
    icon: CodeIcon,
  },
  {
    title: "Mobile Development",
    description:
      "Mengembangkan aplikasi mobile untuk platform Android dan iOS.",
    topics: [
      "Android Development",
      "iOS Development",
      "Cross-Platform Development",
    ],
    icon: DeviceMobileIcon,
  },
  {
    title: "UI/UX Design",
    description:
      "Mempelajari perancangan antarmuka dan pengalaman pengguna dalam produk digital.",
    topics: ["UI Design", "UX Research", "Product Design"],
    icon: PaintBrushIcon,
  },
  {
    title: "Data & Artificial Intelligence",
    description:
      "Mengeksplorasi teknologi pengolahan data, machine learning, dan kecerdasan buatan.",
    topics: ["Data Analytics", "Machine Learning", "Artificial Intelligence"],
    icon: BrainIcon,
  },
  {
    title: "DevOps & Cloud Computing",
    description:
      "Mempelajari infrastruktur, deployment, automation, dan teknologi cloud.",
    topics: ["Cloud Infrastructure", "CI/CD", "Containerization"],
    icon: CloudIcon,
  },
  {
    title: "Cybersecurity",
    description:
      "Mempelajari keamanan sistem, jaringan, aplikasi, dan perlindungan data.",
    topics: ["Web Security", "Network Security", "Ethical Hacking"],
    icon: ShieldCheckIcon,
  },
]

/* -------------------------------------------------------------------------- */
/* Membership                                                                 */
/* -------------------------------------------------------------------------- */

export const benefits: { title: string; description: string; icon: Icon }[] = [
  {
    title: "Networking",
    description:
      "Terhubung dengan developer, designer, profesional IT, dan tech enthusiast.",
    icon: ShareNetworkIcon,
  },
  {
    title: "Knowledge Sharing",
    description:
      "Mendapatkan wawasan dan pengalaman melalui diskusi serta kegiatan komunitas.",
    icon: BooksIcon,
  },
  {
    title: "Community Events",
    description:
      "Mendapatkan informasi tentang meetup, workshop, dan kegiatan teknologi.",
    icon: CalendarDotsIcon,
  },
  {
    title: "Collaboration",
    description:
      "Menemukan kesempatan berkolaborasi dalam proyek dan inisiatif teknologi.",
    icon: HandshakeIcon,
  },
  {
    title: "Career & Opportunities",
    description:
      "Berbagi informasi tentang karier, magang, dan peluang profesional.",
    icon: BriefcaseIcon,
  },
  {
    title: "Mentorship & Guidance",
    description:
      "Mendapatkan arahan, masukan, dan pengalaman dari developer serta profesional teknologi yang lebih berpengalaman.",
    icon: ChalkboardTeacherIcon,
  },
]

export const audiences = [
  "Pelajar dan Mahasiswa",
  "Pemula yang ingin belajar teknologi",
  "Developer dan Designer",
  "Profesional IT",
  "Tech Enthusiast",
]

/* -------------------------------------------------------------------------- */
/* Gallery                                                                    */
/* -------------------------------------------------------------------------- */

// TODO: lengkapi tanggal & lokasi foto yang belum diketahui.
export const gallery: GalleryItem[] = [
  {
    id: "ngabuburit-2019",
    image: photoNgabuburit,
    alt: "Enam orang duduk di panggung saat sesi diskusi NgabuburIT, salah satunya berbicara memegang mikrofon.",
    event: "NgabuburIT: Diskusi Startup dan Industri 4.0",
    category: "Community Gathering",
    dateLabel: "26 Mei 2019",
    location: "STMIK Yadika Bangil",
    layout: "large",
  },
  {
    id: "workshop-praktik",
    image: photoWorkshop,
    alt: "Seorang mentor membungkuk membantu dua peserta yang sedang mengerjakan materi di laptop.",
    event: "Sesi praktik workshop",
    category: "Workshop",
    layout: "tall",
  },
  {
    id: "sharing-session",
    image: photoSharing,
    alt: "Peserta duduk lesehan menyimak presentasi di ruangan berhias mural warna-warni.",
    event: "Sharing session lesehan",
    category: "Sharing Session",
  },
  {
    id: "penyerahan-sertifikat",
    image: photoSertifikat,
    alt: "Dua peserta berfoto sambil memegang sertifikat di depan layar presentasi.",
    event: "Penyerahan sertifikat peserta",
    category: "Dokumentasi Event",
  },
  {
    id: "meetup-1-launching",
    image: photoLaunching,
    alt: "Foto bersama puluhan peserta di depan banner #1 MeetUp & Launching PasuruanDev.",
    event: "#1 Meetup & Launching PasuruanDev",
    category: "Tech Meetup",
    layout: "wide",
  },
  {
    id: "kolaborasi-libreoffice",
    image: photoKolaborasi,
    alt: "Peserta berfoto bersama di samping banner Komunitas LibreOffice Indonesia.",
    event: "Kolaborasi bersama Komunitas LibreOffice Indonesia",
    category: "Kolaborasi",
    layout: "wide",
  },
]

/* -------------------------------------------------------------------------- */
/* Mentors                                                                    */
/* -------------------------------------------------------------------------- */

// TODO: lengkapi dengan profil mentor resmi PasuruanDev beserta foto/tautan.
export const mentors: MentorItem[] = [
  {
    username: "raka_pratama",
    name: "Raka Pratama",
    role: "Senior Frontend Engineer",
    bio: "Membantu kamu memahami fundamental web modern, arsitektur komponen React/Next.js, hingga optimasi performa aplikasi.",
    expertise: ["TypeScript", "React & Next.js", "Web Performance"],
    image: mentorRaka,
  },
  {
    username: "dimas_kurniawan",
    name: "Dimas Kurniawan",
    role: "Backend & Cloud Architect",
    bio: "Siap berdiskusi seputar perancangan API yang rapi, skalabilitas database, serta praktik deployment di cloud.",
    expertise: ["Node.js & Go", "PostgreSQL", "System Design"],
    image: mentorDimas,
  },
  {
    username: "nadia_rahmawati",
    name: "Nadia Rahmawati",
    role: "Product & UI/UX Designer",
    bio: "Mendampingi proses riset pengguna, penyusunan design system, hingga review portofolio desain agar siap masuk industri.",
    expertise: ["UI/UX Design", "Design System", "Figma"],
    image: mentorNadia,
  },
  {
    username: "fajar_hidayat",
    name: "Fajar Hidayat",
    role: "Mobile App Developer",
    bio: "Berbagi pengalaman membangun aplikasi Android dan cross-platform yang stabil, mulai dari state management hingga rilis ke store.",
    expertise: ["Flutter", "Kotlin", "Mobile Architecture"],
    image: mentorFajar,
  },
  {
    username: "aulia_permatasari",
    name: "Aulia Permatasari",
    role: "Data & AI Engineer",
    bio: "Membimbing eksplorasi pengolahan data, machine learning dasar, serta penerapan AI yang relevan untuk produk nyata.",
    expertise: ["Python", "Data Pipeline", "Applied AI"],
    image: mentorAulia,
  },
  {
    username: "bagus_setiawan",
    name: "Bagus Setiawan",
    role: "DevOps & Open Source Maintainer",
    bio: "Mengajak anggota mengenal otomasi CI/CD, containerization, dan cara mulai berkontribusi di proyek open source.",
    expertise: ["Docker", "CI/CD", "Linux & Open Source"],
    image: mentorBagus,
  },
]

/* -------------------------------------------------------------------------- */
/* Articles                                                                   */
/* -------------------------------------------------------------------------- */

export const articleCategories: ArticleCategory[] = [
  "Frontend",
  "Backend",
  "UI/UX Design",
  "Mobile",
  "Data & AI",
  "DevOps",
]

export const articles: ArticleItem[] = [
  {
    title: "Memahami Server Actions di Next.js App Router Secara Praktis",
    category: "Frontend",
    authorName: "Raka Pratama",
    summary:
      "Ringkasan cara kerja Server Actions untuk menangani mutasi data tanpa perlu membuat banyak endpoint API terpisah.",
    url: "https://medium.com/pasuruandev",
  },
  {
    title: "Merancang Struktur API yang Rapi dengan Clean Architecture",
    category: "Backend",
    authorName: "Dimas Kurniawan",
    summary:
      "Catatan pengalaman memisahkan layer handler, usecase, dan repository agar kode backend lebih mudah dirawat dan diuji.",
    url: "https://medium.com/pasuruandev",
  },
  {
    title: "Membangun Design System Ringan untuk Tim Produk Kecil",
    category: "UI/UX Design",
    authorName: "Nadia Rahmawati",
    summary:
      "Langkah awal menyusun token warna, tipografi, dan komponen dasar supaya desain serta implementasi tetap konsisten.",
    url: "https://medium.com/pasuruandev",
  },
  {
    title: "Tips Mengelola State di Aplikasi Flutter Skala Menengah",
    category: "Mobile",
    authorName: "Fajar Hidayat",
    summary:
      "Perbandingan pendekatan state management yang sering dipakai di proyek produksi beserta contoh kasus sederhananya.",
    url: "https://medium.com/pasuruandev",
  },
  {
    title: "Pengenalan Pipeline Data Sederhana Menggunakan Python",
    category: "Data & AI",
    authorName: "Aulia Permatasari",
    summary:
      "Panduan singkat mengolah data mentah menjadi dataset siap pakai dengan skrip Python yang mudah dijalankan ulang.",
    url: "https://medium.com/pasuruandev",
  },
  {
    title: "Otomasi Deployment Aplikasi Web dengan Docker dan GitHub Actions",
    category: "DevOps",
    authorName: "Bagus Setiawan",
    summary:
      "Cara menyiapkan workflow build dan deploy otomatis setiap kali ada perubahan yang masuk ke branch utama.",
    url: "https://medium.com/pasuruandev",
  },
]
