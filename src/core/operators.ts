import type { Result } from './result.js'
import { isOk, isErr } from './guards.js'
import { ok, err } from './result.js'

/**
 * Functional composition utilities for Result types
 */
export namespace ResultOps {
  /**
   * Maps over successful values
   * @param result - Result to map over
   * @param fn - Mapping function to apply to success value
   * @returns New Result with mapped value or original error
   */
  export function map<T, U, E>(
    result: Result<T, E>,
    fn: (value: T) => U
  ): Result<U, E> {
    return isOk(result) ? ok(fn(result[0])) : result
  }

  /**
   * Maps over error values
   * @param result - Result to map over
   * @param fn - Mapping function to apply to error value
   * @returns New Result with mapped error or original success
   */
  export function mapErr<T, E, F>(
    result: Result<T, E>,
    fn: (error: E) => F
  ): Result<T, F> {
    return isErr(result) ? err(fn(result[1])) : result
  }

  /**
   * Chains Results together (flatMap equivalent)
   * @param result - Result to chain from
   * @param fn - Function that returns a new Result
   * @returns Flattened Result
   */
  export function andThen<T, U, E>(
    result: Result<T, E>,
    fn: (value: T) => Result<U, E>
  ): Result<U, E> {
    return isOk(result) ? fn(result[0]) : result
  }

  /**
   * Provides fallback for error cases
   * @param result - Result to check
   * @param fn - Function to handle error and return fallback Result
   * @returns Original success or fallback Result
   */
  export function orElse<T, E, F>(
    result: Result<T, E>,
    fn: (error: E) => Result<T, F>
  ): Result<T, F> {
    return isErr(result) ? fn(result[1]) : result
  }

  /**
   * Unwraps successful value or provides default
   * @param result - Result to unwrap
   * @param defaultValue - Default value to return on error
   * @returns Success value or default
   */
  export function unwrapOr<T, E>(result: Result<T, E>, defaultValue: T): T {
    return isOk(result) ? result[0] : defaultValue
  }

  /**
   * Unwraps successful value or throws error
   * @param result - Result to unwrap
   * @returns Success value
   * @throws Error from the Result if it's an error case
   */
  export function unwrap<T, E>(result: Result<T, E>): T {
    if (isErr(result)) {
      throw result[1]
    }
    return result[0]
  }

  /**
   * Combines multiple Results into a single Result containing an array
   * @param results - Array of Results to combine
   * @returns Result containing array of all success values, or first error
   */
  export function all<T extends readonly Result<any, any>[]>(
    results: T
  ): Result<{ [K in keyof T]: ExtractOk<T[K]> }, ExtractErr<T[number]>> {
    const values: any[] = []
    
    for (const result of results) {
      if (isErr(result)) {
        return result as any
      }
      values.push(result[0])
    }
    
    return ok(values as any)
  }

  /**
   * Returns the first successful Result or the last error
   * @param results - Array of Results to try
   * @returns First success or last error
   */
  export function firstOk<T, E>(results: Result<T, E>[]): Result<T, E> {
    let lastError: Result<T, E> | null = null
    
    for (const result of results) {
      if (isOk(result)) {
        return result
      }
      lastError = result
    }
    
    return lastError || err(new Error('No results provided') as any)
  }

  /**
   * Filters Results, keeping only successful ones
   * @param results - Array of Results to filter
   * @returns Array of success values
   */
  export function filterOk<T, E>(results: Result<T, E>[]): T[] {
    return results.filter(isOk).map(result => result[0])
  }

  /**
   * Filters Results, keeping only errors
   * @param results - Array of Results to filter
   * @returns Array of error values
   */
  export function filterErr<T, E>(results: Result<T, E>[]): E[] {
    return results.filter(isErr).map(result => result[1])
  }
}

// Helper type for extracting success type from Result
type ExtractOk<T> = T extends Result<infer U, any> ? U : never
// Helper type for extracting error type from Result  
type ExtractErr<T> = T extends Result<any, infer E> ? E : never