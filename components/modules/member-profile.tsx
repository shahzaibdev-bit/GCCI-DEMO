'use client';

import { Emblem, Logo } from '@/components/brand';
import React, { useMemo, useState } from 'react';
import Link from 'next/link';
import { ArrowLeft, Camera, CreditCard, FileText, History, IdCard, Lock, MessageSquare, Pencil, Printer, Receipt as ReceiptIcon, ShieldCheck, Upload } from 'lucide-react';
import { useDemo } from '@/lib/store';
import { memberDue, repOf } from '@/lib/actions';
import type { HistoryEntry } from '@/lib/types';
import { cn, date, dateTime, daysBetween, maskCnic, nowIso, pkr } from '@/lib/format';
import { Avatar, Button, Card, CardHeader, DataTable, EmptyState, Field, Input, KV, Modal, Notice, Portrait, QrCode, Segmented, Select, StatusPill, Tabs, Tag, Textarea } from '@/components/ui';
import { PaymentDialog } from '@/components/payment';
import { MembershipCertificate } from './certificates';

type Tab = 'overview' | 'people' | 'documents' | 'photos' | 'ledger' | 'services' | 'history';

export function MemberProfile({ id }: { id: string }) {
  const { state, update, toast, log, user, role } = useDemo();
  const m = state.members.find((x) => x.id === id);
  const [tab, setTab] = useState<Tab>('overview');
  const [payInvoice, setPayInvoice] = useState<string | null>(null);
  const [editOpen, setEditOpen] = useState(false);
  const [certOpen, setCertOpen] = useState(false);
  const [area, setArea] = useState('All');
  const [showInternal, setShowInternal] = useState(true);

  const invoices = useMemo(() => state.invoices.filter((i) => i.memberId === id), [state.invoices, id]);
  const receipts = useMemo(() => state.receipts.filter((r) => r.memberId === id), [state.receipts, id]);
  const services = state.services.filter((s) => s.memberId === id);
  if (!m) return <EmptyState title="Member not found" detail="The record may have been reset." action={<Link href="/members"><Button>Back to members</Button></Link>} />;

  const rep = repOf(m);
  const due = memberDue(state, m.id);
  const photo = m.photos.find((p) => p.status === 'Current') ?? m.photos[m.photos.length - 1];
  const cnicDays = daysBetween(rep.cnicExpiry);

  const ledger = (() => {
    const rows = [
      ...invoices.map((i) => ({ id: i.id, date: i.issued, ref: i.no, text: i.description, dr: i.amount, cr: 0, kind: 'Invoice' })),
      ...receipts.map((r) => ({ id: r.id, date: r.date, ref: r.no, text: `Payment via ${r.channel} · ${r.voucherNo}`, dr: 0, cr: r.amount, kind: 'Receipt' })),
    ].sort((a, b) => a.date.localeCompare(b.date));
    let bal = 0;
    return rows.map((r) => ({ ...r, balance: (bal += r.dr - r.cr) })).reverse();
  })();

  const history = m.history
    .filter((h) => area === 'All' || h.area === area)
    .filter((h) => showInternal || !h.internal)
    .slice().sort((a, b) => b.date.localeCompare(a.date));
  const byYear = history.reduce<Record<string, HistoryEntry[]>>((acc, h) => { const y = String(new Date(h.date).getFullYear()); (acc[y] ??= []).push(h); return acc; }, {});

  return (
    <div>
      <Link href="/members" className="mb-3 inline-flex items-center gap-1.5 text-[12.5px] text-[var(--ink-3)] hover:text-[var(--ink)]"><ArrowLeft className="size-3.5" />Membership Management</Link>

      <Card className="mb-4 p-5 anim-fade">
        <div className="flex flex-wrap items-start gap-5">
          <Portrait name={rep.name} hue={photo?.hue ?? 150} size={76} />
          <div className="min-w-0 flex-1">
            <div className="flex flex-wrap items-center gap-2">
              <h1 className="font-[family-name:var(--font-display)] text-[24px] font-bold tracking-[-0.02em]">{m.firm}</h1>
              <StatusPill status={m.status} />
              <Tag>{m.cls}</Tag>
              {m.office && <Tag className="border-[var(--brand-soft)] bg-[var(--brand-tint)] text-[var(--brand)]">{m.office}</Tag>}
            </div>
            <div className="mt-1 flex flex-wrap gap-x-4 gap-y-1 text-[12.5px] text-[var(--ink-3)]">
              <span className="font-mono">{m.no}</span><span>NTN {m.ntn}</span><span>{m.sector} · {m.nature}</span><span>Member since {date(m.joined)}</span><span>Valid till {date(m.expiry)}</span>
            </div>
            <div className="mt-3 flex flex-wrap gap-4 text-[13px]">
              <div><span className="text-[var(--ink-3)]">Representative </span><b>{rep.name}</b> · {rep.mobile}</div>
              <div className={cn(cnicDays < 0 ? 'text-[var(--critical-ink)]' : cnicDays < 60 ? 'text-[var(--warning-ink)]' : 'text-[var(--ink-2)]')}>CNIC {maskCnic(rep.cnic)} · {cnicDays < 0 ? 'expired' : 'expires'} {date(rep.cnicExpiry)}</div>
            </div>
          </div>
          <div className="flex flex-col items-end gap-3">
            <div className="text-right"><div className="text-[11.5px] text-[var(--ink-3)]">Outstanding</div><div className={cn('font-[family-name:var(--font-display)] text-[22px] font-bold tnum', due > 0 ? 'text-[var(--critical-ink)]' : 'text-[var(--good-ink)]')}>{pkr(due)}</div></div>
            <div className="flex flex-wrap justify-end gap-2">
              <Button size="sm" icon={<MessageSquare className="size-3.5" />} onClick={() => { log('Sent portal message', m.no); toast('Message sent', 'Portal inbox, phone notification and email', 'info'); }}>Message</Button>
              <Button size="sm" icon={<Pencil className="size-3.5" />} onClick={() => setEditOpen(true)}>Request change</Button>
              <Button size="sm" icon={<Printer className="size-3.5" />} onClick={() => setCertOpen(true)} disabled={m.status === 'Applied'}>Certificate</Button>
              {due > 0 && <Button size="sm" variant="primary" icon={<CreditCard className="size-3.5" />} onClick={() => setPayInvoice(invoices.find((i) => i.status === 'Unpaid' || i.status === 'Partially paid')!.id)}>Collect {pkr(due, { compact: true })}</Button>}
            </div>
          </div>
        </div>
        {m.status === 'Defaulter' && <div className="mt-4"><Notice tone="serious" title="Defaulter — services and voting are blocked">Annual subscription not paid. Certificates, letters and committee entry stay blocked until the dues are cleared. Payment through 1Bill unblocks automatically.</Notice></div>}
      </Card>

      <Card>
        <Tabs className="px-3" value={tab} onChange={setTab} tabs={[
          { value: 'overview', label: 'Overview' },
          { value: 'people', label: 'People', count: m.people.length },
          { value: 'documents', label: 'Documents', count: m.documents.length },
          { value: 'photos', label: 'Photo history', count: m.photos.length },
          { value: 'ledger', label: 'Ledger', count: ledger.length },
          { value: 'services', label: 'Services', count: services.length },
          { value: 'history', label: 'Lifetime history', count: m.history.length },
        ]} />

        <div className="p-5">
          {tab === 'overview' && (
            <div className="grid gap-6 lg:grid-cols-3">
              <div className="lg:col-span-2 space-y-6">
                <section>
                  <h3 className="mb-3 text-[13px] font-semibold">Business details</h3>
                  <KV cols={3} items={[['Business type', m.businessType], ['Nature', m.nature], ['Sector', m.sector], ['Established', String(m.established)], ['Employees', String(m.employees)], ['Export markets', m.markets.join(', ') || 'Local market'], ['NTN', m.ntn], ['STRN', m.strn ?? '—'], ['Phone', m.phone], ['Email', m.email], ['Address', m.address], ['Directory listing', m.directoryConsent ? 'Consented' : 'Not listed']]} />
                </section>
                <section>
                  <h3 className="mb-3 text-[13px] font-semibold">Committees and offices</h3>
                  {m.committees.length === 0 && !m.office ? <p className="text-[12.5px] text-[var(--ink-3)]">No committee seats this term.</p> : (
                    <div className="flex flex-wrap gap-2">{m.office && <Tag className="bg-[var(--brand-tint)] text-[var(--brand)]">{m.office} 2026-27</Tag>}{m.committees.map((c) => <Tag key={c}>{c}</Tag>)}</div>
                  )}
                </section>
                <section>
                  <h3 className="mb-3 text-[13px] font-semibold">Recent history</h3>
                  <ul className="space-y-2">{m.history.slice().sort((a, b) => b.date.localeCompare(a.date)).slice(0, 5).map((h) => <li key={h.id} className="flex gap-3 text-[13px]"><span className="w-24 shrink-0 text-[12px] text-[var(--ink-3)]">{date(h.date)}</span><span>{h.text}</span></li>)}</ul>
                </section>
              </div>
              <div className="space-y-3">
                <div className="rounded-xl border border-[var(--line)] p-4">
                  <div className="mb-3 flex flex-wrap items-center justify-between gap-x-3 gap-y-1.5"><span className="text-[13px] font-semibold">Membership card</span><IdCard className="size-4 text-[var(--ink-3)]" /></div>
                  <div className="rounded-xl bg-gradient-to-br from-[#1c1c1e] to-[#000] ring-1 ring-black/10 relative overflow-hidden p-4 text-white">
                    <div className="flex items-center gap-2"><Emblem className="size-7 rounded-full bg-white p-px" /><span className="text-[10px] font-bold tracking-[0.12em] uppercase opacity-85">Gujranwala Chamber of Commerce & Industry</span></div>
                    <div className="mt-3 flex gap-3">
                      <Portrait name={rep.name} hue={photo?.hue ?? 150} size={44} className="border-white/30" />
                      <div className="min-w-0 text-[12px]"><div className="truncate font-semibold">{rep.name}</div><div className="truncate opacity-85">{m.firm}</div><div className="mt-1 font-mono text-[11px] opacity-90">{m.no}</div><div className="opacity-80">Valid till {date(m.expiry)}</div></div>
                      <div className="ml-auto rounded-md bg-white p-1"><QrCode value={m.no} size={44} /></div>
                    </div>
                  </div>
                  <Button size="sm" className="mt-3 w-full" icon={<Printer className="size-3.5" />} disabled={m.status !== 'Active'} onClick={() => { log('Printed ID card', m.no); toast('ID card sent to card printer', `Serial IDC/2026/${String(Math.floor(Math.random() * 900) + 100)}`, 'info'); }}>Print ID card</Button>
                </div>
                <div className="rounded-xl border border-[var(--line)] p-4 text-[12.5px]">
                  <div className="mb-2 text-[13px] font-semibold">Quick figures</div>
                  {[['Invoices', invoices.length], ['Payments', receipts.length], ['Services used', services.length], ['Years as member', 2026 - new Date(m.joined).getFullYear()]].map(([k, v]) => <div key={String(k)} className="flex justify-between py-1"><span className="text-[var(--ink-3)]">{k}</span><span className="font-medium tnum">{v}</span></div>)}
                </div>
              </div>
            </div>
          )}

          {tab === 'people' && (
            <div className="grid gap-3 md:grid-cols-2">
              {m.people.map((p) => (
                <div key={p.id} className="flex gap-3 rounded-xl border border-[var(--line)] p-4">
                  <Avatar name={p.name} size={40} />
                  <div className="min-w-0 flex-1 text-[13px]">
                    <div className="flex flex-wrap items-center gap-2"><span className="font-semibold">{p.name}</span>{p.id === m.repId && <StatusPill status="Representative" tone="brand" />}</div>
                    <div className="text-[12px] text-[var(--ink-3)]">{p.role} · s/o, d/o, w/o {p.relation}{p.share ? ` · ${p.share}% share` : ''}</div>
                    <div className="mt-2 grid grid-cols-2 gap-2 text-[12px]"><span>CNIC {maskCnic(p.cnic)}</span><span className={daysBetween(p.cnicExpiry) < 0 ? 'text-[var(--critical-ink)]' : ''}>Expiry {date(p.cnicExpiry)}</span><span>{p.mobile}</span><span>{p.gender}</span></div>
                  </div>
                </div>
              ))}
              <Notice tone="info" title="Changing the representative needs two officers">A new representative changes voting rights. The change goes to the approval queue and is applied only after two senior officers approve it.</Notice>
            </div>
          )}

          {tab === 'documents' && (
            <>
              <div className="mb-3 flex justify-end"><Button size="sm" icon={<Upload className="size-3.5" />} onClick={() => { update((d) => { d.members.find((x) => x.id === m.id)!.documents.unshift({ id: `doc-${Date.now()}`, type: 'Utility bill / tenancy proof', year: 2026, uploaded: nowIso(), uploadedBy: user.name, source: 'Office', status: 'Pending review' }); }); log('Uploaded document', m.no, 'Utility bill'); toast('Document uploaded', 'Sent for review · previous version kept', 'good'); }}>Upload document</Button></div>
              <DataTable rows={m.documents.slice().sort((a, b) => b.year - a.year)} columns={[
                { key: 'type', label: 'Document', render: (r) => <span className="flex items-center gap-2"><FileText className="size-4 text-[var(--ink-3)]" />{r.type}</span> },
                { key: 'year', label: 'Year' },
                { key: 'uploaded', label: 'Uploaded', render: (r) => <span>{date(r.uploaded)} · {r.uploadedBy}</span> },
                { key: 'expiry', label: 'Expiry', render: (r) => date(r.expiry) },
                { key: 'reviewer', label: 'Reviewed by', render: (r) => r.reviewer ?? '—' },
                { key: 'status', label: 'Status', render: (r) => <StatusPill status={r.status} /> },
              ]} />
            </>
          )}

          {tab === 'photos' && (
            <div>
              <p className="mb-4 text-[12.5px] text-[var(--ink-3)]">Every photo ever used is kept with the dates it was in use. Certificates and cards always print the photo that was current on their issue date.</p>
              <div className="flex flex-wrap gap-4">
                {m.photos.slice().reverse().map((p) => (
                  <div key={p.version} className="w-[180px] rounded-xl border border-[var(--line)] p-3">
                    <Portrait name={rep.name} hue={p.hue} size={80} dim={p.status !== 'Current'} className="mx-auto" />
                    <div className="mt-3 flex items-center justify-between"><span className="text-[12.5px] font-semibold">Version {p.version}</span><StatusPill status={p.status} /></div>
                    <div className="mt-1 text-[11.5px] text-[var(--ink-3)]">{date(p.from)} → {p.to ? date(p.to) : 'today'}</div>
                    <div className="text-[11.5px] text-[var(--ink-3)]">{p.source} · {p.approvedBy ? `approved by ${p.approvedBy.split(' (')[0]}` : 'awaiting approval'}</div>
                  </div>
                ))}
                <button onClick={() => { update((d) => { const x = d.members.find((y) => y.id === m.id)!; x.photos.push({ version: x.photos.length + 1, uploaded: nowIso(), source: 'Webcam', status: 'Pending review', hue: (x.photos[0].hue + 40) % 360 }); }); toast('Photo captured from webcam', 'Sent for approval — the current photo stays in use until approved', 'info'); }} className="grid w-[180px] cursor-pointer place-items-center rounded-xl border border-dashed border-[var(--line-strong)] text-[12.5px] text-[var(--ink-3)] hover:bg-[#fafaf8]">
                  <span className="flex flex-col items-center gap-2"><Camera className="size-5" />Capture new photo</span>
                </button>
              </div>
            </div>
          )}

          {tab === 'ledger' && (
            <>
              <div className="mb-3 flex flex-wrap items-center justify-between gap-x-3 gap-y-1.5">
                <span className="text-[12.5px] text-[var(--ink-3)]">Member sub-ledger (accounting A6) · running balance</span>
                <Button size="sm" icon={<Printer className="size-3.5" />} onClick={() => toast('Statement of account generated', 'PDF emailed to the member', 'info')}>Statement</Button>
              </div>
              <DataTable rows={ledger} columns={[
                { key: 'date', label: 'Date', render: (r) => date(r.date) },
                { key: 'ref', label: 'Reference', render: (r) => <span className="font-mono text-[12px] whitespace-nowrap">{r.ref}</span> },
                { key: 'text', label: 'Particulars' },
                { key: 'dr', label: 'Debit', align: 'right', render: (r) => (r.dr ? r.dr.toLocaleString('en-PK') : '') },
                { key: 'cr', label: 'Credit', align: 'right', render: (r) => (r.cr ? r.cr.toLocaleString('en-PK') : '') },
                { key: 'balance', label: 'Balance', align: 'right', render: (r) => <span className="font-medium">{r.balance.toLocaleString('en-PK')}</span> },
              ]} />
              <div className="mt-4">
                <h3 className="mb-2 text-[13px] font-semibold">Invoices</h3>
                <DataTable rows={invoices} columns={[
                  { key: 'no', label: 'Invoice', render: (r) => <span className="font-mono text-[12px] whitespace-nowrap">{r.no}</span> },
                  { key: 'description', label: 'Description' },
                  { key: 'billRef', label: '1Bill ref', render: (r) => <span className="font-mono text-[12px] whitespace-nowrap">{r.billRef}</span> },
                  { key: 'amount', label: 'Amount', align: 'right', render: (r) => pkr(r.amount) },
                  { key: 'status', label: 'Status', render: (r) => <StatusPill status={r.status} /> },
                  { key: 'pay', label: '', align: 'right', render: (r) => (r.status === 'Unpaid' || r.status === 'Partially paid' ? <Button size="sm" variant="primary" icon={<ReceiptIcon className="size-3.5" />} onClick={() => setPayInvoice(r.id)}>Collect</Button> : null) },
                ]} />
              </div>
            </>
          )}

          {tab === 'services' && (
            <DataTable rows={services} empty="No service requests yet" columns={[
              { key: 'no', label: 'Request', render: (r) => <Link className="font-mono text-[12px] text-[var(--brand)] hover:underline" href={`/services?id=${r.id}`}>{r.no}</Link> },
              { key: 'type', label: 'Service' },
              { key: 'country', label: 'Country' },
              { key: 'submitted', label: 'Submitted', render: (r) => date(r.submitted) },
              { key: 'serial', label: 'Serial', render: (r) => r.serial ?? '—' },
              { key: 'status', label: 'Status', render: (r) => <StatusPill status={r.status} /> },
            ]} />
          )}

          {tab === 'history' && (
            <div>
              <div className="mb-4 flex flex-wrap items-center gap-3">
                <Select className="w-[180px]" value={area} onChange={(e) => setArea(e.target.value)} options={['All', 'Membership', 'Elections', 'Offices', 'Committees', 'Services', 'Events', 'Finance', 'Disputes', 'Correspondence', 'Awards']} />
                <Segmented value={showInternal ? 'staff' : 'member'} onChange={(v) => setShowInternal(v === 'staff')} options={[{ value: 'staff', label: 'Staff view' }, { value: 'member', label: 'As the member sees it' }]} />
                <span className="ml-auto flex items-center gap-1.5 text-[12px] text-[var(--ink-3)]"><Lock className="size-3.5" />Entries cannot be edited or deleted — corrections are new entries</span>
              </div>
              {Object.entries(byYear).sort((a, b) => Number(b[0]) - Number(a[0])).map(([y, list]) => (
                <div key={y} className="mb-5 flex gap-5">
                  <div className="w-14 shrink-0 font-[family-name:var(--font-display)] text-[18px] font-bold text-[var(--ink-3)]">{y}</div>
                  <ol className="flex-1 space-y-2 border-l border-[var(--line)] pl-5">
                    {list.map((h) => (
                      <li key={h.id} className="relative text-[13px]">
                        <span className="absolute top-1.5 -left-[24px] size-2 rounded-full bg-[var(--brand)]" />
                        <div className="flex flex-wrap items-center gap-2"><span>{h.text}</span><Tag>{h.area}</Tag>{h.internal && <StatusPill status="Internal" tone="warning" />}{h.migrated && <span className="text-[11px] text-[var(--ink-3)]">migrated</span>}</div>
                        <div className="text-[11.5px] text-[var(--ink-3)]">{date(h.date)}{h.ref ? ` · ${h.ref}` : ''}</div>
                      </li>
                    ))}
                  </ol>
                </div>
              ))}
              <div className="mt-2 flex items-center gap-2 text-[12px] text-[var(--ink-3)]"><History className="size-3.5" />Old register entries are marked “migrated”. The lifetime record prints as a PDF for awards, elections and disputes.</div>
            </div>
          )}
        </div>
      </Card>

      {payInvoice && <PaymentDialog invoiceId={payInvoice} onClose={() => setPayInvoice(null)} />}
      {editOpen && <ChangeRequest memberId={m.id} onClose={() => setEditOpen(false)} />}
      {certOpen && (
        <Modal open onClose={() => setCertOpen(false)} width={860} title="Membership certificate" subtitle="Printed on serial-numbered security paper · QR verifies online"
          footer={<><Button onClick={() => setCertOpen(false)}>Close</Button><Button variant="primary" icon={<Printer className="size-4" />} onClick={() => { log('Printed certificate', m.no); toast('Certificate printed', 'Paper serial CP-018411 consumed from stock', 'good'); setCertOpen(false); }}>Print</Button></>}>
          <MembershipCertificate member={m} />
        </Modal>
      )}
    </div>
  );
}

