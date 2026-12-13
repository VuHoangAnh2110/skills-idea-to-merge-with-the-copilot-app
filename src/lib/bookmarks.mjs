export const STORAGE_KEY = 'mona-bookmarks';

const BASE62 = '0123456789abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ';
const VALID_SLUG = /^mona-[0-9a-zA-Z]{4,8}$/;

export function normalizeUrl(value) {
  if (typeof value !== 'string' || value.trim() === '') {
    throw new Error('Enter a web address to save.');
  }

  const trimmed = value.trim();
  const candidate = /^https?:\/\//i.test(trimmed)
    ? trimmed
    : trimmed.startsWith('//')
      ? `https:${trimmed}`
      : `https://${trimmed}`;

  let url;
  try {
    url = new URL(candidate);
  } catch {
    throw new Error('Enter a valid web address and try again.');
  }

  if (!['http:', 'https:'].includes(url.protocol) || !url.hostname) {
    throw new Error('Use an HTTP or HTTPS web address.');
  }

  return url.href;
}

function randomPart(random) {
  let value = '';
  for (let index = 0; index < 4; index += 1) {
    value += BASE62[Math.floor(random() * BASE62.length)];
  }
  return value;
}

function encodeBase62(value) {
  let encoded = '';
  do {
    encoded = BASE62[value % BASE62.length] + encoded;
    value = Math.floor(value / BASE62.length);
  } while (value > 0);
  return encoded;
}

export function generateSlug(existingSlugs = [], random = Math.random) {
  let attempt = 0;

  while (true) {
    const suffix = attempt === 0 ? '' : encodeBase62(attempt);
    const slug = `mona-${randomPart(random)}${suffix}`;
    if (!existingSlugs.includes(slug)) return slug;
    attempt += 1;
  }
}

export function parseBookmarks(rawValue) {
  if (typeof rawValue !== 'string' || rawValue.trim() === '') return [];

  let stored;
  try {
    stored = JSON.parse(rawValue);
  } catch {
    return [];
  }

  if (!Array.isArray(stored)) return [];

  const bookmarks = [];
  for (const entry of stored) {
    if (
      entry === null ||
      typeof entry !== 'object' ||
      Array.isArray(entry) ||
      typeof entry.url !== 'string' ||
      typeof entry.slug !== 'string' ||
      !VALID_SLUG.test(entry.slug)
    ) {
      continue;
    }

    try {
      bookmarks.push({ url: normalizeUrl(entry.url), slug: entry.slug });
    } catch {
      // Discard malformed entries without preventing valid bookmarks from loading.
    }
  }

  return bookmarks;
}

export function formatBookmark(bookmark) {
  return `${bookmark.url} :: ${bookmark.slug}`;
}
