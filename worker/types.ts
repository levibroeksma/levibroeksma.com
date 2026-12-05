/**
 * The part of Cloudflare's `request.cf` object that the Worker reads.
 * @property country - ISO 3166-1 alpha-2 code of the visitor's country, if known.
 */
export interface RequestGeo {
  country?: string;
}
