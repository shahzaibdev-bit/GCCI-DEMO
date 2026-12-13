'use client';

import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { AlertTriangle, Check, CheckCircle2, ChevronDown, ChevronLeft, ChevronRight, Circle, Clock3, Info, Search, X, XCircle, MinusCircle, ArrowUpRight, ArrowDownRight } from 'lucide-react';
import { cn, initials } from '@/lib/format';
import { useDemo } from '@/lib/store';

/* ---------- Layout ---------- */

export function Card({ className, children, ...rest }: React.HTMLAttributes<HTMLDivElement>) {
  return <div className={cn('card-hover rounded-2xl border border-[var(--line)] bg-white shadow-[var(--shadow-card)]', className)} {...rest}>{children}</div>;
}

export function CardHeader({ title, subtitle, actions, className }: { title: React.ReactNode; subtitle?: React.ReactNode; actions?: React.ReactNode; className?: string }) {
  return (
    <div className={cn('flex flex-wrap items-start justify-between gap-x-4 gap-y-2 px-4 pt-4 pb-3 sm:px-5', className)}>
      <div className="min-w-0 grow basis-[210px]">
        <h3 className="text-[15.5px] font-bold tracking-[-0.015em] text-[var(--ink)]">{title}</h3>
        {subtitle && <p className="mt-0.5 text-[12.5px] font-medium text-[var(--ink-3)]">{subtitle}</p>}
      </div>
      {actions && <div className="flex max-w-full flex-wrap items-center gap-2">{actions}</div>}
    </div>
  );
}

export function PageHeader({ no, title, description, actions, crumbs }: { no?: number; title: string; description?: string; actions?: React.ReactNode; crumbs?: React.ReactNode }) {
  return (
    <div className="mb-5 flex flex-wrap items-end justify-between gap-x-4 gap-y-3 anim-fade">
      <div className="min-w-0">
        {crumbs ?? (no ? <div className="mb-2 inline-flex items-center gap-1.5 rounded-full border border-[var(--line)] bg-white px-2.5 py-1 text-[11px] font-bold tracking-[0.08em] text-[var(--ink-2)] uppercase"><span className="size-1.5 rounded-full bg-[var(--accent)]" />Module {String(no).padStart(2, '0')}</div> : null)}
        <h1 className="font-[family-name:var(--font-display)] text-[22px] leading-tight font-extrabold tracking-[-0.03em] text-[var(--ink)] sm:text-[28px]">{title}</h1>
        {description && <p className="mt-1 max-w-3xl text-[13px] font-medium text-[var(--ink-3)] sm:text-[14px]">{description}</p>}
      </div>
      {actions && <div className="flex w-full flex-wrap items-center gap-2 sm:w-auto">{actions}</div>}
    </div>
  );
}

/* ---------- Buttons ---------- */

type BtnProps = React.ButtonHTMLAttributes<HTMLButtonElement> & { variant?: 'primary' | 'secondary' | 'ghost' | 'danger' | 'dark' | 'accent'; size?: 'sm' | 'md'; icon?: React.ReactNode };
export function Button({ variant = 'secondary', size = 'md', icon, className, children, ...rest }: BtnProps) {
  const v = {
    primary: 'bg-[#111] text-white border-transparent shadow-[0_1px_2px_rgb(0_0_0/20%)] hover:bg-black hover:-translate-y-px hover:shadow-[0_6px_14px_rgb(0_0_0/20%)]',
    dark: 'bg-[#111] text-white border-transparent hover:bg-black hover:-translate-y-px hover:shadow-[0_6px_14px_rgb(0_0_0/20%)]',
    accent: 'bg-[var(--accent)] text-white border-transparent shadow-[0_1px_2px_rgb(232_40_43/30%)] hover:bg-[var(--accent-ink)] hover:-translate-y-px hover:shadow-[0_6px_14px_rgb(232_40_43/28%)]',
    secondary: 'bg-white text-[var(--ink)] border-[var(--line-strong)] hover:border-[#111] hover:shadow-[0_2px_6px_rgb(0_0_0/6%)]',
    ghost: 'bg-transparent text-[var(--ink-2)] border-transparent hover:bg-[#ececee] hover:text-[var(--ink)]',
    danger: 'bg-white text-[var(--critical-ink)] border-[#f1c8c8] hover:bg-[var(--critical-soft)] hover:border-[var(--critical)]',
  }[variant];
  const s = size === 'sm' ? 'h-8 px-3 text-[12.5px] gap-1.5 rounded-lg' : 'h-10 px-4 text-[13.5px] gap-2 rounded-xl';
  return (
    <button className={cn('press inline-flex cursor-pointer items-center justify-center border font-semibold whitespace-nowrap disabled:pointer-events-none disabled:opacity-45', v, s, className)} {...rest}>
      {icon}{children}
    </button>
  );
}

export function IconButton({ label, className, children, ...rest }: React.ButtonHTMLAttributes<HTMLButtonElement> & { label: string }) {
  return (
    <button aria-label={label} title={label} className={cn('press grid size-8 cursor-pointer place-items-center rounded-lg text-[var(--ink-2)] hover:bg-[#ececee] hover:text-[var(--ink)]', className)} {...rest}>{children}</button>
  );
}

/* ---------- Status ---------- */

