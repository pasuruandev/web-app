import type { Icon } from "@phosphor-icons/react"
import {
  ArticleIcon,
  CalendarDotsIcon,
  FolderSimpleIcon,
  GlobeIcon,
  HouseLineIcon,
  TicketIcon,
  UserCircleIcon,
  WhatsappLogoIcon,
} from "@phosphor-icons/react/ssr"

import { site } from "@/app/_data/content"

export type MemberMenuItem = {
  label: string
  icon: Icon
  /**
   * Leave `href` out for a page that is planned but not built yet. The item
   * then shows as "Segera" instead of linking to a 404. Add the `href` once
   * the page exists.
   */
  href?: string
  /** Opens in a new tab */
  external?: boolean
}

export type MemberMenuGroup = {
  label: string
  items: MemberMenuItem[]
}

export const memberMenu: MemberMenuGroup[] = [
  {
    label: "Menu",
    items: [
      { label: "Beranda", href: site.memberUrl, icon: HouseLineIcon },
      { label: "Tiket", href: "/member/tiket", icon: TicketIcon },
      {
        label: "Share Artikel",
        href: `${site.memberUrl}/artikel`,
        icon: ArticleIcon,
      },
      {
        label: "Profil",
        href: `${site.memberUrl}/profil`,
        icon: UserCircleIcon,
      },
      {
        label: "Portofolio",
        href: `${site.memberUrl}/portofolio`,
        icon: FolderSimpleIcon,
      },
    ],
  },
  {
    label: "Komunitas",
    items: [
      { label: "Event", href: "/#event", icon: CalendarDotsIcon },
      {
        label: "Grup Whatsapp",
        href: "https://chat.whatsapp.com/Jd15ElHLyCo15yC1vKWcM9",
        icon: WhatsappLogoIcon,
        external: true,
      },
      { label: "Situs PasuruanDev", href: "/", icon: GlobeIcon },
    ],
  },
]
