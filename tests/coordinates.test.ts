import { describe, expect, it } from 'vitest';
import { findNearestCities, getAllCities, getCityById, getCityCoordinates, getDistanceKm } from '../src';

describe('coordinates', () => {
  const placed = getAllCities()
    .map((city) => ({ city, at: getCityCoordinates(city)! }))
    .filter((p) => p.at);

  it('every point is inside Sri Lanka', () => {
    for (const { city, at } of placed) {
      expect(at.latitude > 5.8 && at.latitude < 9.9, city.name_en).toBe(true);
      expect(at.longitude > 79.4 && at.longitude < 82, city.name_en).toBe(true);
    }
  });

  it('no point is shared by towns in different districts', () => {
    const districts = new Map<string, Set<string>>();
    for (const { city } of placed) {
      const key = `${city.latitude},${city.longitude}`;
      districts.set(key, (districts.get(key) ?? new Set()).add(city.district_id));
    }
    expect([...districts].filter(([, set]) => set.size > 1)).toEqual([]);
  });

  it('no town sits away from every other town of its own district', () => {
    const points = new Map(placed.map((p) => [`${p.city.latitude},${p.city.longitude}`, p]));
    const stray: string[] = [];
    for (const { city, at } of placed) {
      const near = [...points]
        .filter(([key]) => key !== `${city.latitude},${city.longitude}`)
        .map(([, p]) => ({ district: p.city.district_id, km: getDistanceKm(at, p.at) }))
        .sort((a, b) => a.km - b.km);
      const own = near.find((o) => o.district === city.district_id)!;
      const neighbours = near.slice(0, 12).filter((o) => o.district === city.district_id);
      if (own.km > 10 && neighbours.length === 0) stray.push(`${city.id} ${city.name_en}`);
    }
    expect(stray).toEqual([]);
  });

  it('towns with a removed point are blank and no longer returned', () => {
    // 162 offices added from the directory never had a point; 164 had a wrong one.
    expect(getAllCities().filter((c) => !getCityCoordinates(c)).length).toBe(326);
    // Tiriyai (Trincomalee) was stored in Colombo, Ambalangoda (Galle) near Horana.
    for (const id of ['1832', '330', '1837']) expect(getCityCoordinates(getCityById(id)!)).toBeUndefined();
    const colombo = findNearestCities({ latitude: 6.941, longitude: 79.861 }, 10);
    expect(colombo.map((r) => r.city.name_en)).not.toContain('Tiriyai');
  });

  it('a point shared by several towns returns the lead post office first', () => {
    // Ettale comes first in the data; Puttalam (61300) is the lead office at this point.
    const [nearest] = findNearestCities({ latitude: 8.0407913, longitude: 79.838600 });
    expect(nearest!.city.name_en).toBe('Puttalam');
  });
});