export type Tone = 'good' | 'warning' | 'serious' | 'critical' | 'info' | 'neutral' | 'brand';
const TONE_MAP: Record<string, Tone> = {
  active: 'good', approved: 'good', paid: 'good', issued: 'good', posted: 'good', published: 'good', matched: 'good', confirmed: 'good', done: 'good', completed: 'good', resolved: 'good', accepted: 'good', 'in use': 'good', permanent: 'good', 'minutes approved': 'good', 'checked out': 'neutral', served: 'neutral', filed: 'good', dispatched: 'good', 'auto-posted': 'good', 'diary number allotted': 'good', current: 'good', 'shared with members': 'good', excellent: 'good', 'mou signed': 'good', 'settled amicably': 'good', sent: 'good', 'in record room': 'neutral', booked: 'good', elected: 'good', verified: 'good', 'closed — deal reported': 'good', 'very good': 'good',
  pending: 'warning', 'pending review': 'warning', 'due for renewal': 'warning', unpaid: 'warning', 'under review': 'warning', 'payment pending': 'warning', submitted: 'info', suggested: 'info', prepared: 'info', checked: 'info', draft: 'neutral', scheduled: 'info', 'in progress': 'info', 'notice sent': 'info', 'registration open': 'info', 'text approved': 'info', finalized: 'info', signed: 'info', marked: 'info', received: 'neutral', 'under process': 'info', 'hearing fixed': 'info', 'summons issued': 'info', hearing: 'info', 'on hold': 'warning', 'waiting': 'warning', serving: 'brand', inside: 'brand', 'partially paid': 'warning', 'minutes draft': 'warning', 'visa processing': 'info', 'po approval': 'warning', 'comparative statement': 'info', requisition: 'neutral', 'goods received': 'info', 'not started': 'neutral', waitlisted: 'warning', open: 'info', 'follow-up due': 'warning', negotiation: 'info', 'proposal sent': 'info', engaged: 'info', 'lead shared': 'info', new: 'info', planning: 'neutral', 'under maintenance': 'warning', contract: 'info', probation: 'warning', good: 'good', satisfactory: 'warning', 'expires 31 dec': 'warning', available: 'neutral', 'civil court — arguments': 'info', applied: 'info', 'filed objection': 'info', withdrawn: 'neutral', previous: 'neutral', superseded: 'neutral',
  defaulter: 'serious', overdue: 'serious', escalated: 'serious', unmatched: 'serious', issued_: 'brand', 'disposal proposed': 'serious', 'low stock': 'serious',
  rejected: 'critical', suspended: 'critical', cancelled: 'critical', reversed: 'critical', failed: 'critical', expired: 'critical', bounced: 'critical',
};
export function toneOf(status: string): Tone { return TONE_MAP[status.toLowerCase()] ?? 'neutral'; }

const TONE_STYLE: Record<Tone, { cls: string; Icon: React.ComponentType<{ className?: string }> }> = {
  good: { cls: 'bg-[var(--good-soft)] text-[var(--good-ink)]', Icon: CheckCircle2 },
  warning: { cls: 'bg-[var(--warning-soft)] text-[var(--warning-ink)]', Icon: Clock3 },
  serious: { cls: 'bg-[var(--serious-soft)] text-[var(--serious-ink)]', Icon: AlertTriangle },
  critical: { cls: 'bg-[var(--critical-soft)] text-[var(--critical-ink)]', Icon: XCircle },
  info: { cls: 'bg-[var(--info-soft)] text-[var(--info-ink)]', Icon: Info },
  neutral: { cls: 'bg-[#f0f0f1] text-[var(--ink-2)]', Icon: Circle },
  brand: { cls: 'bg-[var(--brand-soft)] text-[var(--brand)]', Icon: Circle },
};

export function StatusPill({ status, tone, className }: { status: string; tone?: Tone; className?: string }) {
  const t = tone ?? toneOf(status);
  const { cls, Icon } = TONE_STYLE[t];
  return (
    <span className={cn('inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[11.5px] font-semibold whitespace-nowrap', cls, className)}>
      <Icon className="size-3" />{status}
    </span>
  );
}

export function Tag({ children, className }: { children: React.ReactNode; className?: string }) {
  return <span className={cn('inline-flex items-center rounded-md border border-[var(--line)] bg-[var(--surface-2)] px-1.5 py-0.5 text-[11.5px] font-semibold text-[var(--ink-2)]', className)}>{children}</span>;
}

/* ---------- Stat tile ---------- */

export function StatTile({ label, value, delta, deltaGood = true, hint, icon, onClick }: { label: string; value: React.ReactNode; delta?: string; deltaGood?: boolean; hint?: React.ReactNode; icon?: React.ReactNode; onClick?: () => void }) {
  const up = delta?.startsWith('+');
  const good = up === deltaGood;
  return (
    <div className={cn('group hover-lift relative min-w-0 overflow-hidden rounded-2xl border border-[var(--line)] bg-white p-3.5 sm:p-4 shadow-[var(--shadow-card)] anim-fade', onClick && 'cursor-pointer')} onClick={onClick}>
      <span className="absolute inset-x-0 top-0 h-[3px] origin-left scale-x-0 bg-[var(--accent)] transition-transform duration-300 group-hover:scale-x-100" />
      <div className="flex items-center justify-between gap-2">
        <span className="text-[12.5px] font-semibold text-[var(--ink-3)]">{label}</span>
        {icon && <span className="grid size-8 place-items-center rounded-lg bg-[#f4f4f5] text-[var(--ink-2)] transition-colors duration-200 group-hover:bg-[#111] group-hover:text-white">{icon}</span>}
      </div>
      <div className="mt-2 flex items-baseline gap-2">
        <span className="font-[family-name:var(--font-display)] text-[21px] font-extrabold tracking-[-0.03em] text-[var(--ink)] sm:text-[26px]">{value}</span>
        {delta && (
          <span className={cn('inline-flex items-center gap-0.5 rounded-md px-1.5 py-0.5 text-[11.5px] font-semibold', good ? 'bg-[var(--good-soft)] text-[var(--good-ink)]' : 'bg-[var(--critical-soft)] text-[var(--critical-ink)]')}>
            {up ? <ArrowUpRight className="size-3" /> : <ArrowDownRight className="size-3" />}{delta.replace(/^[+-]/, '')}
          </span>
        )}
      </div>
      {hint && <div className="mt-1.5 text-[12px] font-medium text-[var(--ink-3)]">{hint}</div>}
    </div>
  );
}

