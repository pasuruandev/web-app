import type { Icon } from "@phosphor-icons/react"
import {
  CalendarDotsIcon,
  GlobeIcon,
  HouseLineIcon,
  IdentificationCardIcon,
  TelegramLogoIcon,
  TicketIcon,
  UserCircleIcon,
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
        label: "Profil",
        href: `${site.memberUrl}/profil`,
        icon: UserCircleIcon,
      },
    ],
  },
  {
    label: "Komunitas",
    items: [
      { label: "Event", href: "/#event", icon: CalendarDotsIcon },
      {
        label: "Grup Telegram",
        href: site.joinUrl,
        icon: TelegramLogoIcon,
        external: true,
      },
      { label: "Situs PasuruanDev", href: "/", icon: GlobeIcon },
    ],
  },
]
