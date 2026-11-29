#!/usr/bin/env node
/**
 * Copies the shared formatting and tooling config from this repo into every submodule, so a
 * submodule opened as its own repository formats exactly like this one.
 * Each repo keeps its own package.json, .prettierignore, .lintstagedrc.mjs and CI workflow.
 * Usage: node sync-format.mjs [--check]
 * --check: writes nothing, exits with code 1 when a copy is missing or differs, or when
 * .prettierignore does not skip a submodule (each submodule formats itself).
 */
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { submodules } from '../lib.mjs';

const ROOT = fileURLToPath(new URL('../../', import.meta.url));
export const SHARED = [
  '.prettierrc',
  '.gitattributes',
  '.nvmrc',
  'pnpm-workspace.yaml',
  '.husky/pre-commit',
  '.husky/pre-push',
];

const check = process.argv.includes('--check');
const problems = [];
const ignored = readFileSync(join(ROOT, '.prettierignore'), 'utf8')
  .split('\n')
  .map((l) => l.trim());

for (const name of submodules()) {
  const dir = join(ROOT, 'skills', name);
  if (!ignored.includes(`skills/${name}`))
    problems.push(`.prettierignore: add "skills/${name}" (it formats itself)`);
  // An uninitialised submodule is an empty folder: nothing to compare against.
  if (!existsSync(join(dir, '.git'))) {
    problems.push(`skills/${name}: not checked out (git submodule update --init)`);
    continue;
  }
  for (const file of SHARED) {
    const source = readFileSync(join(ROOT, file));
    const target = join(dir, file);
    if (existsSync(target) && readFileSync(target).equals(source)) continue;
    if (check) {
      problems.push(`skills/${name}/${file}: ${existsSync(target) ? 'differs' : 'missing'}`);
    } else {
      mkdirSync(dirname(target), { recursive: true });
      writeFileSync(target, source);
      console.log(`synced skills/${name}/${file}`);
    }
  }
}

if (problems.length > 0) {
  console.error(`Shared config ${check ? 'out of sync' : 'problems'}:`);
  for (const problem of problems) console.error(`  - ${problem}`);
  if (check) console.error('Run pnpm format:sync, then commit inside each submodule.');
  process.exit(1);
}
console.log(
  `Shared config ${check ? 'in sync' : 'synced'}: ${SHARED.length} files × ${submodules().size} submodules.`
);