/* ---------- Form controls ---------- */

const fieldCls = 'h-10 w-full rounded-xl border border-[var(--line-strong)] bg-white px-3 text-[13.5px] font-medium text-[var(--ink)] outline-none transition placeholder:font-normal placeholder:text-[#9a9aa3] hover:border-[#a1a1aa] focus:border-[#111] focus:shadow-[0_0_0_4px_rgb(17_17_17/7%)]';

export function Input(props: React.InputHTMLAttributes<HTMLInputElement>) {
  return <input {...props} className={cn(fieldCls, props.className)} />;
}
export function Textarea(props: React.TextareaHTMLAttributes<HTMLTextAreaElement>) {
  return <textarea {...props} className={cn(fieldCls, 'h-auto min-h-24 py-2 leading-relaxed', props.className)} />;
}
type SelectOption = string | { value: string; label: string; hint?: string };
type SelectProps = {
  options: SelectOption[];
  value?: string;
  onChange?: (e: { target: { value: string } }) => void;
  className?: string;
  disabled?: boolean;
  placeholder?: string;
  searchable?: boolean;
  'aria-label'?: string;
};

/** Themed listbox: portal-rendered so it is never clipped by tables or dialogs; keyboard and type-to-search. */
export function Select({ options, value, onChange, className, disabled, placeholder = 'Select…', searchable, ...aria }: SelectProps) {
  const opts = useMemo(() => options.map((o) => (typeof o === 'string' ? { value: o, label: o, hint: undefined as string | undefined } : { hint: undefined, ...o })), [options]);
  const [open, setOpen] = useState(false);
  const [q, setQ] = useState('');
  const [hi, setHi] = useState(0);
  const [pos, setPos] = useState<{ left: number; top: number; width: number; up: boolean; maxH: number } | null>(null);
  const btn = useRef<HTMLButtonElement>(null);
  const pop = useRef<HTMLDivElement>(null);
  const listRef = useRef<HTMLDivElement>(null);
  const withSearch = searchable ?? opts.length > 7;
  const current = opts.find((o) => o.value === value);
  const shown = useMemo(() => { const t = q.trim().toLowerCase(); return t ? opts.filter((o) => `${o.label} ${o.hint ?? ''}`.toLowerCase().includes(t)) : opts; }, [opts, q]);

  const place = useCallback(() => {
    const r = btn.current?.getBoundingClientRect(); if (!r) return;
    const below = window.innerHeight - r.bottom - 12, above = r.top - 12;
    const up = below < 240 && above > below;
    setPos({ left: Math.min(r.left, window.innerWidth - Math.max(r.width, 220) - 8), top: up ? r.top - 6 : r.bottom + 6, width: Math.max(r.width, 220), up, maxH: Math.min(320, (up ? above : below) - 8) });
  }, []);

  useEffect(() => {
    if (!open) return;
    place();
    const onDown = (e: MouseEvent) => { const t = e.target as Node; if (!btn.current?.contains(t) && !pop.current?.contains(t)) setOpen(false); };
    const onMove = (e: Event) => { if (pop.current && e.target instanceof Node && pop.current.contains(e.target)) return; place(); };
    document.addEventListener('mousedown', onDown);
    window.addEventListener('scroll', onMove, true);
    window.addEventListener('resize', onMove);
    return () => { document.removeEventListener('mousedown', onDown); window.removeEventListener('scroll', onMove, true); window.removeEventListener('resize', onMove); };
  }, [open, place]);

  useEffect(() => { if (open) { setQ(''); setHi(Math.max(0, opts.findIndex((o) => o.value === value))); } }, [open]); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => { listRef.current?.querySelector<HTMLElement>(`[data-i="${hi}"]`)?.scrollIntoView({ block: 'nearest' }); }, [hi, open]);

  const choose = (v: string) => { onChange?.({ target: { value: v } }); setOpen(false); btn.current?.focus(); };
  const onKey = (e: React.KeyboardEvent) => {
    if (!open && ['ArrowDown', 'ArrowUp', 'Enter', ' '].includes(e.key)) { e.preventDefault(); setOpen(true); return; }
    if (!open) return;
    if (e.key === 'ArrowDown') { e.preventDefault(); setHi((h) => Math.min(shown.length - 1, h + 1)); }
    else if (e.key === 'ArrowUp') { e.preventDefault(); setHi((h) => Math.max(0, h - 1)); }
    else if (e.key === 'Enter') { e.preventDefault(); if (shown[hi]) choose(shown[hi].value); }
    else if (e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); setOpen(false); }
    else if (e.key === 'Tab') setOpen(false);
  };

  return (
    <div className={cn('relative', className)}>
      <button ref={btn} type="button" disabled={disabled} aria-haspopup="listbox" aria-expanded={open} aria-label={aria['aria-label']} onClick={() => setOpen((o) => !o)} onKeyDown={onKey}
        className={cn(fieldCls, 'group flex cursor-pointer items-center gap-2 pr-2.5 text-left disabled:cursor-not-allowed disabled:opacity-50', open && 'border-[#111] shadow-[0_0_0_4px_rgb(17_17_17/7%)]')}>
        <span className={cn('min-w-0 flex-1 truncate', !current && 'font-normal text-[#9a9aa3]')}>{current?.label ?? placeholder}</span>
        <span className={cn('grid size-6 shrink-0 place-items-center rounded-md transition-all duration-200', open ? 'bg-[#111] text-white' : 'text-[var(--ink-3)] group-hover:bg-[#f1f1f3] group-hover:text-[var(--ink)]')}>
          <ChevronDown className={cn('size-4 transition-transform duration-300', open && 'rotate-180')} />
        </span>
      </button>
      {open && pos && typeof document !== 'undefined' && createPortal(
        <div ref={pop} role="listbox" onKeyDown={onKey}
          className={cn('select-pop fixed z-[80] flex flex-col overflow-hidden rounded-2xl border border-[var(--line)] bg-white shadow-[var(--shadow-pop)]', pos.up && '-translate-y-full')}
          style={{ left: pos.left, top: pos.top, width: pos.width, transformOrigin: pos.up ? 'bottom' : 'top' }}>
          {withSearch && (
            <div className="border-b border-[var(--line)] p-2">
              <div className="relative">
                <Search className="pointer-events-none absolute top-1/2 left-2.5 size-4 -translate-y-1/2 text-[var(--ink-3)]" />
                <input autoFocus value={q} onChange={(e) => { setQ(e.target.value); setHi(0); }} onKeyDown={onKey} placeholder="Type to filter…"
                  className="h-9 w-full rounded-lg bg-[#f4f4f5] pr-2 pl-8 focus-visible:outline-none text-[13px] font-medium outline-none placeholder:font-normal placeholder:text-[#9a9aa3] focus:bg-white focus:shadow-[inset_0_0_0_1.5px_#111]" />
              </div>
            </div>
          )}
          <div ref={listRef} className="thin-scroll overflow-y-auto p-1.5" style={{ maxHeight: pos.maxH }}>
            {shown.length === 0 && <div className="px-3 py-6 text-center text-[12.5px] text-[var(--ink-3)]">No match for “{q}”</div>}
            {shown.map((o, i) => {
              const sel = o.value === value;
              return (
                <div key={o.value} data-i={i} role="option" aria-selected={sel} onMouseEnter={() => setHi(i)} onMouseDown={(e) => e.preventDefault()} onClick={() => choose(o.value)}
                  className={cn('relative flex cursor-pointer items-center gap-2.5 rounded-xl py-2 pr-2.5 pl-3 text-[13.5px] transition-colors duration-100', i === hi ? 'bg-[#f2f2f4] text-[var(--ink)]' : 'text-[var(--ink-2)]', sel && 'font-bold text-[var(--ink)]')}>
                  <span className={cn('absolute top-2 bottom-2 left-0.5 w-[3px] rounded-full transition-opacity', sel ? 'bg-[var(--accent)] opacity-100' : 'opacity-0')} />
                  <span className="min-w-0 flex-1"><span className="block truncate">{o.label}</span>{o.hint && <span className="block truncate text-[11.5px] font-medium text-[var(--ink-3)]">{o.hint}</span>}</span>
                  {sel && <span className="grid size-5 shrink-0 place-items-center rounded-full bg-[#111] text-white"><Check className="size-3" strokeWidth={3} /></span>}
                </div>
              );
            })}
          </div>
        </div>,
        document.body,
      )}
    </div>
  );
}
export function Field({ label, hint, children, className }: { label: string; hint?: string; children: React.ReactNode; className?: string }) {
  return (
    <label className={cn('block', className)}>
      <span className="mb-1.5 block text-[12.5px] font-bold text-[var(--ink-2)]">{label}</span>
      {children}
      {hint && <span className="mt-1 block text-[11.5px] text-[var(--ink-3)]">{hint}</span>}
    </label>
  );
}
export function SearchInput({ value, onChange, placeholder = 'Search…', className }: { value: string; onChange: (v: string) => void; placeholder?: string; className?: string }) {
  return (
    <div className={cn('relative', className)}>
      <Search className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-[var(--ink-3)]" />
      <input value={value} onChange={(e) => onChange(e.target.value)} placeholder={placeholder} className={cn(fieldCls, 'pl-9')} />
      {value && <button onClick={() => onChange('')} className="absolute top-1/2 right-2 grid size-5 -translate-y-1/2 cursor-pointer place-items-center rounded text-[var(--ink-3)] hover:bg-[#f0f0ee]" aria-label="Clear"><X className="size-3.5" /></button>}
    </div>
  );
}

