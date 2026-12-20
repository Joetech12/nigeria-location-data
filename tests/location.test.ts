import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';
import {
  ZONES,
  checkAddress,
  createNipostClient,
  getLGA,
  getLGAs,
  getPackageInfo,
  getPlaces,
  getStateByCode,
  getStateByName,
  getStateWithLGAs,
  getStates,
  getStatesByZone,
  isValidPostcode,
  NipostRequestError,
  nextAddress,
  parsePostcode,
  placeLabel,
  searchLGAs,
  searchPlaces,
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

test('every LGA carries the state code of its parent', () => {
  for (const state of getStates()) {
    for (const lga of getLGAs(state.name)) {
      assert.equal(lga.state, state.name);
      assert.equal(lga.stateCode, state.code);
    }
  }
});

test('searchLGAs matches partial names and ignores blank queries', () => {
  const names = searchLGAs('ike').map((lga) => `${lga.name}, ${lga.state}`);
  assert.deepEqual(names, ['Ikere, Ekiti', 'Ikeduru, Imo', 'Ikeja, Lagos', 'Ikenne, Ogun']);
  assert.equal(searchLGAs('ike')[2].stateCode, 'LA');
  assert.deepEqual(searchLGAs(''), []);
  assert.deepEqual(searchLGAs('   '), []);
});

test('searchLGAs ranks a prefix before a later substring and can stay in one state', () => {
  const names = searchLGAs('odo').map((lga) => lga.name);
  assert.ok(names.indexOf('Odogbolu') < names.indexOf('Ado-Odo/Ota'));
  assert.ok(names.indexOf('Odo Otin') < names.indexOf('Ado-Odo/Ota'));

  assert.deepEqual(
    searchLGAs('irepodun', { state: 'Kwara' }).map((lga) => `${lga.name}, ${lga.stateCode}`),
    ['Irepodun, KW'],
  );
  assert.deepEqual(searchLGAs('irepodun').map((lga) => lga.stateCode).sort(), ['EK', 'KW', 'OS']);
  assert.deepEqual(searchLGAs('ikeja', { state: 'NG-LA' }).map((lga) => lga.name), ['Ikeja']);
  assert.deepEqual(searchLGAs('ikeja', { state: 'Not A State' }), []);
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

test('getLGA resolves one LGA and reports ambiguity or the wrong state', () => {
  const ikeja = getLGA('Lagos State', 'ikeja');
  assert.equal(ikeja.ok, true);
  assert.equal(ikeja.lga?.name, 'Ikeja');
  assert.equal(ikeja.lga?.stateCode, 'LA');

  const yewa = getLGA('Ogun', 'Egbado North');
  assert.equal(yewa.ok, true);
  assert.equal(yewa.lga?.name, 'Yewa North');

  const ambiguous = getLGA('Ogun', 'Egbado');
  assert.equal(ambiguous.ok, false);
  assert.equal(ambiguous.code, 'ambiguous');
  assert.equal(ambiguous.state?.code, 'OG');

  const wrong = getLGA('Lagos', 'Irepodun');
  assert.equal(wrong.code, 'wrong-state');
  assert.equal(getLGA('Lagos', 'Nope').code, 'unknown');
  assert.equal(getLGA(' ', 'Ikeja').code, 'missing');
});

test('nextAddress clears an LGA that does not belong to the new state', () => {
  assert.deepEqual(nextAddress({ state: 'LA', lga: 'Ikeja' }, { state: 'Ogun' }), {
    state: 'OG',
    lga: '',
  });
  assert.deepEqual(nextAddress({ state: 'LA', lga: 'Ikeja' }, { state: 'Lagos State' }), {
    state: 'LA',
    lga: 'Ikeja',
  });
  assert.deepEqual(nextAddress({ state: 'OG', lga: '' }, { lga: 'Egbado North' }), {
    state: 'OG',
    lga: 'Yewa North',
  });
  assert.deepEqual(nextAddress({ state: 'OG', lga: 'Yewa North' }, { lga: 'Egbado' }), {
    state: 'OG',
    lga: '',
  });
  assert.deepEqual(nextAddress({ state: 'Not A State', lga: 'Ikeja' }, { state: 'Nope' }), {
    state: 'Nope',
    lga: '',
  });
});

test('checkAddress resolves a Lagos form and rejects an LGA from another state', () => {
  const ok = checkAddress({ state: 'Lagos State', lga: 'ikeja', postcode: '100001' });
  assert.equal(ok.ok, true);
  assert.equal(ok.state?.code, 'LA');
  assert.equal(ok.lga?.stateCode, 'LA');
  assert.equal(ok.postcode?.system, 'legacy');
  assert.equal(ok.issues.length, 0);

  const ogun = checkAddress({ state: 'Ogun', lga: 'Egbado North', postcode: 'LA-11-W06-TC-10' });
  assert.equal(ogun.ok, true);
  assert.equal(ogun.lga?.name, 'Yewa North');
  assert.equal(ogun.postcode?.system, 'nipost');

  const wrongState = checkAddress({ state: 'Lagos', lga: 'Irepodun', postcode: '100001' });
  assert.equal(wrongState.ok, false);
  assert.deepEqual(wrongState.issues, [{ field: 'lga', code: 'wrong-state' }]);

  const ambiguous = checkAddress({ state: 'Ogun', lga: 'Egbado', postcode: '100001' });
  assert.deepEqual(ambiguous.issues, [{ field: 'lga', code: 'ambiguous' }]);

  const invalid = checkAddress({ state: 'Lagos', lga: 'Ikeja', postcode: '12345' });
  assert.deepEqual(invalid.issues, [{ field: 'postcode', code: 'invalid' }]);
  assert.equal(invalid.lga?.name, 'Ikeja');

  const missing = checkAddress({ state: ' ', lga: '', postcode: '' });
  assert.deepEqual(
    missing.issues.map((issue) => issue.code),
    ['missing', 'missing', 'missing'],
  );

  // When the state is unknown, the LGA cannot be evaluated against it.
  const unknownState = checkAddress({ state: 'Nonsense', lga: 'Ikeja', postcode: '100001' });
  assert.deepEqual(unknownState.issues, [{ field: 'state', code: 'unknown' }]);
  assert.equal(unknownState.lga, undefined);
});

test('parsePostcode reads both grammars and does not invent a place', () => {
  assert.deepEqual(parsePostcode(' 100001 '), {
    system: 'legacy',
    code: '100001',
    regionDigit: '1',
    outward: '100',
    delivery: 'facility',
  });
  assert.equal(parsePostcode('320105')?.system === 'legacy' && parsePostcode('320105')?.delivery, 'rural');
  assert.equal(parsePostcode('320215')?.system === 'legacy' && parsePostcode('320215')?.delivery, 'urban');
  assert.equal(parsePostcode('320315')?.system === 'legacy' && parsePostcode('320315')?.delivery, 'other');

  const lagos = parsePostcode('la 11 w06 tc 10');
  assert.equal(lagos?.system, 'nipost');
  if (lagos?.system === 'nipost') {
    assert.equal(lagos.code, 'LA-11-W06-TC-10');
    assert.equal(lagos.compact, 'LA11W06TC10');
    assert.equal(lagos.stateCode, 'LA');
    assert.equal(lagos.state?.name, 'Lagos');
    assert.equal(lagos.lgaNumber, '11');
    assert.equal('lga' in lagos, false);
  }

  assert.equal(parsePostcode('EK-00-A03-FK-01'), undefined);
  assert.equal(parsePostcode('ZZ-01-A03-FK-01')?.system, 'nipost');
  if (parsePostcode('ZZ-01-A03-FK-01')?.system === 'nipost') {
    assert.equal(parsePostcode('ZZ-01-A03-FK-01') && parsePostcode('ZZ-01-A03-FK-01')?.system === 'nipost', true);
  }
  const unknownState = parsePostcode('ZZ-01-A03-FK-01');
  assert.equal(unknownState?.system === 'nipost' && unknownState.state, undefined);
  assert.equal(parsePostcode('12345'), undefined);
  assert.equal(isValidPostcode('LA-11-W06-TC-10'), false);
});

test('NIPOST client returns the lookup body and does not store a directory', async () => {
  assert.throws(() => createNipostClient({ apiKey: '  ' }), /API key is required/);

  const requests: { url: string; key: string | null }[] = [];
  const client = createNipostClient({
    apiKey: 'nipost_test_key',
    baseUrl: 'https://nipost.test',
    fetch: (async (input, init) => {
      const url = typeof input === 'string' ? input : input instanceof URL ? input.toString() : input.url;
      const headers = new Headers(init?.headers);
      requests.push({ url, key: headers.get('X-API-Key') });
      if (url.includes('missing')) {
        return new Response('nope', { status: 404 });
      }
      const valid = !url.includes('invalid');
      return Response.json({
        data: {
          postcode: 'LA-11-W06-TC-10',
          valid,
          administrative_address: valid
            ? { state_name: 'LAGOS', lga_name: 'IKEJA', locality_name: 'IKEJA', zone: 'SOUTH WEST' }
            : undefined,
        },
      });
    }) as typeof fetch,
  });

  const place = await client.lookup('LA-11-W06-TC-10');
  assert.deepEqual(place, {
    postcode: 'LA-11-W06-TC-10',
    valid: true,
    state: 'LAGOS',
    lga: 'IKEJA',
    locality: 'IKEJA',
    zone: 'SOUTH WEST',
  });
  assert.equal(requests[0]?.key, 'nipost_test_key');
  assert.match(requests[0]?.url ?? '', /code=LA-11-W06-TC-10/);

  const invalid = await client.lookup('invalid-code');
  assert.deepEqual(invalid, { postcode: 'LA-11-W06-TC-10', valid: false });

  const catalog = createNipostClient({
    apiKey: 'nipost_test_key',
    baseUrl: 'https://nipost.test',
    fetch: (async (input) => {
      const url = typeof input === 'string' ? input : input instanceof URL ? input.toString() : input.url;
      requests.push({ url, key: null });
      if (url.includes('/lgas')) {
        return Response.json({ data: { lgas: [{ code: '11', name: 'IKEJA' }] } });
      }
      return Response.json({ data: { districts: [{ code: 'W06', name: 'should not be kept' }] } });
    }) as typeof fetch,
  });

  assert.deepEqual(await catalog.listLgas('la'), [{ code: '11', name: 'IKEJA' }]);
  assert.match(requests.at(-1)?.url ?? '', /\/v1\/reference\/lgas\?state=LA/);
  assert.deepEqual(await catalog.listDistricts('LA', '1'), [{ code: 'W06' }]);
  assert.match(requests.at(-1)?.url ?? '', /state=LA&lga=01/);

  await assert.rejects(client.lookup('missing'), (error: unknown) => {
    assert.ok(error instanceof NipostRequestError);
    assert.equal(error.status, 404);
    return true;
  });
});

test('postcode check accepts exactly six digits', () => {
  assert.equal(isValidPostcode('100001'), true);
  assert.equal(isValidPostcode(' 100001 '), true);
  assert.equal(isValidPostcode('12345'), false);
  assert.equal(isValidPostcode('1000011'), false);
  assert.equal(isValidPostcode('10000A'), false);
});

test('every state has familiar places, and each place points at a real LGA', () => {
  const states = getStates();
  const all = getPlaces();
  assert.equal(all.length, 875);
  for (const state of states) {
    const inState = getPlaces(state.name);
    assert.ok(inState.length >= 6, `${state.name} has too few places`);
    for (const place of inState) {
      assert.equal(place.state, state.name);
      assert.equal(place.stateCode, state.code);
      assert.ok(place.name.length > 0);
      if (place.lga) {
        assert.ok(
          getLGAs(state.code).some((lga) => lga.name === place.lga),
          `${place.name} has unknown LGA ${place.lga}`,
        );
      }
    }
  }
  const keys = all.map((place) => `${place.state}|${place.area ?? ''}|${place.name}`);
  assert.equal(new Set(keys).size, keys.length);
});

test('places keep border towns in the state they belong to', () => {
  const lagosNames = getPlaces('Lagos').map((place) => place.name);
  for (const outside of ['Magboro', 'Agbara', 'Ogijo', 'Ibese', 'Mararaba', 'Alagbado']) {
    assert.equal(lagosNames.includes(outside), false, outside);
  }
  assert.equal(getPlaces('Ogun').some((place) => place.name === 'Agbara' && place.lga === 'Ado-Odo/Ota'), true);
  assert.equal(getPlaces('Ogun').some((place) => place.name === 'Magboro' && place.lga === 'Obafemi Owode'), true);
  assert.equal(getPlaces('Nasarawa').some((place) => place.name === 'Mararaba' && place.lga === 'Karu'), true);
  assert.equal(getPlaces('Abuja').some((place) => place.name === 'Mararaba'), false);

  const allen = getPlaces('LA').find((place) => place.name === 'Allen Avenue');
  assert.equal(allen?.area, 'Ikeja');
  assert.equal(allen?.lga, 'Ikeja');
  assert.equal(placeLabel(allen!), 'Ikeja (Allen Avenue)');
  assert.equal(getPlaces('Lagos').some((place) => place.name === 'Banana Island' && place.lga === 'Eti-Osa'), true);
  assert.equal(getPlaces('Lagos').some((place) => place.name === '4th Avenue' && place.area === 'Festac Town'), true);
  assert.equal(getPlaces('Lagos').some((place) => place.name === 'LASU' && place.lga === 'Ojo'), true);
  assert.equal(getPlaces('FCT').some((place) => place.name === 'Garki' && place.lga === 'Abuja Municipal'), true);
});

test('place search ranks prefix matches and can stay in one state', () => {
  const allen = searchPlaces('allen', { state: 'Lagos' });
  assert.equal(allen[0]?.name, 'Allen Avenue');
  assert.equal(searchPlaces('egbeda').map((place) => place.stateCode).sort().join(','), 'LA,OY');
  assert.deepEqual(searchPlaces(''), []);
  assert.deepEqual(searchPlaces('ikeja', { state: 'Nope' }), []);
  const first = getPlaces('Lagos')[0];
  first.name = 'Changed';
  assert.notEqual(getPlaces('Lagos')[0]?.name, 'Changed');
});

test('package info reports the version from package.json', () => {
  assert.equal(getPackageInfo(), `nigeria-location-data is ready. Version ${packageJson.version}`);
});
