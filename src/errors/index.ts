// Error types
export type { 
  WrappedError, 
  TypedError, 
  ValidationError, 
  NetworkError, 
  DatabaseError 
} from './types.js'

export { 
  createTypedError, 
  createValidationError, 
  createNetworkError, 
  createDatabaseError 
} from './types.js'

// Error wrapping utilities
export { 
  wrapError, 
  unwrapError, 
  getErrorContext, 
  chainErrorContext, 
  formatErrorWithContext, 
  isWrappedError 
} from './wrapping.js'