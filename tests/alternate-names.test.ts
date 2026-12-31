import { describe, expect, it } from 'vitest';
import {
  getAllCities,
  getCityAlternateNames,
  getCityById,
  isListedCity,
  searchCities,
  searchCitiesInDistrict,
} from '../src';
import altNamesData from '../src/data/alt-names.json';

const altNames = altNamesData as Record<string, string[]>;

describe('alternate spellings', () => {
  // None of these matched anything before: the register spells them differently.
  it.each([
    ['Negombo', 'Negambo', '11500'],
    ['Avissawella', 'Seethawakapura', '10700'],
    ['Malabe', 'Malambe', '10115'],
    ['Tangalle', 'Tangalla', '82200'],
    ['Akkaraipattu', 'Akkarapattu', '32400'],
    ['Kattankudy', 'Kattankudi', '30100'],
    ['Ratmalana', 'Rathmalana', '10390'],
    ['Kotte', 'Sri Jayawardenapura', '10100'],
    ['Pettah', 'Colombo 11', '01100'],
    ['Kollupitiya', 'Colombo 03', '00300'],
    ['Bambalapitiya', 'Colombo 04', '00400'],
    ['Modera', 'Colombo 15', '01500'],
    ['Ja Ela', 'Ja-Ela', '11350'],
  ])('finds %s as %s', (typed, official, postcode) => {
    const found = searchCities(typed).map((c) => `${c.name_en} ${c.postcode}`);
    expect(found).toContain(`${official} ${postcode}`);
  });

  it('puts the town named exactly what was typed first', () => {
    expect(searchCities('Kotte', 1)[0]!.name_en).toBe('Sri Jayawardenapura');
    expect(searchCities('Galle', 1)[0]!.name_en).toBe('Galle');
  });

  it('works inside a district and for isListedCity', () => {
    expect(searchCitiesInDistrict('Gampaha', 'negombo').map((c) => c.name_en)).toEqual(['Negambo']);
    expect(isListedCity('Gampaha', ' Negombo ')).toBe(true);
    expect(isListedCity('Kandy', 'Negombo')).toBe(false);
  });

  it('lists each town once even when two of its names match', () => {
    const ids = searchCities('wellawat').map((c) => c.id);
    expect(new Set(ids).size).toBe(ids.length);
  });

  it('every entry points to a real town and adds a different spelling', () => {
    for (const [id, names] of Object.entries(altNames)) {
      const city = getCityById(id);
      expect(city, `unknown id ${id}`).toBeDefined();
      for (const name of names) {
        expect(name.trim()).toBe(name);
        expect(name.toLowerCase()).not.toBe(city!.name_en.toLowerCase());
      }
    }
  });

  it('returns a copy, and an empty list for towns with no other spelling', () => {
    const negambo = searchCities('11500')[0]!;
    getCityAlternateNames(negambo).push('changed');
    expect(getCityAlternateNames(negambo)).toEqual(['Negombo']);
    const without = getAllCities().find((c) => !altNames[c.id])!;
    expect(getCityAlternateNames(without)).toEqual([]);
  });
});
