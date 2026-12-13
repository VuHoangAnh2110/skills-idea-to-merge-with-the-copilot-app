import assert from 'node:assert/strict';
import test from 'node:test';
import { formatBookmark, generateSlug, normalizeUrl, parseBookmarks } from '../src/lib/bookmarks.mjs';

test('normalizes web addresses with and without https to the same value', () => {
  assert.equal(
    normalizeUrl('https://www.example.com/notes'),
    normalizeUrl('www.example.com/notes'),
  );
});

test('recovers gracefully from empty, corrupted, legacy, and non-array storage', () => {
  for (const rawValue of [
    null,
    '',
    '   ',
    '{broken json',
    JSON.stringify({ url: 'https://example.com', slug: 'mona-ab12' }),
    JSON.stringify({ version: 1, bookmarks: [{ url: 'https://example.com', slug: 'mona-ab12' }] }),
    JSON.stringify('legacy bookmarks'),
  ]) {
    assert.deepEqual(parseBookmarks(rawValue), []);
  }
});

test('drops malformed entries while retaining valid bookmarks', () => {
  const rawValue = JSON.stringify([
    { url: 'www.example.com', slug: 'mona-ab12' },
    { url: 'javascript:alert(1)', slug: 'mona-ab13' },
    { url: 'https://example.org', slug: 'old-slug' },
    null,
  ]);

  assert.deepEqual(parseBookmarks(rawValue), [
    { url: 'https://www.example.com/', slug: 'mona-ab12' },
  ]);
});

test('formats a saved bookmark with the exact visible separator', () => {
  assert.equal(
    formatBookmark({ url: 'https://www.example.com/', slug: 'mona-7fk2' }),
    'https://www.example.com/ :: mona-7fk2',
  );
});

test('generates short base62 Mona slugs and avoids existing values', () => {
  const slug = generateSlug([], () => 0.5);
  assert.match(slug, /^mona-[0-9a-zA-Z]{4}$/);
  assert.notEqual(generateSlug([slug], () => 0.5), slug);
});
