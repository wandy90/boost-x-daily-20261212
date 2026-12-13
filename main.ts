// Boost X Daily entry runner: validates POSTS.json, then copies it to the output directory.
import { copyFileSync, mkdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';

const botDir = process.env.MAKEFUN_BOT_DIR ?? '/bot';
const outputDir = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';
const postsPath = join(botDir, 'POSTS.json');

const raw = readFileSync(postsPath, 'utf8');
const parsed: unknown = JSON.parse(raw);
const posts: unknown =
  parsed !== null && typeof parsed === 'object' && 'posts' in parsed
    ? (parsed as { posts: unknown }).posts
    : parsed;
if (!Array.isArray(posts) || posts.length === 0) {
  console.error('POSTS.json must hold a non-empty list of post addresses');
  process.exit(1);
}
for (const entry of posts) {
  if (typeof entry !== 'string' || !entry.startsWith('https://x.com/')) {
    console.error(`not an X post address: ${String(entry)}`);
    process.exit(1);
  }
}
mkdirSync(outputDir, { recursive: true });
copyFileSync(postsPath, join(outputDir, 'POSTS.json'));
const unique = new Set(posts);
if (unique.size !== posts.length) {
  console.error('POSTS.json holds a duplicate post address');
  process.exit(1);
}
console.log(`boost entry ready: ${posts.length} distinct posts`);
