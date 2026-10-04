/**
 * Compresses NotebookLM audio exports for R2 upload: reads originals from
 * `audio-src/`, writes mono AAC `.m4a` files to `audio-out/` (mirroring the
 * folder layout) and prints each file's duration in the `audioDuration`
 * frontmatter format. Uploading to R2 stays a manual step.
 *
 * Usage: npm run audio:compress -- [file] [--bitrate 64k] [--force]
 */
import { spawnSync } from 'node:child_process';
import { existsSync, mkdirSync, readdirSync, statSync } from 'node:fs';
import { dirname, extname, join, relative, resolve } from 'node:path';
import { parseArgs } from 'node:util';
import ffmpeg from 'ffmpeg-static';

const SRC = resolve('audio-src');
const OUT = resolve('audio-out');
const INPUT_EXTENSIONS = new Set(['.m4a', '.mp3', '.wav', '.aac', '.ogg', '.opus', '.flac', '.webm', '.mp4']);

const { values, positionals } = parseArgs({
  allowPositionals: true,
  options: { bitrate: { type: 'string', default: '48k' }, force: { type: 'boolean', default: false } },
});
const { bitrate, force } = values;
const target = positionals[0];

if (!/^\d+k$/.test(bitrate)) fail('--bitrate expects a value like 48k or 64k.');
if (!existsSync(SRC)) fail(`Missing audio-src/. Put the NotebookLM exports there first.`);

const files = target ? [resolve(target)] : walk(SRC);
if (files.length === 0) fail('No audio files found in audio-src/.');

for (const file of files) {
  if (!existsSync(file)) fail(`File not found: ${target}`);
  const rel = relative(SRC, file);
  if (rel.startsWith('..')) fail(`${target} is not inside audio-src/.`);

  const out = join(OUT, rel.slice(0, -extname(rel).length) + '.m4a');
  const label = relative('.', out);
  if (!force && existsSync(out) && statSync(out).mtimeMs > statSync(file).mtimeMs) {
    console.log(`skip  ${label} (up to date, --force to redo)  ${formatDuration(probeSeconds(out))}`);
    continue;
  }

  mkdirSync(dirname(out), { recursive: true });
  const result = spawnSync(
    ffmpeg,
    [
      '-hide_banner',
      '-y',
      '-i',
      file,
      '-vn',
      '-ac',
      '1',
      '-c:a',
      'aac',
      '-b:a',
      bitrate,
      '-movflags',
      '+faststart',
      out,
    ],
    { encoding: 'utf8' },
  );
  if (result.status !== 0) fail(`ffmpeg failed on ${relative('.', file)}:\n${result.stderr}`);

  const before = statSync(file).size;
  const after = statSync(out).size;
  const saved = Math.round((1 - after / before) * 100);
  const duration = formatDuration(parseSeconds(result.stderr));
  console.log(`done  ${label}  ${formatSize(before)} -> ${formatSize(after)} (${saved}% saved)  ${duration}`);
}

function walk(dir) {
  return readdirSync(dir, { withFileTypes: true }).flatMap((entry) => {
    const path = join(dir, entry.name);
    if (entry.isDirectory()) return walk(path);
    return INPUT_EXTENSIONS.has(extname(entry.name).toLowerCase()) ? [path] : [];
  });
}

/** `ffmpeg -i` alone exits non-zero but still prints the input's `Duration:` line. */
function probeSeconds(file) {
  return parseSeconds(spawnSync(ffmpeg, ['-hide_banner', '-i', file], { encoding: 'utf8' }).stderr);
}

function parseSeconds(stderr) {
  const match = /Duration: (\d+):(\d+):(\d+(?:\.\d+)?)/.exec(stderr);
  return match ? Number(match[1]) * 3600 + Number(match[2]) * 60 + Number(match[3]) : undefined;
}

/** Matches the `audioDuration` schema in src/content/schemas.ts: `m:ss` or `h:mm:ss`. */
function formatDuration(seconds) {
  if (seconds === undefined) return 'duration unknown';
  const total = Math.round(seconds);
  const h = Math.floor(total / 3600);
  const m = Math.floor((total % 3600) / 60);
  const s = String(total % 60).padStart(2, '0');
  return h > 0 ? `${h}:${String(m).padStart(2, '0')}:${s}` : `${m}:${s}`;
}

function formatSize(bytes) {
  return `${(bytes / 1024 / 1024).toFixed(1)} MB`;
}

function fail(message) {
  console.error(message);
  process.exit(1);
}
