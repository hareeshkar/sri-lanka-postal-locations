import citiesData from './data/cities.json';
import altNamesData from './data/alt-names.json';
import type { SriLankaCity } from './types';
import { getDistrictByName, getDistrictsByProvinceId } from './districts';

const cityList = citiesData as SriLankaCity[];
const altNames = altNamesData as Record<string, string[]>;

/**
 * Other English spellings for a town, such as "Negombo" for the register's "Negambo".
 * Empty for most towns. Search and `isListedCity` accept these. Some are
 * spellings (including misprints) from version 1.0.0, kept so stored values still match,
 * so do not show them to users as official names.
 */
export const getCityAlternateNames = (city: SriLankaCity): string[] => [...(altNames[city.id] ?? [])];

/** `query` must already be trimmed and lowercased. */
const nameIncludes = (city: SriLankaCity, query: string): boolean =>
  city.name_en.toLowerCase().includes(query) ||
  (altNames[city.id]?.some((n) => n.toLowerCase().includes(query)) ?? false);

const sortByName = (cities: SriLankaCity[]): SriLankaCity[] =>
  [...cities].sort((a, b) => a.name_en.localeCompare(b.name_en));

/** Towns named exactly `query` (lowercase) come first, then the rest by name. */
const sortByMatch = (cities: SriLankaCity[], query: string): SriLankaCity[] => {
  const isExact = (c: SriLankaCity): boolean =>
    [c.name_en, ...getCityAlternateNames(c)].some((n) => n.toLowerCase() === query);
  const sorted = sortByName(cities);
  return [...sorted.filter(isExact), ...sorted.filter((c) => !isExact(c))];
};

export const getAllCities = (): SriLankaCity[] => sortByName(cityList);

export const getCitiesByDistrictId = (districtId: string): SriLankaCity[] =>
  sortByName(cityList.filter((c) => c.district_id === districtId));

export const getCitiesByDistrictName = (districtNameEn: string): SriLankaCity[] => {
  const district = getDistrictByName(districtNameEn);
  if (!district) return [];
  return getCitiesByDistrictId(district.id);
};

export const getCitiesByProvinceId = (provinceId: string): SriLankaCity[] => {
  const districtIds = new Set(getDistrictsByProvinceId(provinceId).map((d) => d.id));
  return sortByName(cityList.filter((c) => districtIds.has(c.district_id)));
};

export const searchCitiesInDistrict = (districtNameEn: string, query: string): SriLankaCity[] => {
  const trimmedQuery = query.trim().toLowerCase();
  const cities = getCitiesByDistrictName(districtNameEn);
  if (!trimmedQuery) return cities;
  return sortByMatch(
    cities.filter((c) => nameIncludes(c, trimmedQuery)),
    trimmedQuery,
  );
};

/** Country-wide typeahead search, not scoped to a district — matches name_en, an alternate spelling, or postcode. */
export const searchCities = (query: string, limit?: number): SriLankaCity[] => {
  const trimmedQuery = query.trim().toLowerCase();
  if (!trimmedQuery) {
    const all = sortByName(cityList);
    return typeof limit === 'number' ? all.slice(0, limit) : all;
  }
  const matches = sortByMatch(
    cityList.filter((c) => nameIncludes(c, trimmedQuery) || c.postcode.includes(trimmedQuery)),
    trimmedQuery,
  );
  return typeof limit === 'number' ? matches.slice(0, limit) : matches;
};

export const getCityById = (id: string): SriLankaCity | undefined =>
  cityList.find((c) => c.id === id);

export const getCitiesByPostcode = (postcode: string): SriLankaCity[] =>
  sortByName(cityList.filter((c) => c.postcode === postcode.trim()));
