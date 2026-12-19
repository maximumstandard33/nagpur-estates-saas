// Allowed visual themes stored in the database and applied as CSS classes on <html>
export type ThemeColor = 'emerald' | 'royal' | 'slate' | 'amber';

// Property types shown in dropdowns and filter menus
export type PropertyType = '1BHK' | '2BHK' | '3BHK' | '4BHK' | 'Villa' | 'Plot';

// Lead pipeline stages in the broker CRM
export type LeadStatus = 'new' | 'contacted' | 'closed';

// Sort choices on the public storefront
export type SortOption = 'newest' | 'price_asc' | 'price_desc' | 'area_desc';

export interface BrokerProfile {
  id: string;
  company_name: string;
  phone_number: string;
  tagline: string | null;
  theme_color: ThemeColor;
  created_at: string;
  updated_at: string;
}

export interface BrokerProfileInput {
  company_name: string;
  phone_number: string;
  tagline: string | null;
  theme_color: ThemeColor;
}

export interface Property {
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
}

export interface PropertyInput {
  title: string;
  location: string;
  price: number;
  type: PropertyType;
  description: string | null;
  bedrooms: number | null;
  bathrooms: number | null;
  area_sqft: number | null;
  image_url: string | null;
}

export interface Lead {
  id: string;
  name: string;
  phone: string;
  email: string | null;
  message: string | null;
  property_id: string | null;
  status: LeadStatus;
  created_at: string;
}

export interface LeadInput {
  name: string;
  phone: string;
  email: string | null;
  message: string | null;
  property_id: string | null;
}

export interface BrochureData {
  name: string;
  phone: string;
  email: string;
  location: string;
}

export interface EmiResult {
  loanAmount: number;
  downPayment: number;
  monthlyEmi: number;
  totalPayment: number;
  totalInterest: number;
  principalSharePercent: number;
}

export interface ToastMessage {
  title: string;
  description?: string;
  variant: 'success' | 'error' | 'info';
}

export interface LocalityInfo {
  name: string;
  corridor: string;
  avgRate: string;
}

export const PROPERTY_TYPES: PropertyType[] = ['1BHK', '2BHK', '3BHK', '4BHK', 'Villa', 'Plot'];

export const NAGPUR_LOCATIONS: string[] = [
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
];

export const NAGPUR_LOCALITY_INSIGHTS: LocalityInfo[] = [
  { name: 'Civil Lines', corridor: 'Central Heritage Core', avgRate: '₹8,400 / sq.ft' },
  { name: 'Dharampeth', corridor: 'West Nagpur Premium', avgRate: '₹7,900 / sq.ft' },
  { name: 'Besa', corridor: 'South Growth Corridor', avgRate: '₹4,600 / sq.ft' },
  { name: 'Wardha Road', corridor: 'Metro & Airport Spine', avgRate: '₹5,400 / sq.ft' },
  { name: 'Manish Nagar', corridor: 'Established Residential', avgRate: '₹5,200 / sq.ft' },
  { name: 'MIHAN', corridor: 'SEZ & IT Township', avgRate: '₹4,800 / sq.ft' },
  { name: 'Manewada', corridor: 'South-East Residential', avgRate: '₹4,300 / sq.ft' },
  { name: 'Hingna', corridor: 'Industrial & Campus Belt', avgRate: '₹3,900 / sq.ft' },
  { name: 'Khamla', corridor: 'Airport Enclave', avgRate: '₹5,600 / sq.ft' },
  { name: 'Somalwada', corridor: 'Metro Line Residential', avgRate: '₹5,100 / sq.ft' },
  { name: 'Wathoda', corridor: 'Ring Road Expansion', avgRate: '₹4,100 / sq.ft' },
];

export const BUDGET_PRESETS = [
  { label: 'Any Budget', value: null },
  { label: 'Up to ₹60 L', value: 6000000 },
  { label: 'Up to ₹1 Cr', value: 10000000 },
  { label: 'Up to ₹1.75 Cr', value: 17500000 },
];
