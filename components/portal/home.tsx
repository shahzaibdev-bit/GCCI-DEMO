'use client';

import React, { useState } from 'react';
import {
  AlertTriangle, ArrowRight, BadgeCheck, Camera, Check, CheckCircle2, ChevronRight, Download, FileText, IdCard, Landmark, Lock, Plane, ScanLine,
  Sparkles, Stamp, Upload, Users, Vote, X,
} from 'lucide-react';
import { Emblem } from '@/components/brand';
import { Button, Card, Modal, Notice, Portrait, QrCode, StatusPill, Timeline } from '@/components/ui';
import { MembershipCertificate } from '@/components/modules/certificates';
import { useDemo } from '@/lib/store';
import { memberDue, openInvoices, repOf } from '@/lib/actions';
import { cn, date, daysBetween, maskCnic, nowIso, pkr } from '@/lib/format';
import { FEES, forMember, renewalRisk } from '@/lib/portal';
import type { Member } from '@/lib/types';
import { usePortal } from './shell';
import { OppCard } from './engage';

/* ------------------------------------------------------------------ */
export function IdCardVisual({ m, big }: { m: Member; big?: boolean }) {
  const rep = repOf(m);
  const photo = m.photos.find((p) => p.status === 'Current') ?? m.photos[0];
  const valid = m.status === 'Active';
  return (
    <div className={cn('relative overflow-hidden rounded-2xl bg-gradient-to-br from-[#1d1d20] via-[#111] to-black text-white shadow-[0_18px_40px_rgb(0_0_0/25%)]', big ? 'p-6' : 'p-4')}>
      <div className="pointer-events-none absolute -top-16 -right-16 size-48 rounded-full bg-[var(--accent)] opacity-25 blur-3xl" />
      <div className="relative flex items-center gap-2"><Emblem className={cn('rounded-full bg-white p-px', big ? 'size-8' : 'size-6')} /><span className={cn('font-bold tracking-[0.14em] uppercase opacity-80', big ? 'text-[10.5px]' : 'text-[8.5px]')}>Gujranwala Chamber of Commerce & Industry</span></div>
      <div className={cn('relative flex gap-3', big ? 'mt-5' : 'mt-3')}>
        <Portrait name={rep.name} hue={photo?.hue ?? 150} size={big ? 64 : 44} className="border-white/25" dim={!valid} />
        <div className="min-w-0 flex-1">
          <div className={cn('truncate font-bold', big ? 'text-[17px]' : 'text-[13px]')}>{m.firm}</div>
          <div className={cn('truncate opacity-80', big ? 'text-[13px]' : 'text-[11px]')}>{rep.name}</div>
          <div className={cn('font-mono opacity-80', big ? 'mt-1 text-[12px]' : 'text-[10.5px]')}>{m.no}</div>
          <div className={cn('mt-1.5 inline-flex items-center gap-1 rounded-full px-2 py-0.5 font-bold', big ? 'text-[11px]' : 'text-[9.5px]', valid ? 'bg-[#0aac23]/20 text-[#6ae57a]' : 'bg-[var(--accent)]/25 text-[#ff9b9d]')}>{valid ? <><Check className="size-3" />Valid till {date(m.expiry)}</> : <><AlertTriangle className="size-3" />Renewal due</>}</div>
        </div>
        <div className="self-end rounded-lg bg-white p-1"><QrCode value={m.no} size={big ? 64 : 42} /></div>
      </div>
      <div className={cn('relative mt-3 flex justify-between border-t border-white/10 pt-2 font-semibold opacity-60', big ? 'text-[11px]' : 'text-[9.5px]')}><span>{m.cls} member</span><span>Since {new Date(m.joined).getFullYear()}</span></div>
    </div>
  );
}

