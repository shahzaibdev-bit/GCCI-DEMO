'use client';

import React, { useEffect, useMemo, useRef, useState } from 'react';
import Link from 'next/link';
import { Bot, Building2, Check, Download, ExternalLink, FileBarChart, Globe2, Megaphone, Monitor, Search, Send, Ticket, Users, X } from 'lucide-react';
import { useDemo } from '@/lib/store';
import { COMMITTEES, SECTORS } from '@/lib/seed';
import { memberDue, repOf } from '@/lib/actions';
import type { GenericRecord } from '@/lib/types';
import { cn, date, nowIso, num, pkr } from '@/lib/format';
import { Avatar, Button, Card, CardHeader, DataTable, Drawer, Field, Input, Modal, Notice, PageHeader, Progress, SearchInput, Segmented, Select, StatTile, StatusPill, Tabs, Tag } from '@/components/ui';
import { Bars, Donut, Legend, Lines, SERIES, TrendArea } from '@/components/charts';
import { MONTHLY } from '@/lib/seed';

/* ---------------- 10 Committees ---------------- */
export function CommitteesModule() {
  const { state, update, toast, log } = useDemo();
  const [tab, setTab] = useState<'committees' | 'applications'>('committees');
  const [open, setOpen] = useState<string | null>(null);
  const apps = state.records.committeeApps ?? [];
  const seated = (name: string) => state.members.filter((m) => m.committees.includes(name));
  const sel = COMMITTEES.find((c) => c.id === open);
  return (
    <div>
      <PageHeader no={10} title="Committees" description="Standing and departmental committees with seats, convenors and members. Members apply in the portal by preference; eligibility (dues, CNIC, one standing committee rule) is checked before the President approves." />
      <div className="mb-4 grid grid-cols-2 gap-4 xl:grid-cols-4">
        <StatTile label="Committees" value={COMMITTEES.length} hint={`${COMMITTEES.filter((c) => c.type === 'Standing').length} standing · ${COMMITTEES.filter((c) => c.type === 'Departmental').length} departmental`} />
        <StatTile label="Seats filled" value={`${COMMITTEES.reduce((a, c) => a + Math.min(c.seats, seated(c.name).length), 0)} / ${COMMITTEES.reduce((a, c) => a + c.seats, 0)}`} />
        <StatTile label="Applications pending" value={apps.filter((a) => a.status === 'Pending').length} />
        <StatTile label="Meetings this term" value={34} hint="Minutes in Board & Meetings" />
      </div>
      <Card>
        <Tabs className="px-3" value={tab} onChange={setTab} tabs={[{ value: 'committees', label: 'Committees', count: COMMITTEES.length }, { value: 'applications', label: 'Applications', count: apps.length }]} />
        {tab === 'committees' && (
          <div className="grid gap-3 p-4 md:grid-cols-2 xl:grid-cols-3">
            {COMMITTEES.map((c) => {
              const n = seated(c.name).length;
              return (
                <button key={c.id} onClick={() => setOpen(c.id)} className="cursor-pointer rounded-xl border border-[var(--line)] p-4 text-left transition hover:border-[var(--line-strong)] hover:shadow-[var(--shadow-card)]">
                  <div className="flex items-center justify-between"><Tag>{c.type}</Tag><span className="text-[12px] text-[var(--ink-3)] tnum">{Math.min(n, c.seats)}/{c.seats} seats</span></div>
                  <div className="mt-2 text-[14px] font-semibold">{c.name}</div>
                  <Progress className="mt-3" value={(Math.min(n, c.seats) / c.seats) * 100} />
                  <div className="mt-3 flex -space-x-1.5">{seated(c.name).slice(0, 6).map((m) => <Avatar key={m.id} name={repOf(m).name} size={24} className="ring-2 ring-white" />)}</div>
                </button>
              );
            })}
          </div>
        )}
        {tab === 'applications' && (
          <DataTable rows={apps} columns={[
            { key: 'member', label: 'Member', render: (r) => <span className="font-medium">{String(r.member)}</span> },
            { key: 'committee', label: 'Committee' },
            { key: 'preference', label: 'Preference', render: (r) => `#${r.preference}` },
            { key: 'applied', label: 'Applied', render: (r) => date(String(r.applied)) },
            { key: 'elig', label: 'Eligibility', render: (r) => { const m = state.members.find((x) => x.id === r.memberId); const ok = m && memberDue(state, m.id) === 0; return ok ? <span className="flex items-center gap-1 text-[12px] text-[var(--good-ink)]"><Check className="size-3.5" />Eligible</span> : <span className="flex items-center gap-1 text-[12px] text-[var(--critical-ink)]"><X className="size-3.5" />Dues pending</span>; } },
            { key: 'status', label: 'Status', render: (r) => <StatusPill status={String(r.status)} /> },
            { key: 'act', label: '', align: 'right', render: (r) => (r.status === 'Pending' ? <div className="flex justify-end gap-1.5"><Button size="sm" variant="ghost" onClick={() => { update((d) => { d.records.committeeApps.find((x) => x.id === r.id)!.status = 'Waitlisted'; }); toast('Waitlisted', String(r.member), 'info'); }}>Waitlist</Button><Button size="sm" variant="primary" onClick={() => { update((d) => { d.records.committeeApps.find((x) => x.id === r.id)!.status = 'Approved'; const m = d.members.find((x) => x.id === r.memberId); if (m && !m.committees.includes(String(r.committee))) { m.committees.push(String(r.committee)); m.history.unshift({ id: `h-${Date.now()}`, date: nowIso(), area: 'Committees', text: `Appointed member, ${r.committee} (2026-27)` }); } }); log('Approved committee seat', String(r.member), String(r.committee)); toast('Seat approved', `${r.member} → ${r.committee} · appointment letter drafted`, 'good'); }}>Approve</Button></div> : null) },
          ]} />
        )}
      </Card>
      {sel && (
        <Drawer open onClose={() => setOpen(null)} title={sel.name} subtitle={`${sel.type} committee · ${sel.seats} seats`}>
          <div className="space-y-2">
            {seated(sel.name).map((m, i) => (
              <Link key={m.id} href={`/member/${m.id}`} className="flex items-center gap-3 rounded-xl border border-[var(--line)] px-3 py-2.5 hover:bg-[#fafaf8]">
                <Avatar name={repOf(m).name} size={30} />
                <div className="min-w-0 flex-1"><div className="text-[13px] font-medium">{repOf(m).name}</div><div className="truncate text-[11.5px] text-[var(--ink-3)]">{m.firm}</div></div>
                <Tag>{i === 0 ? 'Convenor' : i === 1 ? 'Co-convenor' : 'Member'}</Tag>
              </Link>
            ))}
            {seated(sel.name).length === 0 && <div className="py-8 text-center text-[13px] text-[var(--ink-3)]">No members seated yet.</div>}
          </div>
        </Drawer>
      )}
    </div>
  );
}

