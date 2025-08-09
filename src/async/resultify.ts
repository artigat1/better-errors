import type { Result } from '../core/result.js'
import { ok, err } from '../core/result.js'

/**
 * Converts a Promise to a Result, catching any rejections
 * @param promise - Promise to convert
 * @returns Promise of Result
 */
export async function resultify<T>(promise: Promise<T>): Promise<Result<T, Error>> {
  try {
    const value = await promise
    return ok(value)
  } catch (error) {
    return err(error instanceof Error ? error : new Error(String(error)))
  }
}

/**
 * Converts a Promise to a Result with custom error transformation
 * @param promise - Promise to convert
 * @param errorTransform - Function to transform caught errors
 * @returns Promise of Result with transformed error
 */
export async function resultifyWith<T, E>(
  promise: Promise<T>,
  errorTransform: (error: unknown) => E
): Promise<Result<T, E>> {
  try {
    const value = await promise
    return ok(value)
  } catch (error) {
    return err(errorTransform(error))
  }
}

/**
 * Converts multiple Promises to Results in parallel
 * @param promises - Array of Promises to convert
 * @returns Promise of array of Results
 */
export async function resultifyAll<T>(
  promises: Promise<T>[]
): Promise<Result<T, Error>[]> {
  return Promise.all(promises.map(resultify))
}

/**
 * Converts multiple Promises to Results, but settles all even if some reject
 * @param promises - Array of Promises to convert
 * @returns Promise of array of Results
 */
export async function resultifyAllSettled<T>(
  promises: Promise<T>[]
): Promise<Result<T, Error>[]> {
  const settled = await Promise.allSettled(promises)
  
  return settled.map(result => {
    if (result.status === 'fulfilled') {
      return ok(result.value)
    } else {
      return err(result.reason instanceof Error ? result.reason : new Error(String(result.reason)))
    }
  })
}