/* ------------------------------------------------------------------ */
export function HomePage() {
  const { state, update, toast } = useDemo();
  const { m, go, pay, openChat, registered, setRegistered } = usePortal();
  const rep = repOf(m);
  const due = memberDue(state, m.id);
  const open = openInvoices(state, m.id);
  const opp = forMember(state, m);
  const requests = state.services.filter((s) => s.memberId === m.id && s.status !== 'Cancelled').slice(0, 3);
  const cnicDays = daysBetween(rep.cnicExpiry);
  const events = (state.records.events ?? []).filter((e) => e.status === 'Registration open').slice(0, 3);
  const risk = renewalRisk(state, m);
  const years = new Date().getFullYear() - new Date(m.joined).getFullYear() || 1;
  const hour = new Date().getHours();
  const [upload, setUpload] = useState(false);

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <div className="text-[13px] font-semibold text-[var(--ink-3)]">{hour < 12 ? 'Good morning' : hour < 17 ? 'Good afternoon' : 'Good evening'} · Assalam-o-Alaikum</div>
          <h1 className="font-[family-name:var(--font-display)] text-[28px] font-extrabold tracking-[-0.03em]">{rep.name.split(' ')[0]} {rep.name.split(' ').slice(-1)[0]}</h1>
        </div>
        <button onClick={() => openChat()} className="inline-flex cursor-pointer items-center gap-2 rounded-xl border border-[var(--line)] bg-white px-3.5 py-2 text-[13px] font-semibold text-[var(--ink-2)] hover:border-[#111] md:hidden"><Sparkles className="size-4 text-[var(--accent)]" />Ask GCCI</button>
      </div>

      {due > 0 && (
        <div className="relative overflow-hidden rounded-3xl bg-[#0b0b0c] p-6 text-white sm:p-7">
          <div className="pointer-events-none absolute -top-24 -right-16 size-72 rounded-full bg-[var(--accent)] opacity-30 blur-[90px]" />
          <div className="relative grid gap-6 md:grid-cols-[1fr_auto] md:items-center">
            <div>
              <div className="inline-flex items-center gap-1.5 rounded-full bg-white/10 px-2.5 py-1 text-[11.5px] font-bold text-white/80"><Sparkles className="size-3.5 text-[#ff8a8c]" />Personal reminder</div>
              <h2 className="mt-3 font-[family-name:var(--font-display)] text-[24px] leading-tight font-extrabold tracking-[-0.03em] sm:text-[28px]">{rep.name.split(' ')[0]} sahab, {m.firm} has been with GCCI for {years} years.</h2>
              <p className="mt-2 max-w-[560px] text-[14.5px] leading-relaxed text-white/70">Your 2026-27 renewal is due. Renew now to keep your certificate, visa letters and <span className="font-bold text-white">your vote in Election 2026-28</span>.</p>
              <div className="mt-4 flex flex-wrap gap-2 text-[12px] font-semibold text-white/60">{['Certificate & QR card', 'Visa & CoO letters', 'Voter list', 'Buyer enquiries'].map((x) => <span key={x} className="inline-flex items-center gap-1 rounded-full border border-white/10 px-2.5 py-1"><Lock className="size-3" />{x}</span>)}</div>
            </div>
            <div className="rounded-2xl bg-white p-5 text-[#111] md:w-[260px]">
              <div className="text-[12.5px] font-semibold text-[var(--ink-3)]">{m.cls} renewal · 2026-27</div>
              <div className="font-[family-name:var(--font-display)] text-[32px] font-extrabold tracking-[-0.03em]">{pkr(due)}</div>
              <div className="text-[12px] text-[var(--ink-3)]">1Bill ref <span className="font-mono font-semibold text-[var(--ink)]">{open[0]?.billRef}</span></div>
              <Button variant="accent" className="mt-4 h-11 w-full" onClick={() => pay(open[0]?.id)}>Renew now<ArrowRight className="size-4" /></Button>
              <div className="mt-2 text-center text-[11.5px] text-[var(--ink-3)]">Bank app · Card · JazzCash · Easypaisa</div>
            </div>
          </div>
        </div>
      )}

      {cnicDays < 60 && <Notice tone={cnicDays < 0 ? 'critical' : 'warning'} title={cnicDays < 0 ? 'The representative’s CNIC on record has expired' : `The representative’s CNIC expires in ${cnicDays} days`} action={<Button size="sm" icon={<Camera className="size-3.5" />} onClick={() => setUpload(true)}>Upload new CNIC</Button>}>Services and voting need a valid CNIC. AI reads the new card and the desk approves within a day.</Notice>}

      <div className="grid gap-5 lg:grid-cols-[1.35fr_1fr]">
        <Card className="p-5">
          <div className="mb-3 flex flex-wrap items-center justify-between gap-x-3 gap-y-1.5"><div className="text-[15px] font-bold">Quick actions</div></div>
          <div className="grid grid-cols-3 gap-2.5 sm:grid-cols-6 lg:grid-cols-3 xl:grid-cols-6">
            {([['Pay dues', Landmark, () => pay()], ['Visa letter', Plane, () => go('services', 'visa')], ['Cert. of Origin', Stamp, () => go('services', 'coo')], ['Certificate', BadgeCheck, () => go('membership')], ['Upload doc', Upload, () => setUpload(true)], ['Ask GCCI', Sparkles, () => openChat()]] as const).map(([l, I, f]) => (
              <button key={l} onClick={f} className="group flex cursor-pointer flex-col items-center gap-2 rounded-2xl border border-[var(--line)] p-3 text-center transition hover:-translate-y-0.5 hover:border-[#111] hover:shadow-[var(--shadow-hover)]"><span className={cn('grid size-10 place-items-center rounded-xl transition', l === 'Ask GCCI' ? 'bg-[var(--accent)] text-white' : 'bg-[#f2f2f3] group-hover:bg-[#111] group-hover:text-white')}><I className="size-[18px]" /></span><span className="text-[11.5px] leading-tight font-bold">{l}</span></button>
            ))}
          </div>
        </Card>
        <IdCardVisual m={m} />
      </div>

      <div className="grid gap-5 lg:grid-cols-[1.35fr_1fr]">
        <div>
          <div className="mb-3 flex flex-wrap items-end justify-between gap-x-3 gap-y-1.5"><div><div className="text-[15px] font-bold">For your trade</div><div className="text-[12.5px] text-[var(--ink-3)]">Matched to <span className="font-semibold text-[var(--ink-2)]">{m.sector}</span> · summaries by AI</div></div><button onClick={() => go('opportunities')} className="inline-flex cursor-pointer items-center gap-1 text-[13px] font-bold hover:text-[var(--accent)]">See all {opp.all.length}<ChevronRight className="size-4" /></button></div>
          <div className="grid gap-3 md:grid-cols-2">{opp.all.slice(0, 2).map((o) => <OppCard key={o.id} o={o} />)}</div>
        </div>
        <div className="space-y-5">
          <Card className="p-5">
            <div className="mb-2 flex flex-wrap items-center justify-between gap-x-3 gap-y-1.5"><div className="text-[15px] font-bold">My requests</div><button onClick={() => go('services')} className="cursor-pointer text-[12.5px] font-bold text-[var(--ink-3)] hover:text-[var(--ink)]">All</button></div>
            {requests.length === 0 && <p className="py-4 text-[13px] text-[var(--ink-3)]">No requests yet. Apply for a visa letter or CoO from Services.</p>}
            <ul className="divide-y divide-[var(--line)]">{requests.map((r) => <li key={r.id} className="flex items-center gap-3 py-2.5"><FileText className="size-4 text-[var(--ink-3)]" /><div className="min-w-0 flex-1"><div className="truncate text-[13px] font-bold">{r.type}</div><div className="text-[11.5px] text-[var(--ink-3)]">{r.no} · {date(r.submitted)}</div></div><StatusPill status={r.status} /></li>)}</ul>
          </Card>
          <Card className="p-5">
            <div className="mb-2 flex flex-wrap items-center justify-between gap-x-3 gap-y-1.5"><div className="text-[15px] font-bold">Coming up</div><button onClick={() => go('events')} className="cursor-pointer text-[12.5px] font-bold text-[var(--ink-3)] hover:text-[var(--ink)]">Events</button></div>
            <ul className="space-y-2.5">{events.map((e) => { const d = new Date(String(e.date)); const reg = registered.includes(e.id); return (
              <li key={e.id} className="flex items-center gap-3"><div className="grid w-11 shrink-0 place-items-center rounded-xl bg-[#f2f2f3] py-1 text-center"><span className="text-[9.5px] font-bold text-[var(--accent)] uppercase">{d.toLocaleString('en', { month: 'short' })}</span><span className="text-[16px] leading-none font-extrabold">{d.getDate()}</span></div><div className="min-w-0 flex-1"><div className="truncate text-[13px] font-bold">{String(e.title)}</div><div className="text-[11.5px] text-[var(--ink-3)]">{Number(e.fee) ? pkr(Number(e.fee)) : 'Free for members'}</div></div>
                {reg ? <span className="inline-flex items-center gap-1 text-[12px] font-bold text-[var(--good-ink)]"><Check className="size-3.5" />Going</span> : <Button size="sm" onClick={() => { setRegistered((r) => [...r, e.id]); update((dd) => { const ev = dd.records.events.find((x) => x.id === e.id); if (ev) ev.registered = Number(ev.registered) + 1; }); toast('Registered', `${String(e.title)} · QR ticket in Events`, 'good'); }}>Register</Button>}
              </li>
            ); })}</ul>
          </Card>
        </div>
      </div>

      {risk.score > 0 && due === 0 && <Notice tone="info" title="Tip">Turn on phone notifications in Inbox so you never miss a renewal or buyer enquiry.</Notice>}
      {upload && <UploadDocModal onClose={() => setUpload(false)} />}
    </div>
  );
}

