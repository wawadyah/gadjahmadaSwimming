'use client'

import React from 'react'
import { Dialog } from '@base-ui/react/dialog'
import {
  AnimatePresence,
  motion,
  useReducedMotion,
  type PanInfo,
} from 'motion/react'
import { Icon } from '@iconify/react'

export interface BottomSheetProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  title?: React.ReactNode
  description?: React.ReactNode
  children: React.ReactNode
  footer?: React.ReactNode
  disableBackdropDismiss?: boolean
  hideCloseButton?: boolean
  maxHeightClass?: string
  className?: string
}

/**
 * Mobile-first bottom sheet built on Base UI Dialog and Motion.
 * Slides up from the bottom on mobile with swipe-to-dismiss and safe-area
 * inset padding; centers cleanly on desktop viewports (`md:`).
 */
export function BottomSheet({
  open,
  onOpenChange,
  title,
  description,
  children,
  footer,
  disableBackdropDismiss = false,
  hideCloseButton = false,
  maxHeightClass = 'max-h-[85dvh]',
  className = '',
}: BottomSheetProps) {
  const prefersReducedMotion = useReducedMotion()
  const allowSwipeDismiss = !disableBackdropDismiss && !prefersReducedMotion

  const handleDragEnd = (
    _event: MouseEvent | TouchEvent | PointerEvent,
    info: PanInfo
  ) => {
    if (!allowSwipeDismiss) return
    if (info.offset.y > 90 || info.velocity.y > 450) {
      onOpenChange(false)
    }
  }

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
                className="fixed inset-0 z-50 flex items-end md:items-center justify-center md:p-4"
              >
                <Dialog.Popup
                  hidden={false}
                  render={
                    <motion.div
                      initial={
                        prefersReducedMotion
                          ? { opacity: 1 }
                          : { opacity: 0, y: '100%' }
                      }
                      animate={{ opacity: 1, y: 0 }}
                      exit={
                        prefersReducedMotion
                          ? { opacity: 1 }
                          : { opacity: 0, y: '100%' }
                      }
                      transition={{
                        duration: prefersReducedMotion ? 0 : 0.24,
                        ease: [0.16, 1, 0.3, 1],
                      }}
                      drag={allowSwipeDismiss ? 'y' : false}
                      dragConstraints={{ top: 0, bottom: 0 }}
                      dragElastic={{ top: 0, bottom: 0.35 }}
                      onDragEnd={handleDragEnd}
                      className={`w-full md:max-w-lg ${maxHeightClass} flex flex-col rounded-t-2xl md:rounded-2xl border border-blue-gsc/15 bg-white text-hijau-tua shadow-glass outline-none ${className}`.trim()}
                    />
                  }
                >
                  {/* Mobile drag handle */}
                  <div className="flex justify-center pt-2.5 pb-1 md:hidden shrink-0">
                    <span
                      aria-hidden="true"
                      className="h-1 w-10 rounded-full bg-blue-gsc/25"
                    />
                  </div>

                  {(title || description || !hideCloseButton) && (
                    <div className="flex items-start justify-between gap-4 px-5 py-3.5 md:px-6 md:py-4 border-b border-abu shrink-0">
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

                  <div className="px-5 py-4 md:px-6 overflow-y-auto flex-1">
                    {children}
                  </div>

                  <div
                    className={`px-5 pt-3.5 pb-[max(1rem,env(safe-area-inset-bottom))] md:px-6 md:pb-4 shrink-0 ${
                      footer ? 'border-t border-abu bg-abu/40 md:rounded-b-2xl' : 'p-0 pb-[env(safe-area-inset-bottom)] md:pb-0'
                    }`}
                  >
                    {footer}
                  </div>
                </Dialog.Popup>
              </Dialog.Viewport>
            </>
          )}
        </AnimatePresence>
      </Dialog.Portal>
    </Dialog.Root>
  )
}

export default BottomSheet
