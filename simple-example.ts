// Simple example usage of the better-errors library
import { 
  ok, 
  err, 
  isOk, 
  isErr, 
  ResultOps,
  wrapError,
  type Result 
} from './src/index.js'

// Simple function that returns a Result
function divide(a: number, b: number): Result<number, Error> {
  if (b === 0) {
    return err(new Error('Division by zero'))
  }
  return ok(a / b)
}

// Example usage
function main() {
  console.log('🚀 Better Errors Library Demo\n')

  // 1. Basic Result usage with destructuring
  console.log('1. Basic division examples:')
  const [result1, error1] = divide(10, 2)
  if (error1) {
    console.log('   Error:', error1.message)
  } else {
    console.log('   Success:', result1) // 5
  }

  const [result2, error2] = divide(10, 0)  
  if (error2) {
    console.log('   Error:', error2.message) // Division by zero
  } else {
    console.log('   Success:', result2)
  }

  // 2. Functional composition with ResultOps
  console.log('\n2. Functional composition:')
  const step1 = divide(20, 4) // ok(5)
  const step2 = ResultOps.andThen(step1, x => 
    x > 3 ? ok(x.toString()) : err(new Error('Result too small'))
  ) // ok("5")
  const final = ResultOps.map(step2, s => `Result: ${s}`) // ok("Result: 5")

  if (isOk(final)) {
    console.log('   Composed result:', final[0]) // "Result: 5"
  }

  // 3. Error wrapping and context
  console.log('\n3. Error context:')
  const originalError = new Error('Database connection failed')
  const wrapped = wrapError('User service', originalError)
  const doubleWrapped = wrapError('API handler', wrapped)
  console.log('   Wrapped error:', doubleWrapped.message)

  // 4. Combining multiple Results
  console.log('\n4. Combining Results:')
  const results = [
    divide(10, 2), // ok(5)
    divide(15, 3), // ok(5) 
    divide(8, 4)   // ok(2)
  ] as const

  const combined = ResultOps.all(results)
  if (isOk(combined)) {
    console.log('   All results:', combined[0]) // [5, 5, 2]
  }

  console.log('\n✨ Demo complete!')
}

main()