/* ------------------------------------------------------------------ */
export function UploadDocModal({ onClose }: { onClose: () => void }) {
  const { update, toast } = useDemo();
  const { m, addInbox } = usePortal();
  const rep = repOf(m);
  const [phase, setPhase] = useState<'pick' | 'scan' | 'done'>('pick');
  const newExpiry = '2036-05-01T00:00:00.000Z';
  const checks: [string, boolean][] = [[`Name matches representative (${rep.name})`, true], [`CNIC number matches record (${maskCnic(rep.cnic)})`, true], [`New expiry ${date(newExpiry)} — valid for ${Math.round(daysBetween(newExpiry) / 365)} years`, true], ['Photo is clear and readable', true]];
  function submit() {
    update((d) => { const x = d.members.find((y) => y.id === m.id)!; x.documents.unshift({ id: `doc-${Date.now()}`, type: 'CNIC — authorized representative', year: 2026, uploaded: nowIso(), uploadedBy: 'Member (portal)', source: 'Portal', status: 'Pending review', expiry: newExpiry, reason: 'AI pre-check passed 4/4' }); });
    addInbox({ title: 'New CNIC received', text: 'AI pre-check passed. The membership desk will approve it within one working day.', from: 'GCCI Membership', channel: ['Portal'], tag: 'Request', go: 'membership' });
    toast('CNIC uploaded', 'AI check passed · desk approval within a day', 'good');
    onClose();
  }
  return (
    <Modal open onClose={onClose} width={520} title="Upload renewed CNIC" subtitle="AI reads the card and checks it against your record before it reaches the desk"
      footer={phase === 'done' ? <><Button onClick={onClose}>Cancel</Button><Button variant="primary" onClick={submit}>Send for approval</Button></> : undefined}>
      {phase === 'pick' && <button onClick={() => { setPhase('scan'); setTimeout(() => setPhase('done'), 1700); }} className="grid h-44 w-full cursor-pointer place-items-center rounded-2xl border-2 border-dashed border-[var(--line-strong)] hover:border-[#111]"><span className="flex flex-col items-center gap-2 text-[13.5px] font-bold"><span className="grid size-12 place-items-center rounded-full bg-[#111] text-white"><Camera className="size-5" /></span>Take a photo of the front of the CNIC<span className="text-[12px] font-medium text-[var(--ink-3)]">or choose a file</span></span></button>}
      {phase !== 'pick' && (
        <div>
          <div className="relative h-40 overflow-hidden rounded-2xl bg-gradient-to-br from-[#e8f3ea] to-[#cfe6d4] p-4 ring-1 ring-[var(--line)]">
            <div className="text-[10px] font-bold tracking-wide text-[#1f6b35]">PAKISTAN · NATIONAL IDENTITY CARD</div>
            <div className="mt-2 flex gap-3"><div className="h-20 w-16 rounded-md bg-[#9fb8a6]" /><div className="flex-1 space-y-1.5 pt-1"><div className="text-[12px] font-bold text-[#1f3b29]">{rep.name}</div>{[70, 55, 62].map((w, i) => <div key={i} className="h-2 rounded bg-[#1f3b29]/25" style={{ width: `${w}%` }} />)}<div className="font-mono text-[11px] font-bold text-[#1f3b29]">{maskCnic(rep.cnic)}</div></div></div>
            {phase === 'scan' && <><span className="scan-line absolute inset-x-0 h-0.5 bg-[var(--accent)] shadow-[0_0_14px_3px_rgb(232_40_43/55%)]" /><span className="absolute right-3 bottom-3 inline-flex items-center gap-1 rounded-full bg-[#111]/85 px-2 py-0.5 text-[11px] font-bold text-white"><ScanLine className="size-3" />Reading…</span></>}
          </div>
          {phase === 'done' && <ul className="anim-fade mt-4 space-y-2">{checks.map(([t, ok]) => <li key={t} className="flex items-center gap-2.5 text-[13px]"><span className={cn('grid size-5 place-items-center rounded-full', ok ? 'bg-[var(--good)] text-white' : 'bg-[var(--critical)] text-white')}>{ok ? <Check className="size-3" strokeWidth={3} /> : <X className="size-3" />}</span>{t}</li>)}</ul>}
        </div>
      )}
    </Modal>
  );
}

