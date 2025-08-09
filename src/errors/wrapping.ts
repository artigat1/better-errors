import type { WrappedError } from './types.js'

/**
 * Wraps an error with additional context
 * @param context - Contextual description
 * @param error - Original error
 * @returns Enhanced error with context
 */
export function wrapError(context: string, error: Error): WrappedError {
  const wrapped = new Error(`${context}: ${error.message}`) as WrappedError
  wrapped.name = 'WrappedError'
  
  // Use Object.defineProperty for readonly properties
  Object.defineProperty(wrapped, 'context', {
    value: context,
    writable: false,
    enumerable: true,
    configurable: false
  })
  
  Object.defineProperty(wrapped, 'cause', {
    value: error,
    writable: false,
    enumerable: true,
    configurable: false
  })
  
  Object.defineProperty(wrapped, 'timestamp', {
    value: Date.now(),
    writable: false,
    enumerable: true,
    configurable: false
  })

  // Handle stack trace preservation
  if (!Error.captureStackTrace && error.stack) {
    Object.defineProperty(wrapped, 'stack', {
      value: error.stack,
      writable: true,
      enumerable: false,
      configurable: true
    })
  } else if (Error.captureStackTrace) {
    Error.captureStackTrace(wrapped, wrapError)
  }

  return wrapped
}

/**
 * Unwraps a potentially wrapped error to its root cause
 * @param error - Error to unwrap
 * @returns Root cause error
 */
export function unwrapError(error: Error): Error {
  if ('cause' in error && error.cause instanceof Error) {
    return unwrapError(error.cause)
  }
  return error
}

/**
 * Gets the full error context chain
 * @param error - Error to analyze
 * @returns Array of context strings from outermost to innermost
 */
export function getErrorContext(error: Error): string[] {
  const contexts: string[] = []
  let current: Error = error

  while (current) {
    if ('context' in current && typeof current.context === 'string') {
      contexts.push(current.context)
    }
    
    if ('cause' in current && current.cause instanceof Error) {
      current = current.cause
    } else {
      break
    }
  }

  return contexts
}

/**
 * Chains error context through multiple operations
 * @param contextChain - Array of context strings
 * @param error - Original error
 * @returns Error with full context chain
 */
export function chainErrorContext(contextChain: string[], error: Error): Error {
  return contextChain.reduceRight((acc, context) => wrapError(context, acc), error)
}

/**
 * Creates a formatted error message with full context chain
 * @param error - Error to format
 * @returns Formatted error message with context
 */
export function formatErrorWithContext(error: Error): string {
  const contexts = getErrorContext(error)
  const rootError = unwrapError(error)
  
  if (contexts.length === 0) {
    return rootError.message
  }
  
  return `${contexts.join(' -> ')}: ${rootError.message}`
}

/**
 * Checks if an error is a wrapped error
 * @param error - Error to check
 * @returns True if error has wrapping context
 */
export function isWrappedError(error: Error): error is WrappedError {
  return 'context' in error && 
         'cause' in error && 
         'timestamp' in error &&
         typeof error.context === 'string'
}