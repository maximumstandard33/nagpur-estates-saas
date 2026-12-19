import { SAMPLE_BROKER_PROFILE, SAMPLE_LEADS, SAMPLE_PROPERTIES } from '@/data/sampleData';
import { isUuid } from '@/lib/helpers';
import { isSupabaseConfigured, supabase } from '@/lib/supabase';
import type {
  BrokerProfile,
  BrokerProfileInput,
  Lead,
  LeadInput,
  LeadStatus,
  Property,
  PropertyInput,
} from '@/types';

// LocalStorage keys used ONLY when Demo Sandbox mode is active
const DEMO_MODE_KEY = 'nagpur_estates_demo_mode';
const DEMO_PROFILE_KEY = 'nagpur_estates_demo_profile';
const DEMO_PROPERTIES_KEY = 'nagpur_estates_demo_properties';
const DEMO_LEADS_KEY = 'nagpur_estates_demo_leads';

// Small helper to generate unique IDs for new demo items
function makeLocalId(prefix: string): string {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return crypto.randomUUID();
  }
  return `${prefix}-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
}

// ---------- Demo Sandbox Storage Helpers ----------

export function getDemoMode(): boolean {
  if (typeof window === 'undefined') return false;
  return window.localStorage.getItem(DEMO_MODE_KEY) === 'true';
}

export function setDemoMode(enabled: boolean): void {
  if (typeof window === 'undefined') return;
  window.localStorage.setItem(DEMO_MODE_KEY, enabled ? 'true' : 'false');
}

function getDemoProfile(): BrokerProfile {
  if (typeof window === 'undefined') return SAMPLE_BROKER_PROFILE;
  try {
    const raw = window.localStorage.getItem(DEMO_PROFILE_KEY);
    return raw ? (JSON.parse(raw) as BrokerProfile) : SAMPLE_BROKER_PROFILE;
  } catch {
    return SAMPLE_BROKER_PROFILE;
  }
}

function getDemoProperties(): Property[] {
  if (typeof window === 'undefined') return SAMPLE_PROPERTIES;
  try {
    const raw = window.localStorage.getItem(DEMO_PROPERTIES_KEY);
    return raw ? (JSON.parse(raw) as Property[]) : SAMPLE_PROPERTIES;
  } catch {
    return SAMPLE_PROPERTIES;
  }
}

function getDemoLeads(): Lead[] {
  if (typeof window === 'undefined') return SAMPLE_LEADS;
  try {
    const raw = window.localStorage.getItem(DEMO_LEADS_KEY);
    return raw ? (JSON.parse(raw) as Lead[]) : SAMPLE_LEADS;
  } catch {
    return SAMPLE_LEADS;
  }
}

export function resetDemoData(): void {
  if (typeof window === 'undefined') return;
  window.localStorage.setItem(DEMO_PROFILE_KEY, JSON.stringify(SAMPLE_BROKER_PROFILE));
  window.localStorage.setItem(DEMO_PROPERTIES_KEY, JSON.stringify(SAMPLE_PROPERTIES));
  window.localStorage.setItem(DEMO_LEADS_KEY, JSON.stringify(SAMPLE_LEADS));
}

// ---------- Storefront & Public Queries ----------

// Fetch broker profile + property listings for the public storefront
export async function getStorefrontData(demoMode: boolean): Promise<{
  profile: BrokerProfile;
  properties: Property[];
  usingSampleCatalog: boolean;
  error: string | null;
}> {
  if (demoMode || !isSupabaseConfigured() || !supabase) {
    return {
      profile: getDemoProfile(),
      properties: getDemoProperties(),
      usingSampleCatalog: true,
      error: null,
    };
  }

  // Query public tables (RLS allows SELECT for anon visitors on broker_profile and properties)
  const profileResult = await supabase
    .from('broker_profile')
    .select('*')
    .order('updated_at', { ascending: false })
    .limit(1)
    .maybeSingle();

  const propertiesResult = await supabase
    .from('properties')
    .select('*')
    .order('created_at', { ascending: false });

  if (profileResult.error || propertiesResult.error) {
    return {
      profile: getDemoProfile(),
      properties: getDemoProperties(),
      usingSampleCatalog: true,
      error: profileResult.error?.message ?? propertiesResult.error?.message ?? 'Unable to load listings.',
    };
  }

  const liveProfile = (profileResult.data as BrokerProfile | null) ?? SAMPLE_BROKER_PROFILE;
  const liveProperties = (propertiesResult.data as Property[] | null) ?? [];

  if (liveProperties.length === 0) {
    return {
      profile: liveProfile,
      properties: SAMPLE_PROPERTIES,
      usingSampleCatalog: true,
      error: null,
    };
  }

  return {
    profile: liveProfile,
    properties: liveProperties,
    usingSampleCatalog: false,
    error: null,
  };
}

// Fetch one property by ID for /properties/:id
export async function getPropertyById(id: string, demoMode: boolean): Promise<Property | null> {
  if (demoMode || !isSupabaseConfigured() || !supabase || !isUuid(id)) {
    const demoMatch = getDemoProperties().find((p) => p.id === id);
    if (demoMatch) return demoMatch;
    return SAMPLE_PROPERTIES.find((p) => p.id === id) ?? null;
  }

  const { data, error } = await supabase.from('properties').select('*').eq('id', id).maybeSingle();
  if (error || !data) {
    return SAMPLE_PROPERTIES.find((p) => p.id === id) ?? null;
  }
  return data as Property;
}

// Submit a visitor inquiry (used on storefront, property modal, and detail page)
export async function submitLead(
  input: LeadInput,
  demoMode: boolean,
  regardingTitle?: string,
): Promise<{ ok: boolean; error?: string }> {
  if (demoMode || !isSupabaseConfigured() || !supabase) {
    const existingLeads = getDemoLeads();
    const newLead: Lead = {
      id: makeLocalId('lead'),
      name: input.name,
      phone: input.phone,
      email: input.email,
      message: input.message,
      property_id: input.property_id,
      status: 'new',
      created_at: new Date().toISOString(),
    };
    window.localStorage.setItem(DEMO_LEADS_KEY, JSON.stringify([newLead, ...existingLeads]));
    return { ok: true };
  }

  // Only pass valid UUIDs to property_id; for sample IDs, mention the property title inside message
  const validPropertyId = isUuid(input.property_id) ? input.property_id : null;
  let finalMessage = input.message;
  if (!validPropertyId && regardingTitle && !input.message?.includes(regardingTitle)) {
    finalMessage = `[Property: ${regardingTitle}] ${input.message ?? ''}`.trim();
  }

  // IMPORTANT RLS RULE: Do NOT chain .select() here!
  // Anonymous visitors can INSERT into `leads`, but cannot SELECT `leads` (to protect client phone numbers).
  const { error } = await supabase.from('leads').insert({
    name: input.name,
    phone: input.phone,
    email: input.email,
    message: finalMessage,
    property_id: validPropertyId,
  });

  if (error) {
    return { ok: false, error: error.message };
  }
  return { ok: true };
}

// ---------- Protected Admin CRM Queries (Requires Login or Demo Mode) ----------

export async function getAdminData(demoMode: boolean): Promise<{
  ok: boolean;
  error?: string;
  profile: BrokerProfile | null;
  properties: Property[];
  leads: Lead[];
}> {
  if (demoMode || !isSupabaseConfigured() || !supabase) {
    return {
      ok: true,
      profile: getDemoProfile(),
      properties: getDemoProperties(),
      leads: getDemoLeads(),
    };
  }

  const profileResult = await supabase
    .from('broker_profile')
    .select('*')
    .order('updated_at', { ascending: false })
    .limit(1)
    .maybeSingle();

  const propertiesResult = await supabase
    .from('properties')
    .select('*')
    .order('created_at', { ascending: false });

  // Only authenticated users can SELECT `leads` due to Supabase RLS
  const leadsResult = await supabase
    .from('leads')
    .select('*')
    .order('created_at', { ascending: false });

  const firstError = profileResult.error ?? propertiesResult.error ?? leadsResult.error;
  if (firstError) {
    return {
      ok: false,
      error: firstError.message,
      profile: null,
      properties: [],
      leads: [],
    };
  }

  return {
    ok: true,
    profile: (profileResult.data as BrokerProfile | null) ?? null,
    properties: (propertiesResult.data as Property[] | null) ?? [],
    leads: (leadsResult.data as Lead[] | null) ?? [],
  };
}

export async function saveBrokerProfile(
  input: BrokerProfileInput,
  existingId: string | undefined,
  demoMode: boolean,
): Promise<{ ok: boolean; error?: string }> {
  if (demoMode || !isSupabaseConfigured() || !supabase) {
    const current = getDemoProfile();
    const updated: BrokerProfile = {
      ...current,
      ...input,
      updated_at: new Date().toISOString(),
    };
    window.localStorage.setItem(DEMO_PROFILE_KEY, JSON.stringify(updated));
    return { ok: true };
  }

  if (existingId && isUuid(existingId)) {
    const { error } = await supabase
      .from('broker_profile')
      .update({ ...input, updated_at: new Date().toISOString() })
      .eq('id', existingId);
    if (error) return { ok: false, error: error.message };
    return { ok: true };
  }

  const { error } = await supabase.from('broker_profile').insert(input);
  if (error) return { ok: false, error: error.message };
  return { ok: true };
}

export async function saveProperty(
  input: PropertyInput,
  existingId: string | undefined,
  demoMode: boolean,
): Promise<{ ok: boolean; error?: string }> {
  if (demoMode || !isSupabaseConfigured() || !supabase) {
    const list = getDemoProperties();
    if (existingId) {
      const updatedList = list.map((p) => (p.id === existingId ? { ...p, ...input } : p));
      window.localStorage.setItem(DEMO_PROPERTIES_KEY, JSON.stringify(updatedList));
      return { ok: true };
    }
    const created: Property = {
      id: makeLocalId('prop'),
      ...input,
      created_at: new Date().toISOString(),
    };
    window.localStorage.setItem(DEMO_PROPERTIES_KEY, JSON.stringify([created, ...list]));
    return { ok: true };
  }

  if (existingId && isUuid(existingId)) {
    const { error } = await supabase.from('properties').update(input).eq('id', existingId);
    if (error) return { ok: false, error: error.message };
    return { ok: true };
  }

  const { error } = await supabase.from('properties').insert(input);
  if (error) return { ok: false, error: error.message };
  return { ok: true };
}

export async function deleteProperty(id: string, demoMode: boolean): Promise<{ ok: boolean; error?: string }> {
  if (demoMode || !isSupabaseConfigured() || !supabase) {
    const next = getDemoProperties().filter((p) => p.id !== id);
    window.localStorage.setItem(DEMO_PROPERTIES_KEY, JSON.stringify(next));
    return { ok: true };
  }

  const { error } = await supabase.from('properties').delete().eq('id', id);
  if (error) return { ok: false, error: error.message };
  return { ok: true };
}

export async function seedSampleProperties(): Promise<{ ok: boolean; count: number; error?: string }> {
  if (!isSupabaseConfigured() || !supabase) {
    return { ok: false, count: 0, error: 'Supabase is not configured.' };
  }

  const rows = SAMPLE_PROPERTIES.map((p) => ({
    title: p.title,
    location: p.location,
    price: p.price,
    type: p.type,
    description: p.description,
    bedrooms: p.bedrooms,
    bathrooms: p.bathrooms,
    area_sqft: p.area_sqft,
    image_url: p.image_url,
  }));

  const { error } = await supabase.from('properties').insert(rows);
  if (error) return { ok: false, count: 0, error: error.message };
  return { ok: true, count: rows.length };
}

export async function updateLeadStatus(
  id: string,
  status: LeadStatus,
  demoMode: boolean,
): Promise<{ ok: boolean; error?: string }> {
  if (demoMode || !isSupabaseConfigured() || !supabase) {
    const next = getDemoLeads().map((l) => (l.id === id ? { ...l, status } : l));
    window.localStorage.setItem(DEMO_LEADS_KEY, JSON.stringify(next));
    return { ok: true };
  }

  const { error } = await supabase.from('leads').update({ status }).eq('id', id);
  if (error) return { ok: false, error: error.message };
  return { ok: true };
}

export async function deleteLead(id: string, demoMode: boolean): Promise<{ ok: boolean; error?: string }> {
  if (demoMode || !isSupabaseConfigured() || !supabase) {
    const next = getDemoLeads().filter((l) => l.id !== id);
    window.localStorage.setItem(DEMO_LEADS_KEY, JSON.stringify(next));
    return { ok: true };
  }

  const { error } = await supabase.from('leads').delete().eq('id', id);
  if (error) return { ok: false, error: error.message };
  return { ok: true };
}

// Upload a property photo to Supabase Storage (or convert to Data URL in Demo Mode)
export async function uploadPropertyImage(
  file: File,
  demoMode: boolean,
): Promise<{ ok: boolean; url?: string; error?: string }> {
  const allowedTypes = ['image/jpeg', 'image/png', 'image/webp'];
  if (!allowedTypes.includes(file.type)) {
    return { ok: false, error: 'Please select a JPG, PNG, or WebP image.' };
  }
  if (file.size > 5 * 1024 * 1024) {
    return { ok: false, error: 'Image must be smaller than 5 MB.' };
  }

  // In Demo Mode, read image directly as a browser Data URL (keep under 1.5 MB for localStorage)
  if (demoMode || !isSupabaseConfigured() || !supabase) {
    if (file.size > 1.5 * 1024 * 1024) {
      return { ok: false, error: 'In Demo Mode, please pick an image smaller than 1.5 MB.' };
    }
    return new Promise((resolve) => {
      const reader = new FileReader();
      reader.onerror = () => resolve({ ok: false, error: 'Failed to read image file.' });
      reader.onload = () => resolve({ ok: true, url: String(reader.result) });
      reader.readAsDataURL(file);
    });
  }

  // In Live Mode, upload to the protected `property-images` Supabase Storage bucket
  const ext = file.name.split('.').pop()?.toLowerCase() || 'jpg';
  const filePath = `listings/${Date.now()}-${Math.random().toString(36).slice(2, 8)}.${ext}`;

  const { error } = await supabase.storage.from('property-images').upload(filePath, file, {
    cacheControl: '3600',
    upsert: false,
  });

  if (error) {
    return {
      ok: false,
      error: `Upload failed (${error.message}). Make sure you are signed in and storage policies are applied.`,
    };
  }

  const publicUrlResult = supabase.storage.from('property-images').getPublicUrl(filePath);
  return { ok: true, url: publicUrlResult.data.publicUrl };
}
