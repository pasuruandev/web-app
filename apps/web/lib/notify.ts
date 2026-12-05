"use client"

import { toast } from "@workspace/ui/components/sonner"

/**
 * The app's standard notifications for create, update and delete.
 *
 * THE RULE, for every CRUD screen:
 * - The outcome of an operation (saved, deleted, failed) is a toast, top
 *   right, through `notify`. Never an inline banner.
 * - A field that is wrong stays inline under that field (`Field` in
 *   `components/form-field.tsx`). A failed save with bad fields shows both:
 *   the inline errors and one `notify.failed`.
 *
 * Call it from the client, after the Server Action answered:
 *
 *   const result = await updateThing(payload)
 *   if (result.status === "success") notify.updated("Event")
 *   else notify.failed(result.message)
 *
 * Copy is Indonesian and shaped the same everywhere: "<Subjek> berhasil
 * dibuat/diperbarui/dihapus." Pass the subject only ("Profil", "Event").
 * The toast host is `<Toaster />` in `app/layout.tsx`, so a toast survives
 * the navigation that follows a save.
 */
export const notify = {
  created: (subject: string) => toast.success(`${subject} berhasil dibuat.`),
  updated: (subject: string) =>
    toast.success(`${subject} berhasil diperbarui.`),
  deleted: (subject: string) => toast.success(`${subject} berhasil dihapus.`),

  /**
   * Something went wrong. `message` is shown as is, so give a sentence a
   * member can act on. Stays longer than a success: an error must not
   * vanish before it is read.
   */
  failed: (message: string) => toast.error(message, { duration: 8000 }),

  /** The session ended mid-operation. Call it just before sending them to sign-in. */
  sessionExpired: () =>
    toast.error("Sesi kamu berakhir. Masuk lagi untuk melanjutkan.", {
      duration: 8000,
    }),
}
