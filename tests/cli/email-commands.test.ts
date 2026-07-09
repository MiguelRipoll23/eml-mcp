import { describe, it, expect } from 'vitest';
import { splitCsv } from '../../src/cli/email-commands.js';

describe('splitCsv', () => {
  it('returns undefined for undefined input', () => {
    expect(splitCsv(undefined)).toBeUndefined();
  });

  it('returns undefined for empty string', () => {
    expect(splitCsv('')).toBeUndefined();
  });

  it('splits simple email list', () => {
    expect(splitCsv('alice@example.com,bob@example.com')).toEqual([
      'alice@example.com',
      'bob@example.com',
    ]);
  });

  it('trims whitespace around entries', () => {
    expect(splitCsv('alice@example.com , bob@example.com')).toEqual([
      'alice@example.com',
      'bob@example.com',
    ]);
  });

  it('does not split on commas inside quoted display names', () => {
    expect(splitCsv('"GARCIA, JUAN" <juan.garcia@example.com>')).toEqual([
      '"GARCIA, JUAN" <juan.garcia@example.com>',
    ]);
  });

  it('splits multiple recipients with quoted display names correctly', () => {
    expect(
      splitCsv('"AGUDO FERNANDEZ, MARIA TERESA" <maite.agudo@repsol.com>,"MARTIN MARTINEZ, JULIAN" <julian@repsol.com>'),
    ).toEqual([
      '"AGUDO FERNANDEZ, MARIA TERESA" <maite.agudo@repsol.com>',
      '"MARTIN MARTINEZ, JULIAN" <julian@repsol.com>',
    ]);
  });

  it('handles mix of plain addresses and quoted display names', () => {
    expect(
      splitCsv('alice@example.com,"DOE, JOHN" <john.doe@example.com>,charlie@example.com'),
    ).toEqual([
      'alice@example.com',
      '"DOE, JOHN" <john.doe@example.com>',
      'charlie@example.com',
    ]);
  });

  it('handles display name without comma', () => {
    expect(splitCsv('"Alice Smith" <alice@example.com>,"Bob Jones" <bob@example.com>')).toEqual([
      '"Alice Smith" <alice@example.com>',
      '"Bob Jones" <bob@example.com>',
    ]);
  });

  it('returns single entry array for single address', () => {
    expect(splitCsv('alice@example.com')).toEqual(['alice@example.com']);
  });
});
