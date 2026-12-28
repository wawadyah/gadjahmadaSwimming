import { toast, type ExternalToast } from 'sonner'

export type ToastId = string | number

export interface PromiseToastMessages<T> {
  loading: string
  success: string | ((data: T) => string)
  error: string | ((error: unknown) => string)
}

/**
 * Centralized GSC 2026 toast notification API backed by Sonner.
 *
 * Rules:
 * - Never call `notify.success` before the server has confirmed the mutation.
 * - Prefer `notify.promise` for async API mutations so loading, success, and
 *   error states stay synchronized with the actual request lifecycle.
 */
export const notify = {
  success(message: string, options?: ExternalToast): ToastId {
    return toast.success(message, options)
  },

  error(message: string, options?: ExternalToast): ToastId {
    return toast.error(message, {
      duration: 5000,
      ...options,
    })
  },

  warning(message: string, options?: ExternalToast): ToastId {
    return toast.warning(message, {
      duration: 4500,
      ...options,
    })
  },

  info(message: string, options?: ExternalToast): ToastId {
    return toast.info(message, options)
  },

  loading(message: string, options?: ExternalToast): ToastId {
    return toast.loading(message, options)
  },

  promise<T>(
    promise: Promise<T> | (() => Promise<T>),
    messages: PromiseToastMessages<T>,
    options?: ExternalToast
  ) {
    return toast.promise(promise, {
      loading: messages.loading,
      success: messages.success,
      error: (err: unknown) => {
        if (typeof messages.error === 'function') {
          return messages.error(err)
        }
        return messages.error
      },
      ...options,
    })
  },

  dismiss(id?: ToastId): void {
    toast.dismiss(id)
  },
}
