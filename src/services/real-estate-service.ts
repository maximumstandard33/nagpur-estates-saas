import { SAMPLE_BROKER_PROFILE, SAMPLE_PROPERTIES } from '@/data/sample-data';
import { isSupabaseConfigured, supabase } from '@/lib/supabase';
import {
  addDemoLead,
  deleteDemoLead,
  deleteDemoProperty,
  getDemoLeads,
  getDemoProfile,
  getDemoProperties,
  saveDemoProfile,
  updateDemoLeadStatus,
  upsertDemoProperty,
} from '@/services/demo-storage';
import type {
  BrokerProfile,
  BrokerProfileInput,
  Lead,
  LeadInput,
  LeadStatus,
  Property,
  PropertyInput,
} from '@/types/real-estate';

export type ServiceResult<T> = { ok: true; data: T } | { ok: false; error: string };

const UUID_REGEX = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

export function isUuid(value: string | null | undefined): boolean {
  return Boolean(value && UUID_REGEX.test(value));
}

export async function fetchStorefrontData(demoMode: boolean): Promise<{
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

  const [{ data: p, error: profileErr }, { data: props, error: propsErr }] = await Promise.all([
    supabase.from('broker_profile').select('*').order('updated_at', { ascending: false }).limit(1).maybeSingle(),
    supabase.from('properties').select('*').order('created_at', { ascending: false }),
  ]);

  if (profileErr || propsErr) {
    return {
      profile: getDemoProfile(),
      properties: getDemoProperties(),
      usingSampleCatalog: true,
      error: profileErr?.message ?? propsErr?.message ?? 'Unable to reach database.',
    };
  }

  const liveProps = (props as Property[] | null) ?? [];
  const liveProfile = (p as BrokerProfile | null) ?? SAMPLE_BROKER_PROFILE;

  if (liveProps.length === 0) {
    return {
      profile: liveProfile,
      properties: SAMPLE_PROPERTIES,
      usingSampleCatalog: true,
      error: null,
    };
  }

  return {
    profile: liveProfile,
    properties: liveProps,
    usingSampleCatalog: false,
    error: null,
  };
}

export async function fetchPropertyById(id: string, demoMode: boolean): Promise<Property | null> {
  if (demoMode || !isSupabaseConfigured() || !supabase || !isUuid(id)) {
    const localMatch = getDemoProperties().find((p) => p.id === id) ?? SAMPLE_PROPERTIES.find((p) => p.id === id);
    return localMatch ?? null;
  }

  const { data, error } = await supabase.from('properties').select('*').eq('id', id).maybeSingle();
  if (error || !data) {
    return SAMPLE_PROPERTIES.find((p) => p.id === id) ?? null;
  }
  return data as Property;
}

export async function fetchAdminData(demoMode: boolean): Promise<
  ServiceResult<{
    profile: BrokerProfile | null;
    properties: Property[];
    leads: Lead[];
  }>
> {
  if (demoMode || !isSupabaseConfigured() || !supabase) {
    return {
      ok: true,
      data: {
        profile: getDemoProfile(),
        properties: getDemoProperties(),
        leads: getDemoLeads(),
      },
    };
  }

  const [{ data: p, error: pErr }, { data: props, error: propsErr }, { data: l, error: lErr }] = await Promise.all([
    supabase.from('broker_profile').select('*').order('updated_at', { ascending: false }).limit(1).maybeSingle(),
    supabase.from('properties').select('*').order('created_at', { ascending: false }),
    supabase.from('leads').select('*').order('created_at', { ascending: false }),
  ]);

  const err = pErr ?? propsErr ?? lErr;
  if (err) {
    return { ok: false, error: err.message };
  }

  return {
    ok: true,
    data: {
      profile: (p as BrokerProfile | null) ?? null,
      properties: (props as Property[] | null) ?? [],
      leads: (l as Lead[] | null) ?? [],
    },
  };
}

export async function saveBrokerProfile(
  input: BrokerProfileInput,
  existingId: string | undefined,
  demoMode: boolean,
): Promise<ServiceResult<BrokerProfile>> {
  if (demoMode || !isSupabaseConfigured() || !supabase) {
    return { ok: true, data: saveDemoProfile(input) };
  }

  if (existingId && isUuid(existingId)) {
    const { data, error } = await supabase
      .from('broker_profile')
      .update({ ...input, updated_at: new Date().toISOString() })
      .eq('id', existingId)
      .select()
      .single();
    if (error) return { ok: false, error: error.message };
    return { ok: true, data: data as BrokerProfile };
  }

  const { data, error } = await supabase.from('broker_profile').insert(input).select().single();
  if (error) return { ok: false, error: error.message };
  return { ok: true, data: data as BrokerProfile };
}

