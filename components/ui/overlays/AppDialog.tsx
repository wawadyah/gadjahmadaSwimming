'use client'

import React from 'react'
import { Dialog } from '@base-ui/react/dialog'
import { AnimatePresence, motion, useReducedMotion } from 'motion/react'
import { Icon } from '@iconify/react'

export type AppDialogSize = 'sm' | 'md' | 'lg' | 'xl'

export interface AppDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  title?: React.ReactNode
  description?: React.ReactNode
  children: React.ReactNode
  footer?: React.ReactNode
  size?: AppDialogSize
  disableBackdropDismiss?: boolean
  hideCloseButton?: boolean
  className?: string
}

const SIZE_CLASS: Record<AppDialogSize, string> = {
  sm: 'max-w-md',
  md: 'max-w-lg',
  lg: 'max-w-2xl',
  xl: 'max-w-4xl',
}

/**
 * Accessible centered modal dialog built on Base UI Dialog and Motion.
 * Locks background scroll, traps focus, restores focus on close,
 * and respects `prefers-reduced-motion`.
 */
export function AppDialog({
  open,
  onOpenChange,
  title,
  description,
  children,
  footer,
  size = 'md',
  disableBackdropDismiss = false,
  hideCloseButton = false,
  className = '',
}: AppDialogProps) {
  const prefersReducedMotion = useReducedMotion()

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
                      duration: prefersReducedMotion ? 0 : 0.18,
                      ease: 'easeOut',
                    }}
                    className="fixed inset-0 z-50 bg-hijau-tua/35 backdrop-blur-[2px]"
                  />
                }
              />

              <Dialog.Viewport
                hidden={false}
                className="fixed inset-0 z-50 flex items-center justify-center p-4 overflow-y-auto"
              >
                <Dialog.Popup
                  hidden={false}
                  render={
                    <motion.div
                      initial={
                        prefersReducedMotion
                          ? { opacity: 1 }
                          : { opacity: 0, scale: 0.96, y: 8 }
                      }
                      animate={{ opacity: 1, scale: 1, y: 0 }}
                      exit={
                        prefersReducedMotion
                          ? { opacity: 1 }
                          : { opacity: 0, scale: 0.96, y: 8 }
                      }
                      transition={{
                        duration: prefersReducedMotion ? 0 : 0.2,
                        ease: [0.16, 1, 0.3, 1],
                      }}
                      className={`w-full ${SIZE_CLASS[size]} max-h-[calc(100dvh-2rem)] flex flex-col rounded-2xl border border-blue-gsc/15 bg-white text-hijau-tua shadow-glass outline-none ${className}`.trim()}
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
                          aria-label="Tutup dialog"
                          disabled={disableBackdropDismiss}
                          className="min-h-11 min-w-11 -mr-2 -mt-1 inline-flex items-center justify-center rounded-xl text-input-gray hover:text-hijau-tua hover:bg-abu transition-colors focus-visible:outline-2 focus-visible:outline-blue-gsc disabled:opacity-40 disabled:pointer-events-none cursor-pointer"
                        >
                          <Icon icon="mdi:close" className="text-xl" />
                        </Dialog.Close>
                      )}
                    </div>
                  )}

                  <div className="px-5 py-4 md:px-6 overflow-y-auto flex-1">
                    {children}
                  </div>

                  {footer && (
                    <div className="px-5 py-3.5 md:px-6 border-t border-abu bg-abu/40 rounded-b-2xl shrink-0">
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

export default AppDialog
