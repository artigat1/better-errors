// Example usage of the better-errors library
import { 
  ok, 
  err, 
  isOk, 
  isErr, 
  ResultOps,
  resultify,
  wrapError,
  createNetworkError,
  type Result 
} from './src/index.js'

// Simple function that returns a Result
function divide(a: number, b: number): Result<number, Error> {
  if (b === 0) {
    return err(new Error('Division by zero'))
  }
  return ok(a / b)
}

// Async function that can fail
async function fetchUser(id: string): Promise<Result<{id: string, name: string}, Error>> {
  if (id === 'invalid') {
    return err(createNetworkError('User not found', 404))
  }
  
  // Simulate async operation
  await new Promise(resolve => setTimeout(resolve, 10))
  return ok({ id, name: `User ${id}` })
}

// Example usage
async function main() {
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
  const composedResult = ResultOps.map(
    ResultOps.andThen(divide(20, 4), x => 
      x > 3 ? ok(x.toString()) : err(new Error('Result too small'))
    ),
    s => `Result: ${s}`
  )

  if (isOk(composedResult)) {
    console.log('   Composed result:', composedResult[0]) // "Result: 5"
  }

  // 3. Async operations
  console.log('\n3. Async operations:')
  const userResult = await resultify(fetchUser('123'))
  if (isOk(userResult)) {
    console.log('   User found:', userResult[0])
  }

  const invalidResult = await resultify(fetchUser('invalid'))
  if (isErr(invalidResult)) {
    console.log('   User error:', invalidResult[1].message)
  }

  // 4. Error wrapping and context
  console.log('\n4. Error context:')
  try {
    throw new Error('Database connection failed')
  } catch (originalError) {
    const wrapped = wrapError('User service', originalError as Error)
    const doubleWrapped = wrapError('API handler', wrapped)
    console.log('   Wrapped error:', doubleWrapped.message)
    console.log('   Root cause:', doubleWrapped.cause?.message)
  }

  // 5. Combining multiple Results
  console.log('\n5. Combining Results:')
  const results = [
    divide(10, 2),
    divide(15, 3),  
    divide(8, 4)
  ] as const

  const combined = ResultOps.all(results)
  if (isOk(combined)) {
    console.log('   All results:', combined[0]) // [5, 5, 2]
  }

  // 6. Real-world example: Processing user data
  console.log('\n6. Real-world example:')
  
  async function processUserData(userId: string): Promise<Result<{id: string, name: string, processed: boolean}, Error>> {
    // Fetch user
    const [user, userError] = await resultify(fetchUser(userId))
    if (userError) {
      return err(wrapError('Failed to fetch user', userError))
    }

    // Process user data
    const nameResult = user.name.length > 0 
      ? ok(user.name.toUpperCase())
      : err(new Error('Invalid name'))

    return ResultOps.map(nameResult, name => ({
      ...user,
      name,
      processed: true
    }))
  }

  const processedUser = await processUserData('456')
  if (isOk(processedUser)) {
    console.log('   Processed user:', processedUser[0])
  }

  console.log('\n✨ Demo complete!')
}

// Run the example if this file is executed directly
if (import.meta.url === `file://${process.argv[1]}`) {
  main().catch(console.error)
}