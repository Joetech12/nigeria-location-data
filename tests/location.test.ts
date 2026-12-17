import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';
import {
  getLGAs,
  getPackageInfo,
  getStateByCode,
  getStateByName,
  getStates,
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

test('every state has a name, capital, and two-letter code', () => {
  for (const state of getStates()) {
    assert.ok(state.name.length > 0);
    assert.ok(state.capital.length > 0);
    assert.match(state.code, /^[A-Z]{2}$/);
  }
});

test('known states resolve with the expected capital and code', () => {
  assert.deepEqual(getStateByCode('LA'), { name: 'Lagos', capital: 'Ikeja', code: 'LA' });
  assert.deepEqual(getStateByName('rivers'), {
    name: 'Rivers',
    capital: 'Port Harcourt',
    code: 'RI',
  });
  assert.equal(getLGAs('Kano').length, 44);
  assert.equal(getLGAs('Abia').length, 17);
});

test('FCT can be asked for as Abuja, FC, FCT, or the full name', () => {
  const expected = { name: 'Abuja', capital: 'Abuja', code: 'FC' };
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
  assert.equal(getStateByName('Lagos State'), undefined);
  assert.deepEqual(getLGAs(''), []);
  assert.deepEqual(getLGAs('Not A State'), []);
});

test('searchLGAs matches partial names and ignores blank queries', () => {
  const names = searchLGAs('ike').map((lga) => `${lga.name}, ${lga.state}`);
  assert.deepEqual(names.sort(), ['Ikeduru, Imo', 'Ikeja, Lagos', 'Ikenne, Ogun', 'Ikere, Ekiti'].sort());
  assert.deepEqual(searchLGAs(''), []);
  assert.deepEqual(searchLGAs('   '), []);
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
