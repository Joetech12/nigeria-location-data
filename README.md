# Nigeria Location Data (States, LGA, Post Codes)

Accurate Nigerian location data for developers: 36 states, the Federal Capital Territory, capitals, two-letter codes, and all 774 Local Government Areas, with lookup helpers and a postcode format check.

**Docs:** [nigeria-location-data.vercel.app](https://nigeria-location-data.vercel.app) · **npm:** [nigeria-location-data](https://www.npmjs.com/package/nigeria-location-data) · **Source:** [github.com/Joetech12/nigeria-location-data](https://github.com/Joetech12/nigeria-location-data)

[![npm version](https://img.shields.io/npm/v/nigeria-location-data.svg)](https://www.npmjs.com/package/nigeria-location-data)
[![npm downloads](https://img.shields.io/npm/dm/nigeria-location-data.svg)](https://www.npmjs.com/package/nigeria-location-data)
[![license: MIT](https://img.shields.io/badge/license-MIT-green.svg)](./LICENSE)

## Quick links

- **Install**: [Installation](#installation)
- **Use it**: [Usage](#usage)
- **Data shape**: [Data reference](#data-reference)
- **Helpers**: [API](#api)
- **Types**: [TypeScript](#typescript)
- **Coverage**: [States and LGA counts](#coverage)
- **Build locally**: [Local development](#local-development)
- **Ship a release**: [Publishing](#publishing)

## Features

- All 36 states plus the FCT (stored as **Abuja**, code `FC`)
- Capital and a stable two-letter code on every state
- All 774 LGAs, including the 6 FCT area councils
- Case-insensitive lookups by state name, state code, and partial LGA name
- TypeScript types, plus ESM and CommonJS builds
- A postcode **format** check for the 6-digit Nigerian pattern

## Installation

```bash
npm install nigeria-location-data
# or
yarn add nigeria-location-data
# or
pnpm add nigeria-location-data
```

Works on current Node.js LTS releases. The package publishes ESM (`import`) and CommonJS (`require`), with TypeScript declarations. Use it in Node directly, or bundle it with Vite, Webpack, or another bundler for the browser.

## Usage

### TypeScript and ES Modules

```ts
import {
  getStates,
  getStateByCode,
  getStateByName,
  getLGAs,
  searchLGAs,
  isValidPostcode,
  getPackageInfo,
} from 'nigeria-location-data';

const states = getStates();
// 37 records. First item:
// { name: 'Abia', capital: 'Umuahia', code: 'AB' }

const lagos = getStateByCode('la');
// { name: 'Lagos', capital: 'Ikeja', code: 'LA' }

const rivers = getStateByName('rivers');
// { name: 'Rivers', capital: 'Port Harcourt', code: 'RI' }

const lagosLGAs = getLGAs('Lagos');
// [
//   { name: 'Agege', state: 'Lagos' },
//   { name: 'Ajeromi-Ifelodun', state: 'Lagos' },
//   { name: 'Alimosho', state: 'Lagos' },
//   ...
// ]

// Partial, case-insensitive match, in dataset order. Useful for autocomplete.
const matches = searchLGAs('ike');
// Ikere (Ekiti), Ikeduru (Imo), Ikeja (Lagos), Ikenne (Ogun)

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
```

The FCT is stored as `Abuja` with code `FC`. These all return that record and its six area councils (Abaji, Abuja Municipal, Bwari, Gwagwalada, Kuje, Kwali):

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
// { name: 'Kano', capital: 'Kano', code: 'KN' }

console.log(getLGAs('Kano').length); // 44
```

## Data reference

States and LGAs are separate lists. A state does not embed its LGAs; join them with `getLGAs(state.name)`.

State:

```ts
{
  name: 'Lagos',
  capital: 'Ikeja',
  code: 'LA'
}
```

LGA:

```ts
{
  name: 'Ikeja',
  state: 'Lagos'
}
```

Joined view you can build yourself:

```ts
{
  name: 'Lagos',
  capital: 'Ikeja',
  code: 'LA',
  lgas: ['Agege', 'Ajeromi-Ifelodun', 'Alimosho', 'Ikeja', 'Ikorodu']
}
```

Notes:

- Lookups trim whitespace and ignore case. `getStateByCode('la')` and `getStateByName(' LAGOS ')` both resolve.
- `getStateByCode` and `getStateByName` return `undefined` when nothing matches.
- `getStateByName` and `getLGAs` accept a state name (`Lagos`), a two-letter code (`LA`), or an FCT alias (`FCT`, `Federal Capital Territory`). `getStateByCode` accepts the code only (`FC`, not `FCT`).
- `getLGAs` returns `[]` when nothing matches. It does not throw.
- `searchLGAs` matches a substring of the LGA name. An empty query returns `[]`.
- Every helper returns a new array and new objects. Changing a result does not change the next call.
- This package does not ship a towns or cities list, and it does not map a postcode to a place.

## API

| Helper | Params | Returns | Description | Notes |
| :-- | :-- | :-- | :-- | :-- |
| `getStates` | `()` | `State[]` | Every state, including Abuja (FCT). | Dataset order. 37 records. |
| `getStateByCode` | `(code: string)` | `State \| undefined` | One state by its two-letter code. | Case-insensitive. `LA` is Lagos, `FC` is Abuja. |
| `getStateByName` | `(name: string)` | `State \| undefined` | One state by name, code, or FCT alias. | `Lagos`, `LA`, `FCT`, and `Federal Capital Territory` all work. |
| `getLGAs` | `(stateName: string)` | `LGA[]` | LGAs (or FCT area councils) for that state. | Accepts a name, a code, or an FCT alias. `[]` if unknown. |
| `searchLGAs` | `(query: string)` | `LGA[]` | LGAs whose name contains `query`. | Case-insensitive. Empty query returns `[]`. |
| `isValidPostcode` | `(postcode: string)` | `boolean` | Whether the value is exactly 6 digits. | Format only. Does not check that the code exists. |
| `getPackageInfo` | `()` | `string` | Short readiness string with the package version. | Useful as a smoke check after install. |

## TypeScript

Types are exported from the package entry:

```ts
import type { State, LGA } from 'nigeria-location-data';

export interface State {
  name: string;
  capital: string;
  code: string;
}

export interface LGA {
  name: string;
  state: string;
}
```

`dist/index.d.ts` is included in the published package. No extra `@types` install is required.

## Postcodes

`isValidPostcode` accepts a string of exactly six digits, such as `100001`, and rejects shorter, longer, or non-numeric values. It does not store a postcode directory and cannot tell you which state or LGA a code belongs to.

## Coverage

774 LGAs in total. Abuja’s 6 rows are the FCT area councils.

| State | Code | Capital | LGAs |
| :-- | :-- | :-- | --: |
| Abia | AB | Umuahia | 17 |
| Adamawa | AD | Yola | 21 |
| Akwa Ibom | AK | Uyo | 31 |
| Anambra | AN | Awka | 21 |
| Bauchi | BA | Bauchi | 20 |
| Bayelsa | BY | Yenagoa | 8 |
| Benue | BE | Makurdi | 23 |
| Borno | BO | Maiduguri | 27 |
| Cross River | CR | Calabar | 18 |
| Delta | DE | Asaba | 25 |
| Ebonyi | EB | Abakaliki | 13 |
| Edo | ED | Benin City | 18 |
| Ekiti | EK | Ado-Ekiti | 16 |
| Enugu | EN | Enugu | 17 |
| Gombe | GO | Gombe | 11 |
| Imo | IM | Owerri | 27 |
| Jigawa | JI | Dutse | 27 |
| Kaduna | KD | Kaduna | 23 |
| Kano | KN | Kano | 44 |
| Katsina | KT | Katsina | 34 |
| Kebbi | KE | Birnin Kebbi | 21 |
| Kogi | KO | Lokoja | 21 |
| Kwara | KW | Ilorin | 16 |
| Lagos | LA | Ikeja | 20 |
| Nasarawa | NA | Lafia | 13 |
| Niger | NI | Minna | 25 |
| Ogun | OG | Abeokuta | 20 |
| Ondo | ON | Akure | 18 |
| Osun | OS | Osogbo | 30 |
| Oyo | OY | Ibadan | 33 |
| Plateau | PL | Jos | 17 |
| Rivers | RI | Port Harcourt | 23 |
| Sokoto | SO | Sokoto | 23 |
| Taraba | TA | Jalingo | 16 |
| Yobe | YO | Damaturu | 17 |
| Zamfara | ZA | Gusau | 14 |
| Abuja (FCT) | FC | Abuja | 6 |

## Local development

```bash
npm install
npm test        # runs the Node test file in tests/
npm run build   # writes dist/ as ESM, CommonJS, and .d.ts
npm run dev     # rebuilds when src/ changes
```

Source lives in `src/`. `src/data.ts` holds the states and LGAs. `src/index.ts` holds the helpers. Published files are the `dist/` build only. The docs site is a separate project, `nigeria-location-data-docs`, and is not part of this package.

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
npm version patch   # 0.3.1 is already set for the link update; use this for later fixes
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
