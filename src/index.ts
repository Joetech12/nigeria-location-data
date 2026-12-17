import { states, lgas } from './data.ts';
import type { State, LGA } from './types.ts';
import packageJson from '../package.json' with { type: 'json' };

export type { State, LGA };

/**
 * Names people use for the FCT that are not the stored state name ("Abuja")
 * or the stored code ("FC").
 */
const FCT_ALIASES = new Set(['fct', 'federal capital territory']);

function normalize(value: string): string {
  return value.trim().toLowerCase().replace(/\s+/g, ' ');
}

function copyState(state: State): State {
  return { name: state.name, capital: state.capital, code: state.code };
}

function copyLGA(lga: LGA): LGA {
  return { name: lga.name, state: lga.state };
}

/**
 * Resolves a state from a name ("Lagos"), a two-letter code ("LA"),
 * or an FCT alias ("FCT", "Federal Capital Territory").
 */
function findState(query: string): State | undefined {
  const search = normalize(query);
  if (!search) return undefined;

  if (FCT_ALIASES.has(search)) {
    return states.find((state) => state.code === 'FC');
  }

  if (/^[a-z]{2}$/.test(search)) {
    const code = search.toUpperCase();
    const byCode = states.find((state) => state.code === code);
    if (byCode) return byCode;
  }

  return states.find((state) => state.name.toLowerCase() === search);
}

/**
 * Returns every state, including the FCT (stored as Abuja).
 * Each call returns a new array of new objects.
 */
export function getStates(): State[] {
  return states.map(copyState);
}

/**
 * Returns a state by its two-letter code (e.g. "LA" for Lagos, "FC" for Abuja).
 * The search is case-insensitive.
 */
export function getStateByCode(code: string): State | undefined {
  const search = code.trim().toUpperCase();
  const state = states.find((item) => item.code === search);
  return state ? copyState(state) : undefined;
}

/**
 * Returns a state by name, two-letter code, or FCT alias.
 * "Lagos", "LA", "FCT", and "Federal Capital Territory" all resolve.
 * The search is case-insensitive.
 */
export function getStateByName(name: string): State | undefined {
  const state = findState(name);
  return state ? copyState(state) : undefined;
}

/**
 * Returns the LGAs (or FCT area councils) for a state.
 * Accepts a state name, a two-letter code, or an FCT alias.
 * The search is case-insensitive.
 */
export function getLGAs(stateName: string): LGA[] {
  const state = findState(stateName);
  if (!state) return [];
  return lgas.filter((lga) => lga.state === state.name).map(copyLGA);
}

/**
 * Searches LGAs by partial name (useful for autocomplete).
 * The search is case-insensitive.
 */
export function searchLGAs(query: string): LGA[] {
  const search = normalize(query);
  if (!search) return [];
  return lgas.filter((lga) => lga.name.toLowerCase().includes(search)).map(copyLGA);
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
