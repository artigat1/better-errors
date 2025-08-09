import { describe, test, expect } from 'vitest'
import { 
  ok, 
  err, 
  attempt, 
  isOk, 
  isErr, 
  ResultOps,
  wrapError,
  resultify,
  mapAsync,
  type Result
} from '../src'

describe('Core Result functionality', () => {
  test('ok creates successful Result', () => {
    const result = ok(42)
    expect(result).toEqual([42, null])
    expect(isOk(result)).toBe(true)
    expect(isErr(result)).toBe(false)
  })

  test('err creates error Result', () => {
    const error = new Error('test error')
    const result = err(error)
    expect(result).toEqual([null, error])
    expect(isOk(result)).toBe(false)
    expect(isErr(result)).toBe(true)
  })

  test('attempt catches exceptions', () => {
    const throwingFn = () => {
      throw new Error('Something went wrong')
    }
    
    const result = attempt(throwingFn)
    expect(isErr(result)).toBe(true)
    if (isErr(result)) {
      expect(result[1].message).toBe('Something went wrong')
    }
  })

  test('attempt returns success for non-throwing functions', () => {
    const safeFn = () => 'success'
    
    const result = attempt(safeFn)
    expect(isOk(result)).toBe(true)
    if (isOk(result)) {
      expect(result[0]).toBe('success')
    }
  })

  test('ResultOps.map transforms successful values', () => {
    const result = ok(5)
    const mapped = ResultOps.map(result, x => x * 2)
    
    expect(isOk(mapped)).toBe(true)
    if (isOk(mapped)) {
      expect(mapped[0]).toBe(10)
    }
  })

  test('ResultOps.map preserves errors', () => {
    const error = new Error('test error')
    const result = err(error)
    const mapped = ResultOps.map(result, x => (x as number) * 2)
    
    expect(isErr(mapped)).toBe(true)
    if (isErr(mapped)) {
      expect(mapped[1]).toBe(error)
    }
  })

  test('ResultOps.andThen chains operations', () => {
    const result = ok(5)
    const chained = ResultOps.andThen(result, x => ok(x.toString()))
    
    expect(isOk(chained)).toBe(true)
    if (isOk(chained)) {
      expect(chained[0]).toBe('5')
    }
  })

  test('ResultOps.andThen stops on error', () => {
    const error = new Error('test error')
    const result = err(error)
    const chained = ResultOps.andThen(result, x => ok((x as number).toString()))
    
    expect(isErr(chained)).toBe(true)
    if (isErr(chained)) {
      expect(chained[1]).toBe(error)
    }
  })

  test('ResultOps.unwrapOr provides default for errors', () => {
    const error = new Error('test error')
    const result = err(error)
    const value = ResultOps.unwrapOr(result, 'default')
    
    expect(value).toBe('default')
  })

  test('ResultOps.unwrapOr returns value for success', () => {
    const result = ok('success')
    const value = ResultOps.unwrapOr(result, 'default')
    
    expect(value).toBe('success')
  })

  test('ResultOps.unwrap throws on error', () => {
    const error = new Error('test error')
    const result = err(error)
    
    expect(() => ResultOps.unwrap(result)).toThrow('test error')
  })

  test('ResultOps.unwrap returns value on success', () => {
    const result = ok('success')
    const value = ResultOps.unwrap(result)
    
    expect(value).toBe('success')
  })
})

describe('Error wrapping', () => {
  test('wrapError adds context', () => {
    const originalError = new Error('original message')
    const wrapped = wrapError('operation context', originalError)
    
    expect(wrapped.message).toBe('operation context: original message')
    expect(wrapped.context).toBe('operation context')
    expect(wrapped.cause).toBe(originalError)
    expect(typeof wrapped.timestamp).toBe('number')
  })
})

describe('Async utilities', () => {
  test('resultify converts successful Promise', async () => {
    const promise = Promise.resolve(42)
    const result = await resultify(promise)
    
    expect(isOk(result)).toBe(true)
    if (isOk(result)) {
      expect(result[0]).toBe(42)
    }
  })

  test('resultify converts rejected Promise', async () => {
    const promise = Promise.reject(new Error('async error'))
    const result = await resultify(promise)
    
    expect(isErr(result)).toBe(true)
    if (isErr(result)) {
      expect(result[1].message).toBe('async error')
    }
  })

  test('mapAsync transforms successful async values', async () => {
    const result = ok(5)
    const mapped = await mapAsync(result, async x => x * 2)
    
    expect(isOk(mapped)).toBe(true)
    if (isOk(mapped)) {
      expect(mapped[0]).toBe(10)
    }
  })

  test('mapAsync preserves errors', async () => {
    const error = new Error('test error')
    const result = err(error)
    const mapped = await mapAsync(result, async x => (x as number) * 2)
    
    expect(isErr(mapped)).toBe(true)
    if (isErr(mapped)) {
      expect(mapped[1]).toBe(error)
    }
  })

  test('mapAsync catches async errors', async () => {
    const result = ok('input')
    const mapped = await mapAsync(result, async () => {
      throw new Error('async mapping error')
    })
    
    expect(isErr(mapped)).toBe(true)
    if (isErr(mapped)) {
      expect(mapped[1].message).toBe('async mapping error')
    }
  })
})

describe('Type safety', () => {
  test('Result destructuring works correctly', () => {
    const successResult = ok(42)
    const [value, error] = successResult
    
    // TypeScript should infer these types correctly
    if (error === null) {
      expect(typeof value).toBe('number')
      expect(value).toBe(42)
    }
  })

  test('Error destructuring works correctly', () => {
    const errorResult = err(new Error('test'))
    const [value, error] = errorResult
    
    // TypeScript should infer these types correctly
    if (value === null) {
      expect(error instanceof Error).toBe(true)
      expect(error.message).toBe('test')
    }
  })
})

describe('Complex scenarios', () => {
  test('chaining multiple operations', () => {
    const step1 = ResultOps.map(ok(10), x => x * 2)
    const step2 = ResultOps.andThen(step1, x => x > 15 ? ok(x.toString()) : err(new Error('too small')))
    const result = ResultOps.map(step2, s => s.toUpperCase())
    
    expect(isOk(result)).toBe(true)
    if (isOk(result)) {
      expect(result[0]).toBe('20')
    }
  })

  test('error propagation through chain', () => {
    const step1 = ResultOps.map(ok(5), x => x * 2)
    const step2 = ResultOps.andThen(step1, x => x > 15 ? ok(x.toString()) : err(new Error('too small')))
    const result = ResultOps.map(step2, s => s.toUpperCase())
    
    expect(isErr(result)).toBe(true)
    if (isErr(result)) {
      expect(result[1].message).toBe('too small')
    }
  })

  // Function composition helper for testing
  function pipe<T>(value: T): PipeBuilder<T> {
    return new PipeBuilder(value)
  }

  class PipeBuilder<T> {
    constructor(private value: T) {}
    
    pipe<U>(fn: (value: T) => U): PipeBuilder<U> {
      return new PipeBuilder(fn(this.value))
    }
    
    get(): T {
      return this.value
    }
  }

  test('functional composition with pipe', () => {
    const result = pipe(ok(10))
      .pipe(r => ResultOps.map(r, x => x * 2))
      .pipe(r => ResultOps.andThen(r, x => x > 15 ? ok(x.toString()) : err(new Error('too small'))))
      .pipe(r => ResultOps.map(r, s => s.toUpperCase()))
      .get()
    
    expect(isOk(result)).toBe(true)
    if (isOk(result)) {
      expect(result[0]).toBe('20')
    }
  })
})
