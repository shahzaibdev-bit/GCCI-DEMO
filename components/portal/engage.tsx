'use client';

import React, { useMemo, useState } from 'react';
import {
  Bookmark, BookmarkCheck, CalendarDays, Check, ChevronDown, Clock3, Handshake, Landmark, Languages, MapPin, Megaphone, Search, Sparkles, Store, Ticket, Users,
} from 'lucide-react';
import { Button, Card, Modal, Notice, QrCode } from '@/components/ui';
import { useDemo } from '@/lib/store';
import { repOf } from '@/lib/actions';
import { cn, date, nowIso, pkr } from '@/lib/format';
import { forMember, searchDirectory, type Opp } from '@/lib/portal';
import { usePortal } from './shell';

const KIND_ICON: Record<string, React.ComponentType<{ className?: string }>> = { Event: CalendarDays, Circular: Megaphone, SRO: Landmark, 'Trade fair': Store, 'Buyer enquiry': Handshake };
const KIND_CLS: Record<string, string> = { SRO: 'bg-[#111] text-white', 'Trade fair': 'bg-[var(--info-soft)] text-[var(--info-ink)]', Event: 'bg-[var(--good-soft)] text-[var(--good-ink)]', 'Buyer enquiry': 'bg-[var(--accent-soft)] text-[var(--accent-ink)]', Circular: 'bg-[var(--warning-soft)] text-[var(--warning-ink)]' };

export function OppCard({ o }: { o: Opp }) {
  const { update, toast } = useDemo();
  const { m, saved, setSaved, addInbox } = usePortal();
  const [ur, setUr] = useState(false);
  const [more, setMore] = useState(false);
  const interested = Array.isArray(o.interested) && (o.interested as string[]).includes(m.id);
  const isSaved = saved.includes(o.id);
  const Icon = KIND_ICON[o.kind] ?? Megaphone;
  const mine = o.sectors.includes(m.sector);
  const cta = o.kind === 'Buyer enquiry' ? 'I’m interested' : o.kind === 'Trade fair' ? 'Join delegation' : o.kind === 'Event' ? 'Register' : null;

  function interest() {
    update((d) => { const x = d.records.opportunities.find((y) => y.id === o.id); if (x) x.interested = [...((x.interested as string[]) ?? []), m.id]; });
    addInbox({ title: `Interest sent: ${o.title}`, text: o.kind === 'Buyer enquiry' ? 'GCCI will verify your membership and share the buyer’s contact within one working day.' : 'The GCCI team will contact you with next steps.', from: 'GCCI Trade Promotion', channel: ['Portal', 'Email'], tag: 'For your trade', go: 'opportunities' });
    toast('Interest sent to GCCI', o.kind === 'Buyer enquiry' ? 'Buyer contact shared after verification' : 'The team will contact you', 'good');
  }

  return (
    <article className="flex h-full flex-col rounded-3xl border border-[var(--line)] bg-white p-5 shadow-[var(--shadow-card)] transition hover:shadow-[var(--shadow-hover)]">
      <div className="flex items-center gap-2">
        <span className={cn('inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[11.5px] font-bold', KIND_CLS[o.kind])}><Icon className="size-3.5" />{o.kind}</span>
        {mine && <span className="inline-flex items-center gap-1 rounded-full bg-[#f2f2f3] px-2 py-1 text-[11px] font-bold"><Sparkles className="size-3 text-[var(--accent)]" />Your trade</span>}
        <button onClick={() => setSaved((s) => (isSaved ? s.filter((x) => x !== o.id) : [...s, o.id]))} className="ml-auto grid size-8 cursor-pointer place-items-center rounded-lg text-[var(--ink-3)] hover:bg-[#f0f0f1] hover:text-[var(--ink)]" aria-label={isSaved ? 'Remove from saved' : 'Save'}>{isSaved ? <BookmarkCheck className="size-4 text-[var(--ink)]" /> : <Bookmark className="size-4" />}</button>
      </div>
      <h3 className="mt-3 text-[16px] leading-snug font-bold tracking-[-0.015em]">{o.title}</h3>
      <div className="mt-0.5 text-[12px] font-semibold text-[var(--ink-3)]">{o.source} · {date(o.date)}</div>
      <div className="mt-3 rounded-2xl bg-[var(--surface-2)] p-3.5 ring-1 ring-[var(--line)]">
        <div className="mb-1 flex flex-wrap items-center justify-between gap-x-3 gap-y-1"><span className="inline-flex items-center gap-1 text-[10.5px] font-bold tracking-[0.08em] text-[var(--accent)] uppercase"><Sparkles className="size-3" />In short</span><button onClick={() => setUr(!ur)} className="inline-flex cursor-pointer items-center gap-1 rounded-md px-1.5 py-0.5 text-[11.5px] font-bold text-[var(--ink-2)] hover:bg-white"><Languages className="size-3.5" />{ur ? 'English' : 'Roman Urdu'}</button></div>
        <p className="text-[13.5px] leading-relaxed text-[var(--ink-2)]">{ur ? o.summaryUr : o.summaryEn}</p>
      </div>
      {more && <p className="anim-fade mt-3 text-[13px] leading-relaxed text-[var(--ink-2)]">{o.detail}</p>}
      <div className="mt-auto flex flex-wrap items-center gap-2 pt-4">
        {o.deadline && <span className="mr-auto inline-flex items-center gap-1 text-[12px] font-semibold text-[var(--ink-2)]"><Clock3 className="size-3.5 text-[var(--accent)]" />By {date(o.deadline)}</span>}
        <Button size="sm" variant="ghost" onClick={() => setMore(!more)}>{more ? 'Less' : 'Details'}<ChevronDown className={cn('size-3.5 transition', more && 'rotate-180')} /></Button>
        {cta && (interested ? <span className="inline-flex h-8 items-center gap-1 rounded-lg bg-[var(--good-soft)] px-3 text-[12.5px] font-bold text-[var(--good-ink)]"><Check className="size-3.5" />Sent</span> : <Button size="sm" variant="primary" onClick={interest}>{cta}</Button>)}
      </div>
    </article>
  );
}

