import { readdirSync, readFileSync, existsSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

// fileURLToPath, not .pathname: .pathname keeps %20 for a space in the repo path.
export const SKILLS_DIR = fileURLToPath(new URL('../skills/', import.meta.url));

/**
 * Minimal frontmatter parser for SKILL.md files.
 * Supports the flat `key: value` fields these skills use — no YAML dependency. A value in
 * single or double quotes is unquoted ('' inside single quotes is one quote). Folded or
 * literal block values (`>`, `|`) are not supported: their keys come back in `blockKeys`
 * so the caller can reject them instead of measuring the marker as the value.
 *
 * @param {string} content the whole SKILL.md.
 * @returns {{fields: object | null, body: string, blockKeys: string[]}} parsed frontmatter.
 */
export function parseFrontmatter(content) {
  const match = /^---\n([\s\S]*?)\n---\n?([\s\S]*)$/.exec(content);
  if (!match) return { fields: null, body: content, blockKeys: [] };
  const fields = {};
  const blockKeys = [];
  for (const line of match[1].split('\n')) {
    const kv = /^([A-Za-z][\w-]*):(.*)$/.exec(line);
    if (!kv) continue;
    const value = kv[2].trim();
    if (/^[>|][+-]?\d*$/.test(value)) blockKeys.push(kv[1]);
    if (/^'.*'$/.test(value)) fields[kv[1]] = value.slice(1, -1).replaceAll("''", "'");
    else if (/^".*"$/.test(value)) fields[kv[1]] = value.slice(1, -1);
    else fields[kv[1]] = value;
  }
  return { fields, body: match[2], blockKeys };
}

/**
 * Skill directories that are really submodules — another repo checked out here so the
 * folder links across on GitHub. They carry their own layout and their own CI, and in a
 * clone made without --recurse-submodules they are empty, so this repo never validates
 * them.
 *
 * @returns {Set<string>} directory names under skills/, relative to it.
 */
export function submodules() {
  const file = fileURLToPath(new URL('../.gitmodules', import.meta.url));
  if (!existsSync(file)) return new Set();
  const paths = readFileSync(file, 'utf8').matchAll(/^[ \t]*path[ \t]*=(.*)$/gm);
  return new Set(
    [...paths]
      .map(([, p]) => p.trim())
      .filter((p) => p.startsWith('skills/'))
      .map((p) => p.slice('skills/'.length))
  );
}

/**
 * Skills published from another repository — marketplace entries whose `source` is an
 * object rather than a path in this repo. Their files are not here (a submodule only
 * pins them for navigation), so the catalog is the only thing that can describe them.
 *
 * @returns {{name: string, description: string, repo: string}[]} one per external entry.
 */
export function loadExternalSkills() {
  const file = fileURLToPath(new URL('../.claude-plugin/marketplace.json', import.meta.url));
  if (!existsSync(file)) return [];
  const { plugins = [] } = JSON.parse(readFileSync(file, 'utf8'));
  return plugins
    .filter((plugin) => plugin.source && typeof plugin.source === 'object')
    .map((plugin) => ({
      name: plugin.name,
      description: plugin.description ?? '(no description)',
      repo: plugin.source.repo ?? plugin.source.url ?? 'elsewhere',
    }));
}

export function loadSkills() {
  if (!existsSync(SKILLS_DIR)) return [];
  return readdirSync(SKILLS_DIR)
    .filter((entry) => statSync(join(SKILLS_DIR, entry)).isDirectory())
    .filter((entry) => !submodules().has(entry))
    .sort()
    .map((dir) => {
      const skillFile = join(SKILLS_DIR, dir, 'SKILL.md');
      if (!existsSync(skillFile)) {
        return { dir, error: 'missing SKILL.md' };
      }
      const { fields, body, blockKeys } = parseFrontmatter(readFileSync(skillFile, 'utf8'));
      return { dir, file: skillFile, fields, body, blockKeys };
    });
}
