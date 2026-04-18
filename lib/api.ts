import axios from 'axios';
import Constants from 'expo-constants';
import { Platform } from 'react-native';

function resolveBaseUrl(): string {
  const fromEnv = process.env.EXPO_PUBLIC_STRAPI_URL;
  if (fromEnv) return fromEnv;

  if (Platform.OS === 'android') {
    const host = Constants.expoConfig?.hostUri?.split(':')[0];
    if (host && host !== 'localhost') return `http://${host}:1337`;
    return 'http://10.0.2.2:1337';
  }
  return 'http://localhost:1337';
}

export const STRAPI_URL = resolveBaseUrl();

export const api = axios.create({
  baseURL: `${STRAPI_URL}/api`,
  timeout: 15000,
});

export type City = {
  id: number;
  documentId: string;
  name: string;
  slug: string;
  state: string;
  centroidLat: number | null;
  centroidLng: number | null;
};

export type Suburb = {
  id: number;
  documentId: string;
  name: string;
  slug: string;
  centroidLat: number | null;
  centroidLng: number | null;
  venueCount: number;
  city?: City | null;
};

export type ServiceType = {
  id: number;
  documentId: string;
  name: string;
  slug: string;
};

export type Venue = {
  id: number;
  documentId: string;
  name: string;
  slug: string;
  address: string;
  latitude: number | null;
  longitude: number | null;
  phone: string | null;
  website: string | null;
  priceMin: number | null;
  priceMax: number | null;
  healthFundStatus: 'confirmed' | 'probable' | 'no';
  bookingPlatform: string;
  freshaUrl: string | null;
  brandArchetype: string | null;
  tier: 'A' | 'B' | 'C' | 'coverage-only';
  fitScore: number | null;
  ratingAverage: number | null;
  ratingCount: number;
  suburb?: Suburb | null;
  city?: City | null;
  serviceTypes?: ServiceType[];
};

type StrapiList<T> = {
  data: T[];
  meta: { pagination: { page: number; pageSize: number; pageCount: number; total: number } };
};

export async function fetchVenues(opts?: {
  citySlug?: string;
  suburbSlug?: string;
  serviceTypeSlug?: string;
  pageSize?: number;
}): Promise<Venue[]> {
  const filters: Record<string, unknown> = {};
  if (opts?.citySlug) filters.city = { slug: { $eq: opts.citySlug } };
  if (opts?.suburbSlug) filters.suburb = { slug: { $eq: opts.suburbSlug } };
  if (opts?.serviceTypeSlug) filters.serviceTypes = { slug: { $eq: opts.serviceTypeSlug } };

  const res = await api.get<StrapiList<Venue>>('/venues', {
    params: {
      filters,
      populate: ['suburb', 'city', 'serviceTypes'],
      sort: ['tier:asc', 'ratingCount:desc', 'name:asc'],
      pagination: { pageSize: opts?.pageSize ?? 50 },
    },
    paramsSerializer: { indexes: null },
  });
  return res.data.data;
}

export async function fetchCities(): Promise<City[]> {
  const res = await api.get<StrapiList<City>>('/cities', {
    params: { pagination: { pageSize: 50 }, sort: ['name:asc'] },
    paramsSerializer: { indexes: null },
  });
  return res.data.data;
}