function ChangeRequest({ memberId, onClose }: { memberId: string; onClose: () => void }) {
  const { state, update, toast, log, user, role } = useDemo();
  const m = state.members.find((x) => x.id === memberId)!;
  const [field, setField] = useState('Firm name');
  const [value, setValue] = useState('');
  const [reason, setReason] = useState('');
  const current: Record<string, string> = { 'Firm name': m.firm, 'Business address': m.address, 'Membership class': m.cls, 'Authorized representative': repOf(m).name, Email: m.email };
  return (
    <Modal open onClose={onClose} title="Request a change" subtitle={`${m.firm} · ${m.no}`}
      footer={<><Button onClick={onClose}>Cancel</Button><Button variant="primary" disabled={!value || !reason} onClick={() => {
        const no = `APR-2026-${String(state.approvals.length + 120).padStart(4, '0')}`;
        update((d) => { d.approvals.unshift({ id: `ap-${Date.now()}`, no, kind: 'Two-officer edit', title: `Change ${field.toLowerCase()} — ${m.firm}`, detail: reason, requestedBy: `${user.name} (${role})`, requested: nowIso(), oldValue: current[field], newValue: value, required: 2, approvals: [], status: 'Pending' }); });
        log('Requested two-officer edit', no, `${field}: ${current[field]} → ${value}`);
        toast('Sent for two-officer approval', `${no} · the record stays unchanged until both approve`, 'info');
        onClose();
      }}>Send for approval</Button></>}>
      <div className="space-y-4">
        <Notice tone="info" title="This record is finalized">Finalized records cannot be edited directly. Your request needs approval from two senior officers; the old and new values are both kept.</Notice>
        <Field label="Field"><Select value={field} onChange={(e) => setField(e.target.value)} options={Object.keys(current)} /></Field>
        <div className="grid grid-cols-2 gap-3">
          <Field label="Current value"><Input value={current[field]} disabled /></Field>
          <Field label="New value"><Input value={value} onChange={(e) => setValue(e.target.value)} autoFocus /></Field>
        </div>
        <Field label="Reason (shown to approvers)"><Textarea value={reason} onChange={(e) => setReason(e.target.value)} placeholder="e.g. Firm renamed — SECP certificate of name change uploaded" /></Field>
        <div className="flex items-center gap-2 text-[12px] text-[var(--ink-3)]"><ShieldCheck className="size-3.5" />Approvers: Secretary General and President</div>
      </div>
    </Modal>
  );
}

export { dateTime };
