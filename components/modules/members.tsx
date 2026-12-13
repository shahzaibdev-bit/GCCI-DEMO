'use client';

import React, { useEffect, useMemo, useState } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { BadgeCheck, Bell, Check, Download, FileCheck2, FileText, Plus, ShieldAlert, Upload, UserPlus, X } from 'lucide-react';
import { useDemo } from '@/lib/store';
import { SECTORS } from '@/lib/seed';
import { repOf } from '@/lib/actions';
import type { Member, MemberClass } from '@/lib/types';
import { cn, date, daysBetween, maskCnic, nowIso, num, pkr } from '@/lib/format';
import { Avatar, Button, Card, Column, DataTable, Field, Input, Loader, Modal, Notice, PageHeader, SearchInput, Segmented, Select, StatTile, StatusPill, Stepper, Tabs, Tag, Textarea } from '@/components/ui';

type Tab = 'register' | 'applications' | 'documents' | 'expiry';

export function MembersModule() {
  const { state, update, toast, log, user, role } = useDemo();
  const router = useRouter();
  const params = useSearchParams();
  const [tab, setTab] = useState<Tab>((params.get('tab') as Tab) ?? 'register');
  const [query, setQuery] = useState('');
  const [cls, setCls] = useState<'All' | MemberClass>('All');
  const [status, setStatus] = useState('All statuses');
  const [sector, setSector] = useState('All sectors');
  const [wizard, setWizard] = useState(params.get('new') === '1');
  const [rejecting, setRejecting] = useState<{ memberId: string; docId: string } | null>(null);

  useEffect(() => { const t = params.get('tab') as Tab | null; if (t) setTab(t); if (params.get('new') === '1') setWizard(true); }, [params]);

  const m = state.members;
  const applications = m.filter((x) => x.status === 'Applied');
  const pendingDocs = m.flatMap((x) => x.documents.filter((d) => d.status === 'Pending review').map((d) => ({ ...d, id: `${x.id}|${d.id}`, member: x })));
  const expiring = m.filter((x) => x.status !== 'Cancelled').flatMap((x) => x.people.filter((p) => daysBetween(p.cnicExpiry) <= 60).map((p) => ({ id: `${x.id}|${p.id}`, member: x, person: p, days: daysBetween(p.cnicExpiry) })));

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return m.filter((x) => x.status !== 'Applied')
      .filter((x) => cls === 'All' || x.cls === cls)
      .filter((x) => status === 'All statuses' || x.status === status)
      .filter((x) => sector === 'All sectors' || x.sector === sector)
      .filter((x) => !q || `${x.firm} ${x.no} ${x.ntn} ${x.people.map((p) => p.name + ' ' + p.cnic).join(' ')} ${x.sector}`.toLowerCase().includes(q));
  }, [m, query, cls, status, sector]);

  const cols: Column<Member>[] = [
    { key: 'firm', label: 'Member firm', sort: (r) => r.firm, render: (r) => (
      <div className="flex items-center gap-3"><Avatar name={r.firm} size={30} /><div className="min-w-0"><div className="truncate font-medium">{r.firm}</div><div className="font-mono text-[11.5px] text-[var(--ink-3)]">{r.no}</div></div></div>
    ) },
    { key: 'cls', label: 'Class', sort: (r) => r.cls, render: (r) => <Tag>{r.cls}</Tag> },
    { key: 'sector', label: 'Sector', sort: (r) => r.sector },
    { key: 'rep', label: 'Representative', render: (r) => { const p = repOf(r); return <div><div>{p.name}</div><div className="text-[11.5px] text-[var(--ink-3)]">{p.role}{p.gender === 'Female' ? ' · Woman' : ''}</div></div>; } },
    { key: 'joined', label: 'Member since', sort: (r) => r.joined, render: (r) => new Date(r.joined).getFullYear() },
    { key: 'expiry', label: 'Valid till', sort: (r) => r.expiry, render: (r) => date(r.expiry) },
    { key: 'status', label: 'Status', sort: (r) => r.status, render: (r) => <StatusPill status={r.status} /> },
  ];

  function approveApplication(x: Member) {
    const year = 2026;
    const prefix = x.cls === 'Corporate' ? 'C' : 'A';
    const seq = Math.max(...m.map((y) => Number(y.no.split('/').pop()) || 0)) + 1;
    const no = `GCCI/${prefix}/${year}/${String(seq).padStart(5, '0')}`;
    update((d) => {
      const t = d.members.find((y) => y.id === x.id)!;
      t.status = 'Active'; t.no = no; t.expiry = '2027-06-30T00:00:00.000Z';
      t.documents.forEach((doc) => { if (doc.status === 'Pending review') { doc.status = 'Approved'; doc.reviewer = user.name; } });
      t.history.unshift({ id: `h-${Date.now()}`, date: nowIso(), area: 'Membership', text: `Application approved — membership no. ${no} allotted`, ref: no });
    });
    log('Approved membership application', no, `${x.firm} · ${x.cls}`);
    toast(`${x.firm} approved`, `Membership no. ${no} allotted · certificate queued for printing · welcome email and portal login sent`, 'good');
  }

  function reviewDoc(memberId: string, docId: string, ok: boolean, reason?: string) {
    const x = m.find((y) => y.id === memberId)!;
    const doc = x.documents.find((d) => d.id === docId)!;
    update((d) => {
      const t = d.members.find((y) => y.id === memberId)!.documents.find((dd) => dd.id === docId)!;
      t.status = ok ? 'Approved' : 'Rejected'; t.reviewer = user.name; t.reason = reason;
    });
    log(ok ? 'Approved document' : 'Rejected document', x.no, `${doc.type}${reason ? ` — ${reason}` : ''}`);
    toast(ok ? 'Document approved' : 'Document rejected', ok ? `${doc.type} · ${x.firm}` : `Member notified in the portal: “${reason}”`, ok ? 'good' : 'warning');
  }

  const counts = {
    active: m.filter((x) => x.status === 'Active').length,
    due: m.filter((x) => x.status === 'Due for renewal').length,
    defaulter: m.filter((x) => x.status === 'Defaulter').length,
  };

  return (
    <div>
      <PageHeader no={3} title="Membership Management" description="One record per member firm: owners, partners and directors, the authorized representative, documents with a full version history, photo history and lifetime record — from application to cancellation."
        actions={<>
          <Button icon={<Download className="size-4" />} onClick={() => toast('Member register exported', `${filtered.length} rows · Excel`, 'info')}>Export</Button>
          <Button variant="primary" icon={<UserPlus className="size-4" />} onClick={() => setWizard(true)}>Register member</Button>
        </>} />

      <div className="mb-4 grid grid-cols-2 gap-4 xl:grid-cols-4">
        <StatTile label="Active members" value={num(counts.active)} hint={`${m.filter((x) => x.status === 'Active' && x.cls === 'Corporate').length} Corporate · ${m.filter((x) => x.status === 'Active' && x.cls === 'Associate').length} Associate`} />
        <StatTile label="Due for renewal" value={counts.due} hint="Renewal invoices issued with 1Bill reference" onClick={() => { setTab('register'); setStatus('Due for renewal'); }} />
        <StatTile label="Defaulters" value={counts.defaulter} hint="Services blocked until dues clear" onClick={() => { setTab('register'); setStatus('Defaulter'); }} />
        <StatTile label="Waiting for review" value={applications.length + pendingDocs.length} hint={`${applications.length} applications · ${pendingDocs.length} documents`} onClick={() => setTab('applications')} />
      </div>

      <Card>
        <Tabs className="px-3" value={tab} onChange={setTab} tabs={[
          { value: 'register', label: 'Member register', count: m.filter((x) => x.status !== 'Applied').length },
          { value: 'applications', label: 'New applications', count: applications.length },
          { value: 'documents', label: 'Document review', count: pendingDocs.length },
          { value: 'expiry', label: 'CNIC expiry', count: expiring.length },
        ]} />

        {tab === 'register' && (
          <>
            <div className="flex flex-wrap items-center gap-3 px-4 py-3">
              <SearchInput value={query} onChange={setQuery} placeholder="Firm, membership no., NTN, CNIC or person…" className="w-full max-w-[340px]" />
              <Segmented value={cls} onChange={setCls} options={[{ value: 'All', label: 'All' }, { value: 'Corporate', label: 'Corporate' }, { value: 'Associate', label: 'Associate' }]} />
              <Select className="w-[170px]" value={status} onChange={(e) => setStatus(e.target.value)} options={['All statuses', 'Active', 'Due for renewal', 'Defaulter', 'Suspended', 'Cancelled']} />
              <Select className="w-[170px]" value={sector} onChange={(e) => setSector(e.target.value)} options={['All sectors', ...SECTORS]} />
              <span className="ml-auto text-[12px] text-[var(--ink-3)] tnum">{filtered.length} members</span>
            </div>
            <DataTable rows={filtered} columns={cols} onRowClick={(r) => router.push(`/member/${r.id}`)} />
          </>
        )}

        {tab === 'applications' && (
          <div className="grid gap-3 p-4 lg:grid-cols-2">
            {applications.length === 0 && <div className="col-span-2 py-10 text-center text-[13px] text-[var(--ink-3)]">No applications waiting. New applications from the portal or counter appear here.</div>}
            {applications.map((x) => {
              const pend = x.documents.filter((d) => d.status === 'Pending review').length;
              const fee = x.cls === 'Corporate' ? 15500 : 8500;
              const inv = state.invoices.find((i) => i.memberId === x.id);
              return (
                <div key={x.id} className="rounded-xl border border-[var(--line)] p-4 anim-fade">
                  <div className="flex items-start gap-3">
                    <Avatar name={x.firm} size={38} />
                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-center gap-2"><span className="font-semibold">{x.firm}</span><Tag>{x.cls}</Tag></div>
                      <div className="text-[12px] text-[var(--ink-3)]">{x.no} · {x.businessType} · {x.sector} · applied {date(x.joined)}</div>
                    </div>
                  </div>
                  <ul className="mt-3 grid grid-cols-2 gap-1.5 text-[12.5px]">
                    {[
                      ['NTN active on FBR ATL', true],
                      ['CNIC verified (NADRA)', true],
                      [`Documents reviewed (${x.documents.length - pend}/${x.documents.length})`, pend === 0],
                      [`Admission fee ${pkr(fee)}`, inv?.status === 'Paid'],
                      ['Proposer & seconder are members', true],
                      ['Not a duplicate NTN / CNIC', true],
                    ].map(([l, ok]) => (
                      <li key={String(l)} className="flex items-center gap-1.5">{ok ? <Check className="size-3.5 text-[var(--good)]" /> : <ShieldAlert className="size-3.5 text-[#d99a00]" />}<span className={ok ? '' : 'text-[var(--warning-ink)]'}>{l}</span></li>
                    ))}
                  </ul>
                  <div className="mt-3 flex flex-wrap justify-end gap-2">
                    <Button size="sm" variant="ghost" onClick={() => router.push(`/member/${x.id}`)}>Open file</Button>
                    <Button size="sm" variant="danger" onClick={() => { update((d) => { d.members.find((y) => y.id === x.id)!.status = 'Cancelled'; }); log('Rejected application', x.no, 'Incomplete documents'); toast('Application returned', `${x.firm} notified with reasons in the portal and by email`, 'warning'); }}>Return</Button>
                    <Button size="sm" variant="primary" icon={<BadgeCheck className="size-3.5" />} onClick={() => approveApplication(x)}>Approve & allot number</Button>
                  </div>
                </div>
              );
            })}
          </div>
        )}

        {tab === 'documents' && (
          <DataTable rows={pendingDocs} empty="All documents reviewed" columns={[
            { key: 'member', label: 'Member', render: (r) => <div><div className="font-medium">{r.member.firm}</div><div className="font-mono text-[11.5px] text-[var(--ink-3)]">{r.member.no}</div></div> },
            { key: 'type', label: 'Document', render: (r) => <span className="flex items-center gap-2"><FileText className="size-4 text-[var(--ink-3)]" />{r.type}</span> },
            { key: 'year', label: 'Year' },
            { key: 'source', label: 'Uploaded', render: (r) => <span>{r.source === 'Portal' ? 'Member portal' : 'Office'} · {date(r.uploaded)}</span> },
            { key: 'expiry', label: 'Expiry', render: (r) => (r.expiry ? <span className={daysBetween(r.expiry) < 0 ? 'text-[var(--critical-ink)]' : ''}>{date(r.expiry)}</span> : '—') },
            { key: 'act', label: '', align: 'right', render: (r) => (
              <div className="flex justify-end gap-1.5" onClick={(e) => e.stopPropagation()}>
                <Button size="sm" variant="ghost" icon={<X className="size-3.5" />} onClick={() => setRejecting({ memberId: r.member.id, docId: r.id.split('|')[1] })}>Reject</Button>
                <Button size="sm" icon={<Check className="size-3.5" />} onClick={() => reviewDoc(r.member.id, r.id.split('|')[1], true)}>Approve</Button>
              </div>
            ) },
          ]} />
        )}

        {tab === 'expiry' && (
          <>
            <div className="px-4 pt-3"><Notice tone="serious" title="An expired representative CNIC blocks services, committee entry and the voter list">The system sends reminders 60, 30 and 7 days before expiry in the portal, by phone notification and email. The member uploads the renewed CNIC in the portal; the previous copy is kept as history.</Notice></div>
            <DataTable rows={expiring.sort((a, b) => a.days - b.days)} columns={[
              { key: 'person', label: 'Person', render: (r) => <div><div className="font-medium">{r.person.name}</div><div className="text-[11.5px] text-[var(--ink-3)]">{r.person.role} · {maskCnic(r.person.cnic)}</div></div> },
              { key: 'member', label: 'Member', render: (r) => r.member.firm },
              { key: 'exp', label: 'CNIC expiry', render: (r) => date(r.person.cnicExpiry) },
              { key: 'days', label: 'Status', render: (r) => <StatusPill status={r.days < 0 ? `Expired ${-r.days} days ago` : `${r.days} days left`} tone={r.days < 0 ? 'critical' : r.days < 15 ? 'serious' : 'warning'} /> },
              { key: 'act', label: '', align: 'right', render: (r) => <Button size="sm" icon={<Bell className="size-3.5" />} onClick={(e) => { e.stopPropagation(); log('Sent CNIC reminder', r.member.no, r.person.name); toast('Reminder sent', 'Portal inbox, phone notification and email', 'info'); }}>Remind</Button> },
            ]} />
          </>
        )}
      </Card>

      {wizard && <RegisterWizard onClose={() => setWizard(false)} />}
      {rejecting && <RejectDialog onClose={() => setRejecting(null)} onConfirm={(reason) => { reviewDoc(rejecting.memberId, rejecting.docId, false, reason); setRejecting(null); }} />}
    </div>
  );
}

