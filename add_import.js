const fs = require('fs');
const path = require('path');

function run(dir) {
  for (let f of fs.readdirSync(dir)) {
    let p = path.join(dir, f);
    if (fs.statSync(p).isDirectory()) run(p);
    else if (p.endsWith('.tsx') && !p.replace(/\\/g, '/').endsWith('app/(dashboard)/page.tsx')) {
      let c = fs.readFileSync(p, 'utf-8');
      if (c.includes('<Money ') && !c.includes('import { Money }')) {
        // Find first import and append after it
        const importMatch = c.match(/^import .*?;\r?\n/m);
        if (importMatch) {
          c = c.replace(importMatch[0], importMatch[0] + "import { Money } from '@/components/ui/money';\n");
          fs.writeFileSync(p, c);
          console.log('Added import to ' + p);
        } else {
            console.log('No import found in ' + p);
        }
      }
    }
  }
}
run(path.join(__dirname, 'client/app/(dashboard)'));
