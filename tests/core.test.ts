import { describe, test, expect } from 'vitest'
import { ok, err, isOk, isErr, ResultOps, type Result } from '../src/core'

describe('ResultOps utilities', () => {
  test('all() combines successful Results', () => {
    const results = [ok(1), ok(2), ok(3)] as const
    const combined = ResultOps.all(results)
    
    expect(isOk(combined)).toBe(true)
    if (isOk(combined)) {
      expect(combined[0]).toEqual([1, 2, 3])
    }
  })

  test('all() returns first error', () => {
    const error = new Error('test error')
    const results = [ok(1), err(error), ok(3)] as const
    const combined = ResultOps.all(results)
    
    expect(isErr(combined)).toBe(true)
    if (isErr(combined)) {
      expect(combined[1]).toBe(error)
    }
  })

  test('firstOk() returns first successful Result', () => {
    const results = [
      err(new Error('error 1')),
      ok('success'),
      err(new Error('error 2'))
    ]
    
    const result = ResultOps.firstOk(results)
    expect(isOk(result)).toBe(true)
    if (isOk(result)) {
      expect(result[0]).toBe('success')
    }
  })

  test('filterOk() extracts successful values', () => {
    const results = [
      ok(1),
      err(new Error('error')),
      ok(2),
      ok(3)
    ]
    
    const successes = ResultOps.filterOk(results)
    expect(successes).toEqual([1, 2, 3])
  })

  test('mapErr() transforms error values', () => {
    const originalError = new Error('original')
    const result = err(originalError)
    
    const mapped = ResultOps.mapErr(result, e => new Error(`Wrapped: ${e.message}`))
    
    expect(isErr(mapped)).toBe(true)
    if (isErr(mapped)) {
      expect(mapped[1].message).toBe('Wrapped: original')
    }
  })
})

describe('Type inference', () => {
  test('ok() infers never error type', () => {
    const result = ok(42)
    expect(result[0]).toBe(42)
    expect(result[1]).toBeNull()
  })

  test('err() infers never success type', () => {
    const error = new Error('test')
    const result = err(error)
    expect(result[0]).toBeNull()
    expect(result[1]).toBe(error)
  })
})