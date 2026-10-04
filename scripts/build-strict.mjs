/**
 * Runs `astro build` and fails if Astro logged any error, even when the build
 * itself completes. Astro only logs broken content references (e.g. a
 * `relatedCharacters` slug that does not exist), so CI uses this wrapper to
 * make them fatal (spec §48, §58).
 */
import { spawn } from 'node:child_process';

const child = spawn('npx', ['astro', 'build'], {
  stdio: ['inherit', 'pipe', 'pipe'],
});
const errors = [];

for (const stream of [child.stdout, child.stderr]) {
  stream.setEncoding('utf8');
  stream.on('data', (chunk) => {
    process.stdout.write(chunk);
    for (const line of chunk.split('\n')) {
      if (line.includes('[ERROR]')) errors.push(line.trim());
    }
  });
}

child.on('close', (code) => {
  if (code !== 0) process.exit(code ?? 1);
  if (errors.length > 0) {
    console.error(`\nBuild logged ${errors.length} error(s):\n${errors.join('\n')}`);
    process.exit(1);
  }
});
