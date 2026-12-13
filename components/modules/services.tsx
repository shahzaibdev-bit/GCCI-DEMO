'use client';

import { Emblem, Logo } from '@/components/brand';
import React, { useEffect, useMemo, useState } from 'react';
import { useSearchParams } from 'next/navigation';
import { Check, FilePlus2, Printer, X, AlertTriangle } from 'lucide-react';
import { useDemo } from '@/lib/store';
import { memberDue, repOf } from '@/lib/actions';
import type { ServiceRequest } from '@/lib/types';
import { cn, date, dateTime, daysBetween, nowIso, pkr } from '@/lib/format';
import { Button, Card, DataTable, Drawer, Field, Input, Modal, Notice, PageHeader, QrCode, SearchInput, Segmented, Select, StatTile, StatusPill, Stepper, Textarea } from '@/components/ui';

const FLOW = ['Submitted', 'Payment pending', 'Under review', 'Approved', 'Issued'] as const;
const FEES: Record<ServiceRequest['type'], number> = { 'Visa recommendation letter': 7000, 'Certificate of Origin': 200, 'Document attestation': 2000, 'Membership verification letter': 1000, 'Recommendation letter': 4000, 'Invitation letter': 6000, 'To whom it may concern letter': 4000 };
const PREFIX: Record<ServiceRequest['type'], string> = { 'Visa recommendation letter': 'VL', 'Certificate of Origin': 'CO', 'Document attestation': 'AT', 'Membership verification letter': 'MV', 'Recommendation letter': 'RL', 'Invitation letter': 'IL', 'To whom it may concern letter': 'TW' };

