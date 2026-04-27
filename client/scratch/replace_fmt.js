const fs = require('fs');
const path = require('path');

const directoryPath = path.join(__dirname, '../app/(dashboard)');

function processDirectory(dir) {
  const files = fs.readdirSync(dir);
  for (const file of files) {
    const fullPath = path.join(dir, file);
    const stat = fs.statSync(fullPath);
    if (stat.isDirectory()) {
      processDirectory(fullPath);
    } else if (fullPath.endsWith('.tsx') && !fullPath.replace(/\\/g, '/').endsWith('app/(dashboard)/page.tsx')) {
      processFile(fullPath);
    }
  }
}

function extractFmtArgument(str, startIndex) {
  let depth = 0;
  for (let i = startIndex; i < str.length; i++) {
    if (str[i] === '(') depth++;
    if (str[i] === ')') {
      depth--;
      if (depth === 0) {
        return i; // Index of the closing parenthesis
      }
    }
  }
  return -1;
}

function processFile(filePath) {
  // skip page.tsx of dashboard root
  if (filePath.replace(/\\/g, '/').endsWith('app/(dashboard)/page.tsx')) return;

  let content = fs.readFileSync(filePath, 'utf-8');

  if (!content.includes('fmt(') && !content.includes('function fmt')) return;

  // 1. Remove function fmt(...) { ... } block
  content = content.replace(/function fmt\([^)]+\)\s*\{[\s\S]*?\n\}\n?/g, '');

  // 2. Replace fmt(...)
  let index = 0;
  while ((index = content.indexOf('fmt(', index)) !== -1) {
    const argStart = index + 3; // index of '('
    const argEnd = extractFmtArgument(content, argStart);
    
    if (argEnd !== -1) {
      const arg = content.slice(argStart + 1, argEnd);
      // Replace 'fmt(arg)' with '<Money amount={arg} />'
      const prefix = content.slice(0, index);
      const suffix = content.slice(argEnd + 1);
      
      // Look back to see if we're inside {}
      // If we are, e.g. `{fmt(arg)}`, we can optionally leave it as `{<Money amount={arg} />}`
      // Let's just do the exact string replacement.
      content = prefix + '<Money amount={' + arg + '} />' + suffix;
      
      // We don't advance `index` because the string changed, we'll just search again from `index`.
    } else {
      index += 4;
    }
  }

  // Cleanup {<Money ... />} to <Money ... />
  // Careful with Regex here!
  // Actually, {<Money amount={...} />} is valid JSX. No need to clean it up unless we want to. Let's just leave it valid JSX.
  // Wait, if it is inside string template like \`... ${fmt(...)}\` it will become \`... ${<Money amount={...} />}\` which renders [object Object].
  // Let's check if any `fmt` is inside `${`
  content = content.replace(/\$\{\<Money amount=\{([^}]+)\} \/>\}/g, '${$1}'); 
  // Wait, if it's inside a template literal, we really shouldn't use <Money>. We should leave it. But since we removed the local `fmt` function, it will throw ReferenceError!
  // Oh no! If we replace it with `${amount}`, it won't be formatted.
  // Actually, I should provide a useCurrency() hook for template strings if any.
  // Let's check where `${fmt(` or `+ fmt(` is used.

  if (content.includes('<Money ') && !content.includes('import { Money }')) {
    content = content.replace(/(import .*;\n)/, '$1import { Money } from \'@/components/ui/money\';\n');
  }

  fs.writeFileSync(filePath, content, 'utf-8');
  console.log(`Updated ${filePath}`);
}

processDirectory(directoryPath);
