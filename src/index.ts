import { states, lgas } from './data.ts';
import { createNipostClient, NipostRequestError } from './nipost.ts';
import { parsePostcode } from './postcode.ts';
import type { AddressCheck, AddressIssue } from './address.ts';
import type { LGA, State, StateSort, StateWithLGAs, Zone } from './types.ts';
import { ZONES } from './types.ts';
import packageJson from '../package.json' with { type: 'json' };

export type { AddressCheck, AddressIssue, AddressField, AddressIssueCode } from './address.ts';
export type { LGA, State, StateSort, StateWithLGAs, Zone };
export type { LegacyPostcode, NipostPostcode, PostcodeDelivery, PostcodeInfo } from './postcode.ts';
export type { NipostClientOptions, NipostLookup } from './nipost.ts';
export { ZONES, createNipostClient, NipostRequestError, parsePostcode };

/**
 * Names people use for the FCT that are not the stored state name ("Abuja")
 * or the stored code ("FC").
 */
const FCT_ALIASES = new Set([
  'fct',
  'federal capital territory',
  'abuja fct',
  'fct abuja',
]);

/**
 * Former LGA names that should still find the current record.
 * Keys are the stored names after place normalization.
 */
const LGA_ALIASES = new Map<string, string[]>([
  ['yewa north', ['egbado north', 'egbado']],
  ['yewa south', ['egbado south', 'egbado']],
]);

function normalizePlace(value: string): string {
  return value.trim().toLowerCase().replace(/-/g, ' ').replace(/\s+/g, ' ');
}

function copyState(state: State): State {
  return {
    name: state.name,
    capital: state.capital,
    code: state.code,
    iso: state.iso,
    zone: state.zone,
  };
}

const stateCodeByName = new Map(states.map((state) => [state.name, state.code]));

function copyLGA(lga: { name: string; state: string }): LGA {
  return {
    name: lga.name,
    state: lga.state,
    stateCode: stateCodeByName.get(lga.state) ?? '',
  };
}

function exactLgaMatch(name: string, query: string): boolean {
  const normalized = normalizePlace(name);
  if (normalized === query) return true;
  const aliases = LGA_ALIASES.get(normalized) ?? [];
  return aliases.includes(query);
}

/**
 * Resolves a state from a name ("Lagos", "Lagos State", "Akwa-Ibom"),
 * a two-letter code ("LA"), an ISO code ("NG-LA"), or an FCT alias.
 */
function findState(query: string): State | undefined {
  const search = normalizePlace(query);
  if (!search) return undefined;

  const compact = search.replace(/ /g, '');
  if (/^ng[a-z]{2}$/.test(compact)) {
    const iso = `NG-${compact.slice(2).toUpperCase()}`;
    const byIso = states.find((state) => state.iso === iso);
    if (byIso) return byIso;
  }

  if (FCT_ALIASES.has(search)) {
    return states.find((state) => state.code === 'FC');
  }

  if (/^[a-z]{2}$/.test(search)) {
    const code = search.toUpperCase();
    const byCode = states.find((state) => state.code === code);
    if (byCode) return byCode;
  }

  const withoutState = search.replace(/ state$/, '');
  return states.find((state) => normalizePlace(state.name) === withoutState);
}

/**
 * Returns every state, including the FCT (stored as Abuja).
 * Each call returns a new array of new objects.
 * Omit `sort` for dataset order. "name" and "code" sort ascending.
 */
export function getStates(options?: { sort?: StateSort }): State[] {
  const copy = states.map(copyState);
  if (options?.sort === 'name') {
    copy.sort((a, b) => a.name.localeCompare(b.name));
  } else if (options?.sort === 'code') {
    copy.sort((a, b) => a.code.localeCompare(b.code));
  }
  return copy;
}

/**
 * Returns the states in one geopolitical zone.
 * "South West", "south-west", and "southwest" all match.
 * An unknown zone returns [].
 */
export function getStatesByZone(zone: string): State[] {
  const search = normalizePlace(zone).replace(/ /g, '');
  if (!search) return [];
  return states
    .filter((state) => normalizePlace(state.zone).replace(/ /g, '') === search)
    .map(copyState);
}

/**
 * Returns a state by its two-letter code (e.g. "LA" for Lagos, "FC" for Abuja).
 * The search is case-insensitive. ISO codes are not accepted here.
 */
export function getStateByCode(code: string): State | undefined {
  const search = code.trim().toUpperCase();
  const state = states.find((item) => item.code === search);
  return state ? copyState(state) : undefined;
}

/**
 * Returns a state by name, two-letter code, ISO code, or FCT alias.
 * "Lagos State", "Akwa-Ibom", "LA", "NG-LA", and "FCT" all resolve.
 * The search is case-insensitive.
 */