function RejectDialog({ onClose, onConfirm }: { onClose: () => void; onConfirm: (reason: string) => void }) {
  const [reason, setReason] = useState('Image is not readable — please upload a clear scan of both sides');
  return (
    <Modal open onClose={onClose} title="Reject document" subtitle="The member sees this reason in the portal and by email" footer={<><Button onClick={onClose}>Cancel</Button><Button variant="danger" onClick={() => onConfirm(reason)}>Reject document</Button></>}>
      <Field label="Reason"><Textarea value={reason} onChange={(e) => setReason(e.target.value)} /></Field>
    </Modal>
  );
}

const STEPS = ['Business', 'People', 'Documents', 'Review & fee'];

function RegisterWizard({ onClose }: { onClose: () => void }) {
  const { state, update, toast, log, user } = useDemo();
  const router = useRouter();
  const [step, setStep] = useState(0);
  const [f, setF] = useState({ firm: '', cls: 'Corporate' as MemberClass, businessType: 'Private limited' as Member['businessType'], sector: SECTORS[0] as string, nature: 'Manufacturer', ntn: '', strn: '', phone: '', email: '', address: '', employees: 25, established: 2015 });
  const [people, setPeople] = useState([{ name: '', relation: '', role: 'Director' as Member['people'][number]['role'], gender: 'Male' as 'Male' | 'Female', cnic: '', cnicExpiry: '2030-05-01', mobile: '' }]);
  const [ntnState, setNtnState] = useState<'idle' | 'checking' | 'ok'>('idle');
  const [uploaded, setUploaded] = useState<Record<string, boolean>>({});
  const set = (k: keyof typeof f, v: string | number) => setF((s) => ({ ...s, [k]: v }));

  const docTypes = ['CNIC — authorized representative', 'Passport-size photograph', 'NTN certificate (FBR)', 'Utility bill / tenancy proof', ...(f.businessType === 'Private limited' ? ['SECP incorporation certificate', 'Form 29'] : []), ...(f.businessType === 'Partnership' ? ['Partnership deed'] : []), ...(f.cls === 'Corporate' ? ['Sales tax registration (STRN)'] : [])];
  const fee = f.cls === 'Corporate' ? { admission: 10000, annual: 5500 } : { admission: 5000, annual: 3500 };
  const dupNtn = f.ntn && state.members.some((x) => x.ntn === f.ntn);

  const canNext = [
    f.firm.length > 2 && /^\d{7}-\d$/.test(f.ntn) && ntnState === 'ok' && !dupNtn,
    people.every((p) => p.name && /^\d{5}-\d{7}-\d$/.test(p.cnic) && p.mobile),
    docTypes.every((d) => uploaded[d]),
    true,
  ][step];

  function checkNtn() {
    setNtnState('checking');
    setTimeout(() => setNtnState('ok'), 1100);
  }

  function submit() {
    const id = `m-new-${Date.now()}`;
    const no = `APP-2026-${String(400 + state.members.length).padStart(4, '0')}`;
    const at = nowIso();
    const ppl = people.map((p, i) => ({ ...p, id: `${id}-p${i}`, cnicExpiry: new Date(p.cnicExpiry).toISOString() }));
    update((d) => {
      d.members.unshift({
        id, no, firm: f.firm, cls: f.cls, businessType: f.businessType, nature: f.nature, sector: f.sector, city: 'Gujranwala', address: f.address || 'GT Road, Gujranwala', ntn: f.ntn, strn: f.strn || undefined, phone: f.phone || '055-3800000', email: f.email || 'info@example.pk',
        joined: at, expiry: '2027-06-30T00:00:00.000Z', status: 'Applied', employees: f.employees, established: f.established, markets: [], people: ppl, repId: ppl[0].id,
        documents: docTypes.map((t, k) => ({ id: `${id}-d${k}`, type: t, year: 2026, uploaded: at, uploadedBy: user.name, source: 'Office', status: 'Pending review' as const, expiry: t.startsWith('CNIC') ? ppl[0].cnicExpiry : undefined })),
        photos: [{ version: 1, uploaded: at, source: 'Webcam', status: 'Pending review', hue: 150 }],
        history: [{ id: `${id}-h0`, date: at, area: 'Membership', text: `Application received at counter (${no})` }],
        committees: [], directoryConsent: true,
      });
      d.invoices.unshift({ id: `inv-${Date.now()}`, no: `INV-2026-${String(d.invoices.length + 900).padStart(5, '0')}`, memberId: id, head: 'Admission fee', description: `Admission fee + annual subscription 2026-27 (${f.cls})`, amount: fee.admission + fee.annual, paid: 0, issued: at, due: new Date(Date.now() + 14 * 864e5).toISOString(), status: 'Unpaid', billRef: `1007890${String(Date.now()).slice(-5)}` });
    });
    log('Registered new applicant', no, f.firm);
    toast('Application registered', `${no} · admission invoice with 1Bill reference sent by email and portal`, 'good');
    onClose();
    router.push(`/member/${id}`);
  }

  return (
    <Modal open onClose={onClose} width={780} title="Register new member" subtitle="Counter registration — the same form members fill in the portal"
      footer={<>
        {step > 0 && <Button onClick={() => setStep(step - 1)}>Back</Button>}
        <span className="flex-1" />
        <Button onClick={onClose}>Cancel</Button>
        {step < 3 ? <Button variant="primary" disabled={!canNext} onClick={() => setStep(step + 1)}>Continue</Button> : <Button variant="primary" icon={<Check className="size-4" />} onClick={submit}>Submit application</Button>}
      </>}>
      <div className="mb-5"><Stepper steps={STEPS} current={step} /></div>

      {step === 0 && (
        <div className="grid grid-cols-2 gap-4">
          <Field label="Firm / company name *" className="col-span-2"><Input autoFocus value={f.firm} onChange={(e) => set('firm', e.target.value)} placeholder="e.g. Crescent Fans (Pvt) Ltd" /></Field>
          <Field label="Membership class"><Select value={f.cls} onChange={(e) => set('cls', e.target.value)} options={['Corporate', 'Associate']} /></Field>
          <Field label="Business type"><Select value={f.businessType} onChange={(e) => set('businessType', e.target.value)} options={['Sole proprietor', 'Partnership', 'Private limited', 'Public limited', 'AOP']} /></Field>
          <Field label="Sector"><Select value={f.sector} onChange={(e) => set('sector', e.target.value)} options={[...SECTORS]} /></Field>
          <Field label="Nature of business"><Select value={f.nature} onChange={(e) => set('nature', e.target.value)} options={['Manufacturer', 'Exporter', 'Importer', 'Trader', 'Services']} /></Field>
          <Field label="NTN *" hint={dupNtn ? 'This NTN already belongs to a member — duplicate blocked' : 'Format 1234567-8'}>
            <div className="flex gap-2">
              <Input value={f.ntn} onChange={(e) => { set('ntn', e.target.value); setNtnState('idle'); }} placeholder="1234567-8" className={dupNtn ? 'border-[var(--critical)]' : ''} />
              <Button type="button" disabled={!/^\d{7}-\d$/.test(f.ntn) || ntnState !== 'idle'} onClick={checkNtn}>Verify</Button>
            </div>
          </Field>
          <div className="flex items-end pb-2">
            {ntnState === 'checking' && <Loader label="Checking FBR Active Taxpayer List…" />}
            {ntnState === 'ok' && <span className="flex items-center gap-1.5 text-[12.5px] font-medium text-[var(--good-ink)]"><BadgeCheck className="size-4" />Active taxpayer · name matches</span>}
          </div>
          <Field label="STRN (if registered)"><Input value={f.strn} onChange={(e) => set('strn', e.target.value)} /></Field>
          <Field label="Office phone"><Input value={f.phone} onChange={(e) => set('phone', e.target.value)} placeholder="055-3xxxxxx" /></Field>
          <Field label="Email"><Input value={f.email} onChange={(e) => set('email', e.target.value)} /></Field>
          <Field label="Employees"><Input type="number" value={f.employees} onChange={(e) => set('employees', Number(e.target.value))} /></Field>
          <Field label="Business address" className="col-span-2"><Input value={f.address} onChange={(e) => set('address', e.target.value)} placeholder="Plot, road, industrial estate" /></Field>
        </div>
      )}

      {step === 1 && (
        <div className="space-y-3">
          {people.map((p, i) => (
            <div key={i} className="rounded-xl border border-[var(--line)] p-4">
              <div className="mb-3 flex flex-wrap items-center justify-between gap-x-3 gap-y-1.5"><span className="text-[13px] font-semibold">{i === 0 ? 'Authorized representative' : `Person ${i + 1}`}</span>{i > 0 && <button className="cursor-pointer text-[12px] text-[var(--critical-ink)]" onClick={() => setPeople(people.filter((_, k) => k !== i))}>Remove</button>}</div>
              <div className="grid grid-cols-3 gap-3">
                <Field label="Full name *"><Input value={p.name} onChange={(e) => setPeople(people.map((x, k) => (k === i ? { ...x, name: e.target.value } : x)))} /></Field>
                <Field label="Father / husband name"><Input value={p.relation} onChange={(e) => setPeople(people.map((x, k) => (k === i ? { ...x, relation: e.target.value } : x)))} /></Field>
                <Field label="Role"><Select value={p.role} onChange={(e) => setPeople(people.map((x, k) => (k === i ? { ...x, role: e.target.value as typeof p.role } : x)))} options={['Proprietor', 'Partner', 'Director', 'Authorized representative']} /></Field>
                <Field label="CNIC *" hint="35202-1234567-1"><Input value={p.cnic} onChange={(e) => setPeople(people.map((x, k) => (k === i ? { ...x, cnic: e.target.value } : x)))} /></Field>
                <Field label="CNIC expiry"><Input type="date" value={p.cnicExpiry} onChange={(e) => setPeople(people.map((x, k) => (k === i ? { ...x, cnicExpiry: e.target.value } : x)))} /></Field>
                <Field label="Mobile *"><Input value={p.mobile} onChange={(e) => setPeople(people.map((x, k) => (k === i ? { ...x, mobile: e.target.value } : x)))} placeholder="0300-1234567" /></Field>
                <Field label="Gender" hint="Used for women-entrepreneur statistics"><Select value={p.gender} onChange={(e) => setPeople(people.map((x, k) => (k === i ? { ...x, gender: e.target.value as 'Male' | 'Female' } : x)))} options={['Male', 'Female']} /></Field>
              </div>
            </div>
          ))}
          <Button icon={<Plus className="size-4" />} onClick={() => setPeople([...people, { name: '', relation: '', role: 'Partner', gender: 'Male', cnic: '', cnicExpiry: '2031-01-01', mobile: '' }])}>Add partner / director</Button>
          <button className="block cursor-pointer text-[12px] text-[var(--brand)] underline" onClick={() => setPeople(people.map((p, i) => (i === 0 ? { ...p, name: p.name || 'Kamran Saeed', relation: p.relation || 'Muhammad Saeed', cnic: p.cnic || '34101-5566778-3', mobile: p.mobile || '0300-6412233' } : p)))}>Fill sample representative</button>
        </div>
      )}

      {step === 2 && (
        <div className="space-y-2">
          <p className="mb-2 text-[12.5px] text-[var(--ink-3)]">The checklist follows the business type and class. Each upload is stored per year with who uploaded it and when.</p>
          {docTypes.map((d) => (
            <div key={d} className="flex items-center justify-between rounded-xl border border-[var(--line)] px-4 py-3">
              <span className="flex items-center gap-2.5 text-[13px]"><FileCheck2 className={cn('size-4', uploaded[d] ? 'text-[var(--good)]' : 'text-[var(--ink-3)]')} />{d}</span>
              {uploaded[d] ? <span className="text-[12px] font-medium text-[var(--good-ink)]">scan_{d.split(' ')[0].toLowerCase()}.pdf · 412 KB</span> : <Button size="sm" icon={<Upload className="size-3.5" />} onClick={() => setUploaded((u) => ({ ...u, [d]: true }))}>Scan / upload</Button>}
            </div>
          ))}
          <button className="cursor-pointer text-[12px] text-[var(--brand)] underline" onClick={() => setUploaded(Object.fromEntries(docTypes.map((d) => [d, true])))}>Upload all (demo)</button>
        </div>
      )}

      {step === 3 && (
        <div className="space-y-4">
          <div className="grid grid-cols-2 gap-3 rounded-xl border border-[var(--line)] p-4 text-[13px]">
            <div><div className="text-[11.5px] text-[var(--ink-3)]">Firm</div><div className="font-medium">{f.firm}</div></div>
            <div><div className="text-[11.5px] text-[var(--ink-3)]">Class</div><div className="font-medium">{f.cls} · {f.businessType}</div></div>
            <div><div className="text-[11.5px] text-[var(--ink-3)]">NTN</div><div className="font-medium">{f.ntn} <span className="text-[var(--good-ink)]">✓ ATL</span></div></div>
            <div><div className="text-[11.5px] text-[var(--ink-3)]">Representative</div><div className="font-medium">{people[0].name} · {people[0].cnic}</div></div>
            <div><div className="text-[11.5px] text-[var(--ink-3)]">People</div><div className="font-medium">{people.length}</div></div>
            <div><div className="text-[11.5px] text-[var(--ink-3)]">Documents</div><div className="font-medium">{docTypes.length} uploaded</div></div>
          </div>
          <div className="rounded-xl bg-[var(--surface-2)] p-4 ring-1 ring-[var(--line)]">
            <div className="mb-2 text-[13px] font-semibold">Fee invoice (raised on submit)</div>
            <div className="flex justify-between text-[13px]"><span>Admission fee ({f.cls})</span><span className="tnum">{pkr(fee.admission)}</span></div>
            <div className="flex justify-between text-[13px]"><span>Annual subscription 2026-27</span><span className="tnum">{pkr(fee.annual)}</span></div>
            <div className="mt-2 flex justify-between border-t border-[var(--line)] pt-2 text-[14px] font-semibold"><span>Total</span><span className="tnum">{pkr(fee.admission + fee.annual)}</span></div>
          </div>
          <Notice tone="info" title="What happens next">The applicant gets an email and portal notice with the 1Bill reference. Once paid and documents are approved, the Membership Officer approves and the system allots the membership number, prints the certificate and adds the firm to the register.</Notice>
        </div>
      )}
    </Modal>
  );
}