export function ServicesModule() {
  const { state, update, toast, log, user, role } = useDemo();
  const params = useSearchParams();
  const [filter, setFilter] = useState<'open' | 'Issued' | 'all'>('open');
  const [type, setType] = useState('All services');
  const [q, setQ] = useState('');
  const [sel, setSel] = useState<string | null>(params.get('id'));
  const [creating, setCreating] = useState(false);
  useEffect(() => { if (params.get('id')) setSel(params.get('id')); }, [params]);

  const memberById = useMemo(() => Object.fromEntries(state.members.map((m) => [m.id, m])), [state.members]);
  const rows = state.services
    .filter((s) => filter === 'all' || (filter === 'open' ? !['Issued', 'Rejected', 'Cancelled'].includes(s.status) : s.status === 'Issued'))
    .filter((s) => type === 'All services' || s.type === type)
    .filter((s) => !q || `${s.no} ${s.serial ?? ''} ${memberById[s.memberId]?.firm} ${s.country} ${(s.travellers ?? []).join(' ')}`.toLowerCase().includes(q.toLowerCase()))
    .sort((a, b) => b.submitted.localeCompare(a.submitted));
  const selected = state.services.find((s) => s.id === sel) ?? null;

  function advance(s: ServiceRequest, to: ServiceRequest['status'], text: string) {
    const serial = to === 'Issued' ? `${PREFIX[s.type]}/2026/${String(state.services.filter((x) => x.serial?.startsWith(PREFIX[s.type])).length + 500).padStart(4, '0')}` : undefined;
    update((d) => {
      const t = d.services.find((x) => x.id === s.id)!;
      t.status = to;
      if (serial) t.serial = serial;
      if (to === 'Payment pending' || to === 'Under review') t.checks = t.checks.map((c) => (c.label.startsWith('Fee') ? { ...c, ok: to === 'Under review' } : c));
      t.trail.push({ at: nowIso(), by: `${user.name} (${role})`, text });
      if (to === 'Issued') d.members.find((m) => m.id === s.memberId)?.history.unshift({ id: `h-${Date.now()}`, date: nowIso(), area: 'Services', text: `${s.type} issued${s.country ? ` for ${s.country}` : ''}`, ref: serial });
    });
    log(text, s.no, serial ?? '');
    toast(to === 'Issued' ? `${s.type} issued` : text, to === 'Issued' ? `Serial ${serial} · PDF with QR sent to member portal and email` : s.no, to === 'Rejected' ? 'warning' : 'good');
  }

  const open = state.services.filter((s) => !['Issued', 'Rejected', 'Cancelled'].includes(s.status));

  return (
    <div>
      <PageHeader no={4} title="Member Services" description="Visa recommendation letters, certificates of origin, attestation and verification letters. Members apply in the portal; the system checks dues, CNIC and documents before an officer reviews, then issues a numbered document with a QR code."
        actions={<Button variant="primary" icon={<FilePlus2 className="size-4" />} onClick={() => setCreating(true)}>New request</Button>} />
      <div className="mb-4 grid grid-cols-2 gap-4 xl:grid-cols-4">
        <StatTile label="Open requests" value={open.length} hint={`${open.filter((s) => s.status === 'Under review').length} waiting for officer review`} />
        <StatTile label="Issued this year" value={state.services.filter((s) => s.status === 'Issued').length + 1180} delta="+11%" />
        <StatTile label="Average turnaround" value="1.8 days" delta="-0.6 d" deltaGood={false} hint="Submission to issue" />
        <StatTile label="Fee income (FY)" value={pkr(2140000, { compact: true })} />
      </div>
      <Card>
        <div className="flex flex-wrap items-center gap-3 px-4 py-3">
          <SearchInput value={q} onChange={setQ} placeholder="Request no., serial, member, traveller…" className="w-full max-w-[320px]" />
          <Segmented value={filter} onChange={setFilter} options={[{ value: 'open', label: 'Open', count: open.length }, { value: 'Issued', label: 'Issued' }, { value: 'all', label: 'All' }]} />
          <Select className="w-[230px]" value={type} onChange={(e) => setType(e.target.value)} options={['All services', ...Object.keys(FEES)]} />
        </div>
        <DataTable rows={rows} onRowClick={(r) => setSel(r.id)} selectedId={sel ?? undefined} columns={[
          { key: 'no', label: 'Request', render: (r) => <span className="font-mono text-[12px] whitespace-nowrap">{r.no}</span> },
          { key: 'type', label: 'Service', render: (r) => <span className="font-medium">{r.type}</span> },
          { key: 'member', label: 'Member', render: (r) => memberById[r.memberId]?.firm },
          { key: 'country', label: 'Country / detail', render: (r) => r.country || r.detail },
          { key: 'submitted', label: 'Submitted', sort: (r) => r.submitted, render: (r) => date(r.submitted) },
          { key: 'checks', label: 'Checks', render: (r) => { const bad = r.checks.filter((c) => !c.ok).length; return bad ? <span className="flex items-center gap-1 text-[12px] text-[var(--warning-ink)]"><AlertTriangle className="size-3.5" />{bad} open</span> : <span className="flex items-center gap-1 text-[12px] text-[var(--good-ink)]"><Check className="size-3.5" />All passed</span>; } },
          { key: 'status', label: 'Status', render: (r) => <StatusPill status={r.status} /> },
        ]} />
      </Card>

      {selected && (() => {
        const m = memberById[selected.memberId];
        const idx = FLOW.indexOf(selected.status as (typeof FLOW)[number]);
        const due = memberDue(state, m.id);
        return (
          <Drawer open onClose={() => setSel(null)} width={620} title={selected.type} subtitle={`${selected.no} · ${m.firm}`} badge={<StatusPill status={selected.status} />}
            footer={<>
              {selected.status !== 'Issued' && selected.status !== 'Rejected' && <Button variant="danger" icon={<X className="size-4" />} onClick={() => advance(selected, 'Rejected', 'Rejected request')}>Reject</Button>}
              {selected.status === 'Submitted' && <Button variant="primary" onClick={() => advance(selected, 'Payment pending', 'Fee invoice raised')}>Raise fee invoice</Button>}
              {selected.status === 'Payment pending' && <Button variant="primary" onClick={() => advance(selected, 'Under review', 'Fee received via 1Bill')}>Mark fee received</Button>}
              {selected.status === 'Under review' && <Button variant="primary" disabled={selected.checks.some((c) => !c.ok && !c.label.startsWith('Fee'))} onClick={() => advance(selected, 'Approved', 'Approved by officer')}>Approve</Button>}
              {selected.status === 'Approved' && <Button variant="primary" icon={<Printer className="size-4" />} onClick={() => advance(selected, 'Issued', 'Issued with serial and QR')}>Issue & sign</Button>}
              {selected.status === 'Issued' && <Button icon={<Printer className="size-4" />} onClick={() => toast('Reprint logged', 'Reprints are recorded against the same serial', 'info')}>Reprint</Button>}
            </>}>
            {idx >= 0 && <div className="mb-4"><Stepper steps={[...FLOW]} current={idx} /></div>}
            <div className="mb-4 grid grid-cols-2 gap-3 text-[13px]">
              <div><div className="text-[11.5px] text-[var(--ink-3)]">Member</div><div className="font-medium">{m.firm}</div><div className="font-mono text-[11.5px] text-[var(--ink-3)]">{m.no}</div></div>
              <div><div className="text-[11.5px] text-[var(--ink-3)]">Fee</div><div className="font-medium">{pkr(selected.fee)}</div></div>
              <div><div className="text-[11.5px] text-[var(--ink-3)]">Country</div><div className="font-medium">{selected.country || '—'}</div></div>
              <div><div className="text-[11.5px] text-[var(--ink-3)]">Submitted</div><div className="font-medium">{dateTime(selected.submitted)}</div></div>
              {selected.travellers && <div className="col-span-2"><div className="text-[11.5px] text-[var(--ink-3)]">Travellers</div><div className="font-medium">{selected.travellers.join(', ')}</div></div>}
              <div className="col-span-2"><div className="text-[11.5px] text-[var(--ink-3)]">Purpose</div><div>{selected.detail}</div></div>
            </div>
            <div className="mb-4 rounded-xl border border-[var(--line)] p-3">
              <div className="mb-2 text-[12px] font-semibold tracking-[0.05em] text-[var(--ink-3)] uppercase">Automatic checks</div>
              <ul className="space-y-1.5 text-[13px]">
                {selected.checks.map((c) => <li key={c.label} className="flex items-center gap-2">{c.ok ? <Check className="size-4 text-[var(--good)]" /> : <AlertTriangle className="size-4 text-[#d99a00]" />}<span className={c.ok ? '' : 'text-[var(--warning-ink)]'}>{c.label}</span></li>)}
              </ul>
              {due > 0 && <div className="mt-2 text-[12px] text-[var(--critical-ink)]">Member has {pkr(due)} outstanding.</div>}
            </div>
            {selected.type === 'Visa recommendation letter' && (
              <div className="mb-4 rounded-xl border border-[var(--line)] bg-[#fffefb] p-5 text-[12.5px] leading-relaxed">
                <div className="flex items-start justify-between">
                  <div><Logo className="w-[210px]" /><div className="mt-2 font-mono text-[11px] text-[var(--ink-3)]">Ref: {selected.serial ?? 'VL/2026/—— (allotted on issue)'} · {date(nowIso())}</div></div>
                  <QrCode value={selected.serial ?? selected.no} size={58} />
                </div>
                <p className="mt-3">The Visa Officer,<br />Embassy of {selected.country || '—'}, Islamabad</p>
                <p className="mt-2"><b>Subject: Recommendation for business visa</b></p>
                <p className="mt-2">This is to certify that <b>{repOf(m).name}</b> of <b>{m.firm}</b> ({m.no}) is a member in good standing of this Chamber. {selected.travellers && selected.travellers.length > 1 ? `The delegation of ${selected.travellers.length} persons` : 'He/She'} intends to visit {selected.country} for business meetings. Kindly grant the visa. The Chamber does not accept financial liability.</p>
                <p className="mt-4 text-right">Secretary General</p>
              </div>
            )}
            <div className="text-[12px] font-semibold tracking-[0.05em] text-[var(--ink-3)] uppercase">Trail</div>
            <ol className="mt-2 space-y-2 text-[12.5px]">
              {selected.trail.slice().reverse().map((t, i) => <li key={i} className="flex gap-3"><span className="w-32 shrink-0 text-[var(--ink-3)]">{dateTime(t.at)}</span><span>{t.text} <span className="text-[var(--ink-3)]">— {t.by}</span></span></li>)}
            </ol>
          </Drawer>
        );
      })()}

      {creating && <NewRequest onClose={() => setCreating(false)} onCreated={(id) => { setCreating(false); setSel(id); }} />}
    </div>
  );
}

