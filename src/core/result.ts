/**
 * Core Result type - tuple-based for Go-like destructuring
 * 
 * A Result represents either a success value [T, null] or an error [null, E].
 * This allows for explicit error handling without throwing exceptions.
 */
export type Result<T, E = Error> = readonly [T, null] | readonly [null, E]

/**
 * Creates a successful Result
 * @param value - The success value
 * @returns Result tuple [value, null]
 */
export function ok<T>(value: T): Result<T, never> {
  return [value, null] as const
}

/**
 * Creates a failed Result
 * @param error - The error value
 * @returns Result tuple [null, error]
 */
export function err<E>(error: E): Result<never, E> {
  return [null, error] as const
}

/**
 * Creates a Result from a potentially throwing function
 * @param fn - Function that may throw
 * @returns Result wrapping the function's return or thrown error
 */
export function attempt<T>(fn: () => T): Result<T, Error> {
  try {
    return ok(fn())
  } catch (error) {
    return err(error instanceof Error ? error : new Error(String(error)))
  }
}

/**
 * Utility types for Result manipulation
 */
export type ResultInfer<T> = T extends Result<infer U, infer E> ? Result<U, E> : never
export type ExtractOk<T> = T extends Result<infer U, any> ? U : never
export type ExtractErr<T> = T extends Result<any, infer E> ? E : never

/**
 * Union result handling for multiple Results
 */
export type UnionResult<T extends readonly Result<any, any>[]> = {
  [K in keyof T]: T[K] extends Result<infer U, infer E> ? Result<U, E> : never
}[number]