import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';
import {
  ZONES,
  getLGAs,
  getPackageInfo,
  getStateByCode,
  getStateByName,
  getStateWithLGAs,
  getStates,
  getStatesByZone,
  isValidPostcode,
  searchLGAs,
} from '../src/index.ts';

const packageJson = JSON.parse(readFileSync(new URL('../package.json', import.meta.url), 'utf8')) as {
  version: string;
};

test('ships 37 states and 774 LGAs', () => {
  const states = getStates();
  assert.equal(states.length, 37);

  const lgaCount = states.reduce((total, state) => total + getLGAs(state.name).length, 0);
  assert.equal(lgaCount, 774);
});

test('state names and codes are unique', () => {
  const states = getStates();
  assert.equal(new Set(states.map((state) => state.name)).size, states.length);
  assert.equal(new Set(states.map((state) => state.code)).size, states.length);
});

test('every state has a name, capital, code, ISO code, and zone', () => {
  for (const state of getStates()) {
    assert.ok(state.name.length > 0);
    assert.ok(state.capital.length > 0);
    assert.match(state.code, /^[A-Z]{2}$/);
    assert.equal(state.iso, `NG-${state.code}`);
    assert.ok(ZONES.includes(state.zone));
  }
  assert.equal(new Set(getStates().map((state) => state.iso)).size, 37);
});

test('known states resolve with the expected capital, code, ISO code, and zone', () => {
  assert.deepEqual(getStateByCode('LA'), {
    name: 'Lagos',
    capital: 'Ikeja',
    code: 'LA',
    iso: 'NG-LA',
    zone: 'South West',
  });
  assert.deepEqual(getStateByName('rivers'), {
    name: 'Rivers',
    capital: 'Port Harcourt',
    code: 'RI',
    iso: 'NG-RI',
    zone: 'South South',
  });
  assert.equal(getLGAs('Kano').length, 44);
  assert.equal(getLGAs('Abia').length, 17);
});

test('FCT can be asked for as Abuja, FC, FCT, or the full name', () => {
  const expected = {
    name: 'Abuja',
    capital: 'Abuja',
    code: 'FC',
    iso: 'NG-FC',
    zone: 'North Central',
  };
  assert.deepEqual(getStateByName('Abuja'), expected);
  assert.deepEqual(getStateByName('FCT'), expected);
  assert.deepEqual(getStateByName('federal capital territory'), expected);
  assert.deepEqual(getStateByCode('FC'), expected);

  for (const query of ['Abuja', 'FC', 'FCT', 'Federal Capital Territory']) {
    const names = getLGAs(query).map((lga) => lga.name);
    assert.deepEqual(names, ['Abaji', 'Abuja Municipal', 'Bwari', 'Gwagwalada', 'Kuje', 'Kwali']);
  }
});

test('getLGAs accepts a state code as well as a name', () => {
  const byName = getLGAs('Lagos').map((lga) => lga.name);
  const byCode = getLGAs('la').map((lga) => lga.name);
  assert.deepEqual(byCode, byName);
  assert.ok(byName.includes('Ikeja'));
});

test('unknown places return an empty result, not a throw', () => {
  assert.equal(getStateByCode('ZZ'), undefined);
  assert.equal(getStateByCode('NG-LA'), undefined);
  assert.equal(getStateByName('Not A State'), undefined);
  assert.deepEqual(getLGAs(''), []);
  assert.deepEqual(getLGAs('Not A State'), []);
  assert.equal(getStateWithLGAs('Nope'), undefined);
  assert.deepEqual(getStatesByZone(''), []);
  assert.deepEqual(getStatesByZone('Middle Belt'), []);
});

test('state lookups accept State suffix, hyphens, and ISO codes', () => {
  const lagos = getStateByName('Lagos');
  assert.deepEqual(getStateByName('Lagos State'), lagos);
  assert.deepEqual(getStateByName('NG-LA'), lagos);
  assert.deepEqual(getStateByName('ng la'), lagos);
  assert.deepEqual(getLGAs('Lagos State').map((lga) => lga.name), getLGAs('LA').map((lga) => lga.name));
  assert.equal(getLGAs('Akwa-Ibom').length, 31);
  assert.equal(getLGAs('NG-KN').length, 44);
});

