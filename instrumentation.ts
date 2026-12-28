export async function register() {
  if (
    process.env.NODE_ENV === 'production' &&
    process.env.NEXT_RUNTIME === 'nodejs' &&
    process.env.NEXT_PHASE !== 'phase-production-build'
  ) {
    const { validateSecurityEnv } = await import('@/lib/jwt')
    validateSecurityEnv()
  }
}
