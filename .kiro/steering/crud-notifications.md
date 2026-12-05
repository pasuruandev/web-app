---
inclusion: always
---

# CRUD notifications: toast, top right

Every create, update and delete in `apps/web` reports its outcome with a toast. This is the standard, not a suggestion.

- **Use `notify` from `apps/web/lib/notify.ts`.** `notify.created("Event")`, `notify.updated("Profil")`, `notify.deleted("Tiket")`, `notify.failed(message)`, `notify.sessionExpired()`. Do not import `sonner` directly and do not call `toast` with ad-hoc copy.
- **Toast = outcome of the operation.** Saved, deleted, or failed. Never an inline success or error banner for the operation as a whole.
- **Inline = a wrong field.** Field errors stay under the field (`Field` in `components/form-field.tsx`). A save the server rejected for bad fields shows both: the inline errors and one `notify.failed`.
- **Copy is Indonesian**: "<Subjek> berhasil dibuat/diperbarui/dihapus." Pass the subject only.
- **Position is fixed: top right.** It is set once in `packages/ui/src/components/sonner.tsx`, and `<Toaster />` is mounted once in `app/layout.tsx`. Do not add another `<Toaster />` and do not pass `position`.
- **Always handle a failed call.** Wrap the Server Action call in `try/catch` and show `notify.failed(...)` when it throws (network down, server restarting). An unhandled rejection inside a transition crashes the page.
- **Call `notify` from the client**, after the Server Action returned. Server code only returns a result; it never toasts.

Reference implementation: `app/member/profil/_components/profile-form.tsx`.
