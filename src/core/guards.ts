import type { Result } from './result.js'
import type { TypedError } from '../errors/types.js'

/**
 * Type guard to check if Result is successful
 * @param result - Result to check
 * @returns Type predicate for success case
 */
export function isOk<T, E>(result: Result<T, E>): result is readonly [T, null] {
  return result[1] === null
}

/**
 * Type guard to check if Result is failed
 * @param result - Result to check
 * @returns Type predicate for error case
 */
export function isErr<T, E>(result: Result<T, E>): result is readonly [null, E] {
  return result[1] !== null
}

/**
 * Type guard with custom error type discrimination
 * @param result - Result to check
 * @param errorType - Error type to match against
 * @returns Type predicate for specific error type
 */
export function isErrType<T, E extends TypedError>(
  result: Result<T, E>,
  errorType: E['type']
): result is readonly [null, E] {
  return isErr(result) && result[1].type === errorType
}