/* ------------------------------------------------------------------ */
export function MembershipPage() {
  const { state, update, toast } = useDemo();
  const { m, pay } = usePortal();
  const rep = repOf(m);
  const due = memberDue(state, m.id);
  const [cert, setCert] = useState(false);
  const [upload, setUpload] = useState(false);
  const [classChange, setClassChange] = useState(false);
  const active = m.status === 'Active';
  const yearsMember = (new Date().getTime() - new Date(m.joined).getTime()) / (365 * 86400000);
  const voteChecks: [string, boolean][] = [['Member for at least one year', yearsMember >= 1], ['All dues paid by 30 June', due === 0], ['Representative’s CNIC valid', daysBetween(rep.cnicExpiry) >= 0]];
  const canVote = voteChecks.every(([, ok]) => ok);
  const history = m.history.filter((h) => !h.internal).slice().sort((a, b) => b.date.localeCompare(a.date));

  return (
    <div className="space-y-5">
      <div className="grid gap-5 lg:grid-cols-[1fr_1.1fr]">
        <div className="space-y-3">
          <IdCardVisual m={m} big />
          <div className="grid grid-cols-2 gap-2.5">
            <Button icon={<Download className="size-4" />} disabled={!active} onClick={() => setCert(true)}>Certificate</Button>
            <Button icon={<IdCard className="size-4" />} disabled={!active} onClick={() => toast('ID card downloaded', 'PDF with QR · also saved to your phone wallet', 'good')}>ID card</Button>
          </div>
          {!active && <Notice tone="warning" title="Downloads unlock after renewal" action={<Button size="sm" variant="primary" onClick={() => pay()}>Pay {pkr(due)}</Button>}>Your certificate and card are ready the moment the payment posts.</Notice>}
        </div>
        <Card className="p-5 sm:p-6">
          <div className="flex items-start justify-between gap-3"><div><div className="text-[12.5px] font-semibold text-[var(--ink-3)]">Member firm</div><div className="text-[19px] font-bold tracking-[-0.02em]">{m.firm}</div></div><StatusPill status={m.status} /></div>
          <dl className="mt-4 grid grid-cols-2 gap-x-5 gap-y-3.5 text-[13px]">
            {([['Membership no.', <span key="n" className="font-mono">{m.no}</span>], ['Class', m.cls], ['Business type', m.businessType], ['Sector', m.sector], ['NTN', m.ntn], ['Member since', date(m.joined)], ['Valid until', date(m.expiry)], ['Renewal fee', pkr(FEES.renewal[m.cls])], ['Address', m.address]] as [string, React.ReactNode][]).map(([k, v]) => <div key={k} className={k === 'Address' ? 'col-span-2' : ''}><dt className="text-[11.5px] font-semibold text-[var(--ink-3)]">{k}</dt><dd className="mt-0.5 font-semibold">{v}</dd></div>)}
          </dl>
          <div className="mt-5 flex flex-wrap gap-2 border-t border-[var(--line)] pt-4"><Button size="sm" onClick={() => setClassChange(true)}>Change class</Button><Button size="sm" onClick={() => setUpload(true)} icon={<Upload className="size-3.5" />}>Update a document</Button></div>
        </Card>
      </div>

      <div className="grid gap-5 lg:grid-cols-3">
        <Card className={cn('p-5', canVote ? 'ring-2 ring-[var(--good)]/30' : '')}>
          <div className="flex items-center gap-2 text-[15px] font-bold"><Vote className="size-4" />Election 2026-28</div>
          <div className={cn('mt-2 text-[13px] font-bold', canVote ? 'text-[var(--good-ink)]' : 'text-[var(--critical-ink)]')}>{canVote ? 'You are on the provisional voter list' : 'Not on the voter list yet'}</div>
          <ul className="mt-3 space-y-2">{voteChecks.map(([t, ok]) => <li key={t} className="flex items-center gap-2 text-[12.5px]">{ok ? <CheckCircle2 className="size-4 text-[var(--good)]" /> : <X className="size-4 text-[var(--critical)]" />}{t}</li>)}</ul>
          {!canVote && due > 0 && <Button size="sm" variant="primary" className="mt-4 w-full" onClick={() => pay()}>Clear dues to vote</Button>}
        </Card>
        <Card className="p-5 lg:col-span-2">
          <div className="flex items-center gap-2 text-[15px] font-bold"><Users className="size-4" />People on this membership</div>
          <ul className="mt-3 divide-y divide-[var(--line)]">
            {m.people.map((p) => { const d = daysBetween(p.cnicExpiry); return (
              <li key={p.id} className="flex flex-wrap items-center gap-3 py-2.5 text-[13px]"><span className="grid size-9 place-items-center rounded-full bg-[#f2f2f3] text-[12px] font-bold">{p.name.split(' ').map((x) => x[0]).slice(0, 2).join('')}</span><div className="min-w-0 flex-1"><div className="font-bold">{p.name} {p.id === m.repId && <span className="ml-1 rounded-md bg-[#111] px-1.5 py-0.5 text-[10px] font-bold text-white">Representative</span>}</div><div className="text-[12px] text-[var(--ink-3)]">{p.role} · CNIC {maskCnic(p.cnic)}</div></div><span className={cn('text-[12px] font-semibold', d < 0 ? 'text-[var(--critical-ink)]' : d < 60 ? 'text-[var(--warning-ink)]' : 'text-[var(--ink-3)]')}>{d < 0 ? 'CNIC expired' : `CNIC valid to ${date(p.cnicExpiry)}`}</span></li>
            ); })}
          </ul>
        </Card>
      </div>

      <div className="grid gap-5 lg:grid-cols-[1.2fr_1fr]">
        <Card className="p-5">
          <div className="mb-3 flex flex-wrap items-center justify-between gap-x-3 gap-y-1.5"><div className="text-[15px] font-bold">Documents</div><Button size="sm" icon={<Camera className="size-3.5" />} onClick={() => setUpload(true)}>Upload</Button></div>
          <ul className="divide-y divide-[var(--line)]">{m.documents.slice(0, 8).map((d) => <li key={d.id} className="flex items-center gap-3 py-2.5 text-[13px]"><FileText className="size-4 shrink-0 text-[var(--ink-3)]" /><div className="min-w-0 flex-1"><div className="truncate font-semibold">{d.type}</div><div className="text-[11.5px] text-[var(--ink-3)]">{d.source} · {date(d.uploaded)}{d.expiry ? ` · expires ${date(d.expiry)}` : ''}</div></div><StatusPill status={d.status} /></li>)}</ul>
        </Card>
        <Card className="p-5">
          <div className="mb-3 text-[15px] font-bold">My record with the chamber</div>
          <Timeline items={history.slice(0, 7).map((h) => ({ at: date(h.date), title: h.text, detail: h.ref, tone: h.area === 'Finance' ? 'good' : undefined }))} />
        </Card>
      </div>

      {cert && <Modal open onClose={() => setCert(false)} width={860} title="Your membership certificate" footer={<Button variant="primary" icon={<Download className="size-4" />} onClick={() => { toast('Certificate downloaded', 'PDF with QR verification', 'good'); setCert(false); }}>Download PDF</Button>}><MembershipCertificate member={m} /></Modal>}
      {upload && <UploadDocModal onClose={() => setUpload(false)} />}
      {classChange && <Modal open onClose={() => setClassChange(false)} width={460} title="Change membership class" footer={<><Button onClick={() => setClassChange(false)}>Cancel</Button><Button variant="primary" onClick={() => { update((d) => { d.approvals.unshift({ id: `ap-${Date.now()}`, no: `APR-2026-${String(d.approvals.length + 300).padStart(4, '0')}`, kind: 'Membership', title: `Class change: ${m.firm}`, detail: `${m.cls} → ${m.cls === 'Corporate' ? 'Associate' : 'Corporate'} (requested online)`, requestedBy: `${rep.name} (Member portal)`, requested: nowIso(), required: 1, approvals: [], status: 'Pending' }); }); toast('Request sent', 'The membership desk will review it', 'good'); setClassChange(false); }}>Request change</Button></>}>
        <p className="text-[13.5px] text-[var(--ink-2)]">You are a <span className="font-bold">{m.cls}</span> member. Changing to <span className="font-bold">{m.cls === 'Corporate' ? 'Associate' : 'Corporate'}</span> costs <span className="font-bold">{pkr(m.cls === 'Corporate' ? FEES.classChange.toAssociate : FEES.classChange.toCorporate)}</span> including a new certificate and card.</p>
        <p className="mt-2 text-[12.5px] text-[var(--ink-3)]">The request goes to the membership desk for approval. You pay once it is approved.</p>
      </Modal>}
    </div>
  );
}

