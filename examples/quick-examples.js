const ivm = require('isolated-vm');

// Simple example showing different patterns
async function quickExamples() {
  console.log('=== Quick isolated-vm Examples ===\n');

  // 1. One-shot evaluation
  console.log('1. Simple evaluation:');
  const isolate1 = new ivm.Isolate({ memoryLimit: 8 });
  const context1 = await isolate1.createContext();
  const result1 = await context1.eval('Math.sqrt(16) + Math.pow(2, 3)');
  console.log('Result:', result1);
  isolate1.dispose();

  // 2. Script compilation and reuse
  console.log('\n2. Compiled script reuse:');
  const isolate2 = new ivm.Isolate({ memoryLimit: 8 });
  const context2 = await isolate2.createContext();
  const script = await isolate2.compileScript(`
    function calculateArea(radius) {
      return Math.PI * radius * radius;
    }
    calculateArea;
  `);
  
  const calculateArea = await script.run(context2);
  const area1 = await calculateArea.apply(null, [5]);
  const area2 = await calculateArea.apply(null, [10]);
  console.log('Circle area (r=5):', area1);
  console.log('Circle area (r=10):', area2);
  isolate2.dispose();

  // 3. Custom global functions
  console.log('\n3. Custom global functions:');
  const isolate3 = new ivm.Isolate({ memoryLimit: 8 });
  const context3 = await isolate3.createContext();
  const jail3 = context3.global;
  
  // Add individual functions (functions must be wrapped)
  await jail3.set('multiply', function(a, b) { return a * b; });
  await jail3.set('add', function(a, b) { return a + b; });
  await jail3.set('max', function(...args) { return Math.max(...args); });
  
  const result3 = await context3.eval(`
    add(multiply(5, 3), max(1, 2, 3, 4, 5))
  `);
  console.log('Custom function result:', result3);
  isolate3.dispose();

  // 4. Working with async code (careful - this is advanced)
  console.log('\n4. Returning data from isolated context:');
  const isolate4 = new ivm.Isolate({ memoryLimit: 8 });
  const context4 = await isolate4.createContext();
  const jail4 = context4.global;
  
  await jail4.set('inputData', JSON.stringify([
    { name: 'Alice', score: 95 },
    { name: 'Bob', score: 87 },
    { name: 'Charlie', score: 92 }
  ]));
  
  const processedData = await context4.eval(`
    const students = JSON.parse(inputData);
    const results = {
      totalStudents: students.length,
      averageScore: students.reduce((sum, s) => sum + s.score, 0) / students.length,
      topStudent: students.reduce((top, current) => 
        current.score > top.score ? current : top, students[0]
      )
    };
    JSON.stringify(results);
  `);
  
  console.log('Processed student data:', JSON.parse(processedData));
  isolate4.dispose();

  console.log('\n=== All examples completed successfully! ===');
}

// Run the examples
quickExamples().catch(console.error);