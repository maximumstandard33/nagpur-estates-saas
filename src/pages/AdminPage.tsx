import { useCallback, useEffect, useState } from 'react';
import { Navigate, useNavigate } from 'react-router-dom';
import { AdminLayout, type AdminTabKey } from '@/components/admin/AdminLayout';
import { CompanyStudioTab } from '@/components/admin/CompanyStudioTab';
import { LeadsTab } from '@/components/admin/LeadsTab';
import { OverviewTab } from '@/components/admin/OverviewTab';
import { PropertiesTab } from '@/components/admin/PropertiesTab';
import { useToast } from '@/components/ui/ToastProvider';
import { useAuth } from '@/context/AuthContext';
import { applyTheme } from '@/lib/theme';
import { resetDemoWorkspace } from '@/services/demo-storage';
import { fetchAdminData, seedSamplePropertiesToLive } from '@/services/real-estate-service';
import type { BrokerProfile, Lead, Property } from '@/types/real-estate';

export function AdminPage() {
  const navigate = useNavigate();
  const { user, loading: authLoading, demoMode, isAuthorized, signOut } = useAuth();
  const { notify } = useToast();

  const [tab, setTab] = useState<AdminTabKey>('overview');
  const [profile, setProfile] = useState<BrokerProfile | null>(null);
  const [properties, setProperties] = useState<Property[]>([]);
  const [leads, setLeads] = useState<Lead[]>([]);
  const [loading, setLoading] = useState(true);
  const [seeding, setSeeding] = useState(false);

  const loadAll = useCallback(async () => {
    setLoading(true);
    const res = await fetchAdminData(demoMode);
    if (!res.ok) {
      notify({ variant: 'error', title: 'Could not load workspace', description: res.error });
      setLoading(false);
      return;
    }
    setProfile(res.data.profile);
    setProperties(res.data.properties);
    setLeads(res.data.leads);
    if (res.data.profile?.theme_color) {
      applyTheme(res.data.profile.theme_color);
    }
    setLoading(false);
  }, [demoMode, notify]);

  useEffect(() => {
    if (isAuthorized) {
      loadAll();
    }
  }, [isAuthorized, loadAll]);

  if (authLoading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-canvas text-sm text-muted">
        Verifying session…
      </div>
    );
  }

  if (!isAuthorized) {
    return <Navigate to="/login" replace />;
  }

  async function handleSeedSample() {
    setSeeding(true);
    const res = await seedSamplePropertiesToLive();
    setSeeding(false);
    if (!res.ok) {
      notify({ variant: 'error', title: 'Seeding failed', description: res.error });
      return;
    }
    notify({ variant: 'success', title: `Added ${res.data} Nagpur properties` });
    loadAll();
  }

  function handleResetDemo() {
    resetDemoWorkspace();
    notify({ variant: 'info', title: 'Demo workspace restored to defaults' });
    loadAll();
  }

  async function handleSignOut() {
    await signOut();
    navigate('/');
  }

  const newLeadsCount = leads.filter((l) => l.status === 'new').length;

  return (
    <AdminLayout
      activeTab={tab}
      onTabChange={setTab}
      companyName={profile?.company_name ?? 'Broker Studio'}
      userEmail={user?.email ?? null}
      demoMode={demoMode}
      newLeadsCount={newLeadsCount}
      onResetDemo={handleResetDemo}
      onSignOut={handleSignOut}
    >
      {loading ? (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {[0, 1, 2, 3].map((i) => (
            <div key={i} className="h-28 animate-pulse rounded-2xl border border-hairline bg-white" />
          ))}
        </div>
      ) : (
        <>
          {tab === 'overview' && (
            <OverviewTab
              properties={properties}
              leads={leads}
              demoMode={demoMode}
              seeding={seeding}
              onSeedSampleData={handleSeedSample}
              onNavigateTab={setTab}
            />
          )}
          {tab === 'properties' && (
            <PropertiesTab properties={properties} demoMode={demoMode} onRefresh={loadAll} />
          )}
          {tab === 'leads' && (
            <LeadsTab leads={leads} properties={properties} demoMode={demoMode} onRefresh={loadAll} />
          )}
          {tab === 'studio' && (
            <CompanyStudioTab profile={profile} demoMode={demoMode} onSaved={loadAll} />
          )}
        </>
      )}
    </AdminLayout>
  );
}
