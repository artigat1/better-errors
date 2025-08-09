/**
 * Base error types with context preservation
 */
export interface WrappedError extends Error {
  readonly context: string
  readonly cause?: Error
  readonly timestamp: number
  readonly stack?: string
}

/**
 * Custom error discrimination interface
 */
export interface TypedError<T extends string = string> extends Error {
  readonly type: T
}

/**
 * Domain-specific error types
 */

/**
 * Validation error with field information
 */
export type ValidationError = TypedError<'validation'> & {
  readonly field: string
  readonly value: unknown
}

/**
 * Network error with HTTP status and URL
 */
export type NetworkError = TypedError<'network'> & {
  readonly status?: number
  readonly url?: string
}

/**
 * Database error with query and constraint information
 */
export type DatabaseError = TypedError<'database'> & {
  readonly query?: string
  readonly constraint?: string
}

/**
 * Creates a typed error with the specified type
 */
export function createTypedError<T extends string>(
  type: T,
  message: string,
  properties?: Record<string, unknown>
): TypedError<T> {
  const error = new Error(message) as TypedError<T>
  ;(error as any).type = type
  
  if (properties) {
    Object.assign(error, properties)
  }
  
  return error
}

/**
 * Creates a validation error
 */
export function createValidationError(field: string, value: unknown, message: string): ValidationError {
  return createTypedError('validation', message, { field, value }) as ValidationError
}

/**
 * Creates a network error
 */
export function createNetworkError(message: string, status?: number, url?: string): NetworkError {
  return createTypedError('network', message, { status, url }) as NetworkError
}

/**
 * Creates a database error
 */
export function createDatabaseError(message: string, query?: string, constraint?: string): DatabaseError {
  return createTypedError('database', message, { query, constraint }) as DatabaseError
}