export function OpportunitiesPage() {
  const { state } = useDemo();
  const { m, saved } = usePortal();
  const { mine, all } = forMember(state, m);
  const [tab, setTab] = useState<'mine' | 'all' | 'saved'>('mine');
  const list = tab === 'mine' ? mine : tab === 'saved' ? all.filter((o) => saved.includes(o.id)) : all;
  return (
    <div className="space-y-5">
      <div className="relative overflow-hidden rounded-3xl bg-[#0b0b0c] p-6 text-white sm:p-7">
        <div className="pointer-events-none absolute -top-24 right-0 size-72 rounded-full bg-[var(--accent)] opacity-25 blur-[90px]" />
        <div className="relative flex flex-wrap items-end justify-between gap-4">
          <div><div className="inline-flex items-center gap-1.5 rounded-full bg-white/10 px-2.5 py-1 text-[11.5px] font-bold text-white/80"><Sparkles className="size-3.5 text-[#ff8a8c]" />Matched by AI</div><h2 className="mt-3 font-[family-name:var(--font-display)] text-[26px] font-extrabold tracking-[-0.03em]">{mine.length} opportunities for {m.sector.toLowerCase()}</h2><p className="mt-1 max-w-[560px] text-[14px] text-white/65">Buyer enquiries, trade fairs and government notices that affect your business — summarised in three lines, in English or Roman Urdu.</p></div>
          <div className="flex rounded-2xl bg-white/8 p-1 ring-1 ring-white/10">{([['mine', 'My trade'], ['all', 'Everything'], ['saved', `Saved${saved.length ? ` (${saved.length})` : ''}`]] as const).map(([k, l]) => <button key={k} onClick={() => setTab(k)} className={cn('cursor-pointer rounded-xl px-3.5 py-1.5 text-[13px] font-bold', tab === k ? 'bg-white text-[#111]' : 'text-white/70 hover:text-white')}>{l}</button>)}</div>
        </div>
      </div>
      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">{list.map((o) => <OppCard key={o.id} o={o} />)}</div>
      {list.length === 0 && <Card className="p-10 text-center text-[13.5px] text-[var(--ink-3)]">{tab === 'saved' ? 'Tap the bookmark on any card to save it here.' : 'Nothing new right now — we will notify you when something arrives.'}</Card>}
    </div>
  );
}

