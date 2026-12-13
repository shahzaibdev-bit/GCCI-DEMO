'use client';

import React, { useMemo, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import {
  ArrowRight, ArrowUpRight, BadgeCheck, Bell, CalendarDays, Check, CheckCircle2, ChevronRight, Clock3, FileCheck2, FileSignature, Globe,
  Handshake, IdCard, Landmark, Languages, Mail, MapPin, Megaphone, Menu, Phone, Plane, QrCode as QrIcon, ScanLine, Search, Send, ShieldCheck, Sparkles,
  Stamp, Store, Users, Vote, X,
  UserPlus,
} from 'lucide-react';
import { Emblem } from '@/components/brand';
import { QrCode } from '@/components/ui';
import { useDemo } from '@/lib/store';
import { askGcci, FEES, opportunities, searchDirectory, SERVICES, type AskReply, type Opp } from '@/lib/portal';
import { sampleVerifyCode } from '@/lib/actions';
import { cn, date } from '@/lib/format';
import { CountUp, Reveal } from './reveal';

const NAV = [
  { label: 'What’s on', href: '#whats-on' }, { label: 'Services', href: '#services' }, { label: 'Membership', href: '#membership' },
  { label: 'Find a supplier', href: '#directory' }, { label: 'Verify', href: '#verify' }, { label: 'Election 2026-28', href: '#election' },
];

export function Landing() {
  const { ready } = useDemo();
  const [menu, setMenu] = useState(false);
  if (!ready) return <div className="min-h-dvh bg-[#0b0b0c]" />;
  return (
    <div className="min-h-dvh bg-white text-[var(--ink)]">
      {/* Announcement */}
      <div className="bg-[var(--accent)] text-white">
        <div className="mx-auto flex max-w-[1240px] items-center justify-center gap-2 px-5 py-2 text-[12.5px] font-semibold">
          <Bell className="size-3.5" /><span className="hidden sm:inline">Membership renewal 2026-27 is open —</span><span className="sm:hidden">Renewal 2026-27 open —</span>
          <Link href="/member-portal" className="inline-flex items-center gap-1 underline decoration-white/50 underline-offset-2 hover:decoration-white">renew online in 2 minutes<ArrowRight className="size-3.5" /></Link>
        </div>
      </div>

      {/* Header */}
      <header className="sticky top-0 z-40 border-b border-white/10 bg-[#0b0b0c]/85 text-white backdrop-blur-md">
        <div className="mx-auto flex h-16 max-w-[1240px] items-center gap-4 px-5">
          <Link href="/home" className="flex items-center gap-2.5">
            <Emblem className="size-9 rounded-full bg-white p-0.5" />
            <span className="leading-tight"><span className="block font-[family-name:var(--font-display)] text-[15px] font-bold tracking-[-0.02em]">GCCI</span><span className="hidden text-[10.5px] font-medium text-white/60 sm:block">Gujranwala Chamber of Commerce & Industry</span></span>
          </Link>
          <nav className="ml-6 hidden items-center gap-1 lg:flex">
            {NAV.map((n) => <a key={n.href} href={n.href} className="rounded-lg px-3 py-2 text-[13px] font-semibold text-white/75 transition hover:bg-white/10 hover:text-white">{n.label}</a>)}
          </nav>
          <div className="ml-auto flex items-center gap-2">
            <Link href="/member-portal" className="hidden h-9 items-center rounded-xl border border-white/20 px-3.5 text-[13px] font-semibold text-white transition hover:border-white/50 hover:bg-white/5 sm:inline-flex">Member login</Link>
            <Link href="/member-portal?join=1" className="inline-flex h-9 items-center gap-1.5 rounded-xl bg-[var(--accent)] px-3.5 text-[13px] font-bold text-white shadow-[0_6px_20px_rgb(232_40_43/35%)] transition hover:-translate-y-px hover:bg-[var(--accent-ink)]">Join GCCI<ArrowRight className="size-3.5" /></Link>
            <button className="grid size-9 cursor-pointer place-items-center rounded-xl border border-white/15 lg:hidden" aria-label="Menu" onClick={() => setMenu((x) => !x)}>{menu ? <X className="size-4" /> : <Menu className="size-4" />}</button>
          </div>
        </div>
        {menu && <nav className="border-t border-white/10 px-5 py-3 lg:hidden">{NAV.map((n) => <a key={n.href} href={n.href} onClick={() => setMenu(false)} className="block rounded-lg px-2 py-2.5 text-[14px] font-semibold text-white/85">{n.label}</a>)}<Link href="/member-portal" className="block rounded-lg px-2 py-2.5 text-[14px] font-semibold text-white/85">Member login</Link></nav>}
      </header>

      <Hero />
      <Stats />
      <WhatsOn />
      <Services />
      <Membership />
      <Directory />
      <Verify />
      <Election />
      <Footer />
    </div>
  );
}

/* ------------------------------------------------------------------ */
function Hero() {
  return (
    <section className="relative overflow-hidden bg-[#0b0b0c] text-white">
      <div className="pointer-events-none absolute inset-0 opacity-[0.07]" style={{ backgroundImage: 'linear-gradient(#fff 1px, transparent 1px), linear-gradient(90deg, #fff 1px, transparent 1px)', backgroundSize: '56px 56px', maskImage: 'radial-gradient(ellipse at 30% 40%, black 20%, transparent 70%)' }} />
      <div className="pointer-events-none absolute -top-40 -left-32 size-[620px] rounded-full bg-[var(--accent)] opacity-[0.22] blur-[140px]" />
      <div className="pointer-events-none absolute right-[-120px] bottom-[-200px] size-[520px] rounded-full bg-[#6b1d1f] opacity-40 blur-[120px]" />
      <div className="relative mx-auto grid max-w-[1240px] gap-10 px-5 pt-10 pb-14 sm:pt-14 lg:grid-cols-[1.08fr_.92fr] lg:pt-20 lg:pb-24">
        <div className="anim-fade">
          <div className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/5 px-3 py-1.5 text-[12px] font-semibold text-white/80 backdrop-blur">
            <span className="relative flex size-2"><span className="absolute inline-flex size-full animate-ping rounded-full bg-[var(--accent)] opacity-70" /><span className="relative inline-flex size-2 rounded-full bg-[var(--accent)]" /></span>
            Since 1978 · The voice of Gujranwala’s business community
          </div>
          <h1 className="mt-5 font-[family-name:var(--font-display)] text-[34px] leading-[1.05] font-extrabold tracking-[-0.04em] sm:text-[46px] lg:text-[54px]">
            Gujranwala builds.<br /><span className="bg-gradient-to-r from-white via-white to-[#ff8a8c] bg-clip-text text-transparent">GCCI opens the doors.</span>
          </h1>
          <p className="mt-5 max-w-[540px] text-[15px] leading-relaxed font-medium text-white/70 sm:text-[16px]">Membership, visa letters, certificates, buyer enquiries and every circular that affects your business — online, in English or Urdu, at any hour.</p>
          <div className="mt-7 flex flex-wrap gap-3">
            <Link href="/member-portal?join=1" className="group inline-flex h-11 items-center gap-2 rounded-xl bg-[var(--accent)] px-5 text-[14px] font-bold shadow-[0_12px_32px_rgb(232_40_43/40%)] transition hover:-translate-y-0.5 hover:bg-[var(--accent-ink)]">Become a member<ArrowRight className="size-4 transition-transform group-hover:translate-x-0.5" /></Link>
            <Link href="/member-portal" className="inline-flex h-11 items-center gap-2 rounded-xl border border-white/20 bg-white/5 px-5 text-[14px] font-bold backdrop-blur transition hover:border-white/45 hover:bg-white/10">Member login</Link>
          </div>
          <AskBar />
        </div>
        <HeroVisual />
      </div>
    </section>
  );
}

function AskBar() {
  const { state } = useDemo();
  const router = useRouter();
  const [q, setQ] = useState('');
  const [reply, setReply] = useState<(AskReply & { q: string }) | null>(null);
  const [busy, setBusy] = useState(false);
  const examples = ['Visa letter ki fee kitni hai?', 'How do I join GCCI?', 'Who can vote in the election?', 'Office timings?'];
  function ask(text: string) {
    if (!text.trim()) return;
    setQ(text); setBusy(true); setReply(null);
    setTimeout(() => { setReply({ ...askGcci(text, state), q: text }); setBusy(false); }, 700);
  }
  return (
    <div className="mt-10 max-w-[600px]">
      <div className="mb-2 flex items-center gap-2 text-[12px] font-bold tracking-[0.08em] text-white/55 uppercase"><Sparkles className="size-3.5 text-[#ff8a8c]" />Ask GCCI — English, Urdu or Roman Urdu</div>
      <form onSubmit={(e) => { e.preventDefault(); ask(q); }} className="flex items-center gap-2 rounded-2xl border border-white/15 bg-white/[0.06] p-1.5 pl-4 backdrop-blur focus-within:border-white/40">
        <Search className="size-4 shrink-0 text-white/50" />
        <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="e.g. Membership renew kaise karein?" className="h-10 min-w-0 flex-1 bg-transparent text-[14.5px] font-medium text-white outline-none placeholder:text-white/40 focus-visible:outline-none" aria-label="Ask GCCI a question" />
        <button type="submit" className="inline-flex h-10 cursor-pointer items-center gap-1.5 rounded-xl bg-white px-4 text-[13.5px] font-bold text-[#111] transition hover:bg-white/90"><Send className="size-3.5" />Ask</button>
      </form>
      <div className="mt-3 flex flex-wrap gap-2">{examples.map((e) => <button key={e} onClick={() => ask(e)} className="cursor-pointer rounded-full border border-white/12 bg-white/[0.04] px-3 py-1 text-[12px] font-semibold text-white/70 transition hover:border-white/35 hover:text-white">{e}</button>)}</div>
      {(busy || reply) && (
        <div className="anim-pop mt-4 rounded-2xl border border-white/12 bg-[#151517]/95 p-4 shadow-[0_24px_60px_rgb(0_0_0/45%)] backdrop-blur">
          {busy ? <div className="flex items-center gap-2 text-[13px] text-white/60"><span className="size-3.5 animate-spin rounded-full border-2 border-white/20 border-t-[var(--accent)]" />Searching GCCI’s rules and fee schedule…</div> : reply && (
            <>
              <div className="flex items-start gap-3">
                <span className="grid size-8 shrink-0 place-items-center rounded-full bg-[var(--accent)]"><Sparkles className="size-4" /></span>
                <div className="min-w-0 flex-1">
                  <p className="text-[14px] leading-relaxed text-white/90">{reply.text}</p>
                  {reply.sources.length > 0 && <div className="mt-2.5 flex flex-wrap gap-1.5">{reply.sources.map((s) => <span key={s} className="rounded-md bg-white/8 px-2 py-0.5 text-[11px] font-semibold text-white/60 ring-1 ring-white/10">↳ {s}</span>)}</div>}
                  {reply.actions && <div className="mt-3 flex flex-wrap gap-2">{reply.actions.map((a) => <button key={a.label} onClick={() => router.push(a.to.startsWith('/') ? a.to : '/member-portal')} className="inline-flex cursor-pointer items-center gap-1 rounded-lg bg-white px-3 py-1.5 text-[12.5px] font-bold text-[#111]">{a.label}<ChevronRight className="size-3.5" /></button>)}</div>}
                </div>
                <button onClick={() => setReply(null)} className="cursor-pointer rounded-md p-1 text-white/40 hover:bg-white/10 hover:text-white" aria-label="Close answer"><X className="size-3.5" /></button>
              </div>
              <div className="mt-3 border-t border-white/8 pt-2.5 text-[11px] text-white/40">Answers come only from GCCI’s published rules and fee schedule, with the source shown. It never guesses.</div>
            </>
          )}
        </div>
      )}
    </div>
  );
}

function HeroVisual() {
  return (
    <div className="relative hidden min-h-[520px] lg:block">
      {/* Phone */}
      <div className="absolute top-2 left-1/2 w-[290px] -translate-x-1/2 rotate-[-3deg] rounded-[40px] border border-white/15 bg-[#1a1a1c] p-2.5 shadow-[0_40px_100px_rgb(0_0_0/60%)]">
        <div className="overflow-hidden rounded-[32px] bg-[var(--workspace)] text-[var(--ink)]">
          <div className="flex items-center justify-between bg-white px-4 pt-4 pb-3"><div className="flex items-center gap-2"><Emblem className="size-6" /><span className="text-[11.5px] font-bold">GCCI Member</span></div><span className="relative"><Bell className="size-4" /><span className="absolute -top-0.5 -right-0.5 size-2 rounded-full bg-[var(--accent)]" /></span></div>
          <div className="space-y-2.5 p-3">
            <div className="rounded-2xl bg-gradient-to-br from-[#1c1c1e] to-black p-3.5 text-white">
              <div className="text-[8px] font-bold tracking-[0.16em] uppercase opacity-70">Membership card · Corporate</div>
              <div className="mt-2 flex items-end justify-between"><div><div className="text-[13px] font-bold">Chenab Fan Industries</div><div className="font-mono text-[9.5px] opacity-75">GCCI/C/2019/00142</div><div className="mt-1 inline-flex items-center gap-1 rounded-full bg-[#0aac23]/20 px-1.5 py-0.5 text-[8.5px] font-bold text-[#5ee36f]"><Check className="size-2.5" />Valid till 30 Jun 2027</div></div><div className="rounded bg-white p-0.5"><QrCode value="GCCI-C-2019-00142" size={42} /></div></div>
            </div>
            <div className="rounded-2xl bg-white p-3 shadow-sm ring-1 ring-[var(--line)]">
              <div className="flex items-center gap-1.5 text-[9.5px] font-bold tracking-wider text-[var(--accent)] uppercase"><Sparkles className="size-3" />Matched to your sector</div>
              <div className="mt-1 text-[12px] leading-snug font-bold">Saudi buyer needs 12,000 ceiling fans a year</div>
              <div className="mt-1 text-[10.5px] text-[var(--ink-3)]">Samples by 28 Dec · SASO certificate</div>
            </div>
            <div className="grid grid-cols-3 gap-2">{[['Visa letter', Plane], ['CoO', Stamp], ['Pay', Landmark]].map(([l, I]) => { const Ic = I as typeof Plane; return <div key={l as string} className="rounded-xl bg-white p-2 text-center ring-1 ring-[var(--line)]"><Ic className="mx-auto size-4" /><div className="mt-1 text-[9.5px] font-bold">{l as string}</div></div>; })}</div>
            <div className="rounded-2xl bg-white p-3 ring-1 ring-[var(--line)]"><div className="text-[9.5px] font-bold text-[var(--ink-3)]">Ask GCCI</div><div className="mt-1.5 ml-auto w-fit rounded-xl rounded-br-sm bg-[#111] px-2.5 py-1.5 text-[10.5px] text-white">Meri membership kab khatam hogi?</div><div className="mt-1.5 w-[88%] rounded-xl rounded-tl-sm bg-[var(--surface-2)] px-2.5 py-1.5 text-[10.5px] ring-1 ring-[var(--line)]">30 June 2027 tak valid hai. ✓</div></div>
          </div>
        </div>
      </div>
      {/* Floating cards */}
      <div className="anim-fade absolute top-16 -left-2 w-[210px] rounded-2xl border border-white/10 bg-white/[0.07] p-3.5 backdrop-blur-md" style={{ animationDelay: '.2s' }}>
        <div className="flex items-center gap-2 text-[11px] font-bold text-white/70"><ScanLine className="size-3.5 text-[#ff8a8c]" />AI read your CNIC</div>
        <div className="mt-2 space-y-1 text-[11.5px]"><div className="flex justify-between"><span className="text-white/50">Name</span><span className="font-semibold">Tariq Mehmood</span></div><div className="flex justify-between"><span className="text-white/50">Expiry</span><span className="font-semibold">12 Mar 2031</span></div><div className="flex justify-between"><span className="text-white/50">Match</span><span className="font-semibold text-[#5ee36f]">✓ NTN record</span></div></div>
      </div>
      <div className="anim-fade absolute right-0 bottom-24 w-[220px] rounded-2xl border border-white/10 bg-white/[0.07] p-3.5 backdrop-blur-md" style={{ animationDelay: '.4s' }}>
        <div className="flex items-center gap-2 text-[11px] font-bold text-white/70"><CheckCircle2 className="size-3.5 text-[#5ee36f]" />Renewal paid · JazzCash</div>
        <div className="mt-1.5 font-[family-name:var(--font-display)] text-[22px] font-extrabold">PKR 5,500</div>
        <div className="text-[11px] text-white/50">Receipt RCPT-2026-01842 · certificate unlocked</div>
      </div>
      <div className="anim-fade absolute bottom-6 left-6 flex items-center gap-2 rounded-full border border-white/10 bg-white/[0.07] px-3 py-2 text-[11.5px] font-semibold text-white/80 backdrop-blur-md" style={{ animationDelay: '.6s' }}><ShieldCheck className="size-3.5 text-[#5ee36f]" />Secure sign-in · no SMS codes needed</div>
    </div>
  );
}

/* ------------------------------------------------------------------ */
function Stats() {
  const items: [number, string, string][] = [[54463, 'Registered member firms', 'since 1978'], [20638, 'Active members', 'this year'], [12, 'Services online', 'apply from your phone'], [24, 'Hours a day', 'portal & Ask GCCI']];
  return (
    <section className="border-b border-[var(--line)] bg-white">
      <div className="mx-auto grid max-w-[1240px] grid-cols-2 divide-[var(--line)] px-5 md:grid-cols-4 md:divide-x">
        {items.map(([n, l, h], i) => (
          <Reveal key={l} delay={i * 80} className="px-2 py-5 sm:py-7 md:px-8">
            <div className="font-[family-name:var(--font-display)] text-[26px] font-extrabold tracking-[-0.04em] tnum sm:text-[32px]"><CountUp to={n} />{i === 3 ? '/7' : ''}</div>
            <div className="mt-1 text-[13.5px] font-bold">{l}</div>
            <div className="text-[12.5px] text-[var(--ink-3)]">{h}</div>
          </Reveal>
        ))}
      </div>
    </section>
  );
}

/* ------------------------------------------------------------------ */
type FeedKind = 'All' | 'Event' | 'Circular' | 'SRO' | 'Trade fair';
function WhatsOn() {
  const { state } = useDemo();
  const [kind, setKind] = useState<FeedKind>('All');
  const [urdu, setUrdu] = useState<Record<string, boolean>>({});
  const [more, setMore] = useState(false);
  const feed = useMemo(() => opportunities(state).filter((o) => o.kind !== 'Buyer enquiry'), [state]);
  const shown = kind === 'All' ? feed : feed.filter((o) => o.kind === kind);
  const buyerCount = opportunities(state).filter((o) => o.kind === 'Buyer enquiry').length;
  const events = (state.records.events ?? []).filter((e) => e.status !== 'Completed').slice().sort((a, b) => String(a.date).localeCompare(String(b.date)));
  return (
    <section id="whats-on" className="scroll-mt-20 bg-[var(--workspace)] py-12 sm:py-16 lg:py-20">
      <div className="mx-auto max-w-[1240px] px-5">
        <Reveal className="flex flex-wrap items-end justify-between gap-5">
          <div>
            <Eyebrow>What’s happening at GCCI</Eyebrow>
            <h2 className="mt-3 max-w-[640px] font-[family-name:var(--font-display)] text-[26px] leading-[1.12] font-extrabold tracking-[-0.03em] sm:text-[32px] lg:text-[38px]">Every notice, event and SRO — explained in plain words.</h2>
            <p className="mt-3 max-w-[620px] text-[14.5px] text-[var(--ink-3)] sm:text-[15.5px]">AI turns each government notice into a three-line summary in English and Roman Urdu. Members also get them sorted by their own trade.</p>
          </div>
          <div className="thin-scroll flex max-w-full gap-1.5 overflow-x-auto rounded-2xl border border-[var(--line)] bg-white p-1.5">
            {(['All', 'Event', 'Circular', 'SRO', 'Trade fair'] as FeedKind[]).map((k) => <button key={k} onClick={() => setKind(k)} className={cn('shrink-0 cursor-pointer rounded-xl px-3.5 py-2 text-[13px] font-bold whitespace-nowrap transition', kind === k ? 'bg-[#111] text-white' : 'text-[var(--ink-2)] hover:bg-[#f2f2f3]')}>{k === 'All' ? 'All' : k === 'Event' ? 'Events' : k === 'Circular' ? 'Notices' : k === 'SRO' ? 'SROs' : 'Trade fairs'}</button>)}
          </div>
        </Reveal>
        <div className="mt-7 grid gap-5 sm:mt-10 lg:grid-cols-[1fr_340px]">
          <div className="grid content-start gap-4 md:grid-cols-2">
            {(more ? shown : shown.slice(0, 4)).map((o, i) => <Reveal key={o.id} delay={(i % 4) * 60}><FeedCard o={o} urdu={!!urdu[o.id]} toggle={() => setUrdu((u) => ({ ...u, [o.id]: !u[o.id] }))} /></Reveal>)}
            {shown.length > 4 && (
              <button onClick={() => setMore((m) => !m)} className="cursor-pointer rounded-2xl border border-[var(--line-strong)] bg-white py-3 text-[13.5px] font-bold text-[var(--ink)] transition hover:border-[#111] md:col-span-2">
                {more ? 'Show fewer' : `Show all ${shown.length} notices`}
              </button>
            )}
            {shown.length === 0 && <div className="col-span-2 rounded-2xl border border-dashed border-[var(--line-strong)] p-10 text-center text-[14px] text-[var(--ink-3)]">Nothing in this category right now.</div>}
          </div>
          <Reveal delay={120} className="space-y-4">
            <div className="rounded-3xl bg-[#0b0b0c] p-6 text-white">
              <div className="flex items-center gap-2 text-[12px] font-bold tracking-[0.08em] text-white/60 uppercase"><CalendarDays className="size-4" />Calendar</div>
              <ol className="mt-4 space-y-4">
                {events.slice(0, 4).map((e) => { const d = new Date(String(e.date)); return (
                  <li key={e.id} className="flex gap-3.5">
                    <div className="grid w-12 shrink-0 place-items-center rounded-xl bg-white/8 py-1.5 text-center ring-1 ring-white/10"><span className="text-[10px] font-bold text-[#ff8a8c] uppercase">{d.toLocaleString('en', { month: 'short' })}</span><span className="font-[family-name:var(--font-display)] text-[19px] leading-none font-extrabold">{d.getDate()}</span></div>
                    <div className="min-w-0"><div className="text-[13.5px] leading-snug font-bold">{String(e.title)}</div><div className="mt-0.5 text-[12px] text-white/55">{String(e.type)} · {String(e.venue)}</div></div>
                  </li>
                ); })}
              </ol>
              <Link href="/member-portal" className="mt-5 flex items-center justify-center gap-1.5 rounded-xl bg-white py-2.5 text-[13px] font-bold text-[#111] hover:bg-white/90">Register from the portal<ArrowRight className="size-3.5" /></Link>
            </div>
            <div className="rounded-3xl border border-[var(--line)] bg-white p-6">
              <div className="flex items-center gap-2 text-[12px] font-bold tracking-[0.08em] text-[var(--accent)] uppercase"><Handshake className="size-4" />Members only</div>
              <div className="mt-2 font-[family-name:var(--font-display)] text-[23px] font-extrabold tracking-[-0.03em] sm:text-[27px]">{buyerCount} buyer enquiries</div>
              <p className="mt-1 text-[13.5px] text-[var(--ink-3)]">Foreign and local buyers looking for Gujranwala suppliers. Members see the ones that match their trade, the day they arrive.</p>
              <Link href="/member-portal" className="mt-4 inline-flex items-center gap-1 text-[13.5px] font-bold text-[var(--ink)] hover:text-[var(--accent)]">Sign in to see yours<ArrowUpRight className="size-4" /></Link>
            </div>
          </Reveal>
        </div>
      </div>
    </section>
  );
}

const KIND_ICON: Record<string, React.ComponentType<{ className?: string }>> = { Event: CalendarDays, Circular: Megaphone, SRO: Landmark, 'Trade fair': Store, 'Buyer enquiry': Handshake };
export function FeedCard({ o, urdu, toggle, dark }: { o: Opp; urdu: boolean; toggle: () => void; dark?: boolean }) {
  const Icon = KIND_ICON[o.kind] ?? Megaphone;
  return (
    <article className={cn('group flex h-full flex-col rounded-2xl border p-4 transition duration-300 hover:-translate-y-1 sm:rounded-3xl sm:p-5', dark ? 'border-white/10 bg-white/[0.04]' : 'border-[var(--line)] bg-white hover:shadow-[var(--shadow-hover)]')}>
      <div className="flex items-center justify-between gap-2">
        <span className={cn('inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[11.5px] font-bold', o.kind === 'SRO' ? 'bg-[#111] text-white' : o.kind === 'Trade fair' ? 'bg-[var(--info-soft)] text-[var(--info-ink)]' : o.kind === 'Event' ? 'bg-[var(--good-soft)] text-[var(--good-ink)]' : o.kind === 'Buyer enquiry' ? 'bg-[var(--accent-soft)] text-[var(--accent-ink)]' : 'bg-[var(--warning-soft)] text-[var(--warning-ink)]')}><Icon className="size-3.5" />{o.kind}</span>
        <span className="text-[12px] font-semibold text-[var(--ink-3)]">{date(o.date)}</span>
      </div>
      <h3 className="mt-3 text-[16px] leading-snug font-bold tracking-[-0.02em] sm:text-[17px]">{o.title}</h3>
      <div className="mt-1 text-[12.5px] font-semibold text-[var(--ink-3)]">{o.source}</div>
      <div className="mt-3.5 flex-1 rounded-2xl bg-[var(--surface-2)] p-3.5 ring-1 ring-[var(--line)]">
        <div className="mb-1.5 flex items-center justify-between"><span className="inline-flex items-center gap-1 text-[10.5px] font-bold tracking-[0.08em] text-[var(--accent)] uppercase"><Sparkles className="size-3" />AI summary</span>
          <button onClick={toggle} className="inline-flex cursor-pointer items-center gap-1 rounded-md px-1.5 py-0.5 text-[11.5px] font-bold text-[var(--ink-2)] hover:bg-white hover:text-[var(--ink)]"><Languages className="size-3.5" />{urdu ? 'English' : 'Roman Urdu'}</button></div>
        <p className="text-[13.5px] leading-relaxed text-[var(--ink-2)]">{urdu ? o.summaryUr : o.summaryEn}</p>
      </div>
      {o.deadline && <div className="mt-3 flex items-center gap-1.5 text-[12.5px] font-semibold text-[var(--ink-2)]"><Clock3 className="size-3.5 text-[var(--accent)]" />Deadline {date(o.deadline)}</div>}
    </article>
  );
}

/* ------------------------------------------------------------------ */
const SVC_ICON: Record<string, React.ComponentType<{ className?: string }>> = { visa: Plane, coo: Stamp, invite: Mail, twimc: FileSignature, attest: FileCheck2, verify: BadgeCheck };
function Services() {
  return (
    <section id="services" className="scroll-mt-20 bg-white py-12 sm:py-16 lg:py-20">
      <div className="mx-auto max-w-[1240px] px-5">
        <Reveal>
          <Eyebrow>Chamber services</Eyebrow>
          <div className="mt-3 flex flex-wrap items-end justify-between gap-4">
            <h2 className="max-w-[640px] font-[family-name:var(--font-display)] text-[26px] leading-[1.12] font-extrabold tracking-[-0.03em] sm:text-[32px] lg:text-[38px]">Apply from your phone. Collect a letter anyone can verify.</h2>
            <p className="max-w-[380px] text-[15px] text-[var(--ink-3)]">Upload a document and AI fills the form. An officer checks and signs. Every letter carries a QR code.</p>
          </div>
        </Reveal>
        <div className="mt-7 grid gap-3 sm:mt-10 sm:grid-cols-2 sm:gap-4 lg:grid-cols-3">
          {SERVICES.map((s, i) => { const I = SVC_ICON[s.key] ?? FileSignature; return (
            <Reveal key={s.key} delay={(i % 3) * 70}>
              <Link href="/member-portal" className="group relative flex h-full flex-col overflow-hidden rounded-2xl border border-[var(--line)] bg-white p-4 transition duration-300 hover:-translate-y-1 hover:border-[#111] sm:rounded-3xl sm:p-6 hover:shadow-[var(--shadow-hover)]">
                <div className="flex items-start justify-between"><span className="grid size-10 place-items-center rounded-xl bg-[#f3f3f4] transition group-hover:bg-[var(--accent)] sm:size-12 sm:rounded-2xl group-hover:text-white"><I className="size-5" /></span><ArrowUpRight className="size-5 text-[var(--ink-3)] transition group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-[var(--ink)]" /></div>
                <h3 className="mt-3 text-[16px] font-bold tracking-[-0.02em] sm:mt-4 sm:text-[16.5px]">{s.title}</h3>
                <div className="text-[12.5px] font-semibold text-[var(--ink-3)]">{s.urdu}</div>
                <p className="mt-2 flex-1 text-[13.5px] leading-relaxed text-[var(--ink-2)] sm:mt-3">{s.ai}</p>
                <div className="mt-4 flex items-center justify-between border-t border-[var(--line)] pt-3 text-[13px] sm:mt-5 sm:pt-4"><span className="font-bold">PKR {s.fee.toLocaleString('en-PK')}{s.feeNote && <span className="font-medium text-[var(--ink-3)]"> {s.feeNote.startsWith('per') ? s.feeNote : ''}</span>}</span><span className="inline-flex items-center gap-1 font-semibold text-[var(--ink-3)]"><Clock3 className="size-3.5" />{s.time}</span></div>
              </Link>
            </Reveal>
          ); })}
        </div>
      </div>
    </section>
  );
}

/* ------------------------------------------------------------------ */
function Membership() {
  const steps = [
    { icon: UserPlus, title: 'Create a free account', text: 'Sign up with your email or Google account. No SMS codes, nothing to pay.' },
    { icon: ScanLine, title: 'Press “Join GCCI” and snap your documents', text: 'Photos of your CNIC, NTN and registration — AI fills the form and flags anything that doesn’t match.' },
    { icon: Landmark, title: 'Pay online', text: '1Bill from any bank app, card, JazzCash or Easypaisa. Receipt in seconds.' },
    { icon: IdCard, title: 'Approved — card on your phone', text: 'The membership desk approves, usually within a day. Certificate and QR card download instantly.' },
  ];
  return (
    <section id="membership" className="scroll-mt-20 bg-[#0b0b0c] py-12 text-white sm:py-16 lg:py-20">
      <div className="mx-auto max-w-[1240px] px-5">
        <Reveal className="grid gap-10 lg:grid-cols-[1fr_1fr]">
          <div>
            <Eyebrow dark>Membership</Eyebrow>
            <h2 className="mt-3 font-[family-name:var(--font-display)] text-[26px] leading-[1.12] font-extrabold tracking-[-0.03em] sm:text-[32px] lg:text-[40px]">Join in a day,<br />not a fortnight.</h2>
            <p className="mt-4 max-w-[480px] text-[15.5px] leading-relaxed text-white/65">A member firm can be a proprietorship, partnership, company or AOP engaged in trade, industry or services in the Gujranwala division.</p>
            <div className="mt-8 grid max-w-[520px] grid-cols-2 gap-3">
              {(['Corporate', 'Associate'] as const).map((c) => (
                <div key={c} className={cn('rounded-3xl p-5 ring-1', c === 'Corporate' ? 'bg-white text-[#111] ring-white' : 'bg-white/[0.05] ring-white/12')}>
                  <div className={cn('text-[12px] font-bold tracking-[0.08em] uppercase', c === 'Corporate' ? 'text-[var(--accent)]' : 'text-white/55')}>{c} class</div>
                  <div className="mt-2 font-[family-name:var(--font-display)] text-[23px] font-extrabold tracking-[-0.03em] sm:text-[27px]">PKR {FEES.newMember[c].octMar.toLocaleString('en-PK')}</div>
                  <div className={cn('text-[12.5px]', c === 'Corporate' ? 'text-[var(--ink-3)]' : 'text-white/50')}>New membership (Oct–Mar) with certificate & card</div>
                  <div className={cn('mt-3 border-t pt-3 text-[13px] font-semibold', c === 'Corporate' ? 'border-[var(--line)]' : 'border-white/10')}>Renewal PKR {FEES.renewal[c].toLocaleString('en-PK')} / year</div>
                </div>
              ))}
            </div>
            <Link href="/member-portal?join=1" className="mt-8 inline-flex h-11 items-center gap-2 rounded-xl bg-[var(--accent)] px-5 text-[14px] font-bold shadow-[0_12px_32px_rgb(232_40_43/35%)] transition hover:-translate-y-0.5 hover:bg-[var(--accent-ink)]">Start your application<ArrowRight className="size-4" /></Link>
          </div>
          <ol className="relative space-y-3">
            {steps.map((s, i) => (
              <Reveal as="li" key={s.title} delay={i * 90} className="relative flex gap-4 rounded-3xl border border-white/10 bg-white/[0.04] p-5">
                <span className="grid size-12 shrink-0 place-items-center rounded-2xl bg-white/8 ring-1 ring-white/10"><s.icon className="size-5" /></span>
                <div><div className="flex items-center gap-2"><span className="font-mono text-[12px] font-bold text-[#ff8a8c]">0{i + 1}</span><h3 className="text-[16.5px] font-bold">{s.title}</h3></div><p className="mt-1 text-[13.5px] leading-relaxed text-white/60">{s.text}</p></div>
              </Reveal>
            ))}
          </ol>
        </Reveal>
      </div>
    </section>
  );
}

/* ------------------------------------------------------------------ */
function Directory() {
  const { state } = useDemo();
  const [q, setQ] = useState('');
  const [run, setRun] = useState('');
  const res = useMemo(() => (run ? searchDirectory(state, run) : null), [state, run]);
  const examples = ['Ceiling fans exporter to Africa', 'Sanitary fittings for a hotel in the Gulf', 'Stainless steel cutlery for Germany', 'Basmati rice'];
  return (
    <section id="directory" className="scroll-mt-20 bg-white py-12 sm:py-16 lg:py-20">
      <div className="mx-auto max-w-[1240px] px-5">
        <Reveal className="grid gap-10 lg:grid-cols-[.9fr_1.1fr]">
          <div>
            <Eyebrow>Business directory</Eyebrow>
            <h2 className="mt-3 font-[family-name:var(--font-display)] text-[26px] leading-[1.12] font-extrabold tracking-[-0.03em] sm:text-[32px] lg:text-[38px]">Looking for a Gujranwala supplier? Just describe it.</h2>
            <p className="mt-4 text-[15.5px] leading-relaxed text-[var(--ink-3)]">Buyers, embassies and other chambers type what they need in plain words. AI understands the product and the market and lists matching member firms — only firms that agreed to be listed.</p>
            <div className="mt-6 flex flex-wrap gap-2">{examples.map((e) => <button key={e} onClick={() => { setQ(e); setRun(e); }} className="cursor-pointer rounded-full border border-[var(--line-strong)] px-3 py-1.5 text-[12.5px] font-semibold text-[var(--ink-2)] transition hover:border-[#111] hover:text-[var(--ink)]">{e}</button>)}</div>
          </div>
          <div className="rounded-3xl border border-[var(--line)] bg-[var(--surface-2)] p-5">
            <form onSubmit={(e) => { e.preventDefault(); setRun(q); }} className="flex gap-2">
              <div className="relative flex-1"><Search className="pointer-events-none absolute top-1/2 left-3.5 size-4 -translate-y-1/2 text-[var(--ink-3)]" /><input value={q} onChange={(e) => setQ(e.target.value)} placeholder="What do you want to buy?" className="h-12 w-full rounded-2xl border border-[var(--line-strong)] bg-white pr-3 pl-10 text-[14.5px] font-medium outline-none focus:border-[#111]" aria-label="Describe what you want to buy" /></div>
              <button className="h-12 cursor-pointer rounded-2xl bg-[#111] px-5 text-[14px] font-bold text-white hover:bg-black">Find</button>
            </form>
            {!res && <div className="grid place-items-center py-14 text-center text-[13.5px] text-[var(--ink-3)]"><Users className="mb-2 size-6" />Try one of the examples to see AI matching.</div>}
            {res && (
              <div className="mt-4">
                <div className="flex flex-wrap items-center gap-1.5 text-[12px]"><span className="font-bold text-[var(--ink-3)]">AI understood:</span>{res.understood.length ? res.understood.map((u) => <span key={u} className="rounded-full bg-white px-2 py-0.5 font-bold ring-1 ring-[var(--line)]">{u}</span>) : <span className="text-[var(--ink-3)]">a firm name</span>}<span className="ml-auto font-semibold text-[var(--ink-3)]">{res.hits.length} firms</span></div>
                <ul className="mt-3 space-y-2">
                  {res.hits.slice(0, 4).map(({ m, reasons }) => (
                    <li key={m.id} className="anim-fade flex items-center gap-3 rounded-2xl bg-white p-3.5 ring-1 ring-[var(--line)]">
                      <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-[#111] font-[family-name:var(--font-display)] text-[13px] font-bold text-white">{m.firm.slice(0, 2).toUpperCase()}</span>
                      <div className="min-w-0 flex-1"><div className="truncate text-[14px] font-bold">{m.firm}</div><div className="truncate text-[12px] text-[var(--ink-3)]">{reasons.join(' · ')}</div></div>
                      <span className="hidden text-[12px] font-semibold text-[var(--ink-3)] sm:block">{m.employees} staff</span>
                    </li>
                  ))}
                  {res.hits.length === 0 && <li className="rounded-2xl bg-white p-6 text-center text-[13px] text-[var(--ink-3)] ring-1 ring-[var(--line)]">No listed firm matches yet — GCCI staff will help you find one.</li>}
                </ul>
                {res.hits.length > 4 && <div className="mt-3 text-center text-[12.5px] font-semibold text-[var(--ink-3)]">+{res.hits.length - 4} more · contact details shared through GCCI</div>}
              </div>
            )}
          </div>
        </Reveal>
      </div>
    </section>
  );
}

/* ------------------------------------------------------------------ */
function Verify() {
  const { state } = useDemo();
  const router = useRouter();
  const sample = sampleVerifyCode(state);
  const [code, setCode] = useState('');
  return (
    <section id="verify" className="scroll-mt-20 bg-[var(--workspace)] py-12 sm:py-16 lg:py-20">
      <div className="mx-auto max-w-[1240px] px-5">
        <Reveal className="grid items-center gap-10 overflow-hidden rounded-[32px] border border-[var(--line)] bg-white p-8 md:p-12 lg:grid-cols-[1.1fr_.9fr]">
          <div>
            <Eyebrow>For embassies, banks and buyers</Eyebrow>
            <h2 className="mt-3 font-[family-name:var(--font-display)] text-[24px] leading-[1.15] font-extrabold tracking-[-0.03em] sm:text-[30px]">Is this GCCI letter real? Check in two seconds.</h2>
            <p className="mt-3 max-w-[520px] text-[15px] text-[var(--ink-3)]">Scan the QR code on any certificate, visa letter or ID card — or type its number. The page shows only what is printed on the document, and whether it is still valid.</p>
            <form onSubmit={(e) => { e.preventDefault(); if (code.trim()) router.push(`/verify/${encodeURIComponent(code.trim().replace(/\//g, '-'))}`); }} className="mt-6 flex max-w-[520px] gap-2">
              <input value={code} onChange={(e) => setCode(e.target.value)} placeholder="e.g. GCCI/C/2019/00142" className="h-12 min-w-0 flex-1 rounded-2xl border border-[var(--line-strong)] px-4 font-mono text-[14px] outline-none focus:border-[#111]" aria-label="Document number" />
              <button className="h-12 cursor-pointer rounded-2xl bg-[#111] px-5 text-[14px] font-bold text-white hover:bg-black">Verify</button>
            </form>
            <button onClick={() => router.push(`/verify/${sample}`)} className="mt-3 cursor-pointer text-[13px] font-semibold text-[var(--ink-3)] underline underline-offset-2 hover:text-[var(--ink)]">Try a sample certificate</button>
          </div>
          <div className="relative mx-auto">
            <div className="rotate-[2deg] rounded-3xl border border-[var(--line)] bg-white p-6 shadow-[var(--shadow-pop)]">
              <div className="flex items-center gap-3"><Emblem className="size-10" /><div><div className="text-[10px] font-bold tracking-[0.14em] text-[var(--ink-3)] uppercase">Certificate of membership</div><div className="text-[14px] font-bold">Gujranwala Chamber of Commerce & Industry</div></div></div>
              <div className="mt-5 flex items-end justify-between gap-6"><div className="space-y-1 text-[12.5px]"><div className="text-[var(--ink-3)]">Member no.</div><div className="font-mono font-bold">{sample.replace(/-/g, '/')}</div><div className="pt-2 text-[var(--ink-3)]">Status</div><div className="inline-flex items-center gap-1 font-bold text-[var(--good-ink)]"><CheckCircle2 className="size-4" />Valid</div></div><div className="relative"><QrCode value={sample} size={110} /><span className="scan-line absolute inset-x-0 h-0.5 bg-[var(--accent)] shadow-[0_0_12px_var(--accent)]" /></div></div>
            </div>
          </div>
        </Reveal>
      </div>
    </section>
  );
}

/* ------------------------------------------------------------------ */
function Election() {
  const steps = [['Provisional voter list', 'Published · open to objections'], ['Objections & hearings', 'Filed online, decided on record'], ['Nominations', 'Receipt numbers issued instantly'], ['Polling day', 'Fingerprint at the booth · two-officer result release']];
  return (
    <section id="election" className="scroll-mt-20 bg-white py-12 sm:py-16 lg:py-20">
      <div className="mx-auto max-w-[1240px] px-5">
        <Reveal className="relative overflow-hidden rounded-[32px] bg-[#0b0b0c] p-8 text-white md:p-12">
          <div className="pointer-events-none absolute -top-32 -right-24 size-[420px] rounded-full bg-[var(--accent)] opacity-25 blur-[110px]" />
          <div className="relative grid gap-10 lg:grid-cols-[.9fr_1.1fr]">
            <div>
              <div className="inline-flex items-center gap-2 rounded-full bg-[var(--accent)] px-3 py-1 text-[12px] font-bold"><Vote className="size-3.5" />Election 2026-28</div>
              <h2 className="mt-4 font-[family-name:var(--font-display)] text-[24px] leading-[1.15] font-extrabold tracking-[-0.03em] sm:text-[30px]">One firm, one vote — and a list nobody can quietly change.</h2>
              <p className="mt-3 text-[15px] leading-relaxed text-white/65">When the voter list is final, its digital fingerprint is shared with every candidate. If even one name is added or removed later, everyone can see it.</p>
              <Link href="/member-portal" className="mt-6 inline-flex h-11 items-center gap-2 rounded-2xl bg-white px-5 text-[14px] font-bold text-[#111] hover:bg-white/90">Check if you can vote<ArrowRight className="size-4" /></Link>
            </div>
            <ol className="grid gap-3 sm:grid-cols-2">
              {steps.map(([t, d], i) => (
                <li key={t} className="rounded-2xl border border-white/10 bg-white/[0.05] p-5"><div className="font-mono text-[12px] font-bold text-[#ff8a8c]">Step {i + 1}</div><div className="mt-1.5 text-[16px] font-bold">{t}</div><div className="mt-1 text-[13px] text-white/55">{d}</div></li>
              ))}
            </ol>
          </div>
        </Reveal>
      </div>
    </section>
  );
}

/* ------------------------------------------------------------------ */
function Footer() {
  return (
    <footer className="border-t border-[var(--line)] bg-[var(--workspace)]">
      <div className="mx-auto grid max-w-[1240px] gap-10 px-5 py-14 md:grid-cols-[1.3fr_1fr_1fr_1fr]">
        <div>
          <div className="flex items-center gap-2.5"><Emblem className="size-10" /><div className="leading-tight"><div className="font-[family-name:var(--font-display)] text-[16px] font-bold">GCCI</div><div className="text-[11.5px] text-[var(--ink-3)]">Gujranwala Chamber of Commerce & Industry</div></div></div>
          <p className="mt-4 max-w-[340px] text-[13.5px] leading-relaxed text-[var(--ink-3)]">Established in 1978, the only trade body representing the business community of Gujranwala — promoting exports, industry and trade.</p>
        </div>
        <div>
          <FootHead>Contact</FootHead>
          <ul className="space-y-2.5 text-[13.5px] text-[var(--ink-2)]">
            <li className="flex gap-2"><MapPin className="mt-0.5 size-4 shrink-0 text-[var(--ink-3)]" />Aiwan-e-Tijarat, G.T. Road, Gujranwala</li>
            <li className="flex gap-2"><Phone className="mt-0.5 size-4 shrink-0 text-[var(--ink-3)]" />(055) 9200391-4</li>
            <li className="flex gap-2"><Mail className="mt-0.5 size-4 shrink-0 text-[var(--ink-3)]" />gcci@gcci.org.pk</li>
          </ul>
        </div>
        <div>
          <FootHead>Working hours</FootHead>
          <ul className="space-y-1.5 text-[13.5px] text-[var(--ink-2)]"><li className="flex justify-between gap-4"><span>Mon – Sat</span><span className="font-semibold">9:00 – 5:00</span></li><li className="flex justify-between gap-4"><span>Friday</span><span className="font-semibold">9:00 – 1:00</span></li><li className="flex justify-between gap-4"><span>Lunch</span><span className="font-semibold">1:15 – 2:00</span></li><li className="flex justify-between gap-4"><span>Sunday</span><span className="font-semibold">Closed</span></li></ul>
          <div className="mt-3 inline-flex items-center gap-1.5 rounded-full bg-white px-2.5 py-1 text-[12px] font-semibold ring-1 ring-[var(--line)]"><Globe className="size-3.5" />Portal & Ask GCCI: 24/7</div>
        </div>
        <div>
          <FootHead>Quick links</FootHead>
          <ul className="space-y-2 text-[13.5px] font-semibold text-[var(--ink-2)]">
            {[['Member portal', '/member-portal'], ['Join GCCI', '/member-portal?join=1'], ['Verify a document', '#verify'], ['Find a supplier', '#directory'], ['Staff ERP', '/']].map(([l, h]) => <li key={l}><Link href={h} className="hover:text-[var(--accent)]">{l}</Link></li>)}
          </ul>
        </div>
      </div>
      <div className="border-t border-[var(--line)]">
        <div className="mx-auto flex max-w-[1240px] flex-wrap items-center justify-between gap-2 px-5 py-4 text-[12px] text-[var(--ink-3)]"><span>© 2026 GCCI. All rights reserved.</span><span className="inline-flex items-center gap-1.5"><QrIcon className="size-3.5" />Prototype built by BugChase for GCCI · sample data</span></div>
      </div>
    </footer>
  );
}

function Eyebrow({ children, dark }: { children: React.ReactNode; dark?: boolean }) {
  return <div className={cn('inline-flex items-center gap-2 text-[12px] font-bold tracking-[0.12em] uppercase', dark ? 'text-white/60' : 'text-[var(--ink-3)]')}><span className="h-px w-6 bg-[var(--accent)]" />{children}</div>;
}
function FootHead({ children }: { children: React.ReactNode }) {
  return <div className="mb-3 text-[12px] font-bold tracking-[0.1em] text-[var(--ink-3)] uppercase">{children}</div>;
}