export async function saveProperty(
  input: PropertyInput,
  existingId: string | undefined,
  demoMode: boolean,
): Promise<ServiceResult<Property>> {
  if (demoMode || !isSupabaseConfigured() || !supabase) {
    return { ok: true, data: upsertDemoProperty(input, existingId) };
  }

  if (existingId && isUuid(existingId)) {
    const { data, error } = await supabase.from('properties').update(input).eq('id', existingId).select().single();
    if (error) return { ok: false, error: error.message };
    return { ok: true, data: data as Property };
  }

  const { data, error } = await supabase.from('properties').insert(input).select().single();
  if (error) return { ok: false, error: error.message };
  return { ok: true, data: data as Property };
}

export async function removeProperty(id: string, demoMode: boolean): Promise<ServiceResult<null>> {
  if (demoMode || !isSupabaseConfigured() || !supabase) {
    deleteDemoProperty(id);
    return { ok: true, data: null };
  }

  const { error } = await supabase.from('properties').delete().eq('id', id);
  if (error) return { ok: false, error: error.message };
  return { ok: true, data: null };
}

export async function seedSamplePropertiesToLive(): Promise<ServiceResult<number>> {
  if (!isSupabaseConfigured() || !supabase) {
    return { ok: false, error: 'Supabase is not configured.' };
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
  if (error) return { ok: false, error: error.message };
  return { ok: true, data: rows.length };
}

export async function submitLead(
  input: LeadInput,
  demoMode: boolean,
  regardingTitle?: string,
): Promise<ServiceResult<Lead | null>> {
  if (demoMode || !isSupabaseConfigured() || !supabase) {
    return { ok: true, data: addDemoLead(input) };
  }

  const validPropertyId = isUuid(input.property_id) ? input.property_id : null;
  const fallbackNote =
    !validPropertyId && regardingTitle && !input.message?.includes(regardingTitle)
      ? `[Property: ${regardingTitle}] ${input.message ?? ''}`.trim()
      : input.message;

  const { error } = await supabase.from('leads').insert({
    name: input.name,
    phone: input.phone,
    email: input.email,
    message: fallbackNote,
    property_id: validPropertyId,
  });

  if (error) return { ok: false, error: error.message };
  return { ok: true, data: null };
}

export async function updateLeadStatus(
  id: string,
  status: LeadStatus,
  demoMode: boolean,
): Promise<ServiceResult<null>> {
  if (demoMode || !isSupabaseConfigured() || !supabase) {
    updateDemoLeadStatus(id, status);
    return { ok: true, data: null };
  }

  const { error } = await supabase.from('leads').update({ status }).eq('id', id);
  if (error) return { ok: false, error: error.message };
  return { ok: true, data: null };
}

export async function removeLead(id: string, demoMode: boolean): Promise<ServiceResult<null>> {
  if (demoMode || !isSupabaseConfigured() || !supabase) {
    deleteDemoLead(id);
    return { ok: true, data: null };
  }

  const { error } = await supabase.from('leads').delete().eq('id', id);
  if (error) return { ok: false, error: error.message };
  return { ok: true, data: null };
}

async function compressFileToDataUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error('Failed to read image file.'));
    reader.onload = () => {
      const img = new Image();
      img.onerror = () => reject(new Error('Invalid image format.'));
      img.onload = () => {
        const maxWidth = 1200;
        const scale = img.width > maxWidth ? maxWidth / img.width : 1;
        const canvas = document.createElement('canvas');
        canvas.width = Math.round(img.width * scale);
        canvas.height = Math.round(img.height * scale);
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          resolve(String(reader.result));
          return;
        }
        ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
        resolve(canvas.toDataURL('image/jpeg', 0.82));
      };
      img.src = String(reader.result);
    };
    reader.readAsDataURL(file);
  });
}

export async function uploadPropertyImage(file: File, demoMode: boolean): Promise<ServiceResult<string>> {
  const allowed = ['image/jpeg', 'image/png', 'image/webp'];
  if (!allowed.includes(file.type)) {
    return { ok: false, error: 'Please select a JPG, PNG, or WebP image.' };
  }
  if (file.size > 5 * 1024 * 1024) {
    return { ok: false, error: 'Image must be smaller than 5 MB.' };
  }

  if (demoMode || !isSupabaseConfigured() || !supabase) {
    try {
      const dataUrl = await compressFileToDataUrl(file);
      return { ok: true, data: dataUrl };
    } catch (err) {
      return { ok: false, error: err instanceof Error ? err.message : 'Failed to process image.' };
    }
  }

  const ext = file.name.split('.').pop()?.toLowerCase() || 'jpg';
  const filePath = `listings/${Date.now()}-${Math.random().toString(36).slice(2, 8)}.${ext}`;

  const { error: uploadError } = await supabase.storage.from('property-images').upload(filePath, file, {
    cacheControl: '3600',
    upsert: false,
  });

  if (uploadError) {
    return {
      ok: false,
      error: `Upload failed (${uploadError.message}). Run the latest storage migration or choose a gallery preset/URL.`,
    };
  }

  const { data } = supabase.storage.from('property-images').getPublicUrl(filePath);
  return { ok: true, data: data.publicUrl };
}