/* ------------------------------------------------------------------ */
export function EventsPage() {
  const { state, update, toast } = useDemo();
  const { m, registered, setRegistered } = usePortal();
  const [ticket, setTicket] = useState<string | null>(null);
  const events = (state.records.events ?? []).slice().sort((a, b) => String(a.date).localeCompare(String(b.date)));
  const upcoming = events.filter((e) => e.status !== 'Completed');
  const past = events.filter((e) => e.status === 'Completed');
  const tEvent = events.find((e) => e.id === ticket);
  return (
    <div className="space-y-5">
      <div className="grid gap-4 md:grid-cols-2">
        {upcoming.map((e) => { const d = new Date(String(e.date)); const reg = registered.includes(e.id); const fee = Number(e.fee); return (
          <Card key={e.id} className="flex gap-4 p-5">
            <div className="grid h-fit w-16 shrink-0 place-items-center rounded-2xl bg-[#111] py-2.5 text-center text-white"><span className="text-[11px] font-bold text-[#ff8a8c] uppercase">{d.toLocaleString('en', { month: 'short' })}</span><span className="font-[family-name:var(--font-display)] text-[24px] leading-none font-extrabold">{d.getDate()}</span><span className="text-[10px] text-white/60">{d.getFullYear()}</span></div>
            <div className="min-w-0 flex-1">
              <div className="text-[11.5px] font-bold text-[var(--ink-3)] uppercase">{String(e.type)}</div>
              <div className="text-[15.5px] leading-snug font-bold">{String(e.title)}</div>
              <div className="mt-1 flex flex-wrap gap-x-3 text-[12.5px] text-[var(--ink-3)]"><span className="inline-flex items-center gap-1"><MapPin className="size-3.5" />{String(e.venue)}</span><span className="inline-flex items-center gap-1"><Users className="size-3.5" />{Number(e.registered)}/{Number(e.capacity)}</span></div>
              <div className="mt-3 flex items-center justify-between gap-2"><span className="text-[13.5px] font-bold">{fee ? pkr(fee) : 'Free for members'}</span>
                {reg ? <Button size="sm" icon={<Ticket className="size-3.5" />} onClick={() => setTicket(e.id)}>My ticket</Button> : <Button size="sm" variant="primary" disabled={String(e.status) !== 'Registration open'} onClick={() => { setRegistered((r) => [...r, e.id]); update((dd) => { const ev = dd.records.events.find((x) => x.id === e.id); if (ev) ev.registered = Number(ev.registered) + 1; }); toast('Registered', fee ? `${pkr(fee)} added to your invoices` : 'Your QR ticket is ready', 'good'); setTicket(e.id); }}>{String(e.status) === 'Registration open' ? 'Register' : String(e.status)}</Button>}
              </div>
            </div>
          </Card>
        ); })}
      </div>
      {past.length > 0 && <div><div className="mb-2 text-[13px] font-bold text-[var(--ink-3)]">Past events</div><div className="flex flex-wrap gap-2">{past.map((e) => <span key={e.id} className="rounded-full border border-[var(--line)] bg-white px-3 py-1.5 text-[12.5px] font-semibold text-[var(--ink-2)]">{String(e.title)} · {date(String(e.date))}</span>)}</div></div>}
      {tEvent && (
        <Modal open onClose={() => setTicket(null)} width={380} title="Your ticket" subtitle="Show this QR at the entrance">
          <div className="rounded-2xl border border-[var(--line)] p-5 text-center">
            <div className="text-[15px] font-bold">{String(tEvent.title)}</div>
            <div className="text-[12.5px] text-[var(--ink-3)]">{date(String(tEvent.date))} · {String(tEvent.venue)}</div>
            <div className="mx-auto mt-4 w-fit rounded-xl bg-white p-2 ring-1 ring-[var(--line)]"><QrCode value={`${tEvent.id}-${m.id}`} size={150} /></div>
            <div className="mt-3 text-[13px] font-bold">{repOf(m).name}</div><div className="text-[12px] text-[var(--ink-3)]">{m.firm} · {m.no}</div>
          </div>
        </Modal>
      )}
    </div>
  );
}

