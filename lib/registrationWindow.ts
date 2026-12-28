import { prisma } from '@/lib/prisma'

export interface RegistrationWindowResult {
  open: boolean
  message?: string
}

/**
 * Checks EventConfig to determine whether competition registration is currently open.
 * Returns { open: true } when no EventConfig row exists yet so fresh/test environments work cleanly.
 */
export async function checkRegistrationOpen(): Promise<RegistrationWindowResult> {
  const config = await prisma.eventConfig.findFirst({
    select: {
      is_registration_open: true,
      registration_close: true,
    },
  })

  if (!config) {
    return { open: true }
  }

  if (!config.is_registration_open) {
    return {
      open: false,
      message: 'Pendaftaran telah ditutup oleh panitia.',
    }
  }

  if (config.registration_close && new Date() > new Date(config.registration_close)) {
    return {
      open: false,
      message: 'Batas waktu pendaftaran telah berakhir.',
    }
  }

  return { open: true }
}
