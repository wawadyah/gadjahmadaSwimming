'use client'

import React, { useRef, useState } from 'react'
import { Icon } from '@iconify/react'
import { AppDialog } from './AppDialog'

export type ConfirmDialogVariant = 'default' | 'destructive'

export interface ConfirmDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  title: string
  description?: React.ReactNode
  confirmLabel?: string
  cancelLabel?: string
  variant?: ConfirmDialogVariant
  loading?: boolean
  disabled?: boolean
  onConfirm: () => void | boolean | Promise<void | boolean>
}

/**
 * Accessible confirmation dialog built on AppDialog (Base UI + Motion).
 * Guards against duplicate async submissions and locks dismissal while pending.
 */
export function ConfirmDialog({
  open,
  onOpenChange,
  title,
  description,
  confirmLabel = 'Konfirmasi',
  cancelLabel = 'Batal',
  variant = 'default',
  loading = false,
  disabled = false,
  onConfirm,
}: ConfirmDialogProps) {
  const [isSubmitting, setIsSubmitting] = useState(false)
  const submitLockRef = useRef(false)

  const isPending = loading || isSubmitting
  const isConfirmDisabled = disabled || isPending

  const handleConfirm = async () => {
    if (isConfirmDisabled || submitLockRef.current) return
    submitLockRef.current = true
    setIsSubmitting(true)
    try {
      const outcome = await onConfirm()
      if (outcome !== false) {
        onOpenChange(false)
      }
    } catch {
      // Caller handles user-facing error notification; keep dialog open without unhandled Runtime Error.
    } finally {
      submitLockRef.current = false
      setIsSubmitting(false)
    }
  }

  const isDestructive = variant === 'destructive'

  return (
    <AppDialog
      open={open}
      onOpenChange={(nextOpen) => {
        if (isPending && !nextOpen) return
        onOpenChange(nextOpen)
      }}
      size="sm"
      disableBackdropDismiss={isPending}
      hideCloseButton={isPending}
      title={
        <span className="flex items-center gap-2.5">
          <span
            className={`inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-full ${
              isDestructive
                ? 'bg-red-50 text-merah'
                : 'bg-hijau-muda text-blue-gsc'
            }`}
          >
            <Icon
              icon={
                isDestructive ? 'mdi:alert-outline' : 'mdi:help-circle-outline'
              }
              className="text-lg"
            />
          </span>
          <span>{title}</span>
        </span>
      }
      footer={
        <div className="flex flex-col-reverse sm:flex-row sm:justify-end gap-2.5">
          <button
            type="button"
            disabled={isPending}
            onClick={() => onOpenChange(false)}
            className="min-h-11 px-4 py-2 rounded-xl border border-blue-gsc/20 bg-white text-sm font-semibold text-hijau-tua hover:bg-abu transition-colors focus-visible:outline-2 focus-visible:outline-blue-gsc disabled:opacity-50 disabled:pointer-events-none cursor-pointer"
          >
            {cancelLabel}
          </button>
          <button
            type="button"
            disabled={isConfirmDisabled}
            aria-busy={isPending}
            onClick={handleConfirm}
            className={`min-h-11 px-4 py-2 rounded-xl text-sm font-bold text-white inline-flex items-center justify-center gap-2 transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 disabled:opacity-60 disabled:pointer-events-none cursor-pointer ${
              isDestructive
                ? 'bg-merah hover:bg-red-700 focus-visible:outline-merah'
                : 'bg-blue-gsc hover:bg-hijau-botol focus-visible:outline-blue-gsc'
            }`}
          >
            {isPending && (
              <Icon icon="mdi:loading" className="text-base animate-spin" />
            )}
            <span>{isPending ? 'Memproses...' : confirmLabel}</span>
          </button>
        </div>
      }
    >
      {description ? (
        <div className="text-sm text-input-gray leading-relaxed">
          {description}
        </div>
      ) : (
        <p className="text-sm text-input-gray leading-relaxed">
          Pastikan data sudah sesuai sebelum melanjutkan tindakan ini.
        </p>
      )}
    </AppDialog>
  )
}

export default ConfirmDialog
