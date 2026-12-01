import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { hasLocale } from 'next-intl';
import { describe, expect, it } from 'vitest';
import { routing } from './routing';

type JsonValue = string | number | boolean | null | JsonValue[] | { [key: string]: JsonValue };

function extractLeafEntries(node: JsonValue, prefix = ''): Array<[string, JsonValue]> {
  if (Array.isArray(node)) {
    return node.flatMap((item, index) => extractLeafEntries(item, `${prefix}[${index}]`));
  }

  if (node !== null && typeof node === 'object') {
    return Object.entries(node).flatMap(([key, value]) => {
      const nextPrefix = prefix ? `${prefix}.${key}` : key;
      return extractLeafEntries(value, nextPrefix);
    });
  }

  return [[prefix, node]];
}

function loadMessages(locale: 'uk' | 'en'): JsonValue {
  const filePath = resolve(process.cwd(), 'messages', `${locale}.json`);
  return JSON.parse(readFileSync(filePath, 'utf8')) as JsonValue;
}

describe('i18n routing and bilingual message parity', () => {
  it('configures en/uk routing with en default and locale detection enabled', () => {
    expect(routing.locales).toEqual(['en', 'uk']);
    expect(routing.defaultLocale).toBe('en');
    expect(routing.localeDetection).toBe(true);
    expect(hasLocale(routing.locales, 'uk')).toBe(true);
    expect(hasLocale(routing.locales, 'en')).toBe(true);
    expect(hasLocale(routing.locales, 'fr')).toBe(false);
  });

  it('maintains exact leaf key parity and non-empty strings between uk.json and en.json', () => {
    const ukEntries = extractLeafEntries(loadMessages('uk'));
    const enEntries = extractLeafEntries(loadMessages('en'));

    const ukKeys = ukEntries.map(([key]) => key).sort();
    const enKeys = enEntries.map(([key]) => key).sort();

    expect(ukKeys).toEqual(enKeys);
    expect(ukKeys.length).toBeGreaterThan(0);

    for (const [key, value] of [...ukEntries, ...enEntries]) {
      expect(typeof value, `Expected string at "${key}"`).toBe('string');
      expect((value as string).trim().length, `Empty string at "${key}"`).toBeGreaterThan(0);
    }
  });
});
