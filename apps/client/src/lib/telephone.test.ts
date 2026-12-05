import { describe, expect, it } from 'vitest';
import { normaliserTelephone } from './telephone';

describe('normaliserTelephone', () => {
  it('accepts the 10-digit format, with or without prefix and spaces', () => {
    expect(normaliserTelephone('0157866959')).toBe('+2290157866959');
    expect(normaliserTelephone('01 57 86 69 59')).toBe('+2290157866959');
    expect(normaliserTelephone('+229 01 57 86 69 59')).toBe('+2290157866959');
    expect(normaliserTelephone('00229 01-57-86-69-59')).toBe('+2290157866959');
  });

  it('rejects anything else', () => {
    expect(normaliserTelephone('123')).toBeNull();
    expect(normaliserTelephone('97123456')).toBeNull();
    expect(normaliserTelephone('0257866959')).toBeNull();
    expect(normaliserTelephone('015786695')).toBeNull();
    expect(normaliserTelephone('+33612345678')).toBeNull();
  });
});
