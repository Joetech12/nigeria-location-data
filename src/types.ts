export const ZONES = [
  "North Central",
  "North East",
  "North West",
  "South East",
  "South South",
  "South West",
] as const;

export type Zone = (typeof ZONES)[number];

export interface State {
  name: string;
  capital: string;
  code: string;
  /** ISO 3166-2:NG code, for example "NG-LA". */
  iso: string;
  zone: Zone;
}

export interface LGA {
  name: string;
  state: string;
  /** Two-letter code of the parent state, so a shared LGA name stays unique. */
  stateCode: string;
}

export interface StateWithLGAs extends State {
  lgas: string[];
}

export type StateSort = "name" | "code";
