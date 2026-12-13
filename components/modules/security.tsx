'use client';

import React, { useEffect, useState } from 'react';
import { useSearchParams } from 'next/navigation';
import { Check, Database, Download, Eye, KeyRound, Lock, ShieldCheck, ShieldAlert, Users } from 'lucide-react';
import { useDemo } from '@/lib/store';
import { cn, dateTime, nowIso, relative } from '@/lib/format';
import { Button, Card, DataTable, Field, Input, Modal, Notice, PageHeader, SearchInput, Segmented, StatTile, StatusPill, Tabs } from '@/components/ui';

type Tab = 'audit' | 'integrity' | 'users' | 'breakglass';

export function SecurityModule() {
  const { state, update, toast, log, role } = useDemo();
  const params = useSearchParams();
  const [tab, setTab] = useState<Tab>((params.get('tab') as Tab) ?? 'integrity');
  useEffect(() => { const t = params.get('tab') as Tab | null; if (t) setTab(t); }, [params]);
  const [q, setQ] = useState('');
  const [only, setOnly] = useState<'all' | 'sensitive'>('all');
  const [checking, setChecking] = useState(-1);
  const [bg, setBg] = useState(false);

  const audit = state.audit.filter((a) => (only === 'all' || a.sensitive) && (!q || `${a.user} ${a.action} ${a.record} ${a.detail}`.toLowerCase().includes(q.toLowerCase())));
  const checks = ['Ledger table digest matches stored digest', 'Posted vouchers: no update or delete since last check', 'Audit log hash chain unbroken', 'Member history: append-only, no gaps', 'Database backups restored to test server', 'Server clock synced (no back-dated entries)'];

  function runCheck() {
    setChecking(0);
    checks.forEach((_, i) => setTimeout(() => setChecking(i + 1), 420 * (i + 1)));
    setTimeout(() => {
      update((d) => { d.integrity.lastCheck = nowIso(); d.integrity.digests.unshift({ date: nowIso(), hash: `sha256:${Math.random().toString(16).slice(2, 18)}…${Math.random().toString(16).slice(2, 6)}`, ok: true }); });
      log('Ran integrity check', 'Ledger & audit tables', 'All checks passed');
      toast('Integrity check passed', 'Digest emailed to President and Secretary General', 'good');
      setTimeout(() => setChecking(-1), 900);
    }, 420 * (checks.length + 1));
  }

  return (
    <div>
      <PageHeader no={12} title="Security Centre" description="Who did what and when, for every record. Ledger tables are tamper-evident: a daily digest goes outside the system, so even a database administrator cannot change history unnoticed. Emergency access needs two people." />
      <div className="mb-4 grid grid-cols-2 gap-4 xl:grid-cols-4">
        <StatTile label="Last integrity check" value={relative(state.integrity.lastCheck)} hint={<span className="flex items-center gap-1 text-[var(--good-ink)]"><Check className="size-3.5" />All checks passed</span>} />
        <StatTile label="Audit entries (30 days)" value="18,412" hint={`${state.audit.filter((a) => a.sensitive).length} sensitive in view`} />
        <StatTile label="Users with 2-step sign-in" value="7 / 7" hint="Authenticator app code outside office network" />
        <StatTile label="Break-glass uses (year)" value="0" hint="Two-person emergency access" />
      </div>
      <Card>
        <Tabs className="px-3" value={tab} onChange={setTab} tabs={[{ value: 'integrity', label: 'Integrity' }, { value: 'audit', label: 'Audit log', count: state.audit.length }, { value: 'users', label: 'Users & roles', count: (state.records.users ?? []).length }, { value: 'breakglass', label: 'Emergency access' }]} />
        {tab === 'integrity' && (
          <div className="grid gap-5 p-5 lg:grid-cols-2">
            <div>
              <div className="mb-3 flex flex-wrap items-center justify-between gap-x-3 gap-y-1.5"><div className="text-[14px] font-semibold">Integrity checks</div><Button variant="primary" icon={<ShieldCheck className="size-4" />} disabled={checking >= 0} onClick={runCheck}>{checking >= 0 ? 'Checking…' : 'Run check now'}</Button></div>
              <ul className="space-y-2">
                {checks.map((c, i) => (
                  <li key={c} className="flex items-center gap-3 rounded-xl border border-[var(--line)] px-3 py-2.5 text-[13px]">
                    <span className={cn('grid size-6 place-items-center rounded-full', checking === -1 || checking > i ? 'bg-[var(--good-soft)] text-[var(--good)]' : checking === i ? 'bg-[var(--brand-soft)]' : 'bg-[#f0f0ee]')}>
                      {checking === -1 || checking > i ? <Check className="size-3.5" /> : checking === i ? <span className="size-3 animate-spin rounded-full border-2 border-[var(--brand-soft)] border-t-[var(--brand)]" /> : null}
                    </span>{c}
                  </li>
                ))}
              </ul>
            </div>
            <div>
              <div className="mb-3 text-[14px] font-semibold">Daily digests sent outside the system</div>
              <div className="overflow-hidden rounded-xl border border-[var(--line)]">
                {state.integrity.digests.slice(0, 8).map((d, i) => (
                  <div key={i} className="flex items-center gap-3 border-b border-[#f0f0ee] px-4 py-2.5 text-[12.5px] last:border-0">
                    <Database className="size-4 text-[var(--ink-3)]" />
                    <span className="w-36 text-[var(--ink-3)]">{dateTime(d.date)}</span>
                    <span className="flex-1 truncate font-mono text-[11.5px]">{d.hash}</span>
                    <StatusPill status={d.ok ? 'Verified' : 'Mismatch'} tone={d.ok ? 'good' : 'critical'} />
                  </div>
                ))}
              </div>
              <p className="mt-3 text-[12px] text-[var(--ink-3)]">Each night the database digest is emailed to the President and Secretary General and stored with the external auditor. If anyone changes past data, tomorrow’s check will not match.</p>
            </div>
          </div>
        )}
        {tab === 'audit' && (
          <>
            <div className="flex flex-wrap items-center gap-3 px-4 py-3">
              <SearchInput value={q} onChange={setQ} placeholder="User, action, record…" className="w-full max-w-[320px]" />
              <Segmented value={only} onChange={setOnly} options={[{ value: 'all', label: 'All' }, { value: 'sensitive', label: 'Sensitive only' }]} />
              <Button className="ml-auto" icon={<Download className="size-4" />} onClick={() => toast('Audit log exported', 'Signed CSV for the auditor', 'info')}>Export</Button>
            </div>
            <DataTable rows={audit} pageSize={15} dense columns={[
              { key: 'at', label: 'Time', sort: (r) => r.at, render: (r) => <span className="whitespace-nowrap">{dateTime(r.at)}</span> },
              { key: 'user', label: 'User' },
              { key: 'action', label: 'Action', render: (r) => <span className="flex items-center gap-1.5">{r.sensitive && <ShieldAlert className="size-3.5 text-[var(--serious)]" />}{r.action}</span> },
              { key: 'record', label: 'Record', render: (r) => <span className="font-mono text-[12px] whitespace-nowrap">{r.record}</span> },
              { key: 'detail', label: 'Detail', render: (r) => <span className="text-[12.5px] text-[var(--ink-2)]">{r.detail}</span> },
              { key: 'ip', label: 'IP', render: (r) => <span className="font-mono text-[11.5px] text-[var(--ink-3)]">{r.ip}</span> },
            ]} />
          </>
        )}
        {tab === 'users' && (
          <DataTable rows={state.records.users ?? []} columns={[
            { key: 'user', label: 'User', render: (r) => <span className="font-medium">{String(r.user)}</span> },
            { key: 'roles', label: 'Roles & limits' },
            { key: 'scope', label: 'Data scope' },
            { key: 'mfa', label: 'Second factor' },
            { key: 'lastLogin', label: 'Last login', render: (r) => relative(String(r.lastLogin)) },
            { key: 'status', label: 'Status', render: (r) => <StatusPill status={String(r.status)} /> },
            { key: 'act', label: '', align: 'right', render: (r) => <Button size="sm" variant="ghost" icon={<Eye className="size-3.5" />} onClick={() => toast(`Access review: ${r.user}`, 'Permissions report sent to Secretary General', 'info')}>Review</Button> },
          ]} />
        )}
        {tab === 'breakglass' && (
          <div className="grid gap-5 p-5 lg:grid-cols-2">
            <div className="space-y-3">
              <div className="text-[14px] font-semibold">Emergency (break-glass) access</div>
              <p className="text-[13px] text-[var(--ink-2)]">The database administrator password is split in two halves held by the President and the Secretary General in sealed envelopes. Using it needs both people, is recorded, and alerts the Executive Committee.</p>
              <Notice tone="warning" title="Every use is reported">An email and app alert go to all office bearers within one minute of use, and the next integrity check flags the session.</Notice>
              <Button variant="danger" icon={<KeyRound className="size-4" />} onClick={() => setBg(true)}>Simulate emergency access</Button>
            </div>
            <div className="rounded-xl border border-[var(--line)] p-4 text-[13px]">
              <div className="mb-2 flex items-center gap-2 font-semibold"><Users className="size-4" />Separation of duties</div>
              <ul className="list-disc space-y-1.5 pl-4 text-[var(--ink-2)]"><li>Vendor staff have no production access after go-live</li><li>Staff who post vouchers cannot approve them</li><li>Rights changes need two approvals and expire automatically</li><li>Auditor gets read-only access limited to the audit year</li></ul>
            </div>
          </div>
        )}
      </Card>
      {bg && <BreakGlass onClose={() => setBg(false)} role={role} />}
    </div>
  );
}

function BreakGlass({ onClose, role }: { onClose: () => void; role: string }) {
  const { toast, log } = useDemo();
  const [a, setA] = useState('');
  const [b, setB] = useState('');
  return (
    <Modal open onClose={onClose} title="Emergency access" subtitle="Both halves are required" footer={<><Button onClick={onClose}>Cancel</Button><Button variant="danger" disabled={a.length < 4 || b.length < 4} onClick={() => { log('Break-glass access opened', 'Database', `Requested by ${role}`, true); toast('Emergency session opened for 30 minutes', 'Office bearers alerted by SMS and email', 'critical'); onClose(); }}>Open session</Button></>}>
      <div className="space-y-3">
        <Field label="Half A — President"><Input type="password" value={a} onChange={(e) => setA(e.target.value)} placeholder="Demo: type anything" /></Field>
        <Field label="Half B — Secretary General"><Input type="password" value={b} onChange={(e) => setB(e.target.value)} placeholder="Demo: type anything" /></Field>
        <div className="flex items-center gap-2 text-[12px] text-[var(--ink-3)]"><Lock className="size-3.5" />Session is recorded end to end</div>
      </div>
    </Modal>
  );
}