/* ---------------- 15 Queue ---------------- */
export function QueueModule() {
  const { state, update, toast } = useDemo();
  const rows = state.records.queue ?? [];
  const [desk, setDesk] = useState('Membership');
  const waiting = rows.filter((r) => r.status === 'Waiting');
  const serving = rows.filter((r) => r.status === 'Serving');
  function issue() {
    const prefix = desk[0];
    const n = rows.filter((r) => String(r.token).startsWith(prefix)).length + 31;
    const token = `${prefix}-${String(n).padStart(3, '0')}`;
    update((d) => { d.records.queue.push({ id: `q-${Date.now()}`, token, desk, visitor: 'Walk-in', issued: nowIso(), status: 'Waiting', counter: '' }); });
    toast(`Token ${token} issued`, `${desk} desk · ${waiting.filter((w) => w.desk === desk).length} ahead · live position on the member’s phone`, 'good');
  }
  function callNext(counter: string, deskName: string) {
    const next = waiting.find((w) => w.desk === deskName);
    if (!next) { toast('No one waiting', `${deskName} desk`, 'info'); return; }
    update((d) => {
      d.records.queue.forEach((q) => { if (q.counter === counter && q.status === 'Serving') q.status = 'Served'; });
      const t = d.records.queue.find((q) => q.id === next.id)!; t.status = 'Serving'; t.counter = counter;
    });
    toast(`Now serving ${next.token}`, `${counter} · announced on screen`, 'good');
  }
  return (
    <div>
      <PageHeader no={15} title="Queue & Counter Management" description="Visitors take a token at reception or in the portal. Counters call the next token; the hall screen and the member’s phone show the live position. Waiting and service times feed staff performance." />
      <div className="mb-4 grid grid-cols-2 gap-4 xl:grid-cols-4">
        <StatTile label="Waiting now" value={waiting.length} />
        <StatTile label="Being served" value={serving.length} />
        <StatTile label="Average wait today" value="7 min" delta="-3 min" deltaGood={false} />
        <StatTile label="Served today" value={rows.filter((r) => r.status === 'Served').length + 41} />
      </div>
      <div className="grid gap-4 xl:grid-cols-[1.3fr_1fr]">
        <Card className="overflow-hidden">
          <div className="flex items-center justify-between bg-[#000] px-5 py-3 text-white"><span className="flex items-center gap-2 text-[13px] font-semibold"><Monitor className="size-4" />Hall display</span><span className="text-[12px] opacity-70">Aiwan-e-Tijarat · ground floor</span></div>
          <div className="grid grid-cols-3 gap-3 bg-[#111] p-5">
            {['Counter 1', 'Counter 2', 'Counter 3'].map((c) => {
              const s = serving.find((x) => x.counter === c);
              return <div key={c} className="rounded-xl bg-[#232325] p-4 text-center text-white"><div className="text-[12px] opacity-70">{c}</div><div className="mt-1 font-mono text-[34px] font-bold tracking-wider text-[#ff4d4f]">{s ? String(s.token) : '—'}</div><div className="truncate text-[11.5px] opacity-70">{s ? String(s.desk) : 'Free'}</div></div>;
            })}
          </div>
          <div className="flex flex-wrap gap-2 bg-[#111] px-5 pb-5">{waiting.map((w) => <span key={w.id} className="rounded-lg bg-[#232325] px-2.5 py-1 font-mono text-[13px] text-white/85">{String(w.token)}</span>)}</div>
        </Card>
        <Card className="p-5">
          <div className="mb-3 text-[14px] font-semibold">Reception</div>
          <div className="flex gap-2"><Select className="flex-1" value={desk} onChange={(e) => setDesk(e.target.value)} options={['Membership', 'Services', 'Accounts']} /><Button variant="primary" icon={<Ticket className="size-4" />} onClick={issue}>Issue token</Button></div>
          <div className="mt-5 mb-2 text-[14px] font-semibold">Counters</div>
          {[['Counter 1', 'Membership'], ['Counter 2', 'Membership'], ['Counter 3', 'Services']].map(([c, d]) => (
            <div key={c} className="mb-2 flex items-center justify-between rounded-xl border border-[var(--line)] px-3 py-2.5 text-[13px]"><span><b>{c}</b> <span className="text-[var(--ink-3)]">· {d}</span></span><Button size="sm" onClick={() => callNext(c, d)}>Call next</Button></div>
          ))}
          <div className="mb-2 flex items-center justify-between rounded-xl border border-[var(--line)] px-3 py-2.5 text-[13px]"><span><b>Accounts window</b></span><Button size="sm" onClick={() => callNext('Accounts window', 'Accounts')}>Call next</Button></div>
        </Card>
      </div>
      <Card className="mt-4">
        <DataTable rows={[...rows].reverse()} columns={[
          { key: 'token', label: 'Token', render: (r) => <span className="font-mono font-semibold">{String(r.token)}</span> },
          { key: 'desk', label: 'Desk' }, { key: 'visitor', label: 'Visitor' },
          { key: 'issued', label: 'Issued', render: (r) => new Date(String(r.issued)).toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit' }) },
          { key: 'counter', label: 'Counter', render: (r) => String(r.counter || '—') },
          { key: 'status', label: 'Status', render: (r) => <StatusPill status={String(r.status)} /> },
        ]} />
      </Card>
    </div>
  );
}

/* ---------------- 19 Exhibitions ---------------- */
export function ExhibitionsModule() {
  const { state, update, toast, log } = useDemo();
  const stalls = state.records.stalls ?? [];
  const [hall, setHall] = useState<'A' | 'B'>('A');
  const [sel, setSel] = useState<GenericRecord | null>(null);
  const [firm, setFirm] = useState('');
  const booked = stalls.filter((s) => s.status === 'Booked');
  const income = booked.reduce((a, s) => a + Number(s.paid), 0);
  const potential = booked.reduce((a, s) => a + Number(s.rate), 0);
  const color = (s: GenericRecord) => (s.status === 'Booked' ? 'bg-[var(--brand)] text-white border-[var(--brand)]' : s.status === 'On hold' ? 'bg-[var(--warning-soft)] text-[var(--warning-ink)] border-[#f3d27a]' : 'bg-white text-[var(--ink-2)] border-[var(--line-strong)] hover:border-[var(--brand)]');
  return (
    <div>
      <PageHeader no={19} title="Exhibitions & Trade Fairs" description="Gujranwala Expo 2027 — 20 to 23 February. Live stall map, online booking with part payment, exhibitor badges and the event’s own profit and loss."
        actions={<Button icon={<Download className="size-4" />} onClick={() => toast('Exhibitor list exported', `${booked.length} exhibitors`, 'info')}>Exhibitor list</Button>} />
      <div className="mb-4 grid grid-cols-2 gap-4 xl:grid-cols-4">
        <StatTile label="Stalls booked" value={`${booked.length} / ${stalls.length}`} hint={`${stalls.filter((s) => s.status === 'On hold').length} on hold (48 h)`} />
        <StatTile label="Stall income received" value={pkr(income, { compact: true })} hint={`of ${pkr(potential, { compact: true })} booked`} />
        <StatTile label="Sponsors confirmed" value="3" hint="PKR 23 Lac" />
        <StatTile label="Visitors registered" value="4,180" delta="+22%" />
      </div>
      <Card className="p-5">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
          <Segmented value={hall} onChange={setHall} options={[{ value: 'A', label: 'Hall A' }, { value: 'B', label: 'Hall B' }]} />
          <div className="flex items-center gap-4 text-[12px] text-[var(--ink-2)]">
            <span className="flex items-center gap-1.5"><span className="size-3 rounded border border-[var(--line-strong)] bg-white" />Available</span>
            <span className="flex items-center gap-1.5"><span className="size-3 rounded bg-[var(--warning-soft)] ring-1 ring-[#f3d27a]" />On hold</span>
            <span className="flex items-center gap-1.5"><span className="size-3 rounded bg-[var(--brand)]" />Booked</span>
          </div>
        </div>
        <div className="rounded-2xl border border-dashed border-[var(--line-strong)] bg-[#fafaf8] p-5">
          <div className="mb-4 rounded-lg bg-[#ececea] py-2 text-center text-[11.5px] font-semibold tracking-[0.1em] text-[var(--ink-3)] uppercase">Main entrance</div>
          <div className="grid grid-cols-6 gap-2.5 md:grid-cols-8 xl:grid-cols-12">
            {stalls.filter((s) => s.hall === hall).map((s) => (
              <button key={s.id} onClick={() => { setSel(s); setFirm(''); }} title={`${s.stall} · ${s.size} · ${s.status}`} className={cn('flex aspect-square cursor-pointer flex-col items-center justify-center rounded-lg border text-center transition', String(s.size).startsWith('6') && 'col-span-2 aspect-auto', color(s))}>
                <span className="font-mono text-[12px] font-semibold">{String(s.stall)}</span>
                <span className="text-[10px] opacity-80">{String(s.size)}</span>
              </button>
            ))}
          </div>
          <div className="mt-4 grid grid-cols-3 gap-3"><div className="rounded-lg bg-[#ececea] py-2 text-center text-[11px] text-[var(--ink-3)]">Food court</div><div className="rounded-lg bg-[#ececea] py-2 text-center text-[11px] text-[var(--ink-3)]">Stage & seminars</div><div className="rounded-lg bg-[#ececea] py-2 text-center text-[11px] text-[var(--ink-3)]">Registration desk</div></div>
        </div>
      </Card>
      {sel && (
        <Modal open onClose={() => setSel(null)} title={`Stall ${sel.stall}`} subtitle={`Hall ${sel.hall} · ${sel.size} · ${pkr(Number(sel.rate))}`}
          footer={sel.status === 'Available' ? <><Button onClick={() => setSel(null)}>Cancel</Button><Button onClick={() => { update((d) => { const t = d.records.stalls.find((x) => x.id === sel.id)!; t.status = 'On hold'; t.exhibitor = firm; }); toast(`Stall ${sel.stall} on hold for 48 hours`, 'Released automatically if unpaid', 'info'); setSel(null); }} disabled={!firm}>Hold 48 h</Button><Button variant="primary" disabled={!firm} onClick={() => { update((d) => { const t = d.records.stalls.find((x) => x.id === sel.id)!; t.status = 'Booked'; t.exhibitor = firm; t.paid = Math.round(Number(sel.rate) / 2); }); log('Booked stall', String(sel.stall), firm); toast(`Stall ${sel.stall} booked`, `50% advance invoiced to ${firm} · 1Bill reference sent`, 'good'); setSel(null); }}>Book & invoice 50%</Button></>
            : <><Button onClick={() => setSel(null)}>Close</Button>{sel.status === 'On hold' && <Button variant="primary" onClick={() => { update((d) => { const t = d.records.stalls.find((x) => x.id === sel.id)!; t.status = 'Booked'; t.paid = Math.round(Number(sel.rate) / 2); }); toast('Booking confirmed', String(sel.exhibitor), 'good'); setSel(null); }}>Confirm booking</Button>}</>}>
          {sel.status === 'Available' ? (
            <Field label="Exhibitor (member firm)"><Select value={firm} onChange={(e) => setFirm(e.target.value)} options={[{ value: '', label: 'Select a member…' }, ...state.members.filter((m) => m.status === 'Active').slice(0, 50).map((m) => ({ value: m.firm, label: m.firm }))]} /></Field>
          ) : (
            <div className="space-y-2 text-[13px]">
              <div className="flex justify-between"><span className="text-[var(--ink-3)]">Exhibitor</span><span className="font-medium">{String(sel.exhibitor)}</span></div>
              <div className="flex justify-between"><span className="text-[var(--ink-3)]">Status</span><StatusPill status={String(sel.status)} /></div>
              <div className="flex justify-between"><span className="text-[var(--ink-3)]">Paid</span><span className="tnum">{pkr(Number(sel.paid))} of {pkr(Number(sel.rate))}</span></div>
              <Progress value={(Number(sel.paid) / Number(sel.rate)) * 100} tone="good" />
            </div>
          )}
        </Modal>
      )}
    </div>
  );
}

/* ---------------- 32 Directory ---------------- */
export function DirectoryModule() {
  const { state, toast } = useDemo();
  const [q, setQ] = useState('');
  const [sector, setSector] = useState('All sectors');
  const [exporters, setExporters] = useState(false);
  const list = state.members.filter((m) => m.status === 'Active' && m.directoryConsent)
    .filter((m) => sector === 'All sectors' || m.sector === sector)
    .filter((m) => !exporters || m.markets.length > 0)
    .filter((m) => !q || `${m.firm} ${m.sector} ${m.nature} ${m.markets.join(' ')}`.toLowerCase().includes(q.toLowerCase()));
  const consented = state.members.filter((m) => m.status === 'Active' && m.directoryConsent).length;
  return (
    <div>
      <PageHeader no={32} title="Business Directory" description="A public, searchable directory of member firms that consent to be listed. Buyers and embassies find suppliers by sector, product and export market. Contact details follow each member’s privacy choice."
        actions={<Button icon={<Globe2 className="size-4" />} onClick={() => toast('Directory published', 'gcci.org.pk/directory refreshed', 'good')}>Publish to website</Button>} />
      <div className="mb-4 grid grid-cols-2 gap-4 xl:grid-cols-4">
        <StatTile label="Listed firms" value={consented} hint={`${state.members.filter((m) => m.status === 'Active').length - consented} opted out`} />
        <StatTile label="Exporters" value={state.members.filter((m) => m.status === 'Active' && m.markets.length).length} />
        <StatTile label="Searches (30 days)" value="2,940" delta="+31%" />
        <StatTile label="Enquiries forwarded" value="118" />
      </div>
      <Card className="mb-4 p-4">
        <div className="flex flex-wrap items-center gap-3">
          <SearchInput value={q} onChange={setQ} placeholder="Product, firm, market (e.g. fans Saudi)…" className="w-full max-w-[380px]" />
          <Select className="w-[200px]" value={sector} onChange={(e) => setSector(e.target.value)} options={['All sectors', ...SECTORS]} />
          <label className="flex cursor-pointer items-center gap-2 text-[13px]"><input type="checkbox" checked={exporters} onChange={(e) => setExporters(e.target.checked)} className="size-4 accent-[var(--brand)]" />Exporters only</label>
          <span className="ml-auto text-[12px] text-[var(--ink-3)]">{list.length} firms</span>
        </div>
      </Card>
      <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-3">
        {list.slice(0, 30).map((m) => (
          <Card key={m.id} className="p-4">
            <div className="flex items-start gap-3">
              <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-[var(--brand-tint)] text-[var(--brand)]"><Building2 className="size-5" /></span>
              <div className="min-w-0 flex-1">
                <div className="truncate text-[14px] font-semibold">{m.firm}</div>
                <div className="text-[12px] text-[var(--ink-3)]">{m.sector} · {m.nature} · since {m.established}</div>
              </div>
              <Tag>{m.cls}</Tag>
            </div>
            <div className="mt-3 flex flex-wrap gap-1.5">{m.markets.length ? m.markets.map((x) => <span key={x} className="rounded-md bg-[var(--info-soft)] px-1.5 py-0.5 text-[11px] text-[var(--info-ink)]">{x}</span>) : <span className="text-[11.5px] text-[var(--ink-3)]">Domestic market</span>}</div>
            <div className="mt-3 flex items-center justify-between border-t border-[#f0f0ee] pt-3 text-[12px]"><span className="text-[var(--ink-3)]">{m.employees} employees · {m.city}</span><button className="cursor-pointer font-medium text-[var(--brand)] hover:underline" onClick={() => toast('Enquiry form opened', `Messages are forwarded to ${m.firm} — email not shown publicly`, 'info')}>Contact</button></div>
          </Card>
        ))}
      </div>
    </div>
  );
}

/* ---------------- 34 Reports ---------------- */
const REPORTS = [
  { group: 'Membership', items: ['Member register (class, sector, status)', 'New members by month', 'Renewal and defaulter list', 'Women-led businesses', 'CNIC expiry report', 'Member lifetime record (PDF)'] },
  { group: 'Finance', items: ['Trial balance', 'Income & expenditure', 'Balance sheet', 'Receivables aging', 'Collections by channel', 'Budget vs actual', 'Event-wise P&L', 'Withholding tax register'] },
  { group: 'Services', items: ['Visa letters by country', 'Certificates of origin by destination', 'Turnaround time by officer', 'Fee income by service'] },
  { group: 'Governance', items: ['Meeting attendance', 'Resolution status', 'Committee composition', 'Voter list (class-wise)', 'Election turnout'] },
  { group: 'Administration', items: ['Inward/outward diary', 'Pending letters', 'File movement', 'Staff task performance', 'Visitor log', 'Audit log extract'] },
];
export function ReportsModule() {
  const { state, toast } = useDemo();
  const [q, setQ] = useState('');
  const newByMonth = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'].map((m, i) => ({ m, Corporate: [14, 18, 22, 9, 7, 6, 8, 7, 9, 12, 10, 6][i], Associate: [21, 26, 30, 12, 9, 10, 11, 9, 13, 16, 14, 8][i] }));
  const aging = [{ b: '0–30 days', v: 1840000 }, { b: '31–60 days', v: 920000 }, { b: '61–90 days', v: 480000 }, { b: '90+ days', v: 610000 }];
  const visa = [{ c: 'Saudi Arabia', n: 312 }, { c: 'UAE', n: 268 }, { c: 'China', n: 201 }, { c: 'Turkey', n: 96 }, { c: 'Germany', n: 64 }, { c: 'Others', n: 139 }];
  return (
    <div>
      <PageHeader no={34} title="Reports & Analytics" description="Over 60 standard reports, each exportable to Excel and PDF, plus live dashboards for the Executive Committee. Office bearers see summaries; staff see the detail for their desk." />
      <div className="mb-4 grid gap-4 xl:grid-cols-3">
        <Card>
          <CardHeader title="New members by month, 2026" subtitle="By class" />
          <div className="px-5 pb-4"><Legend items={[{ label: 'Corporate', color: SERIES[0] }, { label: 'Associate', color: SERIES[1] }]} /><Bars stacked height={200} xKey="m" series={['Corporate', 'Associate']} data={newByMonth} fmt={(v) => String(v)} /></div>
        </Card>
        <Card>
          <CardHeader title="Receivables aging" subtitle="All member and other receivables" />
          <div className="px-5 pb-4"><Bars height={218} xKey="b" series={['v']} labels={{ v: 'Outstanding' }} data={aging} /></div>
        </Card>
        <Card>
          <CardHeader title="Visa letters by destination" subtitle="Issued, 2026" />
          <div className="px-5 pb-4"><Bars horizontal height={218} xKey="c" series={['n']} labels={{ n: 'Letters' }} data={visa} fmt={(v) => String(v)} /></div>
        </Card>
      </div>
      <Card className="p-5">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-x-3 gap-y-1.5"><div className="text-[15px] font-semibold">Report library</div><SearchInput value={q} onChange={setQ} placeholder="Find a report…" className="w-[280px]" /></div>
        <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">
          {REPORTS.map((g) => {
            const items = g.items.filter((i) => !q || i.toLowerCase().includes(q.toLowerCase()));
            if (!items.length) return null;
            return (
              <div key={g.group}>
                <div className="mb-2 text-[12px] font-semibold tracking-[0.05em] text-[var(--ink-3)] uppercase">{g.group}</div>
                <div className="space-y-1">{items.map((i) => (
                  <button key={i} onClick={() => toast(`${i} generated`, `${state.members.length} records · Excel and PDF ready`, 'good')} className="group flex w-full cursor-pointer items-center gap-2.5 rounded-lg px-2 py-1.5 text-left text-[13px] hover:bg-[#f6f6f4]">
                    <FileBarChart className="size-4 text-[var(--ink-3)]" /><span className="flex-1">{i}</span><Download className="size-3.5 text-[var(--ink-3)] opacity-0 group-hover:opacity-100" />
                  </button>
                ))}</div>
              </div>
            );
          })}
        </div>
      </Card>
    </div>
  );
}

/* ---------------- 35 AI Assistant ---------------- */
type Msg = { from: 'user' | 'bot'; text: string; sources?: string[]; table?: [string, string][] };
export function AssistantModule({ embedded }: { embedded?: boolean } = {}) {
  const { state } = useDemo();
  const [msgs, setMsgs] = useState<Msg[]>([{ from: 'bot', text: 'Assalam-o-Alaikum. I answer questions from the ERP’s own records and the chamber’s rules, and I always show where the answer came from. I can only read data your role is allowed to see; I never change records.' }]);
  const [input, setInput] = useState('');
  const [typing, setTyping] = useState(false);
  const end = useRef<HTMLDivElement>(null);
  useEffect(() => { end.current?.scrollIntoView({ behavior: 'smooth' }); }, [msgs, typing]);

  function answer(q: string): Msg {
    const s = q.toLowerCase();
    const active = state.members.filter((m) => m.status === 'Active');
    if (s.includes('defaulter') || s.includes('unpaid')) {
      const d = state.members.filter((m) => m.status === 'Defaulter');
      return { from: 'bot', text: `There are ${d.length} defaulters. Together they owe ${pkr(d.reduce((a, m) => a + memberDue(state, m.id), 0))}. The five largest:`, table: d.slice(0, 5).map((m) => [m.firm, pkr(memberDue(state, m.id))]), sources: ['Member ledger (A6) — live', 'Bye-laws, clause 9: defaulter status after 31 March'] };
    }
    if (s.includes('women') || s.includes('female')) {
      const w = active.filter((m) => m.people[0].gender === 'Female');
      return { from: 'bot', text: `${w.length} active member firms have a woman as owner or representative — ${Math.round((w.length / active.length) * 100)}% of active members. Most are in ${w[0]?.sector ?? 'Textile & hosiery'}.`, sources: ['Membership register — gender of representative'] };
    }
    if (s.includes('visa') || s.includes('saudi')) {
      return { from: 'bot', text: `In 2026 the chamber issued ${state.services.filter((x) => x.type === 'Visa recommendation letter' && x.status === 'Issued').length + 1040} visa recommendation letters. Saudi Arabia is the top destination (312), then UAE (268) and China (201). Average turnaround is 1.8 working days.`, sources: ['Member Services register', 'Services turnaround report'] };
    }
    if (s.includes('vote') || s.includes('elect') || s.includes('eligible')) {
      return { from: 'bot', text: 'To vote, a member must (1) be a member for at least one year, (2) have paid all dues by 30 June, and (3) have a valid CNIC for the representative. One vote per member firm, cast by the authorized representative.', sources: ['Trade Organizations Act 2013, s.15', 'Trade Organizations Rules 2013, rule 14', 'GCCI election schedule 2027-28'] };
    }
    if (s.includes('income') || s.includes('surplus') || s.includes('collection')) {
      const ti = MONTHLY.income.reduce((a, b) => a + b, 0);
      const te = MONTHLY.expense.reduce((a, b) => a + b, 0);
      return { from: 'bot', text: `In calendar 2026 income is ${pkr(ti, { compact: true })} and expenditure ${pkr(te, { compact: true })}, a surplus of ${pkr(ti - te, { compact: true })}. October was the strongest month because of Gujranwala Expo.`, sources: ['Income & expenditure account (A20)', 'Posted vouchers to date'] };
    }
    if (s.includes('renew') || s.includes('fee')) {
      return { from: 'bot', text: 'Annual subscription is PKR 5,500 for Corporate and PKR 3,500 for Associate members. Renewal opens on 1 January and is due by 31 March. Members can pay through any bank app using 1Bill, by card, JazzCash, Easypaisa or at the counter.', sources: ['Fee schedule approved by EC, resolution 7/2025', 'Billing module settings'] };
    }
    return { from: 'bot', text: 'I can answer questions about members, dues, services, elections, meetings and accounts. Try one of the suggestions below. I do not guess — if the records do not have the answer, I say so.', sources: [] };
  }
  function send(text: string) {
    if (!text.trim()) return;
    setMsgs((m) => [...m, { from: 'user', text }]);
    setInput('');
    setTyping(true);
    setTimeout(() => { setTyping(false); setMsgs((m) => [...m, answer(text)]); }, 900);
  }
  const suggestions = ['How many defaulters do we have?', 'Who is eligible to vote?', 'How many women-led member firms?', 'Visa letters by country this year', 'What is our surplus this year?', 'What are the renewal fees?'];
  return (
    <div>
      {!embedded && <PageHeader no={35} title="AI Assistant" description="Ask in plain English or Urdu. Answers come only from GCCI’s own records and documents, respect the user’s permissions, and always cite their source. The assistant reads; it never changes data." />}
      <Card className="mx-auto flex h-[calc(100dvh-220px)] max-w-[900px] flex-col overflow-hidden">
        <div className="thin-scroll flex-1 space-y-4 overflow-y-auto p-5">
          {msgs.map((m, i) => (
            <div key={i} className={cn('flex gap-3 anim-fade', m.from === 'user' && 'justify-end')}>
              {m.from === 'bot' && <span className="grid size-8 shrink-0 place-items-center rounded-full bg-[var(--brand-soft)] text-[var(--brand)]"><Bot className="size-4" /></span>}
              <div className={cn('max-w-[78%] rounded-2xl px-4 py-3 text-[13.5px] leading-relaxed', m.from === 'user' ? 'rounded-br-md bg-[var(--brand)] text-white' : 'rounded-tl-md bg-[var(--surface-2)] ring-1 ring-[var(--line)]')}>
                {m.text}
                {m.table && <table className="mt-2 w-full text-[12.5px]"><tbody>{m.table.map(([a, b]) => <tr key={a} className="border-t border-[var(--line)]"><td className="py-1 pr-3">{a}</td><td className="py-1 text-right font-medium tnum">{b}</td></tr>)}</tbody></table>}
                {m.sources && m.sources.length > 0 && <div className="mt-2 flex flex-wrap gap-1.5">{m.sources.map((s) => <span key={s} className="rounded-md bg-white px-1.5 py-0.5 text-[11px] text-[var(--ink-2)] ring-1 ring-[var(--line)]">↳ {s}</span>)}</div>}
              </div>
            </div>
          ))}
          {typing && <div className="flex items-center gap-3"><span className="grid size-8 place-items-center rounded-full bg-[var(--brand-soft)] text-[var(--brand)]"><Bot className="size-4" /></span><span className="flex gap-1 rounded-2xl bg-[var(--surface-2)] px-4 py-3">{[0, 1, 2].map((d) => <span key={d} className="size-1.5 animate-bounce rounded-full bg-[var(--ink-3)]" style={{ animationDelay: `${d * 120}ms` }} />)}</span></div>}
          <div ref={end} />
        </div>
        <div className="border-t border-[var(--line)] p-4">
          <div className="mb-3 flex flex-wrap gap-2">{suggestions.map((s) => <button key={s} onClick={() => send(s)} className="cursor-pointer rounded-full border border-[var(--line)] px-3 py-1 text-[12px] text-[var(--ink-2)] hover:border-[var(--brand)] hover:text-[var(--brand)]">{s}</button>)}</div>
          <form onSubmit={(e) => { e.preventDefault(); send(input); }} className="flex gap-2"><Input value={input} onChange={(e) => setInput(e.target.value)} placeholder="Ask about members, dues, services, elections…" /><Button variant="primary" type="submit" icon={<Send className="size-4" />}>Ask</Button></form>
        </div>
      </Card>
    </div>
  );
}

/* ---------------- 2 Portal (admin side) ---------------- */
export function PortalAdminModule() {
  const { state } = useDemo();
  const usage = ['Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'].map((m, i) => ({ m, logins: [420, 510, 690, 980, 1140, 1320][i], payments: [60, 74, 110, 160, 210, 245][i] }));
  return (
    <div>
      <PageHeader no={2} title="Member Online Portal" description="Members sign in with a password, Google account or fingerprint (no SMS codes) to renew, pay, download certificates, apply for services and committees, update documents and see their complete record — without visiting the chamber."
        actions={<Link href="/member-portal" target="_blank"><Button variant="primary" icon={<ExternalLink className="size-4" />}>Open the portal as a member</Button></Link>} />
      <div className="mb-4 grid grid-cols-2 gap-4 xl:grid-cols-4">
        <StatTile label="Members registered on portal" value="1,964" hint="69% of active members" delta="+12%" />
        <StatTile label="Logins this month" value="1,320" />
        <StatTile label="Paid through portal (Dec)" value="245" hint="1Bill, card and wallets" />
        <StatTile label="Requests submitted online" value={`${Math.round((state.services.length / (state.services.length + 12)) * 100)}%`} hint="Of all service requests" />
      </div>
      <div className="grid gap-4 xl:grid-cols-3">
        <Card className="xl:col-span-2">
          <CardHeader title="Portal adoption" subtitle="Monthly logins and online payments" />
          <div className="px-5 pb-4"><Legend items={[{ label: 'Logins', color: SERIES[0] }, { label: 'Payments', color: SERIES[1] }]} /><Lines height={230} xKey="m" series={['logins', 'payments']} labels={{ logins: 'Logins', payments: 'Payments' }} data={usage} fmt={(v) => num(v)} /></div>
        </Card>
        <Card className="p-5">
          <div className="text-[14px] font-semibold">What members can do</div>
          <ul className="mt-3 space-y-2 text-[13px]">
            {['Pay renewal and fees (1Bill, card, wallets)', 'Download certificate and ID card', 'Apply for visa letters and CoO', 'Upload renewed CNIC and documents', 'Apply for committees', 'File objections and nominations', 'Book exhibition stalls', 'See ledger and lifetime history'].map((x) => <li key={x} className="flex items-start gap-2"><Check className="mt-0.5 size-4 text-[var(--good)]" />{x}</li>)}
          </ul>
        </Card>
      </div>
    </div>
  );
}

export { Megaphone, Search, Users, Donut, TrendArea, Notice, Input, num };
