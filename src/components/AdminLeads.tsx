import { useState } from 'react';
import { Download, Kanban, List, Phone, Search, Trash2, Users } from 'lucide-react';
import { ConfirmDialog } from '@/components/ConfirmDialog';
import { deleteLead, updateLeadStatus } from '@/lib/api';
import { formatDate, leadsToCsv } from '@/lib/helpers';
import type { Lead, LeadStatus, Property, ToastMessage } from '@/types';

const STAGES: Array<{ key: LeadStatus; label: string; badgeCls: string }> = [
  { key: 'new', label: 'New Inquiries', badgeCls: 'bg-brass-100 text-brass-700' },
  { key: 'contacted', label: 'Contacted', badgeCls: 'bg-brand-50 text-brand-700' },
  { key: 'closed', label: 'Closed', badgeCls: 'bg-emerald-50 text-emerald-700' },
];

function getStageBadgeClass(status: LeadStatus): string {
  const match = STAGES.find((s) => s.key === status);
  return match ? match.badgeCls : 'bg-stonebg text-ink';
}

interface AdminLeadsProps {
  leads: Lead[];
  properties: Property[];
  demoMode: boolean;
  onRefresh: () => void;
  onNotify: (msg: ToastMessage) => void;
}

// Leads CRM tab supporting Kanban board, filterable list view, stage transitions, and CSV export
export function AdminLeads({ leads, properties, demoMode, onRefresh, onNotify }: AdminLeadsProps) {
  const [viewMode, setViewMode] = useState<'kanban' | 'list'>('kanban');
  const [statusFilter, setStatusFilter] = useState<'all' | LeadStatus>('all');
  const [search, setSearch] = useState('');
  const [deleting, setDeleting] = useState<Lead | null>(null);
  const [busyDelete, setBusyDelete] = useState(false);

  function getPropertyTitle(propertyId: string | null): string | null {
    if (!propertyId) return null;
    const match = properties.find((p) => p.id === propertyId);
    return match ? match.title : null;
  }

  // Filter leads by search text and (in List view) selected status pill
  const filteredLeads = leads.filter((lead) => {
    if (viewMode === 'list' && statusFilter !== 'all' && lead.status !== statusFilter) {
      return false;
    }
    const q = search.trim().toLowerCase();
    if (!q) return true;
    const text = `${lead.name} ${lead.phone} ${lead.email ?? ''} ${lead.message ?? ''}`.toLowerCase();
    return text.includes(q);
  });

  async function handleStatusChange(lead: Lead, nextStatus: LeadStatus) {
    if (lead.status === nextStatus) return;
    const res = await updateLeadStatus(lead.id, nextStatus, demoMode);
    if (!res.ok) {
      onNotify({ variant: 'error', title: 'Status update failed', description: res.error });
      return;
    }
    onNotify({ variant: 'success', title: `Moved ${lead.name} to ${nextStatus}` });
    onRefresh();
  }

  async function confirmRemove() {
    if (!deleting) return;
    setBusyDelete(true);
    const res = await deleteLead(deleting.id, demoMode);
    setBusyDelete(false);
    if (!res.ok) {
      onNotify({ variant: 'error', title: 'Delete failed', description: res.error });
      return;
    }
    onNotify({ variant: 'success', title: 'Lead deleted' });
    setDeleting(null);
    onRefresh();
  }

  function handleExportCsv() {
    const csv = leadsToCsv(filteredLeads, properties);
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `nagpur-leads-${new Date().toISOString().slice(0, 10)}.csv`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
    onNotify({ variant: 'success', title: 'CSV exported', description: `${filteredLeads.length} leads downloaded.` });
  }

  // Decide clearly between empty state, Kanban board, or List table (avoid nested ternary in JSX)
  let leadsContent = null;
  if (filteredLeads.length === 0) {
    leadsContent = (
      <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-hairline bg-white py-16 text-center">
        <Users className="h-9 w-9 text-muted/50" />
        <h2 className="mt-3 font-serif text-2xl font-bold text-ink">No matching leads</h2>
        <p className="mt-1 text-sm text-muted">Visitor inquiries from your storefront and property pages appear here.</p>
      </div>
    );
  } else if (viewMode === 'kanban') {
    leadsContent = (
      <div className="grid gap-4 lg:grid-cols-3">
        {STAGES.map((stage) => {
          const stageLeads = filteredLeads.filter((l) => l.status === stage.key);
          return (
            <div key={stage.key} className="rounded-2xl border border-hairline bg-white p-4 shadow-soft">
              <div className="mb-3 flex items-center justify-between border-b border-hairline pb-3">
                <span className={`rounded-full px-2.5 py-0.5 text-xs font-bold ${stage.badgeCls}`}>{stage.label}</span>
                <span className="font-mono text-xs font-semibold text-muted tabular">{stageLeads.length}</span>
              </div>

              <div className="space-y-3">
                {stageLeads.length === 0 ? (
                  <p className="py-6 text-center text-xs text-muted">No leads in this stage</p>
                ) : (
                  stageLeads.map((lead) => {
                    const propertyName = getPropertyTitle(lead.property_id);
                    return (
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

                        {propertyName && <p className="mt-1.5 text-[11px] font-semibold text-brand-700">{propertyName}</p>}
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
                    );
                  })
                )}
              </div>
            </div>
          );
        })}
      </div>
    );
  } else {
    leadsContent = (
      <div className="overflow-hidden rounded-2xl border border-hairline bg-white shadow-soft">
        <div className="divide-y divide-hairline">
          {filteredLeads.map((lead) => {
            const propertyName = getPropertyTitle(lead.property_id);
            return (
              <div
                key={lead.id}
                className="flex flex-col justify-between gap-4 p-4 transition hover:bg-canvas sm:flex-row sm:items-center"
              >
                <div className="min-w-0">
                  <div className="flex items-center gap-2">
                    <p className="font-semibold text-ink">{lead.name}</p>
                    <span className={`rounded-full px-2 py-0.5 text-[10px] font-bold capitalize ${getStageBadgeClass(lead.status)}`}>
                      {lead.status}
                    </span>
                  </div>
                  <p className="mt-0.5 font-mono text-xs text-muted">
                    {lead.phone}
                    {lead.email ? ` · ${lead.email}` : ''}
                  </p>
                  {propertyName && <p className="mt-1 text-xs font-semibold text-brand-700">Interested in: {propertyName}</p>}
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
    );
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
            disabled={filteredLeads.length === 0}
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

      {leadsContent}

      <ConfirmDialog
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
