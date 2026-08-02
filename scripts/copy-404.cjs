const fs = require('fs');
const path = require('path');

const dir = path.join(__dirname, '..', 'dist', 'anything-log', 'browser');
const index = path.join(dir, 'index.html');
const out404 = path.join(dir, '404.html');

if (!fs.existsSync(index)) {
  console.error('index.html not found at', index);
  process.exit(1);
}

fs.copyFileSync(index, out404);
console.log('Wrote', out404);