/* ------------------------------------------------------------------ */
export function DirectoryPage() {
  const { state, update, toast } = useDemo();
  const { m } = usePortal();
  const [q, setQ] = useState('');
  const [run, setRun] = useState('');
  const res = useMemo(() => (run ? searchDirectory(state, run) : null), [state, run]);
  const examples = ['Electric motors supplier', 'Packaging cartons for export', 'Steel exporters to Afghanistan', 'Furniture makers'];
  return (
    <div className="grid gap-5 lg:grid-cols-[1fr_340px]">
      <div className="space-y-4">
        <Card className="p-5">
          <div className="text-[16px] font-bold">Find a member firm</div>
          <p className="mt-0.5 text-[12.5px] text-[var(--ink-3)]">Describe what you need in plain words. AI understands the product and the market.</p>
          <form onSubmit={(e) => { e.preventDefault(); setRun(q); }} className="mt-4 flex gap-2"><div className="relative flex-1"><Search className="pointer-events-none absolute top-1/2 left-3.5 size-4 -translate-y-1/2 text-[var(--ink-3)]" /><input value={q} onChange={(e) => setQ(e.target.value)} placeholder="e.g. copper winding wire supplier" className="h-11 w-full rounded-xl border border-[var(--line-strong)] pr-3 pl-10 text-[14px] font-medium outline-none focus:border-[#111]" aria-label="Search the directory" /></div><Button variant="primary" type="submit" className="h-11">Search</Button></form>
          <div className="mt-3 flex flex-wrap gap-1.5">{examples.map((e) => <button key={e} onClick={() => { setQ(e); setRun(e); }} className="cursor-pointer rounded-full border border-[var(--line)] px-2.5 py-1 text-[12px] font-semibold text-[var(--ink-2)] hover:border-[#111]">{e}</button>)}</div>
        </Card>
        {res && (
          <Card className="p-5">
            <div className="flex flex-wrap items-center gap-1.5 text-[12px]"><span className="font-bold text-[var(--ink-3)]">AI understood:</span>{res.understood.length ? res.understood.map((u) => <span key={u} className="rounded-full bg-[#f2f2f3] px-2 py-0.5 font-bold">{u}</span>) : <span className="text-[var(--ink-3)]">a firm name</span>}<span className="ml-auto font-semibold text-[var(--ink-3)]">{res.hits.length} firms</span></div>
            <ul className="mt-3 divide-y divide-[var(--line)]">{res.hits.slice(0, 8).map(({ m: x, reasons }) => <li key={x.id} className="flex items-center gap-3 py-3"><span className="grid size-10 shrink-0 place-items-center rounded-xl bg-[#111] text-[12px] font-bold text-white">{x.firm.slice(0, 2).toUpperCase()}</span><div className="min-w-0 flex-1"><div className="truncate text-[13.5px] font-bold">{x.firm}</div><div className="truncate text-[12px] text-[var(--ink-3)]">{reasons.join(' · ')} · {x.city}</div></div><Button size="sm" onClick={() => toast('Contact request sent', `GCCI will introduce you to ${x.firm}`, 'good')}>Connect</Button></li>)}</ul>
            {res.hits.length === 0 && <p className="py-6 text-center text-[13px] text-[var(--ink-3)]">No listed firm matches.</p>}
          </Card>
        )}
      </div>
      <Card className="h-fit p-5">
        <div className="text-[15px] font-bold">My listing</div>
        <p className="mt-0.5 text-[12.5px] text-[var(--ink-3)]">How buyers and embassies see {m.firm}.</p>
        <div className="mt-4 rounded-2xl border border-[var(--line)] p-4">
          <div className="text-[14px] font-bold">{m.firm}</div>
          <div className="text-[12.5px] text-[var(--ink-3)]">{m.nature} · {m.sector}</div>
          <div className="mt-2 text-[12.5px]"><span className="text-[var(--ink-3)]">Sells to:</span> <span className="font-semibold">{m.markets.length ? m.markets.join(', ') : 'Pakistan'}</span></div>
          <div className="text-[12.5px]"><span className="text-[var(--ink-3)]">Staff:</span> <span className="font-semibold">{m.employees}</span></div>
        </div>
        <button onClick={() => { update((d) => { const x = d.members.find((y) => y.id === m.id)!; x.directoryConsent = !x.directoryConsent; }); toast(m.directoryConsent ? 'Hidden from the directory' : 'Listed in the directory', undefined, 'info'); }} className="mt-4 flex w-full cursor-pointer items-center justify-between rounded-xl border border-[var(--line)] p-3 text-left">
          <span><span className="block text-[13px] font-bold">Show in public directory</span><span className="block text-[11.5px] text-[var(--ink-3)]">Your consent is recorded with the date</span></span>
          <span className={cn('relative h-5 w-9 rounded-full transition', m.directoryConsent ? 'bg-[#111]' : 'bg-[#d4d4d8]')}><span className={cn('absolute top-0.5 size-4 rounded-full bg-white shadow transition-all', m.directoryConsent ? 'left-[18px]' : 'left-0.5')} /></span>
        </button>
        {!m.directoryConsent && <div className="mt-3"><Notice tone="info" title="You are hidden">Listed firms receive buyer introductions from GCCI.</Notice></div>}
        <div className="mt-3 text-[11.5px] text-[var(--ink-3)]">Last updated {date(nowIso())}</div>
      </Card>
    </div>
  );
}
