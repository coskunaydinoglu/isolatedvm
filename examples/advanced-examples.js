const ivm = require('isolated-vm');

async function advancedExamples() {
  console.log('=== Advanced isolated-vm Examples ===\n');
  
  // Create isolate with custom options
  const isolate = new ivm.Isolate({ 
    memoryLimit: 16, // 16MB limit
    inspector: false // Disable debugging for security
  });
  
  const context = await isolate.createContext();
  const jail = context.global;
  
  // Example 1: Secure function execution
  console.log('1. Secure Function Execution:');
  
  // Create a secure function that can only access provided data
  const secureFunction = await isolate.compileScript(`
    function processUserInput(input) {
      // This function runs in isolation
      // It cannot access Node.js APIs, file system, network, etc.
      
      if (typeof input !== 'string') {
        throw new Error('Input must be a string');
      }
      
      return {
        length: input.length,
        uppercase: input.toUpperCase(),
        words: input.split(' ').length,
        reversed: input.split('').reverse().join('')
      };
    }
    
    processUserInput; // Return the function
  `);
  
  const userFunction = await secureFunction.run(context);
  
  // Test the secure function
  const testInput = "Hello isolated world!";
  const result = await userFunction.apply(null, [testInput]);
  console.log('Input:', testInput);
  console.log('Result:', result);
  
  // Example 2: JSON processing
  console.log('\n2. Safe JSON Processing:');
  
  await jail.set('jsonData', JSON.stringify({
    users: [
      { name: 'Alice', age: 30 },
      { name: 'Bob', age: 25 },
      { name: 'Charlie', age: 35 }
    ]
  }));
  
  const jsonResult = await context.eval(`
    const data = JSON.parse(jsonData);
    const adults = data.users.filter(user => user.age >= 30);
    const names = adults.map(user => user.name);
    JSON.stringify({ adultNames: names, count: names.length });
  `);
  
  console.log('Processed JSON:', JSON.parse(jsonResult));
  
  // Example 3: Mathematical calculations
  console.log('\n3. Complex Math Calculations:');
  
  const mathResult = await context.eval(`
    function fibonacci(n) {
      if (n <= 1) return n;
      return fibonacci(n - 1) + fibonacci(n - 2);
    }
    
    function isPrime(num) {
      if (num <= 1) return false;
      for (let i = 2; i <= Math.sqrt(num); i++) {
        if (num % i === 0) return false;
      }
      return true;
    }
    
    const fibNumbers = [];
    for (let i = 0; i < 10; i++) {
      fibNumbers.push(fibonacci(i));
    }
    
    const primes = [];
    for (let i = 1; i <= 20; i++) {
      if (isPrime(i)) primes.push(i);
    }
    
    JSON.stringify({
      fibonacci: fibNumbers,
      primes: primes
    });
  `);
  
  console.log('Math results:', JSON.parse(mathResult));
  
  // Example 4: Resource monitoring
  console.log('\n4. Resource Usage:');
  const stats = isolate.getHeapStatistics();
  console.log('Heap statistics:', {
    totalHeapSize: stats.total_heap_size,
    totalHeapSizeExecutable: stats.total_heap_size_executable,
    usedHeapSize: stats.used_heap_size,
    heapSizeLimit: stats.heap_size_limit
  });
  
  // Clean up
  isolate.dispose();
  console.log('\nAdvanced examples completed!');
}

async function securityDemo() {
  console.log('\n=== Security Demonstration ===\n');
  
  const isolate = new ivm.Isolate({ memoryLimit: 8 });
  const context = await isolate.createContext();
  
  console.log('Attempting to access Node.js APIs from isolated context...\n');
  
  const securityTests = [
    {
      name: 'File System Access',
      code: `typeof require !== 'undefined' ? require('fs').readFileSync('/etc/passwd', 'utf8') : 'require not available'`
    },
    {
      name: 'Process Access',
      code: `typeof process !== 'undefined' ? process.env : 'process not available'`
    },
    {
      name: 'Global Access',
      code: `typeof global !== 'undefined' ? Object.keys(global) : 'global not available'`
    },
    {
      name: 'Console Access',
      code: `typeof console !== 'undefined' ? 'console available' : 'console not available'`
    }
  ];
  
  for (const test of securityTests) {
    try {
      const result = await context.eval(test.code);
      console.log(`${test.name}: ${result}`);
    } catch (error) {
      console.log(`${test.name}: BLOCKED - ${error.message}`);
    }
  }
  
  isolate.dispose();
  console.log('\nSecurity demonstration completed!');
}

// Run examples
async function main() {
  try {
    await advancedExamples();
    await securityDemo();
  } catch (error) {
    console.error('Error in examples:', error);
  }
}

if (require.main === module) {
  main();
}

module.exports = { advancedExamples, securityDemo };