export function Segmented<T extends string>({ value, onChange, options }: { value: T; onChange: (v: T) => void; options: { value: T; label: string; count?: number }[] }) {
  return (
    <div className="thin-scroll inline-flex max-w-full overflow-x-auto rounded-xl bg-[#efeff1] p-1">
      {options.map((o) => (
        <button key={o.value} onClick={() => onChange(o.value)} className={cn('press shrink-0 cursor-pointer rounded-[9px] px-3 py-1.5 text-[12.5px] font-semibold whitespace-nowrap transition-all', value === o.value ? 'bg-[#111] text-white shadow-[0_2px_6px_rgb(0_0_0/18%)]' : 'text-[var(--ink-3)] hover:bg-white/70 hover:text-[var(--ink)]')}>
          {o.label}{o.count !== undefined && <span className={cn('ml-1.5 text-[11px] tnum', value === o.value ? 'text-white/70' : 'text-[var(--ink-3)]')}>{o.count}</span>}
        </button>
      ))}
    </div>
  );
}

export function Tabs<T extends string>({ value, onChange, tabs, className }: { value: T; onChange: (v: T) => void; tabs: { value: T; label: string; count?: number }[]; className?: string }) {
  return (
    <div className={cn('flex gap-1 overflow-x-auto overflow-y-hidden border-b border-[var(--line)] thin-scroll', className)}>
      {tabs.map((t) => (
        <button key={t.value} onClick={() => onChange(t.value)} className={cn('group relative cursor-pointer px-3 py-3 text-[13.5px] whitespace-nowrap transition-colors', value === t.value ? 'font-bold text-[var(--ink)]' : 'font-semibold text-[var(--ink-3)] hover:text-[var(--ink)]')}>
          {t.label}
          {t.count !== undefined && <span className={cn('ml-1.5 rounded-full px-1.5 py-px text-[10.5px] font-bold tnum transition-colors', value === t.value ? 'bg-[var(--accent)] text-white' : 'bg-[#ececee] text-[var(--ink-3)] group-hover:bg-[#dedee2]')}>{t.count}</span>}
          <span className={cn('absolute inset-x-2 bottom-0 h-[2.5px] rounded-full transition-all duration-300', value === t.value ? 'bg-[#111] opacity-100' : 'scale-x-0 bg-[#c4c4ca] opacity-0 group-hover:scale-x-100 group-hover:opacity-100')} />
        </button>
      ))}
    </div>
  );
}

