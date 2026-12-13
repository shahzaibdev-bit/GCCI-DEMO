'use client';

import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import {
  Bell, BookUser, CalendarDays, CreditCard, FileSignature, Home, IdCard, Inbox, LifeBuoy, LogOut, Menu, MoreHorizontal, Settings, Sparkles, X,
} from 'lucide-react';
import { Emblem } from '@/components/brand';
import { StatusPill } from '@/components/ui';
import { PaymentDialog } from '@/components/payment';
import { useDemo } from '@/lib/store';
import { memberDue, openInvoices, repOf } from '@/lib/actions';
import { cn, date, nowIso } from '@/lib/format';
import { forMember } from '@/lib/portal';
import type { Member } from '@/lib/types';
import { ChatPanel } from './assist';

export type Page = 'home' | 'membership' | 'payments' | 'services' | 'opportunities' | 'events' | 'directory' | 'assistant' | 'inbox' | 'help' | 'settings';
export interface InboxMsg { id: string; at: string; title: string; text: string; from: string; channel: string[]; tag: 'Reminder' | 'For your trade' | 'Receipt' | 'Request' | 'Reply' | 'Notice'; read?: boolean; go?: Page }

interface PortalCtx {
  m: Member;
  go: (p: Page, arg?: string) => void;
  arg: string | undefined;
  pay: (invoiceId?: string) => void;
  signOut: () => void;
  signedInWith: string;
  inbox: InboxMsg[];
  addInbox: (msg: Omit<InboxMsg, 'id' | 'at'>) => void;
  markRead: (id: string) => void;
  registered: string[];
  setRegistered: React.Dispatch<React.SetStateAction<string[]>>;
  saved: string[];
  setSaved: React.Dispatch<React.SetStateAction<string[]>>;
  openChat: (q?: string) => void;
}
const Ctx = createContext<PortalCtx | null>(null);
export const usePortal = () => { const c = useContext(Ctx); if (!c) throw new Error('usePortal outside portal'); return c; };

const NAV: { key: Page; label: string; icon: React.ComponentType<{ className?: string }>; group?: string }[] = [
  { key: 'home', label: 'Home', icon: Home },
  { key: 'membership', label: 'My membership', icon: IdCard },
  { key: 'payments', label: 'Payments', icon: CreditCard },
  { key: 'services', label: 'Services', icon: FileSignature },
  { key: 'opportunities', label: 'For your trade', icon: Sparkles, group: 'Grow' },
  { key: 'events', label: 'Events', icon: CalendarDays, group: 'Grow' },
  { key: 'directory', label: 'Business directory', icon: BookUser, group: 'Grow' },
  { key: 'assistant', label: 'Ask GCCI', icon: Sparkles, group: 'Help' },
  { key: 'inbox', label: 'Inbox', icon: Inbox, group: 'Help' },
  { key: 'help', label: 'Help & issues', icon: LifeBuoy, group: 'Help' },
  { key: 'settings', label: 'Sign-in & security', icon: Settings, group: 'Help' },
];
export const PAGE_TITLE: Record<Page, string> = Object.fromEntries(NAV.map((n) => [n.key, n.label])) as Record<Page, string>;