export function getStateByName(name: string): State | undefined {
  const state = findState(name);
  return state ? copyState(state) : undefined;
}

/**
 * Returns a state plus the names of its LGAs.
 * Accepts the same queries as getStateByName. Unknown queries return undefined.
 */
export function getStateWithLGAs(query: string): StateWithLGAs | undefined {
  const state = findState(query);
  if (!state) return undefined;
  return {
    ...copyState(state),
    lgas: lgas.filter((lga) => lga.state === state.name).map((lga) => lga.name),
  };
}

/**
 * Returns the LGAs (or FCT area councils) for a state.
 * Accepts a state name, a name with "State", a hyphenated name, a two-letter code,
 * an ISO code, or an FCT alias.
 * The search is case-insensitive.
 */
export function getLGAs(stateName: string): LGA[] {
  const state = findState(stateName);
  if (!state) return [];
  return lgas.filter((lga) => lga.state === state.name).map(copyLGA);
}

function lgaRank(name: string, query: string): number {
  const normalizedName = normalizePlace(name);
  const aliases = LGA_ALIASES.get(normalizedName) ?? [];
  const starts = normalizedName.startsWith(query) || aliases.some((alias) => alias.startsWith(query));
  if (starts) return 0;
  const contains = normalizedName.includes(query) || aliases.some((alias) => alias.includes(query));
  return contains ? 1 : 2;
}

/**
 * Searches LGAs by partial name (useful for autocomplete).
 * Names that start with the query come first. Within a rank, dataset order is kept.
 * Pass `state` to stay inside one state. Hyphens and spaces are treated the same.
 * An empty query, or an unknown state, returns [].
 */
export function searchLGAs(query: string, options?: { state?: string }): LGA[] {
  const search = normalizePlace(query);
  if (!search) return [];

  let source = lgas;
  if (options?.state !== undefined) {
    const state = findState(options.state);
    if (!state) return [];
    source = lgas.filter((lga) => lga.state === state.name);
  }

  return source
    .map((lga, index) => ({ lga, index, rank: lgaRank(lga.name, search) }))
    .filter((item) => item.rank < 2)
    .sort((left, right) => left.rank - right.rank || left.index - right.index)
    .map((item) => copyLGA(item.lga));
}

/**
 * Checks a form submission.
 * State and LGA resolve to the stored records, including aliases such as "Lagos State" and "Egbado North".
 * An LGA from another state is reported as wrong-state. "Egbado" alone is ambiguous.
 * A postcode is accepted when it matches either the 6-digit shape or NIPOST's 5-segment code.
 * A valid postcode is not treated as proof that it belongs to that LGA.
 */
export function checkAddress(input: { state: string; lga: string; postcode: string }): AddressCheck {
  const issues: AddressIssue[] = [];
  let state: State | undefined;
  let lga: LGA | undefined;

  if (input.state.trim() === '') {
    issues.push({ field: 'state', code: 'missing' });
  } else {
    const found = findState(input.state);
    if (!found) issues.push({ field: 'state', code: 'unknown' });
    else state = copyState(found);
  }

  if (input.lga.trim() === '') {
    issues.push({ field: 'lga', code: 'missing' });
  } else if (!state) {
    issues.push({ field: 'lga', code: 'unknown' });
  } else {
    const query = normalizePlace(input.lga);
    const inState = lgas.filter((item) => item.state === state?.name && exactLgaMatch(item.name, query));
    if (inState.length === 1) {
      lga = copyLGA(inState[0]);
    } else if (inState.length > 1) {
      issues.push({ field: 'lga', code: 'ambiguous' });
    } else if (lgas.some((item) => exactLgaMatch(item.name, query))) {
      issues.push({ field: 'lga', code: 'wrong-state' });
    } else {
      issues.push({ field: 'lga', code: 'unknown' });
    }
  }

  const postcode = input.postcode.trim() === '' ? undefined : parsePostcode(input.postcode);
  if (input.postcode.trim() === '') issues.push({ field: 'postcode', code: 'missing' });
  else if (!postcode) issues.push({ field: 'postcode', code: 'invalid' });

  return {
    ok: issues.length === 0,
    ...(state ? { state } : {}),
    ...(lga ? { lga } : {}),
    ...(postcode ? { postcode } : {}),
    issues,
  };
}

/**
 * Validates a Nigerian 6-digit postcode.
 * Returns true if the postcode is exactly 6 digits.
 * This checks the shape only. It does not look up a real postcode.
 */
export function isValidPostcode(postcode: string): boolean {
  const cleaned = postcode.trim();
  return /^\d{6}$/.test(cleaned);
}

/**
 * Simple check so we can verify the package is working.
 * The version comes from package.json, so it cannot drift from the release.
 */
export function getPackageInfo(): string {
  return `nigeria-location-data is ready. Version ${packageJson.version}`;
}
