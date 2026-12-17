import type { LGA, State } from './types.ts';
import type { PostcodeInfo } from './postcode.ts';

export type AddressField = 'state' | 'lga' | 'postcode';

export type AddressIssueCode = 'missing' | 'unknown' | 'wrong-state' | 'ambiguous' | 'invalid';

export interface AddressIssue {
  field: AddressField;
  code: AddressIssueCode;
}

export interface LGAResult {
  /** True when one stored LGA in that state matched. */
  ok: boolean;
  state?: State;
  lga?: LGA;
  /** Why the lookup missed. Omitted when ok is true. */
  code?: AddressIssueCode;
}

export interface AddressSelection {
  /** Two-letter state code when the state resolved, otherwise the trimmed input. */
  state: string;
  /** Stored LGA name when it belongs to that state, otherwise empty. */
  lga: string;
}

export interface AddressCheck {
  /** True only when state, lga, and postcode are all present. */
  ok: boolean;
  state?: State;
  lga?: LGA;
  postcode?: PostcodeInfo;
  issues: AddressIssue[];
}
