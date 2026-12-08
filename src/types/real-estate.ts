export type ThemeColor = 'emerald' | 'royal' | 'slate' | 'amber';

export type PropertyType = '1BHK' | '2BHK' | '3BHK' | '4BHK' | 'Villa' | 'Plot';

export type LeadStatus = 'new' | 'contacted' | 'closed';

export type SortOption = 'newest' | 'price_asc' | 'price_desc' | 'area_desc';

export type BrokerProfile = {
  id: string;
  company_name: string;
  phone_number: string;
  tagline: string | null;
  theme_color: ThemeColor;
  created_at: string;
  updated_at: string;
};

export type BrokerProfileInput = {
  company_name: string;
  phone_number: string;
  tagline: string | null;
  theme_color: ThemeColor;
};

export type Property = {
  id: string;
  title: string;
  location: string;
  price: number;
  type: PropertyType;
  description: string | null;
  bedrooms: number | null;
  bathrooms: number | null;
  area_sqft: number | null;
  image_url: string | null;
  created_at: string;
};

export type PropertyInput = {
  title: string;
  location: string;
  price: number;
  type: PropertyType;
  description: string | null;
  bedrooms: number | null;
  bathrooms: number | null;
  area_sqft: number | null;
  image_url: string | null;
};

export type Lead = {
  id: string;
  name: string;
  phone: string;
  email: string | null;
  message: string | null;
  property_id: string | null;
  status: LeadStatus;
  created_at: string;
};

export type LeadInput = {
  name: string;
  phone: string;
  email: string | null;
  message: string | null;
  property_id: string | null;
};

export type BrochureData = {
  name: string;
  phone: string;
  email: string;
  location: string;
};

export type PropertyFilters = {
  query: string;
  location: string;
  type: string;
  maxPrice: number | null;
  sort: SortOption;
};

export type EmiBreakdown = {
  loanAmount: number;
  downPayment: number;
  monthlyEmi: number;
  totalPayment: number;
  totalInterest: number;
  principalSharePercent: number;
};

export const PROPERTY_TYPES: PropertyType[] = ['1BHK', '2BHK', '3BHK', '4BHK', 'Villa', 'Plot'];

export const NAGPUR_LOCATIONS = [
  'Civil Lines',
  'Dharampeth',
  'Besa',
  'Wardha Road',
  'Manish Nagar',
  'MIHAN',
  'Manewada',
  'Hingna',
  'Khamla',
  'Somalwada',
  'Wathoda',
] as const;

export const NAGPUR_LOCALITY_INSIGHTS: Record<string, { corridor: string; avgRate: string }> = {
  'Civil Lines': { corridor: 'Central Heritage Core', avgRate: '₹8,400 / sq.ft' },
  Dharampeth: { corridor: 'West Nagpur Premium', avgRate: '₹7,900 / sq.ft' },
  Besa: { corridor: 'South Growth Corridor', avgRate: '₹4,600 / sq.ft' },
  'Wardha Road': { corridor: 'Metro & Airport Spine', avgRate: '₹5,400 / sq.ft' },
  'Manish Nagar': { corridor: 'Established Residential', avgRate: '₹5,200 / sq.ft' },
  MIHAN: { corridor: 'SEZ & IT Township', avgRate: '₹4,800 / sq.ft' },
  Manewada: { corridor: 'South-East Residential', avgRate: '₹4,300 / sq.ft' },
  Hingna: { corridor: 'Industrial & Campus Belt', avgRate: '₹3,900 / sq.ft' },
  Khamla: { corridor: 'Airport Enclave', avgRate: '₹5,600 / sq.ft' },
  Somalwada: { corridor: 'Metro Line Residential', avgRate: '₹5,100 / sq.ft' },
  Wathoda: { corridor: 'Ring Road Expansion', avgRate: '₹4,100 / sq.ft' },
};

export const BUDGET_PRESETS = [
  { label: 'Any Budget', value: null },
  { label: 'Up to ₹60 L', value: 6000000 },
  { label: 'Up to ₹1 Cr', value: 10000000 },
  { label: 'Up to ₹1.75 Cr', value: 17500000 },
] as const;
