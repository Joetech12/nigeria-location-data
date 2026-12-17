export interface NipostCatalogLga {
  /** NIPOST's 2-digit number for this LGA inside the state, not this package's name list. */
  code: string;
  name?: string;
}

export interface NipostDistrict {
  /** District code. NIPOST does not give these a name. */
  code: string;
}

export interface NipostLookup {
  postcode: string;
  valid: boolean;
  /** State name as NIPOST returned it. Omitted when the code is not valid. */
  state?: string;
  /** LGA name as NIPOST returned it. Omitted when the code is not valid. */
  lga?: string;
  /** Locality name as NIPOST returned it. This is their place name, not a town list. */
  locality?: string;
  zone?: string;
}

export class NipostRequestError extends Error {
  readonly status: number;

  constructor(status: number) {
    super(`NIPOST lookup failed with status ${status}`);
    this.name = 'NipostRequestError';
    this.status = status;
  }
}

export interface NipostClientOptions {
  apiKey: string;
  /** Defaults to https://api.postcode.gov.ng */
  baseUrl?: string;
  fetch?: typeof fetch;
}

interface LookupBody {
  data?: {
    postcode?: unknown;
    valid?: unknown;
    administrative_address?: {
      state_name?: unknown;
      lga_name?: unknown;
      locality_name?: unknown;
      zone?: unknown;
    };
  };
}

function text(value: unknown): string | undefined {
  if (typeof value !== 'string') return undefined;
  const trimmed = value.trim();
  return trimmed === '' ? undefined : trimmed;
}

function stateParam(value: string): string {
  const trimmed = value.trim();
  return /^[a-zA-Z]{2}$/.test(trimmed) ? trimmed.toUpperCase() : trimmed;
}

function lgaParam(value: string): string {
  const trimmed = value.trim();
  return /^\d{1,2}$/.test(trimmed) ? trimmed.padStart(2, '0') : trimmed;
}

function codes(value: unknown, key: string): { code: string; name?: string }[] {
  if (!value || typeof value !== 'object') {
    throw new Error('NIPOST lookup returned an unexpected response');
  }
  const list = (value as Record<string, unknown>)[key];
  if (!Array.isArray(list)) {
    throw new Error('NIPOST lookup returned an unexpected response');
  }
  return list.flatMap((item) => {
    if (!item || typeof item !== 'object') return [];
    const code = text((item as { code?: unknown }).code);
    if (!code) return [];
    const name = text((item as { name?: unknown }).name);
    return [name ? { code, name } : { code }];
  });
}

/**
 * Calls NIPOST's lookup with the caller's own API key.
 * The package does not store their directory. A failed HTTP response throws.
 * A code NIPOST marks invalid comes back with valid: false and no place names.
 */
export function createNipostClient(options: NipostClientOptions) {
  const apiKey = options.apiKey.trim();
  if (!apiKey) {
    throw new Error('NIPOST API key is required');
  }

  const baseUrl = (options.baseUrl ?? 'https://api.postcode.gov.ng').replace(/\/$/, '');
  const doFetch = options.fetch ?? globalThis.fetch;

  async function getJson(path: string, params: Record<string, string>): Promise<unknown> {
    const url = new URL(path, baseUrl);
    for (const [key, value] of Object.entries(params)) url.searchParams.set(key, value);
    const response = await doFetch(url, {
      headers: {
        Accept: 'application/json',
        'X-API-Key': apiKey,
      },
    });
    if (!response.ok) throw new NipostRequestError(response.status);
    return response.json();
  }

  return {
    /**
     * LGAs NIPOST numbers inside a state. Pass the two-letter state code, such as "LA".
     * The number is NIPOST's segment, not a name from this package.
     */
    async listLgas(state: string): Promise<NipostCatalogLga[]> {
      const body = (await getJson('/v1/reference/lgas', { state: stateParam(state) })) as { data?: unknown };
      return codes(body.data, 'lgas');
    },

    /**
     * District codes under one NIPOST LGA number. Districts have no names.
     * `lga` is the 2-digit code from listLgas, such as "11".
     */
    async listDistricts(state: string, lga: string): Promise<NipostDistrict[]> {
      const body = (await getJson('/v1/reference/districts', {
        state: stateParam(state),
        lga: lgaParam(lga),
      })) as { data?: unknown };
      return codes(body.data, 'districts').map((item) => ({ code: item.code }));
    },

    async lookup(code: string): Promise<NipostLookup> {
      const body = (await getJson('/v1/lookup', { code: code.trim() })) as LookupBody;
      if (typeof body.data?.valid !== 'boolean') {
        throw new Error('NIPOST lookup returned an unexpected response');
      }

      const result: NipostLookup = {
        postcode: text(body.data.postcode) ?? code.trim(),
        valid: body.data.valid,
      };

      if (body.data.valid) {
        const address = body.data.administrative_address;
        const state = text(address?.state_name);
        const lga = text(address?.lga_name);
        const locality = text(address?.locality_name);
        const zone = text(address?.zone);
        if (state) result.state = state;
        if (lga) result.lga = lga;
        if (locality) result.locality = locality;
        if (zone) result.zone = zone;
      }

      return result;
    },
  };
}
