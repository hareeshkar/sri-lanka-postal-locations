import { describe, expect, it } from 'vitest';
import { getAllCities } from '../src';
import official from '../data/slpost-postcodes.json';

const listed = new Set<string>(official.codes);
const ours = new Set(getAllCities().map((c) => c.postcode));

describe('Sri Lanka Post online code list (copied 2027-01-01)', () => {
  it('has every listed code in the package', () => {
    expect(listed.size).toBe(2111);
    expect([...listed].filter((code) => !ours.has(code))).toEqual([]);
  });

  it('only Colombo zone codes are in the package and not in the list', () => {
    expect([...ours].filter((code) => !listed.has(code)).sort()).toEqual([
      '00100', '00300', '00400', '00700', '00900', '01000', '01100', '01200', '01400', '01500',
    ]);
  });
});
