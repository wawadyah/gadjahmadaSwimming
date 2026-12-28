'use client'

import React, { useCallback, useEffect, useId, useRef, useState } from 'react'
import { useReducedMotion } from 'motion/react'
import { Icon } from '@iconify/react'

export type HoldToConfirmVariant = 'default' | 'destructive'

export interface HoldToConfirmButtonProps {
  onConfirm: () => void | Promise<void>
  holdDurationMs?: number
  label: string
  holdingLabel?: string
  pendingLabel?: string
  consequenceText?: string
  variant?: HoldToConfirmVariant
  disabled?: boolean
  loading?: boolean
  className?: string
}

/**
 * Press-and-hold confirmation button for high-impact / irreversible actions
 * (e.g. finalization, publication, regenerate heats).
 *
 * Supports pointer, touch, and keyboard (hold Space or Enter), cancels cleanly
 * on early release, prevents duplicate triggers, and respects reduced motion.
 * Server-side authorization and validation remain mandatory on the backend.
 */
export function HoldToConfirmButton({
  onConfirm,
  holdDurationMs = 1200,
  label,
  holdingLabel = 'Tahan untuk konfirmasi...',
  pendingLabel = 'Memproses...',
  consequenceText,
  variant = 'destructive',
  disabled = false,
  loading = false,
  className = '',
}: HoldToConfirmButtonProps) {
  const prefersReducedMotion = useReducedMotion()
  const hintId = useId()

  const [progress, setProgress] = useState(0)
  const [isHolding, setIsHolding] = useState(false)
  const [isSubmitting, setIsSubmitting] = useState(false)

  const rafRef = useRef<number | null>(null)
  const startTimeRef = useRef<number | null>(null)
  const activeKeyboardKeyRef = useRef<string | null>(null)
  const submitLockRef = useRef(false)

  const isPending = loading || isSubmitting
  const isDisabled = disabled || isPending

  const stopHold = useCallback(() => {
    if (rafRef.current !== null) {
      cancelAnimationFrame(rafRef.current)
      rafRef.current = null
    }
    startTimeRef.current = null
    activeKeyboardKeyRef.current = null
    setIsHolding(false)
    setProgress(0)
  }, [])

  useEffect(() => {
    return () => {
      if (rafRef.current !== null) {
        cancelAnimationFrame(rafRef.current)
      }
    }
  }, [])

  const triggerConfirm = useCallback(async () => {
    if (submitLockRef.current || isDisabled) return
    submitLockRef.current = true
    stopHold()
    setIsSubmitting(true)
    try {
      await onConfirm()
    } finally {
      submitLockRef.current = false
      setIsSubmitting(false)
    }
  }, [isDisabled, onConfirm, stopHold])

  const startHold = useCallback(() => {
    if (isDisabled || submitLockRef.current || rafRef.current !== null) return

    setIsHolding(true)
    startTimeRef.current = performance.now()

    const step = (now: number) => {
      if (startTimeRef.current === null) return
      const elapsed = now - startTimeRef.current
      const next = Math.min(100, (elapsed / holdDurationMs) * 100)
      setProgress(next)

      if (next >= 100) {
        rafRef.current = null
        void triggerConfirm()
        return
      }
      rafRef.current = requestAnimationFrame(step)
    }

    rafRef.current = requestAnimationFrame(step)
  }, [holdDurationMs, isDisabled, triggerConfirm])

  const handlePointerDown = (e: React.PointerEvent<HTMLButtonElement>) => {
    if (e.pointerType === 'mouse' && e.button !== 0) return
    e.currentTarget.setPointerCapture?.(e.pointerId)
    startHold()
  }

  const handleKeyDown = (e: React.KeyboardEvent<HTMLButtonElement>) => {
    if (e.key !== ' ' && e.key !== 'Enter') return
    e.preventDefault()
    if (e.repeat) return
    activeKeyboardKeyRef.current = e.key
    startHold()
  }

  const handleKeyUp = (e: React.KeyboardEvent<HTMLButtonElement>) => {
    if (e.key === activeKeyboardKeyRef.current) {
      e.preventDefault()
      stopHold()
    }
  }

  const isDestructive = variant === 'destructive'
  const baseColorClass = isDestructive
    ? 'bg-red-50 text-merah border-merah/30 hover:bg-red-100/80 focus-visible:outline-merah'
    : 'bg-hijau-muda text-hijau-tua border-blue-gsc/30 hover:bg-hijau-muda/80 focus-visible:outline-blue-gsc'
  const fillColorClass = isDestructive ? 'bg-merah/20' : 'bg-blue-gsc/20'

  const currentLabel = isPending
    ? pendingLabel
    : isHolding
      ? holdingLabel
      : label

  return (
    <div className="inline-flex flex-col gap-1">
      <button
        type="button"
        disabled={isDisabled}
        aria-busy={isPending}
        aria-describedby={consequenceText ? hintId : undefined}
        onPointerDown={handlePointerDown}
        onPointerUp={stopHold}
        onPointerCancel={stopHold}
        onPointerLeave={stopHold}
        onKeyDown={handleKeyDown}
        onKeyUp={handleKeyUp}
        onBlur={stopHold}
        onContextMenu={(e) => e.preventDefault()}
        className={`relative min-h-11 px-4 py-2.5 rounded-xl border text-xs md:text-sm font-bold overflow-hidden select-none touch-none inline-flex items-center justify-center gap-2 transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 disabled:opacity-50 disabled:pointer-events-none cursor-pointer ${baseColorClass} ${className}`.trim()}
      >
        <span
          aria-hidden="true"
          className={`absolute inset-y-0 left-0 pointer-events-none ${fillColorClass} ${
            prefersReducedMotion ? '' : 'transition-[width] duration-75 ease-linear'
          }`}
          style={{ width: `${progress}%` }}
        />

        <span className="relative z-10 inline-flex items-center gap-2">
          {isPending ? (
            <Icon icon="mdi:loading" className="text-base animate-spin" />
          ) : (
            <Icon
              icon={isDestructive ? 'mdi:shield-alert-outline' : 'mdi:gesture-tap-hold'}
              className="text-base"
            />
          )}
          <span>{currentLabel}</span>
          {isHolding && !isPending && (
            <span className="tabular-nums text-[11px] font-mono opacity-80">
              {Math.round(progress)}%
            </span>
          )}
        </span>
      </button>

      {consequenceText && (
        <p id={hintId} className="text-[11px] text-input-gray leading-snug">
          {consequenceText}
        </p>
      )}
    </div>
  )
}

export default HoldToConfirmButton
