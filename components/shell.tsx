'use client';

import React, { useEffect, useMemo, useRef, useState } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { Bell, Check, ChevronDown, ChevronRight, Command, ExternalLink, LayoutDashboard, Menu, PanelLeftClose, PanelLeftOpen, QrCode, RotateCcw, Search, ShieldCheck, X } from 'lucide-react';
import { NAV, ALL_ITEMS, type NavGroup } from '@/lib/nav';
import { useDemo, ROLES } from '@/lib/store';
import { cn, initials, relative } from '@/lib/format';
import { sampleVerifyCode } from '@/lib/actions';
import { Toaster } from './ui';
import { Emblem } from './brand';

export function Crest({ className }: { className?: string }) {
  return <Emblem className={className} />;
}

function UserBadge({ name, size = 34, className }: { name: string; size?: number; className?: string }) {
  return (
    <span className={cn('relative inline-grid shrink-0 place-items-center rounded-full bg-[#111] font-bold text-white', className)} style={{ width: size, height: size, fontSize: size * 0.36 }}>
      {initials(name)}
      <span className="absolute -right-px -bottom-px size-2.5 rounded-full border-2 border-white bg-[var(--good)]" />
    </span>
  );
}

export function AppShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const { state, role, user, setRole, reset } = useDemo();
  const [collapsedPref, setCollapsed] = useState(false);
  const [mobileNav, setMobileNav] = useState(false);
  const [desktop, setDesktop] = useState(true);
  useEffect(() => {
    const mq = window.matchMedia('(min-width: 1024px)');
    const on = () => { setDesktop(mq.matches); if (mq.matches) setMobileNav(false); };
    on(); mq.addEventListener('change', on);
    return () => mq.removeEventListener('change', on);
  }, []);
  // Collapsing only applies on desktop; on phones the sidebar is a full-width drawer.
  const collapsed = desktop && collapsedPref;
  const [open, setOpen] = useState<Record<string, boolean>>({});
  const [panel, setPanel] = useState<'alerts' | 'user' | null>(null);
  const [query, setQuery] = useState('');
  const [searchOpen, setSearchOpen] = useState(false);
  const [flyout, setFlyout] = useState<{ key: string; top: number } | null>(null);
  const flyTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const searchRef = useRef<HTMLInputElement>(null);

  const isActive = (slug: string) => pathname === `/${slug}` || pathname.startsWith(`/${slug}/`) || (slug === 'members' && pathname.startsWith('/member/'));
  const activeGroup = NAV.find((g) => g.items.some((i) => isActive(i.slug)));
  const activeItem = ALL_ITEMS.find((i) => isActive(i.slug));

  useEffect(() => {
    const h = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') { e.preventDefault(); searchRef.current?.focus(); setSearchOpen(true); }
      if (e.key === 'Escape') { setPanel(null); setSearchOpen(false); }
    };
    window.addEventListener('keydown', h);
    return () => window.removeEventListener('keydown', h);
  }, []);

  useEffect(() => {
    setPanel(null); setSearchOpen(false); setQuery(''); setFlyout(null); setMobileNav(false);
    if (activeGroup) setOpen({ [activeGroup.key]: true });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [pathname]);

  const badges: Record<string, number> = {
    approvals: state.approvals.filter((a) => a.status === 'Pending').length,
    services: state.services.filter((s) => ['Submitted', 'Under review', 'Payment pending'].includes(s.status)).length,
    members: state.members.filter((m) => m.status === 'Applied').length,
    correspondence: state.letters.filter((l) => l.stage === 'Finalized').length,
  };
  const groupBadge = (g: NavGroup) => g.items.reduce((a, i) => a + (badges[i.slug] ?? 0), 0);
  const unread = state.notices.filter((n) => !n.read).length;

  const results = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return [];
    const pages = ALL_ITEMS.filter((i) => `${i.label} ${i.desc}`.toLowerCase().includes(q)).slice(0, 4).map((i) => ({ key: i.slug, label: i.label, detail: `Module ${i.no}`, href: `/${i.slug}`, kind: 'Page' }));
    const members = state.members.filter((m) => `${m.firm} ${m.no} ${m.ntn} ${m.people[0].name}`.toLowerCase().includes(q)).slice(0, 5).map((m) => ({ key: m.id, label: m.firm, detail: `${m.no} · ${m.people[0].name}`, href: `/member/${m.id}`, kind: 'Member' }));
    const invoices = state.invoices.filter((i) => `${i.no} ${i.billRef}`.toLowerCase().includes(q)).slice(0, 3).map((i) => ({ key: i.id, label: i.no, detail: i.description, href: `/billing?invoice=${i.id}`, kind: 'Invoice' }));
    const services = state.services.filter((s) => `${s.no} ${s.serial ?? ''}`.toLowerCase().includes(q)).slice(0, 3).map((s) => ({ key: s.id, label: s.no, detail: s.type, href: `/services?id=${s.id}`, kind: 'Service' }));
    return [...pages, ...members, ...invoices, ...services];
  }, [query, state]);

  const showFly = (key: string, el: HTMLElement) => {
    if (flyTimer.current) clearTimeout(flyTimer.current);
    const r = el.getBoundingClientRect();
    setFlyout({ key, top: Math.min(r.top, window.innerHeight - 360) });
  };
  const hideFly = () => { flyTimer.current = setTimeout(() => setFlyout(null), 140); };
  const flyGroup = flyout ? NAV.find((g) => g.key === flyout.key) : null;

  return (
    <div className="flex min-h-dvh">
      {/* ---------------- Sidebar (drawer below lg) ---------------- */}
      {mobileNav && <div className="fixed inset-0 z-40 bg-[rgb(20_20_23/40%)] lg:hidden" onClick={() => setMobileNav(false)} aria-hidden />}
      <aside className={cn('fixed inset-y-0 left-0 z-50 flex h-dvh w-[min(292px,86vw)] shrink-0 flex-col border-r border-[#e4e4e7] bg-[var(--sidebar)] shadow-[2px_0_12px_rgb(0_0_0/4%)] transition-[width,transform] duration-300 ease-[cubic-bezier(.22,1,.36,1)] no-print lg:sticky lg:top-0 lg:z-30 lg:translate-x-0',
        mobileNav ? 'translate-x-0' : '-translate-x-full', collapsed ? 'lg:w-[78px]' : 'lg:w-[292px]')}>
        <div className="p-3 pb-2">
          <div className={cn('flex items-center gap-2.5 rounded-2xl border border-[#e6e6e9] bg-white p-2 shadow-[var(--shadow-card)]', collapsed && 'justify-center')}>
            <Link href="/" className="flex min-w-0 flex-1 items-center gap-2.5" aria-label="GCCI ERP dashboard">
              <Crest className="size-10 shrink-0" />
              {!collapsed && (
                <span className="min-w-0 leading-tight">
                  <span className="block truncate text-[15px] font-extrabold tracking-[-0.02em]">GCCI <span className="text-[var(--accent)]">ERP</span></span>
                  <span className="block truncate text-[11.5px] font-medium text-[var(--ink-3)]">Gujranwala Chamber · Demo</span>
                </span>
              )}
            </Link>
            {!collapsed && desktop && <button onClick={() => setCollapsed(true)} className="press grid size-8 shrink-0 cursor-pointer place-items-center rounded-lg text-[var(--ink-3)] hover:bg-[#f2f2f3] hover:text-[var(--ink)]" aria-label="Collapse sidebar"><PanelLeftClose className="size-[18px]" /></button>}
            {!desktop && <button onClick={() => setMobileNav(false)} className="press grid size-8 shrink-0 cursor-pointer place-items-center rounded-lg text-[var(--ink-3)] hover:bg-[#f2f2f3] hover:text-[var(--ink)]" aria-label="Close menu"><X className="size-[18px]" /></button>}
          </div>
          {collapsed && <button onClick={() => setCollapsed(false)} className="press mx-auto mt-2 grid size-10 w-full cursor-pointer place-items-center rounded-xl text-[var(--ink-3)] hover:bg-white hover:text-[var(--ink)]" aria-label="Expand sidebar"><PanelLeftOpen className="size-[18px]" /></button>}
        </div>

        <nav className="sidebar-scroll flex-1 space-y-1 overflow-y-auto px-3 pt-1 pb-4" aria-label="Main navigation">
          <Link href="/" title="Dashboard" className={cn('press group flex min-h-11 items-center gap-3 rounded-xl px-2 text-[14px] transition-all', pathname === '/' ? 'bg-white font-bold text-[var(--ink)] shadow-[var(--shadow-card)]' : 'font-semibold text-[var(--ink-2)] hover:bg-white/70 hover:text-[var(--ink)]', collapsed && 'justify-center px-0')}>
            <span className={cn('grid size-8 shrink-0 place-items-center rounded-lg transition-colors', pathname === '/' ? 'bg-[#111] text-white' : 'text-[var(--ink-2)] group-hover:bg-white')}><LayoutDashboard className="size-[18px]" /></span>
            {!collapsed && <span className="flex-1">Dashboard</span>}
          </Link>

          {!collapsed && <div className="px-2.5 pt-3 pb-1 text-[10.5px] font-bold tracking-[0.12em] text-[#9a9aa2] uppercase">35 modules · 7 areas</div>}

          {NAV.map((g) => {
            const GIcon = g.icon;
            const hasActive = activeGroup?.key === g.key;
            const isOpen = !collapsed && !!open[g.key];
            const gb = groupBadge(g);
            return (
              <div key={g.key}>
                <button
                  onClick={(e) => { if (collapsed) { showFly(g.key, e.currentTarget); return; } setOpen((s) => ({ ...s, [g.key]: !s[g.key] })); }}
                  onMouseEnter={(e) => collapsed && showFly(g.key, e.currentTarget)}
                  onMouseLeave={() => collapsed && hideFly()}
                  aria-expanded={collapsed ? undefined : isOpen}
                  title={collapsed ? g.label : undefined}
                  className={cn('press group flex min-h-11 w-full cursor-pointer items-center gap-3 rounded-xl px-2 text-left text-[14px] transition-all',
                    hasActive ? 'font-bold text-[var(--ink)]' : 'font-semibold text-[var(--ink-2)] hover:text-[var(--ink)]',
                    hasActive && !isOpen ? 'bg-white shadow-[var(--shadow-card)]' : 'hover:bg-white/70',
                    collapsed && 'justify-center px-0')}>
                  <span className={cn('relative grid size-8 shrink-0 place-items-center rounded-lg transition-colors', hasActive ? 'bg-[#111] text-white' : 'text-[var(--ink-2)] group-hover:bg-white group-hover:text-[var(--ink)]')}>
                    <GIcon className="size-[18px]" />
                    {collapsed && gb > 0 && <span className="absolute -top-1 -right-1 size-2.5 rounded-full border-2 border-[var(--sidebar)] bg-[var(--accent)]" />}
                  </span>
                  {!collapsed && <span className="min-w-0 flex-1 truncate">{g.label}</span>}
                  {!collapsed && gb > 0 && !isOpen && <span className="rounded-full bg-[var(--accent)] px-1.5 py-px text-[10.5px] font-bold text-white tnum">{gb}</span>}
                  {!collapsed && <ChevronDown className={cn('size-4 shrink-0 text-[var(--ink-3)] transition-transform duration-300', isOpen && 'rotate-180 text-[var(--ink)]')} />}
                </button>
                {!collapsed && (
                  <div className="collapse-grid" data-open={isOpen}>
                    <div>
                      <div className="relative mt-1 mb-2 ml-[23px] space-y-0.5 border-l-2 border-[#dedee2] pl-3">
                        {g.items.map((item) => {
                          const active = isActive(item.slug);
                          return (
                            <Link key={item.slug} href={`/${item.slug}`} tabIndex={isOpen ? 0 : -1}
                              className={cn('nav-child group/c relative flex min-h-9 items-center gap-2 rounded-lg px-2.5 py-1.5 text-[13.5px] transition-all duration-200',
                                active ? 'bg-white font-bold text-[var(--ink)] shadow-[var(--shadow-card)]' : 'font-medium text-[var(--ink-2)] hover:translate-x-0.5 hover:bg-white/80 hover:text-[var(--ink)]')}>
                              {active && <span className="absolute top-1.5 bottom-1.5 -left-[15px] w-[3px] rounded-full bg-[var(--accent)]" />}
                              <span className="min-w-0 flex-1 truncate">{item.label}</span>
                              {badges[item.slug] ? <span className={cn('rounded-full px-1.5 py-px text-[10.5px] font-bold tnum', active ? 'bg-[var(--accent)] text-white' : 'bg-[#e4e4e7] text-[var(--ink-2)] group-hover/c:bg-[var(--accent)] group-hover/c:text-white')}>{badges[item.slug]}</span>
                                : <span className="text-[10.5px] font-semibold text-[#a1a1aa] tnum opacity-0 transition-opacity group-hover/c:opacity-100">{String(item.no).padStart(2, '0')}</span>}
                            </Link>
                          );
                        })}
                      </div>
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </nav>

        <div className="border-t border-[#e4e4e7] p-3">
          {collapsed ? (
            <div className="grid place-items-center" title={`Integrity verified · ${relative(state.integrity.lastCheck)}`}><span className="grid size-9 place-items-center rounded-xl bg-white text-[var(--good-ink)] shadow-[var(--shadow-card)]"><ShieldCheck className="size-[18px]" /></span></div>
          ) : (
            <Link href="/security" className="hover-lift flex items-center gap-2.5 rounded-xl border border-[#e6e6e9] bg-white px-3 py-2.5 shadow-[var(--shadow-card)]">
              <span className="grid size-8 shrink-0 place-items-center rounded-lg bg-[var(--good-soft)] text-[var(--good-ink)]"><ShieldCheck className="size-[17px]" /></span>
              <span className="min-w-0 flex-1 leading-tight"><span className="block text-[12.5px] font-bold">Integrity verified</span><span className="block truncate text-[11.5px] font-medium text-[var(--ink-3)]">Last check {relative(state.integrity.lastCheck)}</span></span>
              <ChevronRight className="size-4 text-[var(--ink-3)]" />
            </Link>
          )}
        </div>
      </aside>

      {/* Collapsed-mode flyout */}
      {collapsed && flyGroup && flyout && (
        <div className="anim-pop fixed z-50 w-[260px] rounded-2xl border border-[var(--line)] bg-white p-2 shadow-[var(--shadow-pop)]" style={{ left: 86, top: flyout.top }}
          onMouseEnter={() => flyTimer.current && clearTimeout(flyTimer.current)} onMouseLeave={hideFly}>
          <div className="px-2.5 pt-1.5 pb-2 text-[11px] font-bold tracking-[0.1em] text-[var(--ink-3)] uppercase">{flyGroup.label}</div>
          {flyGroup.items.map((item) => (
            <Link key={item.slug} href={`/${item.slug}`} className={cn('flex items-center gap-2.5 rounded-lg px-2.5 py-2 text-[13.5px] transition-colors', isActive(item.slug) ? 'bg-[#111] font-bold text-white' : 'font-medium text-[var(--ink-2)] hover:bg-[#f4f4f5] hover:text-[var(--ink)]')}>
              <item.icon className="size-4 shrink-0" /><span className="flex-1 truncate">{item.label}</span>
              {badges[item.slug] ? <span className="rounded-full bg-[var(--accent)] px-1.5 text-[10.5px] font-bold text-white">{badges[item.slug]}</span> : null}
            </Link>
          ))}
        </div>
      )}

      {/* ---------------- Main column ---------------- */}
      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-30 flex h-[60px] items-center gap-2 border-b border-[var(--line)] bg-white/90 px-3 backdrop-blur-md no-print sm:gap-4 sm:px-6 lg:h-[68px] lg:px-8">
          <button onClick={() => setMobileNav(true)} className="press grid size-10 shrink-0 cursor-pointer place-items-center rounded-xl border border-[var(--line)] bg-white text-[var(--ink-2)] lg:hidden" aria-label="Open menu"><Menu className="size-[18px]" /></button>
          <div className="hidden shrink-0 items-center gap-2 text-[13px] whitespace-nowrap 2xl:flex">
            <span className="font-semibold text-[var(--ink-3)]">{activeGroup?.label ?? 'Overview'}</span>
            <ChevronRight className="size-3.5 text-[#b4b4bb]" />
            <span className="font-bold text-[var(--ink)]">{activeItem?.label ?? (pathname === '/' ? 'Dashboard' : 'Member profile')}</span>
          </div>

          <div className="relative min-w-0 flex-1 max-w-[420px] 2xl:ml-4">
            <Search className="pointer-events-none absolute top-1/2 left-3.5 size-[17px] -translate-y-1/2 text-[var(--ink-3)]" />
            <input ref={searchRef} value={query} onChange={(e) => { setQuery(e.target.value); setSearchOpen(true); }} onFocus={() => setSearchOpen(true)} onBlur={() => setTimeout(() => setSearchOpen(false), 150)}
              placeholder="Search members, NTN, invoices…" className="h-10 w-full rounded-xl border border-transparent bg-[#f4f4f5] pr-3 pl-10 sm:pr-16 lg:h-11 text-[13.5px] font-medium outline-none transition placeholder:text-[#8d8d96] hover:bg-[#efeff1] focus:border-[#111] focus:bg-white focus:shadow-[0_0_0_4px_rgb(17_17_17/6%)]"
              onKeyDown={(e) => { if (e.key === 'Enter' && results[0]) router.push(results[0].href); }} />
            <kbd className="pointer-events-none absolute top-1/2 right-3 hidden sm:flex -translate-y-1/2 items-center gap-0.5 rounded-md border border-[#dcdce0] bg-white px-1.5 py-0.5 text-[11px] font-semibold text-[var(--ink-3)]"><Command className="size-3" />K</kbd>
            {searchOpen && query && (
              <div className="anim-pop fixed top-[64px] right-3 left-3 overflow-hidden rounded-2xl sm:absolute sm:top-[52px] sm:right-auto sm:left-0 sm:w-full border border-[var(--line)] bg-white p-1.5 shadow-[var(--shadow-pop)]">
                {results.length === 0 && <div className="px-4 py-6 text-center text-[13px] text-[var(--ink-3)]">No matches for “{query}”</div>}
                {results.map((r) => (
                  <Link key={r.key} href={r.href} className="group flex items-center gap-3 rounded-xl px-3 py-2.5 text-[13.5px] transition-colors hover:bg-[#f4f4f5]">
                    <span className="w-16 shrink-0 text-[10.5px] font-bold tracking-[0.06em] text-[var(--ink-3)] uppercase">{r.kind}</span>
                    <span className="min-w-0 flex-1"><span className="block truncate font-bold">{r.label}</span><span className="block truncate text-[12px] text-[var(--ink-3)]">{r.detail}</span></span>
                    <ChevronRight className="size-4 text-[var(--ink-3)] opacity-0 transition group-hover:translate-x-0.5 group-hover:opacity-100" />
                  </Link>
                ))}
              </div>
            )}
          </div>

          <div className="ml-auto flex shrink-0 items-center gap-1.5 sm:gap-2">
            <Link href="/member-portal" className="press hidden h-10 items-center gap-2 whitespace-nowrap rounded-xl bg-[#111] px-4 text-[13px] font-bold text-white shadow-[0_2px_6px_rgb(0_0_0/18%)] hover:-translate-y-px hover:bg-black hover:shadow-[0_6px_16px_rgb(0_0_0/22%)] md:flex">
              <ExternalLink className="size-4" />Member portal
            </Link>
            <Link href={`/verify/${sampleVerifyCode(state)}`} title="Public QR verification page" className="press hidden size-10 place-items-center rounded-xl border border-[var(--line)] bg-white text-[var(--ink-2)] hover:border-[#111] hover:text-[var(--ink)] lg:grid"><QrCode className="size-[18px]" /></Link>
            <div className="relative">
              <button onClick={() => setPanel(panel === 'alerts' ? null : 'alerts')} className={cn('press relative grid size-10 cursor-pointer place-items-center rounded-xl border bg-white transition', panel === 'alerts' ? 'border-[#111] text-[var(--ink)]' : 'border-[var(--line)] text-[var(--ink-2)] hover:border-[#111] hover:text-[var(--ink)]')} aria-label="Notifications">
                <Bell className="size-[18px]" />
                {unread > 0 && <span className="absolute -top-1.5 -right-1.5 grid h-5 min-w-5 place-items-center rounded-full border-2 border-white bg-[var(--accent)] px-1 text-[10px] font-bold text-white tnum">{unread}</span>}
              </button>
              {panel === 'alerts' && <AlertsPanel onClose={() => setPanel(null)} />}
            </div>
            <span className="mx-1.5 hidden h-7 w-px bg-[var(--line)] md:block" />
            <div className="relative">
              <button onClick={() => setPanel(panel === 'user' ? null : 'user')} className={cn('press flex cursor-pointer items-center gap-1.5 rounded-xl border py-1 pr-1.5 pl-1 transition sm:gap-2.5 sm:pr-2.5', panel === 'user' ? 'border-[#111] bg-white' : 'border-transparent hover:border-[var(--line)] hover:bg-white')}>
                <UserBadge name={user.name} />
                <span className="hidden text-left leading-tight whitespace-nowrap lg:block"><span className="block text-[13.5px] font-bold">{user.name}</span><span className="block text-[11.5px] font-medium text-[var(--ink-3)]">{role}</span></span>
                <ChevronDown className={cn('hidden size-4 text-[var(--ink-3)] transition-transform sm:block', panel === 'user' && 'rotate-180')} />
              </button>
              {panel === 'user' && (
                <div className="anim-pop fixed top-[64px] right-3 left-3 z-50 overflow-hidden rounded-2xl sm:absolute sm:top-[54px] sm:right-0 sm:left-auto sm:w-[320px] border border-[var(--line)] bg-white shadow-[var(--shadow-pop)]">
                  <div className="flex items-center gap-3 bg-[#111] px-4 py-4 text-white">
                    <span className="grid size-10 place-items-center rounded-full bg-white text-[14px] font-extrabold text-[#111]">{initials(user.name)}</span>
                    <span className="leading-tight"><span className="block text-[14px] font-bold">{user.name}</span><span className="block text-[12px] text-white/70">{role} · demo session</span></span>
                  </div>
                  <div className="px-4 pt-3 pb-1.5 text-[10.5px] font-bold tracking-[0.1em] text-[var(--ink-3)] uppercase">Switch demo role</div>
                  <div className="px-2 pb-2">
                    {ROLES.map((r) => (
                      <button key={r.role} onClick={() => { setRole(r.role); setPanel(null); }} className={cn('flex w-full cursor-pointer items-center gap-3 rounded-xl px-2.5 py-2 text-left transition-colors', r.role === role ? 'bg-[#f4f4f5]' : 'hover:bg-[#f7f7f8]')}>
                        <span className={cn('grid size-8 shrink-0 place-items-center rounded-full text-[11.5px] font-bold', r.role === role ? 'bg-[#111] text-white' : 'bg-[#ececef] text-[var(--ink-2)]')}>{initials(r.name)}</span>
                        <span className="min-w-0 flex-1 leading-tight"><span className="block text-[13px] font-bold">{r.name}</span><span className="block text-[11.5px] font-medium text-[var(--ink-3)]">{r.role}</span></span>
                        {r.role === role && <Check className="size-4 text-[var(--accent)]" />}
                      </button>
                    ))}
                  </div>
                  <div className="border-t border-[var(--line)] p-2">
                    <button onClick={() => { reset(); setPanel(null); }} className="flex w-full cursor-pointer items-center gap-2.5 rounded-xl px-2.5 py-2.5 text-[13px] font-semibold text-[var(--accent-ink)] transition-colors hover:bg-[var(--accent-soft)]"><RotateCcw className="size-4" />Reset demo data</button>
                  </div>
                </div>
              )}
            </div>
          </div>
        </header>
        <main className="mx-auto w-full max-w-[1500px] min-w-0 flex-1 px-3.5 py-5 sm:px-6 sm:py-7 lg:px-8">{children}</main>
      </div>
      <Toaster />
    </div>
  );
}

function AlertsPanel({ onClose }: { onClose: () => void }) {
  const { state, update } = useDemo();
  const tone = (t: string) => t === 'critical' ? 'bg-[var(--critical)]' : t === 'warning' ? 'bg-[var(--warning)]' : t === 'good' ? 'bg-[var(--good)]' : 'bg-[var(--series-1)]';
  return (
    <div className="anim-pop fixed top-[64px] right-3 left-3 z-50 overflow-hidden rounded-2xl sm:absolute sm:top-[54px] sm:right-0 sm:left-auto sm:w-[400px] border border-[var(--line)] bg-white shadow-[var(--shadow-pop)]">
      <div className="flex items-center justify-between border-b border-[var(--line)] px-4 py-3.5">
        <span className="text-[14px] font-bold">Notifications</span>
        <button onClick={() => update((d) => d.notices.forEach((n) => (n.read = true)))} className="cursor-pointer rounded-lg px-2 py-1 text-[12px] font-bold text-[var(--accent-ink)] transition-colors hover:bg-[var(--accent-soft)]">Mark all read</button>
      </div>
      <div className="thin-scroll max-h-[440px] overflow-y-auto p-1.5">
        {state.notices.map((n) => (
          <Link key={n.id} href={n.href} onClick={() => { update((d) => { const x = d.notices.find((y) => y.id === n.id); if (x) x.read = true; }); onClose(); }} className="group flex gap-3 rounded-xl px-3 py-3 transition-colors hover:bg-[#f6f6f7]">
            <span className={cn('mt-1.5 size-2 shrink-0 rounded-full', tone(n.tone), n.read && 'opacity-30')} />
            <span className="min-w-0 flex-1"><span className={cn('block text-[13px]', n.read ? 'font-semibold text-[var(--ink-2)]' : 'font-bold')}>{n.title}</span><span className="block text-[12px] text-[var(--ink-3)]">{n.detail}</span><span className="mt-0.5 block text-[11px] font-medium text-[#9a9aa2]">{relative(n.at)}</span></span>
            <ChevronRight className="mt-1 size-4 shrink-0 text-[var(--ink-3)] opacity-0 transition group-hover:translate-x-0.5 group-hover:opacity-100" />
          </Link>
        ))}
      </div>
    </div>
  );
}
