'use client'

import React from 'react'
import { MotionConfig } from 'motion/react'
import { Toaster } from 'sonner'
import SessionManager from '@/components/SessionManager'
import NumberInputWheelGuard from '@/components/NumberInputWheelGuard'

interface AppProvidersProps {
  children: React.ReactNode
}

/**
 * Centralized client-side provider boundary for GSC 2026.
 * Keeps `app/layout.tsx` as a Server Component while providing:
 * - Global reduced-motion policy via MotionConfig
 * - Global Sonner toast notifications styled with GSC light-only tokens
 * - Existing global guards (SessionManager, NumberInputWheelGuard)
 */
export default function AppProviders({ children }: AppProvidersProps) {
  return (
    <MotionConfig reducedMotion="user">
      <SessionManager />
      <NumberInputWheelGuard />
      {children}
      <Toaster
        theme="light"
        position="top-right"
        closeButton
        duration={4000}
        gap={8}
        toastOptions={{
          classNames: {
            toast:
              'font-sans rounded-xl border border-blue-gsc/15 bg-white text-hijau-tua shadow-glass px-4 py-3',
            title: 'text-sm font-semibold text-hijau-tua',
            description: 'text-xs text-input-gray',
            actionButton:
              'bg-blue-gsc text-white hover:bg-hijau-botol rounded-lg text-xs font-semibold px-3 py-1.5',
            cancelButton:
              'bg-abu text-hijau-tua hover:bg-hijau-muda rounded-lg text-xs font-medium px-3 py-1.5',
            closeButton:
              'bg-white border-blue-gsc/15 text-input-gray hover:text-hijau-tua',
            success:
              'border-blue-gsc/30 bg-hijau-muda/70 text-hijau-tua',
            error:
              'border-merah/30 bg-red-50/90 text-merah',
            warning:
              'border-notification/50 bg-amber-50/90 text-amber-900',
            info:
              'border-hijau-botol/25 bg-abu text-hijau-tua',
          },
        }}
      />
    </MotionConfig>
  )
}
