'use client';

import React, { useMemo, useState } from 'react';
import { Download, Plus, Printer } from 'lucide-react';
import { useDemo } from '@/lib/store';
import type { DemoState, GenericRecord } from '@/lib/types';
import { cn, date, dateTime, nowIso, num, pkr } from '@/lib/format';
import { Button, Card, Column, DataTable, Drawer, Field, Input, KV, Modal, PageHeader, SearchInput, Segmented, Select, StatTile, StatusPill, Tabs, Textarea, Timeline } from '@/components/ui';

export type ColType = 'text' | 'date' | 'datetime' | 'money' | 'number' | 'percent' | 'status' | 'mono' | 'strong';
export interface GCol { key: string; label: string; type?: ColType; align?: 'left' | 'right'; render?: (row: GenericRecord) => React.ReactNode; hideInTable?: boolean }
export interface GField { key: string; label: string; type?: 'text' | 'number' | 'date' | 'datetime' | 'select' | 'textarea'; options?: string[]; required?: boolean; hint?: string; full?: boolean }
export interface GAction { label: string; when: (row: GenericRecord) => boolean; apply: (row: GenericRecord, state: DemoState) => Partial<GenericRecord>; toast: (row: GenericRecord) => string; variant?: 'primary' | 'secondary' | 'danger' }
export interface GView {
  key: string;
  label: string;
  recordKey: string;
  entity: string;
  titleKey: string;
  subtitle?: (row: GenericRecord) => string;
  columns: GCol[];
  statusKey?: string;
  search: (row: GenericRecord) => string;
  create?: { label: string; fields: GField[]; defaults: (rows: GenericRecord[], state: DemoState) => Partial<GenericRecord>; toast: (row: GenericRecord) => string };
  actions?: GAction[];
  detail?: (row: GenericRecord, state: DemoState) => React.ReactNode;
  rowTone?: (row: GenericRecord) => string | undefined;
}
export interface GConfig {
  no: number;
  title: string;
  description: string;
  kpis: (state: DemoState) => { label: string; value: React.ReactNode; hint?: React.ReactNode; delta?: string; deltaGood?: boolean }[];
  top?: (state: DemoState) => React.ReactNode;
  views: GView[];
  headerActions?: React.ReactNode;
}

export function formatCell(type: ColType | undefined, v: unknown) {
  if (v === undefined || v === null || v === '') return <span className="text-[var(--ink-3)]">—</span>;
  switch (type) {
    case 'date': return date(String(v));
    case 'datetime': return dateTime(String(v));
    case 'money': return <span className="tnum">{pkr(Number(v))}</span>;
    case 'number': return <span className="tnum">{num(Number(v))}</span>;
    case 'percent': return <span className="tnum">{Number(v)}%</span>;
    case 'status': return <StatusPill status={String(v)} />;
    case 'mono': return <span className="font-mono text-[12px] whitespace-nowrap text-[var(--ink-2)]">{String(v)}</span>;
    case 'strong': return <span className="font-medium">{String(v)}</span>;
    default: return Array.isArray(v) ? v.join(', ') : String(v);
  }
}

