import { useState } from 'react';
import { Download, Kanban, List, Phone, Search, Trash2, Users } from 'lucide-react';
import { ConfirmModal } from '@/components/ui/ConfirmModal';
import { useToast } from '@/components/ui/ToastProvider';
import { formatDate, leadsToCsv } from '@/lib/format';
import { removeLead, updateLeadStatus } from '@/services/real-estate-service';
import type { Lead, LeadStatus, Property } from '@/types/real-estate';

type LeadsTabProps = {
  leads: Lead[];
  properties: Property[];
  demoMode: boolean;
  onRefresh: () => void;
};

const STAGES: Array<{ key: LeadStatus; label: string; badgeCls: string }> = [
  { key: 'new', label: 'New Inquiries', badgeCls: 'bg-brass-100 text-brass-700' },
  { key: 'contacted', label: 'Contacted', badgeCls: 'bg-brand-50 text-brand-700' },
  { key: 'closed', label: 'Closed', badgeCls: 'bg-emerald-50 text-emerald-700' },
];

export function LeadsTab({ leads, properties, demoMode, onRefresh }: LeadsTabProps) {
  const { notify } = useToast();
  const [viewMode, setViewMode] = useState<'kanban' | 'list'>('kanban');
  const [statusFilter, setStatusFilter] = useState<'all' | LeadStatus>('all');
  const [search, setSearch] = useState('');
  const [deleting, setDeleting] = useState<Lead | null>(null);
  const [busyDelete, setBusyDelete] = useState(false);

  const propTitle = (id: string | null) => properties.find((p) => p.id === id)?.title ?? null;

  const filtered = leads.filter((lead) => {
    if (viewMode === 'list' && statusFilter !== 'all' && lead.status !== statusFilter) return false;
    const q = search.trim().toLowerCase();
    if (!q) return true;
    return `${lead.name} ${lead.phone} ${lead.email ?? ''} ${lead.message ?? ''}`.toLowerCase().includes(q);
  });

  async function handleStatusChange(lead: Lead, nextStatus: LeadStatus) {
    if (lead.status === nextStatus) return;
    const res = await updateLeadStatus(lead.id, nextStatus, demoMode);
    if (!res.ok) {
      notify({ variant: 'error', title: 'Status update failed', description: res.error });
      return;
    }
    notify({ variant: 'success', title: `Moved ${lead.name} to ${nextStatus}` });
    onRefresh();
  }

  async function confirmRemove() {
    if (!deleting) return;
    setBusyDelete(true);
    const res = await removeLead(deleting.id, demoMode);
    setBusyDelete(false);
    if (!res.ok) {
      notify({ variant: 'error', title: 'Delete failed', description: res.error });
      return;
    }
    notify({ variant: 'success', title: 'Lead deleted' });
    setDeleting(null);
    onRefresh();
  }

  function handleExportCsv() {
    const csv = leadsToCsv(filtered, properties);
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `nagpur-leads-${new Date().toISOString().slice(0, 10)}.csv`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
    notify({ variant: 'success', title: 'CSV exported', description: `${filtered.length} leads downloaded.` });
  }

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-[11px] font-bold uppercase tracking-[0.16em] text-brand-700">Client Pipeline</p>
          <h1 className="mt-1 font-serif text-3xl font-bold text-ink">Lead Inquiries</h1>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div className="inline-flex rounded-xl border border-hairline bg-white p-1">
            <button
              type="button"
              onClick={() => setViewMode('kanban')}
              className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold transition ${
                viewMode === 'kanban' ? 'bg-brand-600 text-white' : 'text-muted hover:text-ink'
              }`}
            >
              <Kanban className="h-3.5 w-3.5" /> Board
            </button>
            <button
              type="button"
              onClick={() => setViewMode('list')}
              className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold transition ${
                viewMode === 'list' ? 'bg-brand-600 text-white' : 'text-muted hover:text-ink'
              }`}
            >
              <List className="h-3.5 w-3.5" /> List
            </button>
          </div>

          <button
            type="button"
            disabled={filtered.length === 0}
            onClick={handleExportCsv}
            className="inline-flex items-center gap-1.5 rounded-xl border border-hairline bg-white px-3.5 py-2 text-xs font-semibold text-ink transition hover:bg-stonebg disabled:opacity-50"
          >
            <Download className="h-3.5 w-3.5" /> Export CSV
          </button>
        </div>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="relative w-full max-w-sm">
          <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted" />
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search client name, phone, or notes…"
            className="w-full rounded-xl border border-hairline bg-white py-2.5 pl-10 pr-4 text-sm text-ink outline-none focus:border-brand-500"
          />
        </div>

        {viewMode === 'list' && (
          <div className="inline-flex rounded-xl border border-hairline bg-white p-1">
            {(['all', 'new', 'contacted', 'closed'] as const).map((st) => (
              <button
                key={st}
                type="button"
                onClick={() => setStatusFilter(st)}
                className={`rounded-lg px-3 py-1.5 text-xs font-semibold capitalize transition ${
                  statusFilter === st ? 'bg-ink text-white' : 'text-muted hover:text-ink'
                }`}
              >
                {st}
              </button>
            ))}
          </div>
        )}
      </div>

      {filtered.length === 0 ? (
        <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-hairline bg-white py-16 text-center">
          <Users className="h-9 w-9 text-muted/50" />
          <h2 className="mt-3 font-serif text-2xl font-bold text-ink">No matching leads</h2>
          <p className="mt-1 text-sm text-muted">Visitor inquiries from your storefront and property pages appear here.</p>
        </div>
      ) : viewMode === 'kanban' ? (
        <div className="grid gap-4 lg:grid-cols-3">
          {STAGES.map((stage) => {
            const stageLeads = filtered.filter((l) => l.status === stage.key);
            return (
              <div key={stage.key} className="rounded-2xl border border-hairline bg-white p-4 shadow-soft">
                <div className="mb-3 flex items-center justify-between border-b border-hairline pb-3">
                  <span className={`rounded-full px-2.5 py-0.5 text-xs font-bold ${stage.badgeCls}`}>
                    {stage.label}
                  </span>
                  <span className="font-mono text-xs font-semibold text-muted tabular">{stageLeads.length}</span>
                </div>

                <div className="space-y-3">
                  {stageLeads.length === 0 ? (
                    <p className="py-6 text-center text-xs text-muted">No leads in this stage</p>
                  ) : (
                    stageLeads.map((lead) => (
                      <div key={lead.id} className="rounded-xl border border-hairline bg-canvas p-3.5">
                        <div className="flex items-start justify-between gap-2">
                          <div>
                            <p className="font-semibold text-ink">{lead.name}</p>
                            <p className="font-mono text-[11px] text-muted">{lead.phone}</p>
                          </div>
                          <button
                            type="button"
                            onClick={() => setDeleting(lead)}
                            className="rounded-lg p-1 text-muted hover:bg-red-50 hover:text-red-600"
                            aria-label={`Delete ${lead.name}`}
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        </div>

                        {propTitle(lead.property_id) && (
                          <p className="mt-1.5 text-[11px] font-semibold text-brand-700">
                            {propTitle(lead.property_id)}
                          </p>
                        )}
                        {lead.message && <p className="mt-1.5 line-clamp-2 text-xs text-muted">{lead.message}</p>}
                        <p className="mt-2 text-[10px] text-muted">{formatDate(lead.created_at)}</p>

                        <div className="mt-3 flex flex-wrap items-center justify-between gap-2 border-t border-hairline pt-2.5">
                          <a
                            href={`tel:${lead.phone}`}
                            className="inline-flex items-center gap-1 rounded-lg bg-brand-50 px-2.5 py-1 text-[11px] font-semibold text-brand-700 hover:bg-brand-100"
                          >
                            <Phone className="h-3 w-3" /> Call
                          </a>

                          <select
                            value={lead.status}
                            onChange={(e) => handleStatusChange(lead, e.target.value as LeadStatus)}
                            aria-label={`Stage for ${lead.name}`}
                            className="rounded-lg border border-hairline bg-white px-2 py-1 text-[11px] font-semibold text-ink outline-none"
                          >
                            <option value="new">New</option>
                            <option value="contacted">Contacted</option>
                            <option value="closed">Closed</option>
                          </select>
                        </div>
                      </div>
                    ))
                  )}
                </div>
              </div>
            );
          })}
        </div>
      ) : (
        <div className="overflow-hidden rounded-2xl border border-hairline bg-white shadow-soft">
          <div className="divide-y divide-hairline">
            {filtered.map((lead) => {
              const badgeCls = STAGES.find((s) => s.key === lead.status)?.badgeCls ?? 'bg-stonebg text-ink';
              return (
                <div
                  key={lead.id}
                  className="flex flex-col justify-between gap-4 p-4 transition hover:bg-canvas sm:flex-row sm:items-center"
                >
                  <div className="min-w-0">
                    <div className="flex items-center gap-2">
                      <p className="font-semibold text-ink">{lead.name}</p>
                      <span className={`rounded-full px-2 py-0.5 text-[10px] font-bold capitalize ${badgeCls}`}>
                        {lead.status}
                      </span>
                    </div>
                    <p className="mt-0.5 font-mono text-xs text-muted">
                      {lead.phone}
                      {lead.email ? ` · ${lead.email}` : ''}
                    </p>
                    {propTitle(lead.property_id) && (
                      <p className="mt-1 text-xs font-semibold text-brand-700">
                        Interested in: {propTitle(lead.property_id)}
                      </p>
                    )}
                    {lead.message && <p className="mt-1 text-xs text-muted">{lead.message}</p>}
                    <p className="mt-1 text-[11px] text-muted">{formatDate(lead.created_at)}</p>
                  </div>

                  <div className="flex shrink-0 items-center gap-2">
                    <a
                      href={`tel:${lead.phone}`}
                      className="inline-flex items-center gap-1.5 rounded-xl bg-brand-50 px-3 py-2 text-xs font-semibold text-brand-700 hover:bg-brand-100"
                    >
                      <Phone className="h-3.5 w-3.5" /> Call
                    </a>
                    <select
                      value={lead.status}
                      onChange={(e) => handleStatusChange(lead, e.target.value as LeadStatus)}
                      className="rounded-xl border border-hairline bg-canvas px-3 py-2 text-xs font-semibold text-ink"
                    >
                      <option value="new">New</option>
                      <option value="contacted">Contacted</option>
                      <option value="closed">Closed</option>
                    </select>
                    <button
                      type="button"
                      onClick={() => setDeleting(lead)}
                      className="rounded-xl bg-red-50 p-2 text-red-600 hover:bg-red-100"
                      aria-label={`Delete ${lead.name}`}
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      <ConfirmModal
        open={Boolean(deleting)}
        title="Delete Lead Inquiry?"
        description={`Remove inquiry from ${deleting?.name ?? 'this visitor'} permanently?`}
        confirmLabel="Delete Lead"
        destructive
        busy={busyDelete}
        onConfirm={confirmRemove}
        onCancel={() => setDeleting(null)}
      />
    </div>
  );
}
