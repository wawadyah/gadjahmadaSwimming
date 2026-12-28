'use client'

import React from 'react'
import { Dialog } from '@base-ui/react/dialog'
import { AnimatePresence, motion, useReducedMotion } from 'motion/react'
import { Icon } from '@iconify/react'

export type AppDrawerSide = 'left' | 'right'
export type AppDrawerSize = 'sm' | 'md' | 'lg'

export interface AppDrawerProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  side?: AppDrawerSide
  size?: AppDrawerSize
  title?: React.ReactNode
  description?: React.ReactNode
  children: React.ReactNode
  footer?: React.ReactNode
  disableBackdropDismiss?: boolean
  hideCloseButton?: boolean
  className?: string
}

const DRAWER_SIZE_CLASS: Record<AppDrawerSize, string> = {
  sm: 'max-w-xs',
  md: 'max-w-md',
  lg: 'max-w-xl',
}

/**
 * Accessible slide-over side drawer built on Base UI Dialog and Motion.
 * Respects safe-area insets and `prefers-reduced-motion`.
 */
export function AppDrawer({
  open,
  onOpenChange,
  side = 'right',
  size = 'md',
  title,
  description,
  children,
  footer,
  disableBackdropDismiss = false,
  hideCloseButton = false,
  className = '',
}: AppDrawerProps) {
  const prefersReducedMotion = useReducedMotion()
  const hiddenX = side === 'right' ? '100%' : '-100%'

  return (
    <Dialog.Root
      open={open}
      onOpenChange={(nextOpen) => onOpenChange(nextOpen)}
      modal
      disablePointerDismissal={disableBackdropDismiss}
    >
      <Dialog.Portal keepMounted>
        <AnimatePresence>
          {open && (
            <>
              <Dialog.Backdrop
                hidden={false}
                render={
                  <motion.div
                    initial={prefersReducedMotion ? { opacity: 1 } : { opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={prefersReducedMotion ? { opacity: 1 } : { opacity: 0 }}
                    transition={{
                      duration: prefersReducedMotion ? 0 : 0.2,
                      ease: 'easeOut',
                    }}
                    className="fixed inset-0 z-50 bg-hijau-tua/35 backdrop-blur-[2px]"
                  />
                }
              />

              <Dialog.Viewport
                hidden={false}
                className={`fixed inset-0 z-50 flex ${
                  side === 'right' ? 'justify-end' : 'justify-start'
                }`}
              >
                <Dialog.Popup
                  hidden={false}
                  render={
                    <motion.div
                      initial={
                        prefersReducedMotion ? { opacity: 1 } : { x: hiddenX }
                      }
                      animate={{ opacity: 1, x: 0 }}
                      exit={
                        prefersReducedMotion ? { opacity: 1 } : { x: hiddenX }
                      }
                      transition={{
                        duration: prefersReducedMotion ? 0 : 0.24,
                        ease: [0.16, 1, 0.3, 1],
                      }}
                      className={`w-full ${DRAWER_SIZE_CLASS[size]} h-dvh flex flex-col bg-white text-hijau-tua shadow-glass border-blue-gsc/15 outline-none ${
                        side === 'right' ? 'border-l' : 'border-r'
                      } ${className}`.trim()}
                    />
                  }
                >
                  {(title || description || !hideCloseButton) && (
                    <div className="flex items-start justify-between gap-4 px-5 py-4 md:px-6 border-b border-abu shrink-0">
                      <div className="min-w-0 flex-1">
                        {title && (
                          <Dialog.Title className="text-base md:text-lg font-bold text-hijau-tua leading-snug">
                            {title}
                          </Dialog.Title>
                        )}
                        {description && (
                          <Dialog.Description className="mt-1 text-xs md:text-sm text-input-gray leading-relaxed">
                            {description}
                          </Dialog.Description>
                        )}
                      </div>

                      {!hideCloseButton && (
                        <Dialog.Close
                          type="button"
                          aria-label="Tutup panel"
                          disabled={disableBackdropDismiss}
                          className="min-h-11 min-w-11 -mr-2 -mt-1 inline-flex items-center justify-center rounded-xl text-input-gray hover:text-hijau-tua hover:bg-abu transition-colors focus-visible:outline-2 focus-visible:outline-blue-gsc disabled:opacity-40 disabled:pointer-events-none cursor-pointer"
                        >
                          <Icon icon="mdi:close" className="text-xl" />
                        </Dialog.Close>
                      )}
                    </div>
                  )}

                  <div className="flex-1 overflow-y-auto px-5 py-4 md:px-6">
                    {children}
                  </div>

                  {footer && (
                    <div className="px-5 pt-3.5 pb-[max(0.875rem,env(safe-area-inset-bottom))] md:px-6 border-t border-abu bg-abu/40 shrink-0">
                      {footer}
                    </div>
                  )}
                </Dialog.Popup>
              </Dialog.Viewport>
            </>
          )}
        </AnimatePresence>
      </Dialog.Portal>
    </Dialog.Root>
  )
}

export default AppDrawer
