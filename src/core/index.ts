// Core Result types and constructors
export type { Result, ResultInfer, ExtractOk, ExtractErr, UnionResult } from './result.js'
export { ok, err, attempt } from './result.js'

// Type guards
export { isOk, isErr, isErrType } from './guards.js'

// Functional operators
export { ResultOps } from './operators.js'