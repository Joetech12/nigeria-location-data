import { states } from './data.ts';
import type { State } from './types.ts';

export type PostcodeDelivery = 'facility' | 'rural' | 'urban' | 'other';

/** A 6-digit NIPOST code. The digits name a delivery kind, not an LGA or a town. */
export interface LegacyPostcode {
  system: 'legacy';
  code: string;
  /** First digit: the postal region. This package does not name that region. */
  regionDigit: string;
  /** First three digits: the outward sorting code. */
  outward: string;
  /**
   * Fourth digit, from the NIPOST addressing standard:
   * 0 postal facility, 1 rural, 2 urban. Any other digit is "other".
   */
  delivery: PostcodeDelivery;
}

/**
 * NIPOST's newer 5-segment code, for example LA-11-W06-TC-10.
 * The LGA segment is NIPOST's number for that state. It is not an LGA name.
 */
export interface NipostPostcode {
  system: 'nipost';
  /** Canonical form with hyphens, for example "LA-11-W06-TC-10". */
  code: string;
  /** Same code with separators removed. */
  compact: string;
  stateCode: string;
  /** Present when the state letters match a code in this package. */
  state?: State;
  lgaNumber: string;
  district: string;
  area: string;
  unit: string;
}

export type PostcodeInfo = LegacyPostcode | NipostPostcode;

const DELIVERY: Record<string, PostcodeDelivery> = {
  '0': 'facility',
  '1': 'rural',
  '2': 'urban',
};

function copyState(state: State): State {
  return {
    name: state.name,
    capital: state.capital,
    code: state.code,
    iso: state.iso,
    zone: state.zone,
  };
}

/**
 * Reads either postcode grammar.
 * A 6-digit code returns the legacy description.
 * A 5-segment code returns its state letters and LGA number.
 * Anything else returns undefined. This does not look up a place.
 */
export function parsePostcode(value: string): PostcodeInfo | undefined {
  const trimmed = value.trim();
  if (/^\d{6}$/.test(trimmed)) {
    return {
      system: 'legacy',
      code: trimmed,
      regionDigit: trimmed[0],
      outward: trimmed.slice(0, 3),
      delivery: DELIVERY[trimmed[3]] ?? 'other',
    };
  }

  const compact = trimmed.replace(/[\s-]+/g, '').toUpperCase();
  const match = /^([A-Z]{2})(\d{2})([A-Z0-9]{3})([A-Z]{2})(\d{2})$/.exec(compact);
  if (!match) return undefined;

  const [, stateCode, lgaNumber, district, area, unit] = match;
  if (lgaNumber === '00' || unit === '00') return undefined;

  const state = states.find((item) => item.code === stateCode);
  return {
    system: 'nipost',
    code: `${stateCode}-${lgaNumber}-${district}-${area}-${unit}`,
    compact: `${stateCode}${lgaNumber}${district}${area}${unit}`,
    stateCode,
    ...(state ? { state: copyState(state) } : {}),
    lgaNumber,
    district,
    area,
    unit,
  };
}
