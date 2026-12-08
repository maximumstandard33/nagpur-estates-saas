import { SAMPLE_BROKER_PROFILE, SAMPLE_LEADS, SAMPLE_PROPERTIES } from '@/data/sample-data';
import type { BrokerProfile, BrokerProfileInput, Lead, LeadInput, LeadStatus, Property, PropertyInput } from '@/types/real-estate';

const KEYS = {
  demoMode: 'nagpur_estates_demo_mode',
  profile: 'nagpur_estates_demo_profile',
  properties: 'nagpur_estates_demo_properties',
  leads: 'nagpur_estates_demo_leads',
  shortlist: 'nagpur_estates_shortlist_ids',
};

function readJson<T>(key: string, fallback: T): T {
  if (typeof window === 'undefined') return fallback;
  try {
    const raw = window.localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : fallback;
  } catch {
    return fallback;
  }
}

function writeJson<T>(key: string, value: T) {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Ignore quota failures gracefully.
  }
}

function makeId(prefix: string): string {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return crypto.randomUUID();
  }
  return `${prefix}-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
}

export function isDemoModeEnabled(): boolean {
  return readJson<boolean>(KEYS.demoMode, false);
}

export function setDemoModeEnabled(enabled: boolean) {
  writeJson(KEYS.demoMode, enabled);
}

export function getDemoProfile(): BrokerProfile {
  return readJson<BrokerProfile>(KEYS.profile, SAMPLE_BROKER_PROFILE);
}

export function saveDemoProfile(input: BrokerProfileInput): BrokerProfile {
  const existing = getDemoProfile();
  const next: BrokerProfile = {
    ...existing,
    ...input,
    updated_at: new Date().toISOString(),
  };
  writeJson(KEYS.profile, next);
  return next;
}

export function getDemoProperties(): Property[] {
  return readJson<Property[]>(KEYS.properties, SAMPLE_PROPERTIES);
}

export function upsertDemoProperty(input: PropertyInput, existingId?: string): Property {
  const list = getDemoProperties();
  if (existingId) {
    const updatedList = list.map((p) => (p.id === existingId ? { ...p, ...input } : p));
    writeJson(KEYS.properties, updatedList);
    return updatedList.find((p) => p.id === existingId)!;
  }
  const created: Property = {
    id: makeId('prop'),
    ...input,
    created_at: new Date().toISOString(),
  };
  writeJson(KEYS.properties, [created, ...list]);
  return created;
}

export function deleteDemoProperty(id: string) {
  const next = getDemoProperties().filter((p) => p.id !== id);
  writeJson(KEYS.properties, next);
}

export function getDemoLeads(): Lead[] {
  return readJson<Lead[]>(KEYS.leads, SAMPLE_LEADS);
}

export function addDemoLead(input: LeadInput): Lead {
  const list = getDemoLeads();
  const created: Lead = {
    id: makeId('lead'),
    ...input,
    status: 'new',
    created_at: new Date().toISOString(),
  };
  writeJson(KEYS.leads, [created, ...list]);
  return created;
}

export function updateDemoLeadStatus(id: string, status: LeadStatus) {
  const next = getDemoLeads().map((l) => (l.id === id ? { ...l, status } : l));
  writeJson(KEYS.leads, next);
}

export function deleteDemoLead(id: string) {
  const next = getDemoLeads().filter((l) => l.id !== id);
  writeJson(KEYS.leads, next);
}

export function resetDemoWorkspace() {
  writeJson(KEYS.profile, SAMPLE_BROKER_PROFILE);
  writeJson(KEYS.properties, SAMPLE_PROPERTIES);
  writeJson(KEYS.leads, SAMPLE_LEADS);
}

export function getStoredShortlistIds(): string[] {
  return readJson<string[]>(KEYS.shortlist, []);
}

export function saveStoredShortlistIds(ids: string[]) {
  writeJson(KEYS.shortlist, ids);
}
