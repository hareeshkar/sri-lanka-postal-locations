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

  it('no town sits away from every other town of its own district', () => {
    const stray: string[] = [];
    for (const { city, at } of placed) {
      const others = placed
        .filter((p) => p.at.latitude !== at.latitude || p.at.longitude !== at.longitude)
        .map((p) => ({ district: p.city.district_id, km: getDistanceKm(at, p.at) }))
        .sort((a, b) => a.km - b.km);
      const own = others.find((o) => o.district === city.district_id)!;
      const neighbours = others.slice(0, 10).filter((o) => o.district === city.district_id);
      if (own.km > 20 && neighbours.length === 0) stray.push(`${city.id} ${city.name_en}`);
    }
    expect(stray).toEqual([]);
  });

  it('towns with a removed point are blank and no longer returned', () => {
    // 162 offices added from the directory never had a point; 74 had a wrong one (data/coordinates-removed.csv).
    expect(getAllCities().filter((c) => !getCityCoordinates(c)).length).toBe(236);
    // Tiriyai (Trincomalee) was stored in Colombo, Ambalangoda (Galle) near Horana.
    for (const id of ['1832', '330']) expect(getCityCoordinates(getCityById(id)!)).toBeUndefined();
    const colomboFort = findNearestCities({ latitude: 6.941, longitude: 79.861 }, 10);
    expect(colomboFort.map((r) => r.city.name_en)).not.toContain('Tiriyai');
  });

  it('a point shared by several towns returns the lead post office first', () => {
    const anuradhapura = findNearestCities({ latitude: 8.3113518, longitude: 80.4036508 })[0]!;
    expect(anuradhapura.city.name_en).toBe('Anuradhapura');
  });
});
