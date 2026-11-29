import { test } from 'node:test';
import assert from 'node:assert/strict';
import { parseFrontmatter } from './lib.mjs';

test('unquotes single-quoted values, with doubled quotes as one', () => {
  // Arrange
  const content = "---\nname: x\ndescription: 'it''s fine'\n---\nbody";

  // Act
  const { fields, blockKeys } = parseFrontmatter(content);

  // Assert
  assert.equal(fields.description, "it's fine");
  assert.deepEqual(blockKeys, []);
});

test('unquotes double-quoted values', () => {
  // Arrange
  const content = '---\nname: x\ndescription: "quoted"\n---\nbody';

  // Act
  const { fields } = parseFrontmatter(content);

  // Assert
  assert.equal(fields.description, 'quoted');
});

test('reports folded and literal block values instead of reading the marker', () => {
  // Arrange
  const content = '---\nname: x\ndescription: >-\n  folded text\nlicense: |\n  MIT\n---\nbody';

  // Act
  const { blockKeys } = parseFrontmatter(content);

  // Assert
  assert.deepEqual(blockKeys, ['description', 'license']);
});

test('returns null fields without a frontmatter block', () => {
  // Arrange
  const content = 'no frontmatter';

  // Act
  const { fields, body } = parseFrontmatter(content);

  // Assert
  assert.equal(fields, null);
  assert.equal(body, 'no frontmatter');
});
