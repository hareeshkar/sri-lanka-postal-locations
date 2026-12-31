import { getCitiesByDistrictName, getCityAlternateNames } from './cities';

export const OTHER_CITY_VALUE = '__other__';

/** Backend stores `Batticaloa District`; picker uses `Batticaloa`. */
export const toBackendStateProvince = (districtNameEn: string): string => {
  const trimmed = districtNameEn.trim();
  if (!trimmed) return '';
  return trimmed.endsWith(' District') ? trimmed : `${trimmed} District`;
};

export const fromBackendStateProvince = (stateProvince?: string | null): string => {
  if (!stateProvince) return '';
  const trimmed = stateProvince.trim();
  return trimmed.endsWith(' District') ? trimmed.slice(0, -' District'.length).trim() : trimmed;
};

export const isListedCity = (districtNameEn: string, cityName?: string | null): boolean => {
  if (!cityName?.trim()) return false;
  const wanted = cityName.trim().toLowerCase();
  return getCitiesByDistrictName(districtNameEn).some((c) =>
    [c.name_en, ...getCityAlternateNames(c)].some((n) => n.toLowerCase() === wanted),
  );
};
