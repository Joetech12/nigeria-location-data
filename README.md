# Nigeria Location Data (States, LGAs, Locations, Post Codes)

Typed helpers for a Nigerian address form: the 36 states, the FCT, all 774 local government areas, and familiar locations used by top platforms in Nigeria inside them.

A lookup accepts `Lagos`, `Lagos State`, `LA`, `NG-LA`, and `Akwa-Ibom`. The same LGA name in two states stays distinct, and changing the state clears an LGA that does not belong there. `getPlaces`, `searchPlaces`, and `placeLabel` then fill the location field with familiar locations in Nigeria: from **Ikeja (Allen Avenue)** to **Onitsha (Main Market)** to **Benin City (Sapele Road)** to **Ado-Ekiti (Odo Ado)** and more. Lagos has 299 of those names. The same helpers cover all 37 states.

**Docs:** [nigeria-location-data.vercel.app](https://nigeria-location-data.vercel.app) · **npm:** [nigeria-location-data](https://www.npmjs.com/package/nigeria-location-data) · **Source:** [github.com/Joetech12/nigeria-location-data](https://github.com/Joetech12/nigeria-location-data)

[![npm version](https://img.shields.io/npm/v/nigeria-location-data.svg)](https://www.npmjs.com/package/nigeria-location-data)
[![npm downloads](https://img.shields.io/npm/dm/nigeria-location-data.svg)](https://www.npmjs.com/package/nigeria-location-data)
[![license: MIT](https://img.shields.io/badge/license-MIT-green.svg)](./LICENSE)

## Quick links

- **Install**: [Installation](#installation)
- **Places**: [Relatable locations](#relatable-locations)
- **Use it**: [Usage](#usage)
- **Data shape**: [Data reference](#data-reference)
- **Helpers**: [API](#api)
- **Types**: [TypeScript](#typescript)
- **Coverage**: [States and LGA counts](#coverage)
- **Build locally**: [Local development](#local-development)
- **Ship a release**: [Publishing](#publishing)

## Features

- All 36 states plus the FCT (stored as **Abuja**, code `FC`)
- Capital, a stable two-letter code, the ISO 3166-2 code, and the geopolitical zone on every state
- All 774 LGAs, including the 6 FCT area councils
- Lookups that accept `Lagos State`, hyphens (`Akwa-Ibom`, `Aba-North`), ISO codes (`NG-LA`), and the former Ogun names `Egbado North` and `Egbado South`
- LGA search that ranks names starting with the query first, and can stay inside one state
- `getLGA` for one LGA while the form is still being filled
- `nextAddress` so changing state clears an LGA that does not belong there
- `checkAddress` for a state, LGA, and postcode on form submit
- `getPlaces` for the relatable locations used by top ecommerce platforms in Nigeria: cities, areas, estates, and neighborhoods. 875 places, 299 of them in Lagos
- `searchPlaces` for autocomplete. `lekki` inside Lagos returns Lekki, then Lekki Phase 1, Admiralty Way, Fola Osibo, and the rest of that corridor
- `placeLabel` for the dropdown text: `Ikeja (Allen Avenue)`, `Yaba (Sabo)`, `Ikoyi (Banana Island)`
- A parser for the 6-digit postcode and for NIPOST's newer 5-segment code
- An optional NIPOST lookup client that uses your own API key and ships no postcode directory
- TypeScript types, plus ESM and CommonJS builds

## Installation

```bash
npm install nigeria-location-data
# or
yarn add nigeria-location-data
# or
pnpm add nigeria-location-data
```

Works on current Node.js LTS releases. The package publishes ESM (`import`) and CommonJS (`require`), with TypeScript declarations. Use it in Node directly, or bundle it with Vite, Webpack, or another bundler for the browser.

## Relatable locations

These are the location names shoppers already see on Nigeria's top ecommerce platforms: a city, an area, an estate, or a neighborhood. An LGA is the legal area. A place is the name inside it. Ikeja is both. Allen Avenue is a place inside Ikeja.

`getPlaces` returns that list for the state you pass. `placeLabel` is the text in the dropdown. `searchPlaces` is the autocomplete.

```ts
import { getPlaces, placeLabel, searchPlaces } from 'nigeria-location-data';

const lagos = getPlaces('Lagos');
lagos.length; // 299

placeLabel(lagos.find((place) => place.name === 'Ikeja')!);
// "Ikeja"

placeLabel(lagos.find((place) => place.name === 'Allen Avenue')!);
// "Ikeja (Allen Avenue)"

placeLabel(lagos.find((place) => place.area === 'Yaba' && place.name === 'Sabo')!);
// "Yaba (Sabo)"

placeLabel(lagos.find((place) => place.name === 'Banana Island')!);
// "Ikoyi (Banana Island)"

placeLabel(lagos.find((place) => place.name === '4th Avenue')!);
// "Festac Town (4th Avenue)"

searchPlaces('lekki', { state: 'LA' }).slice(0, 4).map(placeLabel);
// [
//   "Lekki",
//   "Lekki (Lekki Phase 1)",
//   "Lekki (Admiralty Way)",
//   "Lekki (Fola Osibo)",
// ]

searchPlaces('yaba', { state: 'Lagos' }).slice(0, 4).map(placeLabel);
// ["Yaba", "Yaba (Sabo)", "Yaba (Tejuosho)", "Yaba (Alagomeji)"]

searchPlaces('sabo', { state: 'LA' }).map(placeLabel);
// ["Yaba (Sabo)", "Ikorodu (Sabo)"]
```

`Lagos`, `Lagos State`, `LA`, and `NG-LA` all return those 299 records. `getPlaces()` with no argument returns all 875. An unknown state returns `[]`.

Allen Avenue comes back as:

```ts
{
  name: 'Allen Avenue',
  area: 'Ikeja',
  lga: 'Ikeja',
  state: 'Lagos',
  stateCode: 'LA'
}
```

`area` is the wider name a neighborhood belongs to. `lga` is set only when the place sits in that one local government area. `placeLabel` joins the area and the name for a select. A place with no area, such as Ikeja or Lekki, stays as its own name.

Search matches the name, the area, and the label. A name that starts with the query comes first. `searchPlaces('egbeda')` returns Egbeda in Lagos and Egbeda in Oyo. `searchPlaces('magboro', { state: 'Lagos' })` is `[]`, because Magboro is in Ogun.

The list is that checkout vocabulary, for every state. It is not every street, ward, or village, and a name in the list is not a promise that a particular courier delivers there. Agbara, Magboro, Ogijo, Alagbado, and Ibese are in Ogun. Mararaba is in Nasarawa.

## Usage

### TypeScript and ES Modules

```ts
import {
  getStates,
  getStatesByZone,
  getStateByCode,
  getStateByName,
  getStateWithLGAs,
  getLGAs,
  searchLGAs,
  checkAddress,
  parsePostcode,
  isValidPostcode,
  getPackageInfo,
} from 'nigeria-location-data';

const states = getStates();
// 37 records, dataset order. First item:
// { name: 'Abia', capital: 'Umuahia', code: 'AB', iso: 'NG-AB', zone: 'South East' }

const alphabetical = getStates({ sort: 'name' });

const southWest = getStatesByZone('South West');
// Ekiti, Lagos, Ogun, Ondo, Osun, Oyo

const lagos = getStateByCode('la');
// { name: 'Lagos', capital: 'Ikeja', code: 'LA', iso: 'NG-LA', zone: 'South West' }

const rivers = getStateByName('rivers');
// { name: 'Rivers', capital: 'Port Harcourt', code: 'RI' }

const lagosLGAs = getLGAs('Lagos');
// [
//   { name: 'Agege', state: 'Lagos', stateCode: 'LA' },
//   { name: 'Ajeromi-Ifelodun', state: 'Lagos', stateCode: 'LA' },
//   ...
// ]

// Names that start with the query come first. Pass a state to stay inside it.
const matches = searchLGAs('ike');
// Ikere (Ekiti), Ikeduru (Imo), Ikeja (Lagos), Ikenne (Ogun)
const ikeja = searchLGAs('ikeja', { state: 'LA' });

const submitted = checkAddress({
  state: 'Lagos State',
  lga: 'ikeja',
  postcode: '100001',
});
// submitted.ok === true
// submitted.postcode describes the 6-digit shape. It does not claim the code belongs to Ikeja.

console.log(parsePostcode('LA-11-W06-TC-10')?.system); // "nipost"
console.log(isValidPostcode('100001')); // true
console.log(isValidPostcode('12345'));  // false

console.log(getPackageInfo());
// nigeria-location-data is ready. Version <version from package.json>
```

State and LGA dropdowns:

```ts
const stateOptions = getStates().map((state) => ({
  label: `${state.name} (${state.code})`,
  value: state.code,
  capital: state.capital,
}));

const lgaOptions = getLGAs('Lagos').map((lga) => lga.name);

const lagosWithLGAs = getStateWithLGAs('NG-LA');
// the Lagos state record plus lgas: ['Agege', 'Ajeromi-Ifelodun', ...]
```

These all resolve to Lagos: `Lagos`, `Lagos State`, `LA`, and `NG-LA`. `Akwa-Ibom` resolves to Akwa Ibom. `getStateByCode` still accepts the two-letter code only, so `NG-LA` is not a code.

The FCT is stored as `Abuja` with code `FC` and ISO code `NG-FC`. These all return that record and its six area councils (Abaji, Abuja Municipal, Bwari, Gwagwalada, Kuje, Kwali):

```ts
getStateByName('FCT');
getStateByName('Federal Capital Territory');
getStateByCode('FC');
getLGAs('FCT');
getLGAs('FC');
```

### CommonJS

```js
const {
  getStates,
  getStateByCode,
  getStateByName,
  getLGAs,
  searchLGAs,
  isValidPostcode,
  getPackageInfo,
} = require('nigeria-location-data');

console.log(getStateByCode('KN'));
// { name: 'Kano', capital: 'Kano', code: 'KN', iso: 'NG-KN', zone: 'North West' }

console.log(getLGAs('Kano').length); // 44
```

## Data reference

States and LGAs are separate lists. A state does not embed its LGAs. Join them with `getLGAs(state.name)` or `getStateWithLGAs(state.code)`.

State:

```ts
{
  name: 'Lagos',
  capital: 'Ikeja',
  code: 'LA',
  iso: 'NG-LA',
  zone: 'South West'
}
```

LGA:

```ts
{
  name: 'Ikeja',
  state: 'Lagos',
  stateCode: 'LA'
}
```

`getStateWithLGAs('LA')` returns that state plus `lgas`, an array of LGA names:

```ts
{
  name: 'Lagos',
  capital: 'Ikeja',
  code: 'LA',
  iso: 'NG-LA',
  zone: 'South West',
  lgas: ['Agege', 'Ajeromi-Ifelodun', 'Alimosho', 'Ikeja', 'Ikorodu']
}
```

Notes:

- Lookups trim whitespace, ignore case, and treat hyphens as spaces. `getStateByCode('la')`, `getStateByName(' LAGOS ')`, and `getStateByName('Lagos State')` all resolve.
- `getStateByCode` and `getStateByName` return `undefined` when nothing matches. `getStateWithLGAs` does too.
- `getStateByName`, `getLGAs`, and `getStateWithLGAs` accept a state name (`Lagos`, `Lagos State`, `Akwa-Ibom`), a two-letter code (`LA`), an ISO code (`NG-LA`), or an FCT alias (`FCT`, `Federal Capital Territory`). `getStateByCode` accepts the two-letter code only (`FC`, not `FCT` or `NG-FC`).
- `getStates()` keeps dataset order. `getStates({ sort: 'name' })` and `getStates({ sort: 'code' })` sort ascending. Abuja sorts with the name `Abuja`.
- `getStatesByZone` accepts `South West`, `south-west`, and `southwest`. An unknown zone returns `[]`.
- `getLGAs` returns `[]` when nothing matches. It does not throw.
- `searchLGAs` matches a substring of the LGA name. Names that start with the query come first. `searchLGAs('ikeja', { state: 'LA' })` stays in Lagos. An unknown state returns `[]`. An empty query returns `[]`.
- `Aba-North` finds `Aba North`. `Egbado North` finds `Yewa North`, which is the stored name. `Egbado` finds both Yewa LGAs.
- `getLGA("Lagos State", "ikeja")` returns Ikeja. `getLGA("Ogun", "Egbado")` is `ambiguous`. An LGA from another state is `wrong-state`.
- `nextAddress` stores the state code. Changing Lagos to Ogun clears Ikeja. `Egbado North` is stored as `Yewa North`.
- `checkAddress` resolves the state and the LGA, and parses the postcode. A parsed postcode is not linked to the LGA.
- Every helper returns a new array and new objects. Changing a result does not change the next call.
- Relatable locations are documented in [Relatable locations](#relatable-locations). `lga` is omitted when a place spans more than one local government area, as with Idi Araba and Ogbomoso.
- This package does not store a postcode directory.

## API

| Helper | Params | Returns | Description | Notes |
| :-- | :-- | :-- | :-- | :-- |
| `getPlaces` | `(state?)` | `Place[]` | Relatable checkout locations: cities, areas, estates, and neighborhoods. | `getPlaces('Lagos')` is 299 records. Omit the state for all 875. `[]` if the state query matches nothing. |
| `searchPlaces` | `(query, options?)` | `Place[]` | Places whose name or area contains `query`. | `searchPlaces('lekki', { state: 'LA' })` starts with Lekki, then Lekki Phase 1. Prefix matches come first. |
| `placeLabel` | `(place)` | `string` | Dropdown text for a place. | `Ikeja (Allen Avenue)`, `Yaba (Sabo)`, `Ikoyi (Banana Island)`. The name alone when there is no area. |
| `getStates` | `(options?)` | `State[]` | Every state, including Abuja (FCT). | Dataset order, or `sort: 'name'` / `sort: 'code'`. 37 records. |
| `getStatesByZone` | `(zone: string)` | `State[]` | States in one geopolitical zone. | `South West`, `south-west`, and `southwest` match. `[]` if unknown. |
| `getStateByCode` | `(code: string)` | `State \| undefined` | One state by its two-letter code. | Case-insensitive. `LA` is Lagos, `FC` is Abuja. Not `NG-LA`. |
| `getStateByName` | `(name: string)` | `State \| undefined` | One state by name, code, ISO code, or FCT alias. | `Lagos State`, `Akwa-Ibom`, `LA`, `NG-LA`, and `FCT` all work. |
| `getStateWithLGAs` | `(query: string)` | `StateWithLGAs \| undefined` | One state plus its LGA names. | Same queries as `getStateByName`. |
| `getLGAs` | `(stateName: string)` | `LGA[]` | LGAs (or FCT area councils) for that state. | Same queries as `getStateByName`. `[]` if unknown. |
| `searchLGAs` | `(query, options?)` | `LGA[]` | LGAs whose name contains `query`. | Prefix matches come first. `options.state` limits the search. `[]` if the query or state is unknown. |
| `getLGA` | `(state, name)` | `LGAResult` | One LGA inside a state. | Same aliases as `checkAddress`. `ok` is false for a miss, with `code` set. |
| `nextAddress` | `(current, change)` | `{ state, lga }` | The pair to store after a select changes. | Keeps the LGA only when it belongs to the resulting state. |
| `checkAddress` | `({ state, lga, postcode })` | `AddressCheck` | Canonical state, LGA, and parsed postcode for a form submit. | `ok` is true only when all three resolve. The postcode is not checked against the LGA. |
| `parsePostcode` | `(value: string)` | `PostcodeInfo \| undefined` | Reads a 6-digit code or a 5-segment NIPOST code. | Does not look up a place. The LGA segment stays a number. |
| `isValidPostcode` | `(postcode: string)` | `boolean` | Whether the value is exactly 6 digits. | The older shape only. Use `parsePostcode` for the 5-segment code. |
| `createNipostClient` | `({ apiKey })` | client | `lookup`, `listLgas`, and `listDistricts` call NIPOST with your key. | No directory is shipped. `listLgas("LA")` returns NIPOST's numbers. Districts are codes only. |
| `getPackageInfo` | `()` | `string` | Short readiness string with the package version. | Useful as a smoke check after install. |

## TypeScript

Types are exported from the package entry:

```ts
import type { LGA, Place, State, StateWithLGAs, Zone } from 'nigeria-location-data';

export interface State {
  name: string;
  capital: string;
  code: string;
  iso: string;
  zone: Zone;
}

export interface LGA {
  name: string;
  state: string;
  stateCode: string;
}

export interface Place {
  name: string;
  state: string;
  stateCode: string;
  lga?: string;
  area?: string;
}
```

`dist/index.d.ts` is included in the published package. No extra `@types` install is required.

## Postcodes

`isValidPostcode` accepts a string of exactly six digits, such as `100001`, and rejects shorter, longer, or non-numeric values.

`parsePostcode` also accepts NIPOST's newer code, such as `LA-11-W06-TC-10` or `LA 11 W06 TC 10`. It returns the state when those two letters match a code in this package, and it returns the LGA segment as a number. It does not turn that number into an LGA name.

For a 6-digit code, the fourth digit is the delivery kind from the NIPOST standard: `0` is a post office, `1` is rural, and `2` is urban. The function does not name the postal region, and it does not say which LGA the code belongs to.

`createNipostClient({ apiKey })` calls NIPOST with your key. This package does not include their directory.

`listLgas("LA")` returns the LGA numbers NIPOST uses inside Lagos, each with the name they send. `listDistricts("LA", "11")` returns district codes for LGA number 11. Those codes have no names. A single digit is sent as two digits, so `"1"` becomes `"01"`. `lookup(code)` still returns the state, LGA, and locality for a finished code.

## Coverage

774 LGAs in total. Abuja’s 6 rows are the FCT area councils.

Ogun’s current names `Yewa North` and `Yewa South` are stored. `searchLGAs('Egbado North')` and `searchLGAs('Egbado South')` still find those records.

| State | Code | ISO | Zone | Capital | LGAs |
| :-- | :-- | :-- | :-- | :-- | --: |
| Abia | AB | NG-AB | South East | Umuahia | 17 |
| Adamawa | AD | NG-AD | North East | Yola | 21 |
| Akwa Ibom | AK | NG-AK | South South | Uyo | 31 |
| Anambra | AN | NG-AN | South East | Awka | 21 |
| Bauchi | BA | NG-BA | North East | Bauchi | 20 |
| Bayelsa | BY | NG-BY | South South | Yenagoa | 8 |
| Benue | BE | NG-BE | North Central | Makurdi | 23 |
| Borno | BO | NG-BO | North East | Maiduguri | 27 |
| Cross River | CR | NG-CR | South South | Calabar | 18 |
| Delta | DE | NG-DE | South South | Asaba | 25 |
| Ebonyi | EB | NG-EB | South East | Abakaliki | 13 |
| Edo | ED | NG-ED | South South | Benin City | 18 |
| Ekiti | EK | NG-EK | South West | Ado-Ekiti | 16 |
| Enugu | EN | NG-EN | South East | Enugu | 17 |
| Gombe | GO | NG-GO | North East | Gombe | 11 |
| Imo | IM | NG-IM | South East | Owerri | 27 |
| Jigawa | JI | NG-JI | North West | Dutse | 27 |
| Kaduna | KD | NG-KD | North West | Kaduna | 23 |
| Kano | KN | NG-KN | North West | Kano | 44 |
| Katsina | KT | NG-KT | North West | Katsina | 34 |
| Kebbi | KE | NG-KE | North West | Birnin Kebbi | 21 |
| Kogi | KO | NG-KO | North Central | Lokoja | 21 |
| Kwara | KW | NG-KW | North Central | Ilorin | 16 |
| Lagos | LA | NG-LA | South West | Ikeja | 20 |
| Nasarawa | NA | NG-NA | North Central | Lafia | 13 |
| Niger | NI | NG-NI | North Central | Minna | 25 |
| Ogun | OG | NG-OG | South West | Abeokuta | 20 |
| Ondo | ON | NG-ON | South West | Akure | 18 |
| Osun | OS | NG-OS | South West | Osogbo | 30 |
| Oyo | OY | NG-OY | South West | Ibadan | 33 |
| Plateau | PL | NG-PL | North Central | Jos | 17 |
| Rivers | RI | NG-RI | South South | Port Harcourt | 23 |
| Sokoto | SO | NG-SO | North West | Sokoto | 23 |
| Taraba | TA | NG-TA | North East | Jalingo | 16 |
| Yobe | YO | NG-YO | North East | Damaturu | 17 |
| Zamfara | ZA | NG-ZA | North West | Gusau | 14 |
| Abuja (FCT) | FC | NG-FC | North Central | Abuja | 6 |

## Local development

```bash
npm install
npm test        # runs the Node test file in tests/
npm run build   # writes dist/ as ESM, CommonJS, and .d.ts
npm run dev     # rebuilds when src/ changes
```

Source lives in `src/`. `src/data.ts` holds the states and LGAs. `src/places.ts` holds the checkout locations. `src/index.ts` holds the helpers. Published files are the `dist/` build only. The docs site is a separate project, `nigeria-location-data-docs`, and is not part of this package.

## Publishing

npm reads `homepage`, `repository`, and `bugs` from `package.json` at publish time and shows them on the package page. Changing those fields locally does nothing on npm until you publish a new version. You cannot republish a version that already exists, so each release needs a new version number.

This repo is set up as:

| Field | Value | What npm shows |
| :-- | :-- | :-- |
| `homepage` | `https://nigeria-location-data.vercel.app` | Homepage link |
| `repository.url` | `git+https://github.com/Joetech12/nigeria-location-data.git` | Repository link |
| `bugs.url` | `https://github.com/Joetech12/nigeria-location-data/issues` | Issues link |

Before the first publish that includes these links:

1. Create a public GitHub repository named `nigeria-location-data` under `Joetech12`, and push this folder to it.
2. Create a second public repository for the docs app, `nigeria-location-data-docs`, and push that folder on its own. Import that repository on Vercel. Set the project name to `nigeria-location-data` and leave the root directory as the repository root. The default URL will then be `https://nigeria-location-data.vercel.app`, which matches `homepage`.
3. If Vercel assigns a different URL, change `homepage` in `package.json` to that exact URL before you publish.

`prepublishOnly` runs `npm test` and `npm run build` automatically when you publish. From this folder:

```bash
npm whoami          # confirm you are logged into the right npm account
npm version patch   # 1.2.0 is already set for this release; use this for later fixes
npm publish         # ships dist/, README, and LICENSE
```

Publish from this folder only. The docs app is a different project and is not part of this publish.

## Release and versioning

This package follows SemVer.

- Patch: spelling fixes and corrections that do not change helper signatures.
- Minor: new helpers or added fields that existing callers can ignore.
- Major: renamed helpers, removed fields, or a changed return shape.

## License

MIT — see [LICENSE](./LICENSE).
