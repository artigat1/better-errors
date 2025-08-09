import type { Result } from '../core/result.js'
import { ok, err } from '../core/result.js'
import { isOk, isErr } from '../core/guards.js'

/**
 * Chains async operations with Result types
 * @param result - Initial Result
 * @param fn - Async function to apply if result is Ok
 * @returns Promise of chained Result
 */
export async function andThenAsync<T, U, E>(
  result: Result<T, E>,
  fn: (value: T) => Promise<Result<U, E>>
): Promise<Result<U, E>> {
  if (isErr(result)) {
    return result
  }
  try {
    return await fn(result[0])
  } catch (error) {
    return err(error instanceof Error ? error : new Error(String(error))) as Result<U, E>
  }
}

/**
 * Maps over successful Result values asynchronously
 * @param result - Result to map over
 * @param fn - Async mapping function
 * @returns Promise of mapped Result
 */
export async function mapAsync<T, U, E>(
  result: Result<T, E>,
  fn: (value: T) => Promise<U>
): Promise<Result<U, E>> {
  if (isErr(result)) {
    return result
  }
  try {
    const mapped = await fn(result[0])
    return ok(mapped)
  } catch (error) {
    return err(error instanceof Error ? error : new Error(String(error))) as Result<U, E>
  }
}

/**
 * Maps over error values asynchronously
 * @param result - Result to map over
 * @param fn - Async error mapping function
 * @returns Promise of Result with mapped error
 */
export async function mapErrAsync<T, E, F>(
  result: Result<T, E>,
  fn: (error: E) => Promise<F>
): Promise<Result<T, F>> {
  if (isOk(result)) {
    return result
  }
  try {
    const mappedError = await fn(result[1])
    return err(mappedError)
  } catch (error) {
    return err(error instanceof Error ? error : new Error(String(error))) as Result<T, F>
  }
}

/**
 * Provides async fallback for error cases
 * @param result - Result to check
 * @param fn - Async function to handle error and return fallback Result
 * @returns Promise of original success or fallback Result
 */
export async function orElseAsync<T, E, F>(
  result: Result<T, E>,
  fn: (error: E) => Promise<Result<T, F>>
): Promise<Result<T, F>> {
  if (isOk(result)) {
    return result
  }
  try {
    return await fn(result[1])
  } catch (error) {
    return err(error instanceof Error ? error : new Error(String(error))) as Result<T, F>
  }
}

/**
 * Processes an array of values through an async function that returns Results
 * @param values - Array of values to process
 * @param fn - Async function that processes each value
 * @returns Promise of array of Results
 */
export async function mapAsyncAll<T, U, E>(
  values: T[],
  fn: (value: T) => Promise<Result<U, E>>
): Promise<Result<U, E>[]> {
  return Promise.all(values.map(fn))
}

/**
 * Processes an array of values sequentially through an async function
 * @param values - Array of values to process
 * @param fn - Async function that processes each value
 * @returns Promise of array of Results
 */
export async function mapAsyncSequential<T, U, E>(
  values: T[],
  fn: (value: T) => Promise<Result<U, E>>
): Promise<Result<U, E>[]> {
  const results: Result<U, E>[] = []
  
  for (const value of values) {
    results.push(await fn(value))
  }
  
  return results
}

/**
 * Processes values until the first error or all succeed
 * @param values - Array of values to process
 * @param fn - Async function that processes each value
 * @returns Promise of Result containing array of all successes or first error
 */
export async function mapAsyncUntilError<T, U, E>(
  values: T[],
  fn: (value: T) => Promise<Result<U, E>>
): Promise<Result<U[], E>> {
  const results: U[] = []
  
  for (const value of values) {
    const result = await fn(value)
    if (isErr(result)) {
      return result
    }
    results.push(result[0])
  }
  
  return ok(results)
}