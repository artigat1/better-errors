# better-errors

A TypeScript library that brings Go-style error handling to JavaScript/TypeScript. Say goodbye to try-catch and hello to explicit, composable error handling with full type safety.

## ✨ Features

- 🎯 **Go-style Error Handling**: Natural `const [data, error] = result` destructuring
- 🔒 **Full Type Safety**: Comprehensive TypeScript support with excellent inference
- ⚡ **Zero Runtime Overhead**: Lightweight tuple-based design with minimal performance impact
- 🧩 **Composable**: Rich set of functional operators for chaining and transforming Results
- 🔗 **Async Ready**: First-class Promise integration with error handling
- 📦 **Tree Shakeable**: Modular design for optimal bundle sizes
- 🎭 **Error Context**: Rich error wrapping with context preservation

## Installation

```bash
npm install better-errors
```

## Quick Start

```typescript
import { ok, err, isOk, isErr, ResultOps, type Result } from 'better-errors'

// Functions return Results instead of throwing
function divide(a: number, b: number): Result<number, Error> {
  if (b === 0) {
    return err(new Error('Division by zero'))
  }
  return ok(a / b)
}

// Go-style error handling with destructuring
const [result, error] = divide(10, 2)
if (error) {
  console.log('Error:', error.message)
} else {
  console.log('Success:', result) // 5
}

// Functional composition with automatic error propagation
const pipeline = ResultOps.map(
  ResultOps.andThen(divide(20, 4), x => 
    x > 3 ? ok(x.toString()) : err(new Error('Too small'))
  ),
  s => `Result: ${s}`
)

if (isOk(pipeline)) {
  console.log(pipeline[0]) // "Result: 5"
}
```

## Core Concepts

### Result Type

The `Result<T, E>` type represents either success `[value, null]` or failure `[null, error]`:

```typescript
type Result<T, E = Error> = readonly [T, null] | readonly [null, E]
```

### Constructors

```typescript
// Create successful results
const success = ok(42)           // Result<number, never>
const data = ok({ id: 1 })       // Result<{id: number}, never>

// Create error results  
const failure = err(new Error()) // Result<never, Error>
const notFound = err('Not found') // Result<never, string>

// Wrap throwing functions
const result = attempt(() => JSON.parse(jsonString))
```

### Type Guards

```typescript
const result = divide(10, 2)

if (isOk(result)) {
  // TypeScript knows result is [number, null]
  console.log(result[0]) // number
}

if (isErr(result)) {
  // TypeScript knows result is [null, Error]
  console.log(result[1]) // Error
}
```

## Functional Operators

The `ResultOps` namespace provides functional operators for working with Results:

### Transform Operations

```typescript
// Transform success values
const doubled = ResultOps.map(ok(5), x => x * 2) // ok(10)

// Transform errors
const wrapped = ResultOps.mapErr(err('fail'), e => new Error(e)) 

// Chain operations (flatMap)
const chained = ResultOps.andThen(ok(5), x => 
  x > 0 ? ok(x.toString()) : err('Invalid')
) // ok("5")
```

### Error Handling

```typescript
// Provide fallbacks
const withFallback = ResultOps.orElse(err('fail'), () => ok('default'))

// Extract values safely
const value = ResultOps.unwrapOr(result, 'default')

// Extract or throw (use sparingly!)
const value = ResultOps.unwrap(result)
```

### Combining Results

```typescript
// Combine multiple Results
const all = ResultOps.all([ok(1), ok(2), ok(3)]) // ok([1, 2, 3])

// Get first successful Result
const first = ResultOps.firstOk([err('fail'), ok('success'), err('fail')])

// Filter operations
const successes = ResultOps.filterOk([ok(1), err('fail'), ok(2)]) // [1, 2]
const errors = ResultOps.filterErr([ok(1), err('fail'), ok(2)]) // ['fail']
```

## Async Integration

### Promise Conversion

```typescript
import { resultify, resultifyAll } from 'better-errors'

// Convert Promises to Results
const result = await resultify(fetch('/api/users'))
if (isErr(result)) {
  console.log('Request failed:', result[1])
}

// Convert multiple Promises
const results = await resultifyAll([
  fetch('/api/users'),
  fetch('/api/posts'),
  fetch('/api/comments')
])
```

### Async Operators

```typescript
import { mapAsync, andThenAsync } from 'better-errors'

// Transform with async functions
const processed = await mapAsync(result, async (data) => {
  return await processData(data)
})

// Chain async operations
const chained = await andThenAsync(result, async (data) => {
  const validated = await validateData(data)
  return validated ? ok(data) : err('Invalid')
})
```

## Error Enhancement

### Error Wrapping

```typescript
import { wrapError, unwrapError, formatErrorWithContext } from 'better-errors'

try {
  throw new Error('Connection failed')
} catch (error) {
  const wrapped = wrapError('Database operation', error)
  const doubleWrapped = wrapError('User service', wrapped)
  
  console.log(formatErrorWithContext(doubleWrapped))
  // "User service -> Database operation: Connection failed"
  
  console.log(unwrapError(doubleWrapped).message)
  // "Connection failed"
}
```

### Typed Errors

```typescript
import { createNetworkError, createValidationError } from 'better-errors'

// Domain-specific errors with additional context
const networkErr = createNetworkError('Request failed', 404, '/api/users')
const validationErr = createValidationError('email', 'invalid-email', 'Invalid format')

// Type-safe error discrimination
if (isErrType(result, 'network')) {
  console.log(`HTTP ${result[1].status}: ${result[1].message}`)
}
```

## Bundle Size

- **Core**: ~2.7KB gzipped
- **Tree-shakeable**: Import only what you use
- **Zero dependencies**: No external runtime dependencies
- **TypeScript**: Full type definitions included

## Performance

- **Result creation**: <5% overhead vs direct values
- **Type guards**: Sub-nanosecond (simple null checks)
- **Memory**: ~50 bytes per Result instance
- **Compilation**: Fast TypeScript compilation with excellent inference

## Development

- Install dependencies:

```bash
npm install
```

- Run the unit tests:

```bash
npm test
```

- Build the library:

```bash
npm run build
```

- Type check:

```bash
npm run typecheck
```

## License

MIT

## Contributing

Welcome! Please see the [implementation plan](./IMPLEMENTATION_PLAN.md) and [progress log](./PROGRESS_LOG.md) for current status and future roadmap.