test('zones cover every state once', () => {
  const byZone = ZONES.map((zone) => getStatesByZone(zone));
  assert.deepEqual(
    byZone.reduce((total, group) => total + group.length, 0),
    37,
  );
  assert.deepEqual(
    getStatesByZone('south-west').map((state) => state.name),
    ['Ekiti', 'Lagos', 'Ogun', 'Ondo', 'Osun', 'Oyo'],
  );
  assert.deepEqual(
    getStatesByZone('southwest').map((state) => state.code),
    getStatesByZone('South West').map((state) => state.code),
  );
  assert.equal(getStatesByZone('North Central').some((state) => state.code === 'FC'), true);
});

test('getStates can sort by name or code and otherwise keeps dataset order', () => {
  assert.equal(getStates()[0].name, 'Abia');
  assert.equal(getStates().at(-1)?.name, 'Abuja');

  const byName = getStates({ sort: 'name' }).map((state) => state.name);
  assert.deepEqual(byName.slice(0, 3), ['Abia', 'Abuja', 'Adamawa']);

  const byCode = getStates({ sort: 'code' });
  assert.equal(byCode[0].code, 'AB');
  assert.deepEqual(
    byCode.map((state) => state.code),
    [...byCode.map((state) => state.code)].sort((a, b) => a.localeCompare(b)),
  );
});

test('getStateWithLGAs joins a state to its LGA names', () => {
  const lagos = getStateWithLGAs('la');
  assert.equal(lagos?.name, 'Lagos');
  assert.equal(lagos?.iso, 'NG-LA');
  assert.equal(lagos?.lgas.length, 20);
  assert.equal(lagos?.lgas.includes('Ikeja'), true);
  assert.deepEqual(getStateWithLGAs('FCT')?.lgas, [
    'Abaji',
    'Abuja Municipal',
    'Bwari',
    'Gwagwalada',
    'Kuje',
    'Kwali',
  ]);
});

test('searchLGAs matches partial names and ignores blank queries', () => {
  const names = searchLGAs('ike').map((lga) => `${lga.name}, ${lga.state}`);
  assert.deepEqual(names.sort(), ['Ikeduru, Imo', 'Ikeja, Lagos', 'Ikenne, Ogun', 'Ikere, Ekiti'].sort());
  assert.deepEqual(searchLGAs(''), []);
  assert.deepEqual(searchLGAs('   '), []);
});

test('searchLGAs treats hyphens as spaces and accepts former Ogun names', () => {
  assert.deepEqual(
    searchLGAs('Aba-North').map((lga) => lga.name),
    ['Aba North'],
  );
  assert.deepEqual(
    searchLGAs('Egbado North').map((lga) => `${lga.name}, ${lga.state}`),
    ['Yewa North, Ogun'],
  );
  assert.deepEqual(
    searchLGAs('Egbado').map((lga) => lga.name).sort(),
    ['Yewa North', 'Yewa South'],
  );
  assert.equal(getLGAs('Ogun').some((lga) => lga.name === 'Yewa North'), true);
  assert.equal(getLGAs('Ogun').some((lga) => lga.name === 'Egbado North'), false);
});

test('callers cannot change the data inside the package', () => {
  const first = getStates();
  first.pop();
  first[0].name = 'Changed';
  assert.equal(getStates().length, 37);
  assert.equal(getStates()[0].name, 'Abia');

  const lgas = getLGAs('Lagos');
  lgas.pop();
  assert.equal(getLGAs('Lagos').length, 20);
});

test('postcode check accepts exactly six digits', () => {
  assert.equal(isValidPostcode('100001'), true);
  assert.equal(isValidPostcode(' 100001 '), true);
  assert.equal(isValidPostcode('12345'), false);
  assert.equal(isValidPostcode('1000011'), false);
  assert.equal(isValidPostcode('10000A'), false);
});

test('package info reports the version from package.json', () => {
  assert.equal(getPackageInfo(), `nigeria-location-data is ready. Version ${packageJson.version}`);
});