function NewRequest({ onClose, onCreated }: { onClose: () => void; onCreated: (id: string) => void }) {
  const { state, update, toast, log, user, role } = useDemo();
  const [memberId, setMemberId] = useState(state.members.find((m) => m.status === 'Active')!.id);
  const [type, setType] = useState<ServiceRequest['type']>('Visa recommendation letter');
  const [country, setCountry] = useState('Saudi Arabia');
  const [travellers, setTravellers] = useState('');
  const [detail, setDetail] = useState('Business meetings with distributors');
  const m = state.members.find((x) => x.id === memberId)!;
  const rep = repOf(m);
  const due = memberDue(state, m.id);
  const checks = [
    { label: due > 0 ? `Dues outstanding (${pkr(due)})` : 'Membership dues clear', ok: due === 0 },
    { label: m.status === 'Active' ? 'Membership active' : `Membership ${m.status.toLowerCase()}`, ok: m.status === 'Active' },
    { label: daysBetween(rep.cnicExpiry) < 0 ? 'Representative CNIC expired' : 'Representative CNIC valid', ok: daysBetween(rep.cnicExpiry) >= 0 },
    { label: 'Fee paid', ok: false },
  ];
  const blocked = checks.slice(0, 3).some((c) => !c.ok);
  return (
    <Modal open onClose={onClose} width={640} title="New service request" subtitle="Counter entry — members can also apply in the portal"
      footer={<><Button onClick={onClose}>Cancel</Button><Button variant="primary" disabled={blocked} onClick={() => {
        const id = `sv-${Date.now()}`;
        const no = `SR-2026-${String(state.services.length + 700).padStart(5, '0')}`;
        update((d) => { d.services.unshift({ id, no, type, memberId, detail, country, travellers: travellers ? travellers.split(',').map((t) => t.trim()) : type === 'Visa recommendation letter' ? [rep.name] : undefined, fee: FEES[type], submitted: nowIso(), status: 'Submitted', checks, trail: [{ at: nowIso(), by: `${user.name} (${role})`, text: 'Request entered at counter' }] }); });
        log('Created service request', no, type);
        toast('Request created', `${no} · member notified in the portal`, 'good');
        onCreated(id);
      }}>Create request</Button></>}>
      <div className="grid grid-cols-2 gap-4">
        <Field label="Member" className="col-span-2"><Select value={memberId} onChange={(e) => setMemberId(e.target.value)} options={state.members.filter((x) => x.status !== 'Applied' && x.status !== 'Cancelled').slice(0, 60).map((x) => ({ value: x.id, label: `${x.firm} — ${x.no} (${x.status})` }))} /></Field>
        <Field label="Service"><Select value={type} onChange={(e) => setType(e.target.value as ServiceRequest['type'])} options={Object.keys(FEES)} /></Field>
        <Field label="Fee"><Input value={pkr(FEES[type])} disabled /></Field>
        <Field label="Country"><Input value={country} onChange={(e) => setCountry(e.target.value)} /></Field>
        <Field label="Travellers (comma separated)"><Input value={travellers} onChange={(e) => setTravellers(e.target.value)} placeholder={rep.name} /></Field>
        <Field label="Purpose / detail" className="col-span-2"><Textarea value={detail} onChange={(e) => setDetail(e.target.value)} /></Field>
      </div>
      <div className={cn('mt-4 rounded-xl p-3', blocked ? 'bg-[var(--critical-soft)]' : 'bg-[var(--surface-2)] ring-1 ring-[var(--line)]')}>
        <div className="mb-1.5 text-[12px] font-semibold">Eligibility check</div>
        <ul className="grid grid-cols-2 gap-1 text-[12.5px]">{checks.slice(0, 3).map((c) => <li key={c.label} className="flex items-center gap-1.5">{c.ok ? <Check className="size-3.5 text-[var(--good)]" /> : <X className="size-3.5 text-[var(--critical)]" />}{c.label}</li>)}</ul>
        {blocked && <div className="mt-2 text-[12px] text-[var(--critical-ink)]">The request is blocked until this is resolved.</div>}
      </div>
    </Modal>
  );
}

export { Notice };
