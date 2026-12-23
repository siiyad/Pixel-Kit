import fs from 'node:fs';
import path from 'node:path';

const OUT_DIR = path.join(process.cwd(), 'out');
let mirrored = 0;

function flattenNextDir(parentDir, nextDirName) {
  const startDir = path.join(parentDir, nextDirName);
  const walk = (currDir, segments) => {
    for (const entry of fs.readdirSync(currDir, { withFileTypes: true })) {
      const fullPath = path.join(currDir, entry.name);
      if (entry.isDirectory()) {
        walk(fullPath, [...segments, entry.name]);
      } else if (entry.name.endsWith('.txt')) {
        const flatName = [nextDirName, ...segments, entry.name].join('.');
        const dest = path.join(parentDir, flatName);
        if (!fs.existsSync(dest)) {
          fs.copyFileSync(fullPath, dest);
          mirrored += 1;
        }
      }
    }
  };
  walk(startDir, []);
}

function scan(dir) {
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    if (!entry.isDirectory()) continue;
    if (entry.name === '_next') continue;
    if (entry.name.startsWith('__next.')) {
      flattenNextDir(dir, entry.name);
    } else {
      scan(path.join(dir, entry.name));
    }
  }
}

if (fs.existsSync(OUT_DIR)) {
  scan(OUT_DIR);
}

console.log(`[pixel-kit] Flattened ${mirrored} Next.js 16 RSC prefetch payloads for static hosting.`);
