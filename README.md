# Isolated VM Demo

This project demonstrates how to use the `isolated-vm` library to run JavaScript code in a secure, isolated V8 context.

## Features

- **Memory-limited execution**: Set memory limits for isolated contexts
- **Timeout protection**: Prevent infinite loops and long-running operations
- **Security isolation**: No access to Node.js APIs, file system, or network
- **Data exchange**: Safe data transfer between main process and isolated context
- **Error handling**: Proper error propagation from isolated contexts

## Installation

```bash
npm install
```

## Usage

### Basic Demo
```bash
npm start
```

### Advanced Examples
```bash
npm test
```

### Quick Examples
```bash
npm run examples
```

### Run All Examples
```bash
npm run all
```

## Examples

### 1. Basic Code Execution
```javascript
const ivm = require('isolated-vm');

const isolate = new ivm.Isolate({ memoryLimit: 32 });
const context = await isolate.createContext();

const result = await context.eval('2 + 3 * 4');
console.log(result); // 14
```

### 2. Security Features
- No access to `require()`, `process`, `global`, or Node.js modules
- Memory limits prevent resource exhaustion
- Timeout protection prevents infinite loops
- Complete isolation from the main process

### 3. Data Exchange
```javascript
const jail = context.global;
await jail.set('inputData', [1, 2, 3, 4, 5]);

const result = await context.eval(`
  inputData.map(x => x * 2).reduce((sum, val) => sum + val, 0)
`);
```

## Use Cases

1. **User Script Execution**: Safely run user-provided JavaScript code
2. **Template Engines**: Secure template processing
3. **Configuration Scripts**: Execute configuration logic in isolation
4. **Mathematical Calculations**: Run complex calculations safely
5. **Data Processing**: Process untrusted data without security risks

## Security Benefits

- **No File System Access**: Cannot read or write files
- **No Network Access**: Cannot make HTTP requests or open sockets
- **No Process Access**: Cannot access environment variables or system info
- **Memory Isolation**: Each context has its own memory space
- **CPU Limits**: Timeout protection prevents CPU hogging

## API Reference

### Creating an Isolate
```javascript
const isolate = new ivm.Isolate({
  memoryLimit: 32, // Memory limit in MB
  inspector: false // Disable debugging
});
```

### Creating a Context
```javascript
const context = await isolate.createContext();
const jail = context.global; // Access to global scope
```

### Running Code
```javascript
// Simple evaluation
const result = await context.eval('1 + 1');

// With timeout
const result = await context.eval('while(true) {}', { timeout: 1000 });

// Compiled scripts (better performance for repeated execution)
const script = await isolate.compileScript('function add(a, b) { return a + b; }');
await script.run(context);
```

### Data Transfer
```javascript
// Set data in isolated context
await jail.set('myVar', 'Hello World');

// Get data from isolated context
const result = await jail.get('myVar');

// Work with functions
const fn = await context.eval('(function(x) { return x * 2; })');
const result = await fn.apply(null, [5]); // Returns 10
```

## Performance Tips

1. **Reuse Isolates**: Creating isolates is expensive, reuse them when possible
2. **Compile Scripts**: Use `compileScript()` for code that runs multiple times
3. **Set Appropriate Limits**: Balance security with performance needs
4. **Minimize Data Transfer**: Reduce communication between contexts

## Error Handling

```javascript
try {
  const result = await context.eval('throw new Error("Something went wrong")');
} catch (error) {
  console.log('Caught error:', error.message);
}
```

## Cleanup

Always dispose of isolates when done to prevent memory leaks:

```javascript
isolate.dispose();
```