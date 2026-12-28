import jwt, { type SignOptions } from 'jsonwebtoken'

/**
 * Returns the required JWT secret from environment variables.
 * Fails closed with a clear error when JWT_SECRET is missing or empty.
 */
export function getJwtSecret(): string {
  const secret = process.env.JWT_SECRET?.trim()
  if (!secret) {
    throw new Error('JWT_SECRET environment variable is required')
  }
  return secret
}

/**
 * Validates security-critical environment configuration at startup without logging secrets.
 */
export function validateSecurityEnv(): void {
  getJwtSecret()
}

export function signJwt(
  payload: string | object | Buffer,
  options?: SignOptions
): string {
  return jwt.sign(payload, getJwtSecret(), options)
}

export function verifyJwt<T = jwt.JwtPayload>(token: string): T {
  return jwt.verify(token, getJwtSecret()) as T
}
