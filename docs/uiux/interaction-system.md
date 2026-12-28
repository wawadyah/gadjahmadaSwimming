# GSC 2026 — Interaction System Guide

Dokumentasi komponen interaksi dan overlay reusable pada `components/ui/` serta `lib/toast.ts`. Seluruh primitif dibangun di atas **Base UI (`@base-ui/react`)**, **Motion (`motion/react`)**, dan **Sonner** dengan tema light-only GSC.

---

## 1. Overlay Primitives (`components/ui/overlays`)

### `AppDialog`
Modal terpusat untuk desktop/tablet dengan portal, penguncian scroll latar, focus trap, pemulihan fokus saat ditutup, dan dukungan tombol `Escape`.

- **Props utama:**
  - `open: boolean`, `onOpenChange: (open: boolean) => void`
  - `title?: ReactNode`, `description?: ReactNode`
  - `footer?: ReactNode`
  - `size?: 'sm' | 'md' | 'lg' | 'xl'` (default `'md'`)
  - `disableBackdropDismiss?: boolean`
  - `hideCloseButton?: boolean`

```tsx
import { AppDialog } from '@/components/ui/overlays'

<AppDialog
  open={isOpen}
  onOpenChange={setIsOpen}
  title="Detail Lintasan"
  description="Periksa susunan atlet sebelum verifikasi."
  size="lg"
>
  {/* Konten modal */}
</AppDialog>
```

### `AppDrawer`
Panel geser sisi kiri atau kanan (`side?: 'left' | 'right'`, default `'right'`, `size?: 'sm' | 'md' | 'lg'`) dengan tinggi penuh `h-dvh` dan padding aman `env(safe-area-inset-bottom)`.

### `BottomSheet`
Sheet mobile-first yang muncul dari bawah dengan *swipe-to-dismiss* (via Motion `drag="y"`) dan padding safe-area bawah pada layar ponsel, lalu otomatis tampil terpusat pada viewport `md:`.

- **Props tambahan:** `maxHeightClass?: string` (default `'max-h-[85dvh]'`).
- Saat `disableBackdropDismiss={true}` atau pengguna mengaktifkan `prefers-reduced-motion: reduce`, gestur swipe-down dinonaktifkan agar penutupan tetap terkontrol.

---

## 2. Confirmation System

### `ConfirmDialog` (`components/ui/overlays/ConfirmDialog.tsx`)
Dialog konfirmasi aksesibel berbasis `AppDialog` untuk menggantikan `window.confirm()`.

- **Props utama:**
  - `title: string`, `description?: ReactNode`
  - `confirmLabel?: string` (default `'Konfirmasi'`), `cancelLabel?: string` (default `'Batal'`)
  - `variant?: 'default' | 'destructive'`
  - `loading?: boolean`, `disabled?: boolean`
  - `onConfirm: () => void | Promise<void>`

**Perilaku Async & Anti-Duplikasi:**
- `ConfirmDialog` memakai lock internal (`submitLockRef`) + state `isSubmitting` sehingga klik ganda atau `Enter` berulang tidak memicu request ganda.
- Saat `onConfirm()` masih berjalan (`isPending`), tombol Batal/Konfirmasi dinonaktifkan dan penutupan via backdrop/Escape dikunci.
- Dialog hanya menutup otomatis jika `await onConfirm()` selesai tanpa error. Jika melempar error, dialog tetap terbuka agar pengguna mendapat feedback.

```tsx
import { ConfirmDialog } from '@/components/ui/overlays'
import { notify } from '@/lib/toast'

<ConfirmDialog
  open={confirmOpen}
  onOpenChange={setConfirmOpen}
  variant="destructive"
  title="Generate Ulang Buku Acara?"
  description="Status kurasi pada nomor lomba yang di-generate ulang akan direset."
  confirmLabel="Ya, Generate Ulang"
  onConfirm={async () => {
    const res = await fetchWithAuth('/api/admin/buku-acara/generate', { method: 'POST' })
    if (!res.ok) {
      const err = await res.json().catch(() => ({}))
      notify.error(err.message || 'Gagal generate buku acara')
      throw new Error('generate failed')
    }
    notify.success('Buku acara berhasil di-generate ulang')
  }}
/>
```

### `HoldToConfirmButton` (`components/ui/interaction/HoldToConfirmButton.tsx`)
Tombol tekan-dan-tahan untuk aksi berisiko tinggi atau tidak dapat dibatalkan (mis. finalisasi hasil lomba, publikasi buku acara).

- **Props utama:**
  - `onConfirm: () => void | Promise<void>`
  - `label: string`
  - `holdDurationMs?: number` (default `1200`)
  - `holdingLabel?: string`, `pendingLabel?: string`
  - `consequenceText?: string` (ditautkan lewat `aria-describedby`)
  - `variant?: 'default' | 'destructive'`
  - `disabled?: boolean`, `loading?: boolean`

**Interaksi & Keamanan:**
- Mendukung mouse/touch (`PointerEvent`) dan keyboard (tahan `Space` atau `Enter`, dilepas sebelum selesai = batal).
- Pelepasan sebelum `holdDurationMs` tercapai membatalkan aksi tanpa memanggil `onConfirm`.
- **Catatan Keamanan:** Hold-to-confirm adalah pengaman UX di sisi klien dan **tidak pernah** menggantikan validasi peran, status, maupun transaksi di server.

---

## 3. Toast System (`lib/toast.ts`)

Wrapper Sonner global yang sudah terintegrasi di `AppProviders`:

- `notify.success(message, options?)`
- `notify.error(message, options?)`
- `notify.warning(message, options?)`
- `notify.info(message, options?)`
- `notify.loading(message, options?)`
- `notify.promise(promiseOrFn, { loading, success, error }, options?)`
- `notify.dismiss(id?)`

**Aturan:** Jangan memanggil `notify.success()` sebelum server mengonfirmasi keberhasilan mutasi.

---

## 4. Loading & Skeleton (`components/ui/loading`)

- `Skeleton`: blok dasar dengan `width`, `height`, `rounded`.
- `CardSkeleton`: placeholder kartu dengan `minHeightClass` untuk menjaga tinggi kartu dan mencegah CLS.
- `TableSkeleton`: placeholder tabel dengan `rows`, `columns`, `showHeader`, `showToolbar`.
- `ProgressIndicator`: progress bar determinate (`value={0..100}`) atau indeterminate (`value` dikosongkan).

---

## 5. Aksesibilitas & Mobile

- Seluruh tombol aksi primer dan tombol tutup overlay memakai ukuran sentuh minimal `44px × 44px` (`min-h-11`).
- Fokus keyboard dikelola otomatis oleh Base UI Dialog dan dikembalikan ke elemen pemicu saat overlay ditutup.
- Animasi Motion mengikuti `MotionConfig reducedMotion="user"` serta `useReducedMotion()` pada tiap komponen.
- Pada viewport mobile, `BottomSheet` menambahkan `env(safe-area-inset-bottom)` agar tombol footer tidak tertutup home indicator.