/* ---------- Overlays ---------- */

export function Modal({ open, onClose, title, subtitle, children, footer, width = 560 }: { open: boolean; onClose: () => void; title: string; subtitle?: string; children: React.ReactNode; footer?: React.ReactNode; width?: number }) {
  useEffect(() => {
    if (!open) return;
    const h = (e: KeyboardEvent) => e.key === 'Escape' && onClose();
    window.addEventListener('keydown', h);
    return () => window.removeEventListener('keydown', h);
  }, [open, onClose]);
  if (!open) return null;
  return (
    <div className="fixed inset-0 z-50 grid place-items-center bg-[rgb(20_20_23/38%)] p-2 backdrop-blur-[2px] sm:p-4" onMouseDown={onClose}>
      <div className="anim-pop flex max-h-[calc(100dvh-2rem)] w-full flex-col overflow-hidden rounded-2xl bg-white shadow-[var(--shadow-pop)]" style={{ maxWidth: width }} onMouseDown={(e) => e.stopPropagation()} role="dialog" aria-modal="true" aria-label={title}>
        <div className="flex items-start justify-between gap-4 border-b border-[var(--line)] px-5 py-4">
          <div>
            <h2 className="text-[17px] font-bold tracking-[-0.015em] text-[var(--ink)]">{title}</h2>
            {subtitle && <p className="mt-0.5 text-[12.5px] text-[var(--ink-3)]">{subtitle}</p>}
          </div>
          <IconButton label="Close" onClick={onClose}><X className="size-4" /></IconButton>
        </div>
        <div className="thin-scroll overflow-y-auto px-4 py-4 sm:px-5">{children}</div>
        {footer && <div className="flex flex-wrap justify-end gap-2 border-t border-[var(--line)] bg-[var(--surface-2)] px-4 py-3 sm:px-5">{footer}</div>}
      </div>
    </div>
  );
}

export function Drawer({ open, onClose, title, subtitle, children, footer, width = 520, badge }: { open: boolean; onClose: () => void; title: React.ReactNode; subtitle?: React.ReactNode; children: React.ReactNode; footer?: React.ReactNode; width?: number; badge?: React.ReactNode }) {
  useEffect(() => {
    if (!open) return;
    const h = (e: KeyboardEvent) => e.key === 'Escape' && onClose();
    window.addEventListener('keydown', h);
    return () => window.removeEventListener('keydown', h);
  }, [open, onClose]);
  if (!open) return null;
  return (
    <div className="fixed inset-0 z-50 flex justify-end bg-[rgb(20_20_23/28%)]" onMouseDown={onClose}>
      <aside className="anim-slide flex h-full w-full flex-col bg-white shadow-[var(--shadow-pop)]" style={{ maxWidth: width }} onMouseDown={(e) => e.stopPropagation()} role="dialog" aria-modal="true">
        <div className="flex items-start justify-between gap-4 border-b border-[var(--line)] px-5 py-4">
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2"><h2 className="text-[17px] font-bold tracking-[-0.015em] text-[var(--ink)]">{title}</h2>{badge}</div>
            {subtitle && <p className="mt-0.5 text-[12.5px] text-[var(--ink-3)]">{subtitle}</p>}
          </div>
          <IconButton label="Close" onClick={onClose}><X className="size-4" /></IconButton>
        </div>
        <div className="thin-scroll flex-1 overflow-y-auto px-4 py-4 sm:px-5">{children}</div>
        {footer && <div className="flex flex-wrap justify-end gap-2 border-t border-[var(--line)] bg-[var(--surface-2)] px-4 py-3 sm:px-5">{footer}</div>}
      </aside>
    </div>
  );
}

