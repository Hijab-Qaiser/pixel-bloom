// Cross-platform test runner: `npm run test` runs every tests/**/*.test.ts,
// `npm run test -- stamina` runs only files whose name contains "stamina".
import { spawnSync } from 'node:child_process';
import { readdirSync } from 'node:fs';
import { join, relative } from 'node:path';
import { fileURLToPath } from 'node:url';

const testsDir = fileURLToPath(new URL('.', import.meta.url));
const root = join(testsDir, '..');

const findTests = (dir) =>
  readdirSync(dir, { withFileTypes: true }).flatMap((entry) => {
    const path = join(dir, entry.name);
    if (entry.isDirectory()) return findTests(path);
    return entry.name.endsWith('.test.ts') ? [path] : [];
  });

const filters = process.argv.slice(2);
const files = findTests(testsDir)
  .map((file) => relative(root, file))
  .filter((file) => filters.length === 0 || filters.some((filter) => file.includes(filter)));

if (files.length === 0) {
  console.error(`No test files match: ${filters.join(', ')}`);
  process.exit(1);
}

const result = spawnSync(
  process.execPath,
  ['--import', './tests/register.mjs', '--disable-warning=ExperimentalWarning', '--test', ...files],
  { cwd: root, stdio: 'inherit' }
);
process.exit(result.status ?? 1);
