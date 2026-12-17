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
}

export interface StateWithLGAs extends State {
  lgas: string[];
}

export type StateSort = "name" | "code";
