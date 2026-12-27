"use client"

import { useTheme } from "next-themes"
import { Toaster as Sonner, toast, type ToasterProps } from "sonner"
import { CheckCircleIcon } from "@phosphor-icons/react/dist/icons/CheckCircle"
import { InfoIcon } from "@phosphor-icons/react/dist/icons/Info"
import { WarningIcon } from "@phosphor-icons/react/dist/icons/Warning"
import { XCircleIcon } from "@phosphor-icons/react/dist/icons/XCircle"
import { SpinnerIcon } from "@phosphor-icons/react/dist/icons/Spinner"

/**
 * The app's one toast host. Mount it once, in the root layout, and call
 * `toast` (see `apps/web/lib/notify.ts`) from anywhere. The defaults below
 * are the app-wide standard: top right, with a close button. Pass props to
 * override them only for a good reason.
 */
const Toaster = ({ ...props }: ToasterProps) => {
  const { theme = "system" } = useTheme()

  return (
    <Sonner
      theme={theme as ToasterProps["theme"]}
      position="top-right"
      closeButton
      className="toaster group"
      icons={{
        success: (
          <CheckCircleIcon className="size-4 text-emerald-600 dark:text-emerald-400" />
        ),
        info: <InfoIcon className="size-4" />,
        warning: <WarningIcon className="size-4" />,
        error: <XCircleIcon className="size-4 text-destructive" />,
        loading: <SpinnerIcon className="size-4 animate-spin" />,
      }}
      style={
        {
          "--normal-bg": "var(--popover)",
          "--normal-text": "var(--popover-foreground)",
          "--normal-border": "var(--border)",
          "--border-radius": "var(--radius)",
        } as React.CSSProperties
      }
      {...props}
    />
  )
}

// `toast` is re-exported so apps depend on this package, not on `sonner`.
export { Toaster, toast }