export function GenericModule({ config }: { config: GConfig }) {
  const { state, update, toast, log } = useDemo();
  const [viewKey, setViewKey] = useState(config.views[0].key);
  const view = config.views.find((v) => v.key === viewKey) ?? config.views[0];
  const rows = state.records[view.recordKey] ?? [];
  const [query, setQuery] = useState('');
  const [status, setStatus] = useState('All');
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [creating, setCreating] = useState(false);
  const selected = rows.find((r) => r.id === selectedId) ?? null;

  const statuses = useMemo(() => {
    if (!view.statusKey) return [];
    const counts: Record<string, number> = {};
    rows.forEach((r) => { const s = String(r[view.statusKey!]); counts[s] = (counts[s] ?? 0) + 1; });
    return Object.entries(counts);
  }, [rows, view.statusKey]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return rows.filter((r) => (status === 'All' || String(r[view.statusKey ?? '']) === status) && (!q || view.search(r).toLowerCase().includes(q)));
  }, [rows, query, status, view]);

  const columns: Column<GenericRecord>[] = view.columns.filter((c) => !c.hideInTable).map((c) => ({
    key: c.key, label: c.label, align: c.align ?? (['money', 'number', 'percent'].includes(c.type ?? '') ? 'right' : 'left'),
    render: (row) => (c.render ? c.render(row) : formatCell(c.type, row[c.key])),
    sort: (row) => { const v = row[c.key]; return typeof v === 'number' ? v : String(v ?? ''); },
  }));

  function runAction(a: GAction, row: GenericRecord) {
    const patch = a.apply(row, state);
    const msg = a.toast({ ...row, ...patch });
    update((d) => {
      const target = d.records[view.recordKey].find((r) => r.id === row.id);
      if (target) {
        Object.assign(target, patch);
        target._log = [...((target._log as string[]) ?? []), `${nowIso()}|${a.label}`];
      }
    });
    log(a.label, String(row[view.titleKey]), msg);
    toast(msg, `${view.entity} updated`, 'good');
  }

  return (
    <div>
      <PageHeader no={config.no} title={config.title} description={config.description}
        actions={<>
          {config.headerActions}
          <Button icon={<Download className="size-4" />} onClick={() => toast('Export ready', `${filtered.length} ${view.label.toLowerCase()} exported to Excel`, 'info')}>Export</Button>
          {view.create && <Button variant="primary" icon={<Plus className="size-4" />} onClick={() => setCreating(true)}>{view.create.label}</Button>}
        </>} />

      <div className="mb-4 grid grid-cols-2 gap-4 xl:grid-cols-4">
        {config.kpis(state).map((k) => <StatTile key={k.label} {...k} />)}
      </div>

      {config.top?.(state)}

      <Card>
        {config.views.length > 1 && <Tabs className="px-3" value={viewKey} onChange={(v) => { setViewKey(v); setStatus('All'); setQuery(''); }} tabs={config.views.map((v) => ({ value: v.key, label: v.label, count: (state.records[v.recordKey] ?? []).length }))} />}
        <div className="flex flex-wrap items-center gap-3 px-4 py-3">
          <SearchInput value={query} onChange={setQuery} placeholder={`Search ${view.label.toLowerCase()}…`} className="w-full max-w-[320px]" />
          {statuses.length > 1 && (
            <Segmented value={status} onChange={setStatus} options={[{ value: 'All', label: 'All', count: rows.length }, ...statuses.map(([s, c]) => ({ value: s, label: s, count: c }))]} />
          )}
          <span className="ml-auto text-[12px] text-[var(--ink-3)] tnum">{filtered.length} {view.label.toLowerCase()}</span>
        </div>
        <DataTable rows={filtered} columns={columns} onRowClick={(r) => setSelectedId(r.id)} selectedId={selectedId ?? undefined} />
      </Card>

      {selected && (
        <Drawer open onClose={() => setSelectedId(null)} title={String(selected[view.titleKey])} subtitle={view.subtitle?.(selected) ?? view.entity}
          badge={view.statusKey ? <StatusPill status={String(selected[view.statusKey])} /> : undefined}
          footer={<>
            <Button icon={<Printer className="size-4" />} onClick={() => toast('Sent to printer', `${view.entity} printed with QR reference`, 'info')}>Print</Button>
            {(view.actions ?? []).filter((a) => a.when(selected)).map((a) => (
              <Button key={a.label} variant={a.variant ?? 'secondary'} onClick={() => runAction(a, selected)}>{a.label}</Button>
            ))}
          </>}>
          {view.detail && <div className="mb-5">{view.detail(selected, state)}</div>}
          <KV items={view.columns.map((c) => [c.label, c.render ? c.render(selected) : formatCell(c.type, selected[c.key])])} />
          <div className="mt-6">
            <div className="mb-3 text-[12px] font-semibold tracking-[0.06em] text-[var(--ink-3)] uppercase">History</div>
            <Timeline items={[
              ...(((selected._log as string[]) ?? []).slice().reverse().map((l) => { const [at, text] = l.split('|'); return { at: dateTime(at), title: text, detail: 'Recorded in the audit log', tone: 'good' as const }; })),
              { at: 'Created', title: `${view.entity} record created`, detail: 'Server timestamp · cannot be edited or deleted' },
            ]} />
          </div>
        </Drawer>
      )}

      {creating && view.create && (
        <CreateDialog view={view} onClose={() => setCreating(false)} onSave={(values) => {
          const base = view.create!.defaults(rows, state);
          const id = `${view.recordKey}-${Date.now()}`;
          const record: GenericRecord = { id, ...base, ...values, _log: [`${nowIso()}|Created`] };
          update((d) => { d.records[view.recordKey] = [record, ...(d.records[view.recordKey] ?? [])]; });
          log(`Created ${view.entity.toLowerCase()}`, String(record[view.titleKey]));
          toast(view.create!.toast(record), 'Saved with server timestamp and your user ID', 'good');
          setCreating(false);
          setSelectedId(id);
        }} />
      )}
    </div>
  );
}

function CreateDialog({ view, onClose, onSave }: { view: GView; onClose: () => void; onSave: (v: Record<string, string | number>) => void }) {
  const [values, setValues] = useState<Record<string, string | number>>(() => Object.fromEntries(view.create!.fields.map((f) => [f.key, f.type === 'select' ? f.options?.[0] ?? '' : f.type === 'number' ? 0 : ''])));
  const missing = view.create!.fields.filter((f) => f.required && !values[f.key]);
  return (
    <Modal open onClose={onClose} title={view.create!.label} subtitle={`New ${view.entity.toLowerCase()} · fields marked * are required`} width={620}
      footer={<><Button onClick={onClose}>Cancel</Button><Button variant="primary" disabled={missing.length > 0} onClick={() => onSave(Object.fromEntries(Object.entries(values).map(([k, v]) => {
        const f = view.create!.fields.find((x) => x.key === k);
        if (f?.type === 'date' || f?.type === 'datetime') return [k, v ? new Date(String(v)).toISOString() : ''];
        return [k, v];
      })))}>Save</Button></>}>
      <div className="grid grid-cols-2 gap-4">
        {view.create!.fields.map((f) => (
          <Field key={f.key} label={`${f.label}${f.required ? ' *' : ''}`} hint={f.hint} className={cn(f.full || f.type === 'textarea' ? 'col-span-2' : '')}>
            {f.type === 'select' ? <Select value={String(values[f.key])} onChange={(e) => setValues({ ...values, [f.key]: e.target.value })} options={f.options ?? []} />
              : f.type === 'textarea' ? <Textarea value={String(values[f.key])} onChange={(e) => setValues({ ...values, [f.key]: e.target.value })} />
                : <Input type={f.type === 'number' ? 'number' : f.type === 'date' ? 'date' : f.type === 'datetime' ? 'datetime-local' : 'text'} value={String(values[f.key])} onChange={(e) => setValues({ ...values, [f.key]: f.type === 'number' ? Number(e.target.value) : e.target.value })} />}
          </Field>
        ))}
      </div>
    </Modal>
  );
}