export function Toaster() {
  const { toasts, dismiss } = useDemo();
  return (
    <div className="pointer-events-none fixed right-3 bottom-3 left-3 z-[60] flex flex-col gap-2 no-print sm:right-4 sm:bottom-4 sm:left-auto sm:w-[340px]">
      {toasts.map((t) => {
        const tone = t.tone === 'good' ? 'good' : t.tone === 'warning' ? 'warning' : t.tone === 'critical' ? 'critical' : 'info';
        const { Icon } = TONE_STYLE[tone];
        const color = { good: 'text-[#4ade80]', warning: 'text-[#fbbf24]', critical: 'text-[#ff6b6b]', info: 'text-[#93c5fd]' }[tone];
        return (
          <div key={t.id} className="anim-slide pointer-events-auto flex items-start gap-3 rounded-2xl bg-[#111] p-3.5 text-white shadow-[0_16px_40px_rgb(0_0_0/28%)]">
            <Icon className={cn('mt-0.5 size-[18px] shrink-0', color)} />
            <div className="min-w-0 flex-1">
              <div className="text-[13.5px] font-bold">{t.title}</div>
              {t.detail && <div className="mt-0.5 text-[12.5px] text-white/70">{t.detail}</div>}
            </div>
            <button onClick={() => dismiss(t.id)} className="cursor-pointer rounded-md p-0.5 text-white/60 transition-colors hover:bg-white/10 hover:text-white" aria-label="Dismiss"><X className="size-3.5" /></button>
          </div>
        );
      })}
    </div>
  );
}

/* ---------- Data table ---------- */

export interface Column<T> { key: string; label: string; render?: (row: T) => React.ReactNode; align?: 'left' | 'right' | 'center'; width?: string; sort?: (row: T) => string | number }