export function PortalShell({ memberId, signedInWith, onSignOut, children }: { memberId: string; signedInWith: string; onSignOut: () => void; children: (page: Page) => React.ReactNode }) {
  const { state } = useDemo();
  const m = state.members.find((x) => x.id === memberId)!;
  const [page, setPage] = useState<Page>('home');
  const [arg, setArg] = useState<string>();
  const [payId, setPayId] = useState<string | null>(null);
  const [drawer, setDrawer] = useState(false);
  const [chat, setChat] = useState<{ open: boolean; q?: string; n: number }>({ open: false, n: 0 });
  const [registered, setRegistered] = useState<string[]>([]);
  const [saved, setSaved] = useState<string[]>([]);
  const [extra, setExtra] = useState<InboxMsg[]>([]);
  const [readIds, setReadIds] = useState<string[]>([]);

  useEffect(() => {
    const fromHash = () => { const h = window.location.hash.replace('#', '') as Page; if (NAV.some((n) => n.key === h)) setPage(h); };
    fromHash();
    window.addEventListener('hashchange', fromHash);
    return () => window.removeEventListener('hashchange', fromHash);
  }, []);

  const go = useCallback((p: Page, a?: string) => {
    setPage(p); setArg(a); setDrawer(false);
    if (window.location.hash !== `#${p}`) history.pushState(null, '', `#${p}`);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);
  const pay = useCallback((invoiceId?: string) => {
    const id = invoiceId ?? openInvoices(state, memberId)[0]?.id;
    if (id) setPayId(id); else go('payments');
  }, [state, memberId, go]);

  const inbox = useMemo<InboxMsg[]>(() => {
    const rep = repOf(m);
    const first = rep.name.split(' ')[0];
    const due = memberDue(state, m.id);
    const list: InboxMsg[] = [];
    if (due > 0) list.push({ id: 'ib-renew', at: '2026-12-12T04:00:00.000Z', tag: 'Reminder', from: 'GCCI Membership', channel: ['Portal', 'Phone', 'Email'], go: 'payments', title: `${first} sahab, your renewal is waiting`, text: `${m.firm} has been a GCCI member since ${new Date(m.joined).getFullYear()}. Your 2026-27 renewal is due — renew in one click to keep your certificate, visa letters and your vote in the coming election.` });
    forMember(state, m).mine.slice(0, 3).forEach((o) => list.push({ id: `ib-${o.id}`, at: o.date, tag: 'For your trade', from: o.source, channel: ['Portal', 'Phone'], go: 'opportunities', title: o.title, text: o.summaryEn }));
    state.receipts.filter((r) => r.memberId === m.id).slice(0, 2).forEach((r) => list.push({ id: `ib-${r.id}`, at: r.date, tag: 'Receipt', from: 'GCCI Accounts', channel: ['Portal', 'Email'], go: 'payments', title: `Payment received — ${r.no}`, text: `PKR ${r.amount.toLocaleString('en-PK')} by ${r.channel}. Voucher ${r.voucherNo} posted.` }));
    state.services.filter((s) => s.memberId === m.id).slice(0, 3).forEach((s) => list.push({ id: `ib-${s.id}-${s.status}`, at: s.trail[s.trail.length - 1]?.at ?? s.submitted, tag: 'Request', from: 'GCCI Services Desk', channel: ['Portal', 'Phone'], go: 'services', title: `${s.type}: ${s.status}`, text: `${s.no}${s.serial ? ` · ${s.serial}` : ''} — ${s.trail[s.trail.length - 1]?.text ?? 'Submitted'}` }));
    list.push({ id: 'ib-sro', at: '2026-12-05T05:00:00.000Z', tag: 'Notice', from: 'GCCI Secretariat', channel: ['Portal', 'Email'], go: 'opportunities', title: 'Budget proposals 2027-28: send yours by 15 January', text: 'Tell us what is hurting your business — the Taxation Committee will take it to FBR.' });
    return [...extra, ...list].map((x) => ({ ...x, read: x.read || readIds.includes(x.id) })).sort((a, b) => b.at.localeCompare(a.at));
  }, [state, m, extra, readIds]);

  const addInbox = useCallback((msg: Omit<InboxMsg, 'id' | 'at'>) => setExtra((e) => [{ ...msg, id: `ib-x-${Date.now()}`, at: nowIso() }, ...e]), []);
  const markRead = useCallback((id: string) => setReadIds((r) => (r.includes(id) ? r : [...r, id])), []);
  const openChat = useCallback((q?: string) => setChat((c) => ({ open: true, q, n: c.n + 1 })), []);

  if (!m) return null;
  const due = memberDue(state, m.id);
  const unread = inbox.filter((i) => !i.read).length;
  const forYou = forMember(state, m).mine.length;
  const value: PortalCtx = { m, go, arg, pay, signOut: onSignOut, signedInWith, inbox, addInbox, markRead, registered, setRegistered, saved, setSaved, openChat };

  const badge = (k: Page) => (k === 'payments' && due > 0 ? '1' : k === 'inbox' && unread ? String(unread) : k === 'opportunities' && forYou ? String(forYou) : '');
  const navList = (
    <nav className="space-y-0.5">
      {NAV.map((n, i) => (
        <React.Fragment key={n.key}>
          {n.group && NAV[i - 1]?.group !== n.group && <div className="px-3 pt-4 pb-1.5 text-[10.5px] font-bold tracking-[0.12em] text-[var(--ink-3)] uppercase">{n.group}</div>}
          <button onClick={() => go(n.key)} className={cn('group relative flex w-full cursor-pointer items-center gap-3 rounded-xl px-3 py-2 text-left text-[13.5px] font-semibold transition', page === n.key ? 'bg-[#111] text-white shadow-[0_4px_12px_rgb(0_0_0/18%)]' : 'text-[var(--ink-2)] hover:bg-[#f0f0f1] hover:text-[var(--ink)]')}>
            <n.icon className={cn('size-[17px] shrink-0', n.key === 'assistant' && page !== n.key && 'text-[var(--accent)]')} />
            <span className="flex-1">{n.label}</span>
            {badge(n.key) && <span className={cn('grid h-5 min-w-5 place-items-center rounded-full px-1.5 text-[10.5px] font-bold', page === n.key ? 'bg-white text-[#111]' : n.key === 'payments' ? 'bg-[var(--accent)] text-white' : 'bg-[#e4e4e7] text-[var(--ink)]')}>{badge(n.key)}</span>}
          </button>
        </React.Fragment>
      ))}
    </nav>
  );

  return (
    <Ctx.Provider value={value}>
      <div className="min-h-dvh bg-[var(--workspace)] lg:pl-[264px]">
        {/* Sidebar */}
        <aside className="fixed inset-y-0 left-0 z-30 hidden w-[264px] flex-col border-r border-[var(--line)] bg-white lg:flex">
          <Link href="/home" className="flex items-center gap-2.5 px-5 pt-5 pb-4"><Emblem className="size-9" /><div className="leading-tight"><div className="font-[family-name:var(--font-display)] text-[15px] font-bold">Member Portal</div><div className="text-[11px] text-[var(--ink-3)]">Gujranwala Chamber</div></div></Link>
          <div className="mx-4 mb-2 rounded-2xl border border-[var(--line)] bg-[var(--surface-2)] p-3">
            <div className="truncate text-[13px] font-bold">{m.firm}</div>
            <div className="mt-0.5 flex items-center justify-between gap-2"><span className="truncate font-mono text-[11px] text-[var(--ink-3)]">{m.no}</span><StatusPill status={m.status} /></div>
          </div>
          <div className="thin-scroll flex-1 overflow-y-auto px-3 pb-3">{navList}</div>
          <div className="border-t border-[var(--line)] p-3"><button onClick={onSignOut} className="flex w-full cursor-pointer items-center gap-3 rounded-xl px-3 py-2 text-[13.5px] font-semibold text-[var(--ink-2)] hover:bg-[#f0f0f1]"><LogOut className="size-[17px]" />Sign out</button></div>
        </aside>

        {/* Top bar */}
        <header className="sticky top-0 z-20 border-b border-[var(--line)] bg-white/85 backdrop-blur-md">
          <div className="mx-auto flex h-16 max-w-[1180px] items-center gap-3 px-4 sm:px-6">
            <button className="grid size-9 cursor-pointer place-items-center rounded-xl border border-[var(--line)] lg:hidden" aria-label="Menu" onClick={() => setDrawer(true)}><Menu className="size-4" /></button>
            <Emblem className="size-8 lg:hidden" />
            <div className="min-w-0 flex-1"><div className="truncate text-[15px] font-bold">{PAGE_TITLE[page]}</div><div className="hidden truncate text-[12px] text-[var(--ink-3)] sm:block">{date(nowIso())} · signed in with {signedInWith.toLowerCase()}</div></div>
            <button onClick={() => openChat()} className="hidden h-9 cursor-pointer items-center gap-2 rounded-xl border border-[var(--line-strong)] bg-white px-3 text-[13px] font-semibold text-[var(--ink-2)] hover:border-[#111] hover:text-[var(--ink)] md:inline-flex"><Sparkles className="size-4 text-[var(--accent)]" />Ask GCCI anything…</button>
            <button onClick={() => go('inbox')} className="relative grid size-9 cursor-pointer place-items-center rounded-xl border border-[var(--line)] bg-white hover:border-[#111]" aria-label="Inbox"><Bell className="size-4" />{unread > 0 && <span className="absolute -top-1 -right-1 grid h-4 min-w-4 place-items-center rounded-full bg-[var(--accent)] px-1 text-[9.5px] font-bold text-white">{unread}</span>}</button>
            <span className="grid size-9 place-items-center rounded-full bg-[#111] text-[12px] font-bold text-white">{repOf(m).name.split(' ').map((p) => p[0]).slice(0, 2).join('')}</span>
          </div>
        </header>

        <main className="mx-auto max-w-[1180px] px-4 pt-6 pb-28 sm:px-6 lg:pb-12">
          <div key={page} className="anim-page">{children(page)}</div>
        </main>

        {/* Mobile tab bar */}
        <nav className="fixed inset-x-0 bottom-0 z-30 grid grid-cols-5 border-t border-[var(--line)] bg-white/95 pb-[env(safe-area-inset-bottom)] backdrop-blur lg:hidden">
          {([['home', Home, 'Home'], ['services', FileSignature, 'Services'], ['opportunities', Sparkles, 'For you'], ['payments', CreditCard, 'Pay']] as const).map(([k, I, l]) => (
            <button key={k} onClick={() => go(k)} className={cn('relative flex cursor-pointer flex-col items-center gap-0.5 py-2 text-[10.5px] font-bold', page === k ? 'text-[var(--ink)]' : 'text-[var(--ink-3)]')}>
              <I className="size-5" />{l}{badge(k) && <span className="absolute top-1 right-[28%] size-2 rounded-full bg-[var(--accent)]" />}
            </button>
          ))}
          <button onClick={() => setDrawer(true)} className="flex cursor-pointer flex-col items-center gap-0.5 py-2 text-[10.5px] font-bold text-[var(--ink-3)]"><MoreHorizontal className="size-5" />More</button>
        </nav>

        {/* Mobile drawer */}
        {drawer && (
          <div className="fixed inset-0 z-50 bg-black/35 lg:hidden" onClick={() => setDrawer(false)}>
            <div className="anim-slide absolute inset-y-0 left-0 flex w-[290px] flex-col bg-white" onClick={(e) => e.stopPropagation()}>
              <div className="flex items-center justify-between p-4"><div className="flex items-center gap-2"><Emblem className="size-8" /><span className="font-bold">Member Portal</span></div><button onClick={() => setDrawer(false)} className="grid size-8 cursor-pointer place-items-center rounded-lg hover:bg-[#f0f0f1]" aria-label="Close menu"><X className="size-4" /></button></div>
              <div className="thin-scroll flex-1 overflow-y-auto px-3">{navList}</div>
              <div className="border-t border-[var(--line)] p-3"><button onClick={onSignOut} className="flex w-full cursor-pointer items-center gap-3 rounded-xl px-3 py-2 text-[13.5px] font-semibold"><LogOut className="size-4" />Sign out</button></div>
            </div>
          </div>
        )}

        {/* Floating Ask GCCI */}
        {page !== 'assistant' && !chat.open && !payId && (
          <button onClick={() => openChat()} className="fixed right-5 bottom-20 z-30 inline-flex h-12 cursor-pointer items-center gap-2 rounded-full bg-[#111] pr-5 pl-4 text-[13.5px] font-bold text-white shadow-[0_14px_34px_rgb(0_0_0/30%)] transition hover:-translate-y-0.5 lg:bottom-6">
            <span className="grid size-7 place-items-center rounded-full bg-[var(--accent)]"><Sparkles className="size-3.5" /></span>Ask GCCI
          </button>
        )}
        {chat.open && (
          <div className="fixed inset-0 z-40 flex justify-end bg-black/20 sm:bg-transparent" onClick={() => setChat((c) => ({ ...c, open: false }))}>
            <div className="anim-slide m-0 flex h-full w-full flex-col overflow-hidden bg-white shadow-[var(--shadow-pop)] sm:m-4 sm:h-[calc(100%-2rem)] sm:max-w-[420px] sm:rounded-3xl sm:border sm:border-[var(--line)]" onClick={(e) => e.stopPropagation()}>
              <ChatPanel key={chat.n} compact initial={chat.q} onClose={() => setChat((c) => ({ ...c, open: false }))} />
            </div>
          </div>
        )}

        {payId && <PaymentDialog invoiceId={payId} portal channels={['1Bill', 'Card', 'JazzCash', 'Easypaisa']} onClose={() => setPayId(null)} />}
      </div>
    </Ctx.Provider>
  );
}
