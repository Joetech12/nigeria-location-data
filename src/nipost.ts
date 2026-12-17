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

  return {
    async lookup(code: string): Promise<NipostLookup> {
      const url = new URL('/v1/lookup', baseUrl);
      url.searchParams.set('code', code.trim());

      const response = await doFetch(url, {
        headers: {
          Accept: 'application/json',
          'X-API-Key': apiKey,
        },
      });

      if (!response.ok) {
        throw new NipostRequestError(response.status);
      }

      const body = (await response.json()) as LookupBody;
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
