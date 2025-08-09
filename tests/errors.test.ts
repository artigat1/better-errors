import { describe, test, expect } from 'vitest'
import { 
  wrapError, 
  unwrapError, 
  chainErrorContext, 
  getErrorContext, 
  formatErrorWithContext,
  isWrappedError,
  createTypedError,
  createValidationError,
  createNetworkError,
  createDatabaseError
} from '../src/errors'

describe('Error wrapping', () => {
  test('wrapError creates proper WrappedError', () => {
    const original = new Error('original message')
    const wrapped = wrapError('operation failed', original)
    
    expect(wrapped.name).toBe('WrappedError')
    expect(wrapped.message).toBe('operation failed: original message')
    expect(wrapped.context).toBe('operation failed')
    expect(wrapped.cause).toBe(original)
    expect(typeof wrapped.timestamp).toBe('number')
    expect(wrapped.stack).toBeDefined() // Stack should exist
    expect(isWrappedError(wrapped)).toBe(true)
  })

  test('unwrapError returns root cause', () => {
    const root = new Error('root cause')
    const wrapped1 = wrapError('level 1', root)
    const wrapped2 = wrapError('level 2', wrapped1)
    
    const unwrapped = unwrapError(wrapped2)
    expect(unwrapped).toBe(root)
  })

  test('getErrorContext extracts context chain', () => {
    const root = new Error('root cause')
    const wrapped1 = wrapError('database operation', root)
    const wrapped2 = wrapError('user service', wrapped1)
    const wrapped3 = wrapError('api handler', wrapped2)
    
    const contexts = getErrorContext(wrapped3)
    expect(contexts).toEqual(['api handler', 'user service', 'database operation'])
  })

  test('formatErrorWithContext creates readable message', () => {
    const root = new Error('connection failed')
    const wrapped1 = wrapError('database query', root)
    const wrapped2 = wrapError('user lookup', wrapped1)
    const wrapped3 = wrapError('authentication', wrapped2)
    
    const formatted = formatErrorWithContext(wrapped3)
    expect(formatted).toBe('authentication -> user lookup -> database query: connection failed')
  })
})

describe('Typed errors', () => {
  test('createTypedError creates error with type', () => {
    const error = createTypedError('custom', 'Custom error message', { extra: 'data' })
    
    expect(error.type).toBe('custom')
    expect(error.message).toBe('Custom error message')
    expect((error as any).extra).toBe('data')
  })

  test('createValidationError creates ValidationError', () => {
    const error = createValidationError('email', 'invalid-email', 'Invalid email format')
    
    expect(error.type).toBe('validation')
    expect(error.field).toBe('email')
    expect(error.value).toBe('invalid-email')
    expect(error.message).toBe('Invalid email format')
  })

  test('createNetworkError creates NetworkError', () => {
    const error = createNetworkError('Request failed', 404, 'https://api.example.com')
    
    expect(error.type).toBe('network')
    expect(error.status).toBe(404)
    expect(error.url).toBe('https://api.example.com')
    expect(error.message).toBe('Request failed')
  })
})