export function DataTable<T extends { id: string }>({ rows, columns, onRowClick, empty = 'No records match these filters', pageSize = 12, dense, selectedId }: { rows: T[]; columns: Column<T>[]; onRowClick?: (row: T) => void; empty?: string; pageSize?: number; dense?: boolean; selectedId?: string }) {
  const [page, setPage] = useState(0);
  const [sort, setSort] = useState<{ key: string; dir: 1 | -1 } | null>(null);
  const sorted = useMemo(() => {
    if (!sort) return rows;
    const col = columns.find((c) => c.key === sort.key);
    if (!col?.sort) return rows;
    return [...rows].sort((a, b) => { const x = col.sort!(a), y = col.sort!(b); return (x > y ? 1 : x < y ? -1 : 0) * sort.dir; });
  }, [rows, sort, columns]);
  const pages = Math.max(1, Math.ceil(sorted.length / pageSize));
  const p = Math.min(page, pages - 1);
  const visible = sorted.slice(p * pageSize, p * pageSize + pageSize);
  useEffect(() => setPage(0), [rows.length]);
  return (
    <div>
      {/* Phones: each row becomes a card with labelled fields */}
      <div className="divide-y divide-[#f0f0f2] md:hidden">
        {visible.map((row) => {
          const [first, ...rest] = columns;
          const cellOf = (c: Column<T>) => (c.render ? c.render(row) : String((row as Record<string, unknown>)[c.key] ?? '—'));
          return (
            <div key={row.id} onClick={() => onRowClick?.(row)} className={cn('px-4 py-3 text-[13px] transition-colors', onRowClick && 'cursor-pointer active:bg-[#f4f4f5]', selectedId === row.id && 'bg-[#f1f1f3]')}>
              <div className="min-w-0 font-semibold text-[var(--ink)] [overflow-wrap:anywhere]">{cellOf(first)}</div>
              {rest.length > 0 && (
                <dl className="mt-2 grid grid-cols-2 gap-x-4 gap-y-2">
                  {rest.map((c) => c.label ? (
                    <div key={c.key} className="min-w-0">
                      <dt className="text-[10.5px] font-bold tracking-[0.05em] text-[var(--ink-3)] uppercase">{c.label}</dt>
                      <dd className="mt-0.5 min-w-0 font-medium text-[var(--ink)] [overflow-wrap:anywhere]">{cellOf(c)}</dd>
                    </div>
                  ) : (
                    <div key={c.key} className="col-span-2 flex flex-wrap justify-end gap-2" onClick={(e) => e.stopPropagation()}>{cellOf(c)}</div>
                  ))}
                </dl>
              )}
            </div>
          );
        })}
        {rows.length === 0 && <EmptyState title={empty} />}
      </div>
      <div className="thin-scroll hidden overflow-x-auto md:block">
        <table className={cn('w-full border-collapse text-[13px]', columns.length > 5 && 'min-w-[760px]')}>
          <thead>
            <tr className="border-b border-[var(--line)] bg-[#fafafa]">
              {columns.map((c) => (
                <th key={c.key} style={{ width: c.width }} className={cn('px-4 py-3 text-[11px] font-bold tracking-[0.06em] whitespace-nowrap text-[var(--ink-3)] uppercase', c.align === 'right' ? 'text-right' : c.align === 'center' ? 'text-center' : 'text-left', c.sort && 'cursor-pointer select-none hover:text-[var(--ink)]')}
                  onClick={() => c.sort && setSort((s) => (s?.key === c.key ? { key: c.key, dir: s.dir === 1 ? -1 : 1 } : { key: c.key, dir: 1 }))}>
                  {c.label}{sort?.key === c.key && (sort.dir === 1 ? ' ↑' : ' ↓')}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {visible.map((row) => (
              <tr key={row.id} onClick={() => onRowClick?.(row)} className={cn('border-b border-[#f0f0f2] last:border-0 transition-colors duration-150 hover:bg-[#f8f8f9]', onRowClick && 'cursor-pointer hover:bg-[#f4f4f5]', selectedId === row.id && 'bg-[#f1f1f3]')}>
                {columns.map((c, ci) => {
                  const v = c.render ? c.render(row) : String((row as Record<string, unknown>)[c.key] ?? '—');
                  // Short plain values (dates, amounts, codes) stay on one line; longer content wraps within a sensible minimum width.
                  const short = (typeof v === 'string' || typeof v === 'number') && String(v).length <= 24;
                  return (
                    <td key={c.key} className={cn('px-4 align-middle font-medium text-[var(--ink)]', dense ? 'py-2' : 'py-3', c.align === 'right' ? 'text-right tnum' : c.align === 'center' ? 'text-center' : 'text-left',
                      short || c.align === 'right' ? 'whitespace-nowrap' : ci === 0 ? 'min-w-[200px]' : 'min-w-[170px]')}>
                      {v}
                    </td>
                  );
                })}
              </tr>
            ))}
          </tbody>
        </table>
        {rows.length === 0 && <EmptyState title={empty} />}
      </div>
      {rows.length > pageSize && (
        <div className="flex flex-wrap items-center justify-between gap-2 border-t border-[var(--line)] px-4 py-2.5 text-[12px] text-[var(--ink-3)]">
          <span className="tnum">{p * pageSize + 1}–{Math.min(rows.length, (p + 1) * pageSize)} of {rows.length}</span>
          <div className="flex items-center gap-1">
            <IconButton label="Previous page" disabled={p === 0} onClick={() => setPage(p - 1)} className="disabled:opacity-40"><ChevronLeft className="size-4" /></IconButton>
            <span className="px-1 tnum">{p + 1} / {pages}</span>
            <IconButton label="Next page" disabled={p >= pages - 1} onClick={() => setPage(p + 1)} className="disabled:opacity-40"><ChevronRight className="size-4" /></IconButton>
          </div>
        </div>
      )}
    </div>
  );
}

export function EmptyState({ title, detail, action }: { title: string; detail?: string; action?: React.ReactNode }) {
  return (
    <div className="flex flex-col items-center justify-center px-6 py-12 text-center">
      <div className="mb-3 grid size-11 place-items-center rounded-2xl bg-[#f2f2f3] text-[var(--ink-3)]"><MinusCircle className="size-5" /></div>
      <div className="text-[14px] font-bold text-[var(--ink-2)]">{title}</div>
      {detail && <div className="mt-1 max-w-sm text-[12.5px] text-[var(--ink-3)]">{detail}</div>}
      {action && <div className="mt-4">{action}</div>}
    </div>
  );
}

/* ---------- Misc ---------- */

export function Avatar({ name, hue, size = 32, className }: { name: string; hue?: number; size?: number; className?: string }) {
  const h = hue ?? [...name].reduce((a, c) => a + c.charCodeAt(0), 0) % 360;
  return (
    <span className={cn('inline-grid shrink-0 place-items-center rounded-full font-semibold', className)} style={{ width: size, height: size, fontSize: size * 0.36, background: `oklch(0.93 0.04 ${h})`, color: `oklch(0.38 0.08 ${h})` }}>
      {initials(name)}
    </span>
  );
}

export function Portrait({ name, hue, size = 72, className, dim }: { name: string; hue: number; size?: number; className?: string; dim?: boolean }) {
  // Illustrated passport-style placeholder (no real photos in the demo)
  return (
    <div className={cn('relative overflow-hidden rounded-xl border border-[var(--line)]', dim && 'opacity-60 grayscale', className)} style={{ width: size, height: size * 1.25, background: `linear-gradient(180deg, oklch(0.97 0.01 ${hue}), oklch(0.92 0.02 ${hue}))` }} aria-label={`Photo of ${name}`}>
      <div className="absolute left-1/2 -translate-x-1/2 rounded-full" style={{ top: size * 0.22, width: size * 0.42, height: size * 0.46, background: `oklch(0.72 0.05 60)` }} />
      <div className="absolute left-1/2 -translate-x-1/2 rounded-t-full" style={{ bottom: 0, width: size * 0.86, height: size * 0.5, background: `oklch(0.42 0.05 ${hue})` }} />
    </div>
  );
}

export function KV({ items, cols = 2 }: { items: [string, React.ReactNode][]; cols?: 2 | 3 | 4 }) {
  return (
    <dl className={cn('grid gap-x-6 gap-y-3', cols === 2 ? 'grid-cols-2' : cols === 3 ? 'grid-cols-2 sm:grid-cols-3' : 'grid-cols-2 md:grid-cols-4')}>
      {items.map(([k, v]) => (
        <div key={k} className="min-w-0">
          <dt className="text-[11.5px] font-semibold text-[var(--ink-3)]">{k}</dt>
          <dd className="mt-0.5 truncate text-[13.5px] font-semibold text-[var(--ink)]" title={typeof v === 'string' ? v : undefined}>{v || '—'}</dd>
        </div>
      ))}
    </dl>
  );
}

export function Progress({ value, tone = 'brand', className }: { value: number; tone?: 'brand' | 'good' | 'warning' | 'critical' | 'series'; className?: string }) {
  const color = { brand: 'var(--brand)', good: 'var(--good)', warning: 'var(--warning)', critical: 'var(--critical)', series: 'var(--series-1)' }[tone];
  return (
    <div className={cn('h-1.5 w-full overflow-hidden rounded-full bg-[#ececee]', className)}>
      <div className="h-full rounded-full transition-all duration-500" style={{ width: `${Math.max(0, Math.min(100, value))}%`, background: color }} />
    </div>
  );
}

export function Timeline({ items }: { items: { at: string; title: React.ReactNode; detail?: React.ReactNode; tone?: Tone }[] }) {
  return (
    <ol className="relative ml-1.5 border-l border-[var(--line)]">
      {items.map((it, i) => (
        <li key={i} className="relative mb-4 pl-5 last:mb-0">
          <span className={cn('absolute top-1 -left-[5px] size-[9px] rounded-full border-2 border-white', it.tone === 'good' ? 'bg-[var(--good)]' : it.tone === 'critical' ? 'bg-[var(--critical)]' : it.tone === 'warning' ? 'bg-[var(--warning)]' : 'bg-[var(--brand)]')} />
          <div className="text-[11.5px] text-[var(--ink-3)]">{it.at}</div>
          <div className="text-[13px] text-[var(--ink)]">{it.title}</div>
          {it.detail && <div className="mt-0.5 text-[12px] text-[var(--ink-3)]">{it.detail}</div>}
        </li>
      ))}
    </ol>
  );
}

export function Stepper({ steps, current }: { steps: string[]; current: number }) {
  return (
    <ol className="flex flex-wrap items-center gap-y-2">
      {steps.map((s, i) => (
        <li key={s} className="flex items-center">
          <span className={cn('flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[11.5px] font-semibold whitespace-nowrap', i < current ? 'bg-[#ececee] text-[var(--ink)]' : i === current ? 'bg-[#111] text-white shadow-[0_2px_6px_rgb(0_0_0/18%)]' : 'bg-[#f4f4f5] text-[var(--ink-3)]')}>
            <span className="tnum">{i + 1}</span>{s}
          </span>
          {i < steps.length - 1 && <span className={cn('mx-1 h-px w-3', i < current ? 'bg-[#111]' : 'bg-[var(--line-strong)]')} />}
        </li>
      ))}
    </ol>
  );
}

export function Notice({ tone = 'info', title, children, action }: { tone?: Tone; title: string; children?: React.ReactNode; action?: React.ReactNode }) {
  const { cls, Icon } = TONE_STYLE[tone];
  return (
    <div className={cn('flex items-start gap-3 rounded-xl px-3.5 py-3', cls)}>
      <Icon className="mt-0.5 size-4 shrink-0" />
      <div className="min-w-0 flex-1 text-[12.5px]"><div className="font-semibold">{title}</div>{children && <div className="mt-0.5 opacity-90">{children}</div>}</div>
      {action}
    </div>
  );
}

export function QrCode({ value, size = 96 }: { value: string; size?: number }) {
  // Deterministic QR-like matrix for the demo (visual only; the verification page is reached by the link)
  const n = 25;
  const cells = useMemo(() => {
    let h = 2166136261;
    for (const c of value) h = Math.imul(h ^ c.charCodeAt(0), 16777619);
    const out: boolean[] = [];
    for (let i = 0; i < n * n; i++) { h ^= h << 13; h ^= h >>> 17; h ^= h << 5; out.push((h >>> 0) % 100 < 46); }
    return out;
  }, [value]);
  const finder = (x: number, y: number) => {
    for (const [fx, fy] of [[0, 0], [n - 7, 0], [0, n - 7]]) {
      if (x >= fx && x < fx + 7 && y >= fy && y < fy + 7) {
        const dx = x - fx, dy = y - fy;
        return dx === 0 || dy === 0 || dx === 6 || dy === 6 || (dx >= 2 && dx <= 4 && dy >= 2 && dy <= 4) ? 1 : 0;
      }
    }
    return -1;
  };
  const s = size / n;
  return (
    <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`} role="img" aria-label={`QR code for ${value}`} className="rounded-md bg-white">
      {Array.from({ length: n * n }, (_, i) => {
        const x = i % n, y = Math.floor(i / n);
        const f = finder(x, y);
        const on = f === -1 ? cells[i] : f === 1;
        return on ? <rect key={i} x={x * s} y={y * s} width={s + 0.2} height={s + 0.2} fill="#141417" /> : null;
      })}
    </svg>
  );
}

export function useFilter<T>(rows: T[], query: string, fields: (row: T) => string) {
  return useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return rows;
    return rows.filter((r) => fields(r).toLowerCase().includes(q));
  }, [rows, query, fields]);
}

export function Loader({ label }: { label: string }) {
  return (
    <div className="flex items-center gap-2 text-[12.5px] text-[var(--ink-3)]">
      <span className="size-3.5 animate-spin rounded-full border-2 border-[var(--line-strong)] border-t-[var(--accent)]" />{label}
    </div>
  );
}
