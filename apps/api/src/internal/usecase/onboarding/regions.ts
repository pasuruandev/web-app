import type { RegionEntity } from '@/internal/entity/onboarding_entity';
// Imported, not read at runtime: `bun build --compile` bundles the file into
// the binary, and the Docker image only ships that binary.
import regionFile from '../../../../storage/files/data/daftar_wilayah_by_provinsi.json';

/**
 * The provinces and kota/kabupaten a member can pick for "Domisili". The
 * source is `storage/files/data/daftar_wilayah_by_provinsi.json`, in capitals
 * and with a few quirks, so names are tidied once here and every other place
 * (the dropdown list, the check on save) sees the same spelling.
 */

type RawProvince = {
  provinsi: string;
  kabupaten_kota: { nama: string }[];
};

// Stay in capitals ("DKI Jakarta") or in lowercase ("Pangkajene dan Kepulauan").
const ACRONYMS = new Set(['dki']);
const CONNECTORS = new Set(['dan']);

/**
 * "KAB. PASURUAN" becomes "Kab. Pasuruan". Also fixes what the file gets
 * wrong: the province written as "P A P U A" and "KAB TIMOR TENGAH SELATAN"
 * without the dot.
 */
function tidyName(raw: string): string {
  return raw
    .trim()
    .replace(/^(?:\S )+\S$/, (spaced) => spaced.replaceAll(' ', ''))
    .replace(/^KAB\s/, 'KAB. ')
    .toLowerCase()
    .split(/\s+/)
    .map((word) => {
      if (ACRONYMS.has(word)) return word.toUpperCase();
      if (CONNECTORS.has(word)) return word;
      return word.charAt(0).toUpperCase() + word.slice(1);
    })
    .join(' ');
}

const byName = (a: string, b: string) => a.localeCompare(b, 'id');

const regions: RegionEntity[] = (regionFile as RawProvince[])
  .map((province) => ({
    province: tidyName(province.provinsi),
    regencies: province.kabupaten_kota
      .map((regency) => tidyName(regency.nama))
      .sort(byName),
  }))
  .sort((a, b) => byName(a.province, b.province));

const regenciesByProvince = new Map(
  regions.map((region) => [region.province, new Set(region.regencies)]),
);

/** Every province with its kota/kabupaten, both sorted by name. */
export function getRegions(): RegionEntity[] {
  return regions;
}

export function isProvince(province: string): boolean {
  return regenciesByProvince.has(province);
}

/** `true` only when `regency` belongs to `province`. */
export function isRegencyOf(province: string, regency: string): boolean {
  return regenciesByProvince.get(province)?.has(regency) ?? false;
}
