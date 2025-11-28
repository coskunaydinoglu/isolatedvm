const ivm = require('isolated-vm');

async function runIsolatedCode() {
  try {
    // Create a new isolate (isolated V8 context)
    const isolate = new ivm.Isolate({ memoryLimit: 32 }); // 32MB memory limit
    
    // Create a new context within this isolate
    const context = await isolate.createContext();
    
    // Get a reference to the global object within the context
    const jail = context.global;
    
    // Set up a basic console.log function in the isolated context
    await jail.set('log', function(...args) {
      console.log('[Isolated VM]:', ...args);
    });
    
    // Example 1: Basic code execution
    console.log('=== Example 1: Basic Math Calculation ===');
    const basicCode = `
      const result = 2 + 3 * 4;
      log('Math result:', result);
      result;
    `;
    
    const result1 = await context.eval(basicCode);
    console.log('Main process received:', result1);
    
    // Example 2: Working with data
    console.log('\n=== Example 2: Data Processing ===');
    const dataCode = `
      const data = [1, 2, 3, 4, 5];
      const squared = data.map(x => x * x);
      log('Squared numbers:', squared);
      squared.reduce((sum, val) => sum + val, 0);
    `;
    
    const result2 = await context.eval(dataCode);
    console.log('Sum of squares:', result2);
    
    // Example 3: Passing data to the isolated context
    console.log('\n=== Example 3: Passing Data to Isolated Context ===');
    const numbers = [10, 20, 30];
    // Use JSON to transfer complex data structures
    await jail.set('inputNumbersJSON', JSON.stringify(numbers));
    
    const processCode = `
      const inputNumbers = JSON.parse(inputNumbersJSON);
      log('Received numbers:', inputNumbers);
      const processed = inputNumbers.map(n => n / 2);
      log('Processed numbers:', processed);
      JSON.stringify(processed);
    `;
    
    const result3 = await context.eval(processCode);
    console.log('Processed result:', JSON.parse(result3));
    
    // Example 4: Error handling in isolated context
    console.log('\n=== Example 4: Error Handling ===');
    try {
      const errorCode = `
        log('About to throw an error...');
        throw new Error('This is an error from isolated VM');
      `;
      
      await context.eval(errorCode);
    } catch (error) {
      console.log('Caught error from isolated VM:', error.message);
    }
    
    // Example 5: Timeout protection
    console.log('\n=== Example 5: Timeout Protection ===');
    try {
      const timeoutCode = `
        log('Starting long-running operation...');
        while(true) {
          // Infinite loop - this will be terminated by timeout
        }
      `;
      
      await context.eval(timeoutCode, { timeout: 1000 }); // 1 second timeout
    } catch (error) {
      console.log('Operation timed out as expected:', error.message);
    }
    
    // Clean up
    isolate.dispose();
    console.log('\n=== Cleanup completed ===');
    
  } catch (error) {
    console.error('Error running isolated code:', error);
  }
}

// Run the demo
runIsolatedCode();