import type { LGA, State } from './types.ts';
import type { PostcodeInfo } from './postcode.ts';

export type AddressField = 'state' | 'lga' | 'postcode';

export type AddressIssueCode = 'missing' | 'unknown' | 'wrong-state' | 'ambiguous' | 'invalid';

export interface AddressIssue {
  field: AddressField;
  code: AddressIssueCode;
}

export interface AddressCheck {
  /** True only when state, lga, and postcode are all present. */
  ok: boolean;
  state?: State;
  lga?: LGA;
  postcode?: PostcodeInfo;
  issues: AddressIssue[];
}
