import { describe, test, expect } from 'vitest'
import { 
  resultify, 
  resultifyWith, 
  resultifyAll, 
  resultifyAllSettled,
  andThenAsync,
  mapAsync,
  mapErrAsync,
  orElseAsync,
  mapAsyncAll,
  mapAsyncSequential,
  mapAsyncUntilError
} from '../src/async'
import { ok, err, isOk, isErr } from '../src/core'

describe('Promise to Result conversion', () => {
  test('resultify converts resolved Promise', async () => {
    const promise = Promise.resolve('success')
    const result = await resultify(promise)
    
    expect(isOk(result)).toBe(true)
    if (isOk(result)) {
      expect(result[0]).toBe('success')
    }
  })

  test('resultify converts rejected Promise', async () => {
    const error = new Error('async error')
    const promise = Promise.reject(error)
    const result = await resultify(promise)
    
    expect(isErr(result)).toBe(true)
    if (isErr(result)) {
      expect(result[1]).toBe(error)
    }
  })

  test('resultifyAll converts multiple Promises', async () => {
    const promises = [
      Promise.resolve(1),
      Promise.resolve(2),
      Promise.resolve(3)
    ]
    
    const results = await resultifyAll(promises)
    
    expect(results).toHaveLength(3)
    results.forEach((result, index) => {
      expect(isOk(result)).toBe(true)
      if (isOk(result)) {
        expect(result[0]).toBe(index + 1)
      }
    })
  })
})

describe('Async operators', () => {
  test('mapAsync transforms successful values', async () => {
    const result = ok('hello')
    const mapped = await mapAsync(result, async (s) => {
      return s.toUpperCase()
    })
    
    expect(isOk(mapped)).toBe(true)
    if (isOk(mapped)) {
      expect(mapped[0]).toBe('HELLO')
    }
  })

  test('mapAsync preserves errors', async () => {
    const error = new Error('original error')
    const result = err(error)
    const mapped = await mapAsync(result, async (s) => (s as string).toUpperCase())
    
    expect(isErr(mapped)).toBe(true)
    if (isErr(mapped)) {
      expect(mapped[1]).toBe(error)
    }
  })
})