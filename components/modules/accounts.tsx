'use client';

import React, { useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import { ArrowRight, Check, CircleDollarSign, FileSpreadsheet, Lock, Plus, RefreshCcw, Sparkles, Trash2, Undo2, Wand2 } from 'lucide-react';
import { useDemo } from '@/lib/store';
import { MONTHLY } from '@/lib/seed';
import type { Account, Voucher, VoucherLine } from '@/lib/types';
import { cn, date, dateTime, nowIso, num, pkr } from '@/lib/format';
import { Button, Card, CardHeader, DataTable, Drawer, Field, Input, Modal, Notice, PageHeader, SearchInput, Segmented, Select, StatTile, StatusPill, Tabs, Tag } from '@/components/ui';
import { Bars, Legend, Lines, SERIES } from '@/components/charts';

type Tab = 'overview' | 'coa' | 'vouchers' | 'tb' | 'reconciliation' | 'statements';

export const SUBMODULES: { code: string; name: string; desc: string; href?: string }[] = [
  { code: 'A1', name: 'Setup & Chart of Accounts', desc: 'Heads, cost centres, funds, fiscal years', href: '/accounts?tab=coa' },
  { code: 'A2', name: 'General Ledger & Vouchers', desc: 'All voucher types, posting, reversal', href: '/accounts?tab=vouchers' },
  { code: 'A3', name: 'Cash & Petty Cash', desc: 'Counters, day-end closing, imprest' },
  { code: 'A4', name: 'Bank Management', desc: 'Accounts, cheque books, PDCs, transfers' },
  { code: 'A5', name: 'Bank Reconciliation', desc: 'Statement import and auto-match', href: '/accounts?tab=reconciliation' },
  { code: 'A6', name: 'Member Ledger & Receivables', desc: 'Every member’s dues, aging', href: '/billing' },
  { code: 'A7', name: 'Other Receivables & Income', desc: 'Rent, sponsors, advertisers, grants' },
  { code: 'A8', name: 'Procurement & Payables', desc: 'PO, GRN, vendor bills, payments', href: '/procurement' },
  { code: 'A9', name: 'Store & Inventory', desc: 'Stationery and security forms', href: '/inventory' },
  { code: 'A10', name: 'Fixed Assets', desc: 'Register, depreciation, disposal', href: '/assets' },
  { code: 'A11', name: 'Investments & Deposits', desc: 'TDRs, profit accrual, maturity alerts' },
  { code: 'A12', name: 'Funds & Grants', desc: 'Building, welfare and project funds' },
  { code: 'A13', name: 'Budgeting & Control', desc: 'Budget, commitments, variance', href: '/budget' },
  { code: 'A14', name: 'Tax Management', desc: 'Withholding tax, challans, certificates' },
  { code: 'A15', name: 'Staff Loans & Advances', desc: 'Recovery through payroll' },
  { code: 'A16', name: 'Payroll Accounting', desc: 'Salary, EOBI, provident fund', href: '/payroll' },
  { code: 'A17', name: 'Events & Project Accounting', desc: 'Income and cost per event', href: '/events' },
  { code: 'A18', name: 'Foreign Currency', desc: 'Delegation and exhibition FX' },
  { code: 'A19', name: 'Period-End & Year-End', desc: 'Accruals, closing, carry-forward' },
  { code: 'A20', name: 'Financial Statements', desc: 'I&E, balance sheet, cash flow', href: '/accounts?tab=statements' },
  { code: 'A21', name: 'Audit Support', desc: 'Auditor access, queries, audit file', href: '/security' },
];

const DEBIT_NATURE: Account['group'][] = ['Assets', 'Expenditure'];

export function useLedger() {
  const { state } = useDemo();
  return useMemo(() => {
    const byCode = new Map<string, { acc: Account; dr: number; cr: number }>();
    state.accounts.forEach((a) => byCode.set(a.code, { acc: a, dr: DEBIT_NATURE.includes(a.group) ? a.opening : 0, cr: DEBIT_NATURE.includes(a.group) ? 0 : a.opening }));
    state.vouchers.filter((v) => v.status === 'Posted').forEach((v) => v.lines.forEach((l) => {
      const row = byCode.get(l.account);
      if (row) { row.dr += l.dr; row.cr += l.cr; }
    }));
    const rows = [...byCode.values()].map((r) => ({ ...r, balance: r.dr - r.cr }));
    const totalDr = rows.reduce((a, r) => a + Math.max(0, r.balance), 0);
    const totalCr = rows.reduce((a, r) => a + Math.max(0, -r.balance), 0);
    const surplusBf = totalDr - totalCr; // balancing figure for the opening position
    return { rows, surplusBf, totalDr, totalCr: totalCr + Math.max(0, surplusBf) };
  }, [state.accounts, state.vouchers]);
}

export function AccountsModule() {
  const { state, update, toast, log, user, role } = useDemo();
  const params = useSearchParams();
  const [tab, setTab] = useState<Tab>((params.get('tab') as Tab) ?? 'overview');
  useEffect(() => { const t = params.get('tab') as Tab | null; if (t) setTab(t); }, [params]);
  const ledger = useLedger();
  const cashBank = ledger.rows.filter((r) => r.acc.sub === 'Cash & bank').reduce((a, r) => a + r.balance, 0);
  const income = ledger.rows.filter((r) => r.acc.group === 'Income').reduce((a, r) => a - r.balance, 0);
  const expense = ledger.rows.filter((r) => r.acc.group === 'Expenditure').reduce((a, r) => a + r.balance, 0);
  const receivable = state.invoices.filter((i) => i.status !== 'Cancelled').reduce((a, i) => a + i.amount - i.paid, 0);
  const pendingV = state.vouchers.filter((v) => v.status !== 'Posted' && v.status !== 'Reversed').length;

  return (
    <div>
      <PageHeader no={20} title="Accounts & Finance" description="Double-entry accounts for the chamber with 21 sub-modules. Most vouchers are created automatically by fees, payroll, depreciation and gateways; manual vouchers go through prepare → check → approve → post. Posted entries are never edited — only reversed."
        actions={<Button icon={<FileSpreadsheet className="size-4" />} onClick={() => toast('Audit file generated', 'Trial balance, ledgers and vouchers for FY 2026-27 · Excel + PDF', 'info')}>Export audit file</Button>} />

      <div className="mb-4 grid grid-cols-2 gap-4 xl:grid-cols-4">
        <StatTile label="Cash & bank" value={pkr(cashBank, { compact: true })} hint="HBL, Meezan, counters and clearing" />
        <StatTile label="Member receivables" value={pkr(receivable, { compact: true })} hint="Open invoices" />
        <StatTile label="Surplus, calendar 2026" value={pkr(income - expense, { compact: true })} delta="+8.6%" hint={`Income ${pkr(income, { compact: true })} · expenditure ${pkr(expense, { compact: true })}`} />
        <StatTile label="Vouchers awaiting action" value={pendingV} hint="Prepared, checked or approved" onClick={() => setTab('vouchers')} />
      </div>

      <Card>
        <Tabs className="px-3" value={tab} onChange={setTab} tabs={[
          { value: 'overview', label: 'Overview' }, { value: 'coa', label: 'Chart of accounts', count: state.accounts.length }, { value: 'vouchers', label: 'Vouchers', count: state.vouchers.length },
          { value: 'tb', label: 'Trial balance' }, { value: 'reconciliation', label: 'Bank reconciliation', count: state.bankLines.filter((b) => b.status === 'Unmatched' || b.status === 'Suggested').length }, { value: 'statements', label: 'Financial statements' },
        ]} />
        <div className="p-5">
          {tab === 'overview' && <Overview />}
          {tab === 'coa' && <ChartOfAccounts />}
          {tab === 'vouchers' && <Vouchers />}
          {tab === 'tb' && <TrialBalance />}
          {tab === 'reconciliation' && <Reconciliation />}
          {tab === 'statements' && <Statements />}
        </div>
      </Card>
    </div>
  );
}

function Overview() {
  const data = MONTHLY.months.map((m, i) => ({ m, income: MONTHLY.income[i], expense: MONTHLY.expense[i] }));
  let cum = 0;
  const cash = MONTHLY.months.map((m, i) => ({ m, cash: (cum += MONTHLY.income[i] - MONTHLY.expense[i]) + 6900000 }));
  return (
    <div className="space-y-6">
      <div className="grid gap-5 lg:grid-cols-2">
        <div>
          <div className="mb-1 text-[13px] font-semibold">Income and expenditure by month</div>
          <Legend items={[{ label: 'Income', color: SERIES[0] }, { label: 'Expenditure', color: SERIES[1] }]} />
          <Bars height={220} xKey="m" series={['income', 'expense']} labels={{ income: 'Income', expense: 'Expenditure' }} data={data} />
        </div>
        <div>
          <div className="mb-1 text-[13px] font-semibold">Cash and bank position</div>
          <div className="text-[12px] text-[#666]">Month-end balance across all bank accounts</div>
          <Lines height={228} xKey="m" series={['cash']} labels={{ cash: 'Cash & bank' }} data={cash} reference={{ y: 6000000, label: 'Minimum reserve' }} />
        </div>
      </div>
      <div>
        <div className="mb-3 flex flex-wrap items-baseline justify-between gap-x-3 gap-y-1"><div className="text-[13px] font-semibold">The 21 accounting sub-modules</div><div className="text-[12px] text-[var(--ink-3)]">Click any linked sub-module to open it</div></div>
        <div className="grid grid-cols-2 gap-2 md:grid-cols-3 xl:grid-cols-4">
          {SUBMODULES.map((s) => {
            const inner = (
              <div className={cn('h-full rounded-xl border border-[var(--line)] p-3 transition', s.href && 'hover:border-[var(--brand)] hover:bg-[var(--brand-tint)]')}>
                <div className="flex items-center justify-between"><span className="font-mono text-[11px] font-semibold text-[var(--brand)]">{s.code}</span>{s.href && <ArrowRight className="size-3.5 text-[var(--ink-3)]" />}</div>
                <div className="mt-1 text-[13px] font-medium">{s.name}</div>
                <div className="text-[11.5px] text-[var(--ink-3)]">{s.desc}</div>
              </div>
            );
            return s.href ? <Link key={s.code} href={s.href}>{inner}</Link> : <div key={s.code}>{inner}</div>;
          })}
        </div>
      </div>
    </div>
  );
}

function ChartOfAccounts() {
  const ledger = useLedger();
  const [q, setQ] = useState('');
  const groups: Account['group'][] = ['Assets', 'Liabilities', 'Funds', 'Income', 'Expenditure'];
  return (
    <div>
      <div className="mb-3 flex items-center gap-3"><SearchInput value={q} onChange={setQ} placeholder="Code or account name…" className="max-w-[300px]" /><span className="text-[12px] text-[var(--ink-3)]">Levels: group → sub-group → ledger · codes like 4-01-002</span></div>
      <div className="space-y-4">
        {groups.map((g) => {
          const rows = ledger.rows.filter((r) => r.acc.group === g && (!q || `${r.acc.code} ${r.acc.name}`.toLowerCase().includes(q.toLowerCase())));
          if (!rows.length) return null;
          const subs = Array.from(new Set(rows.map((r) => r.acc.sub)));
          const total = rows.reduce((a, r) => a + (DEBIT_NATURE.includes(g) ? r.balance : -r.balance), 0);
          return (
            <div key={g} className="overflow-hidden rounded-xl border border-[var(--line)]">
              <div className="flex items-center justify-between bg-[var(--surface-2)] px-4 py-2.5"><span className="text-[13px] font-semibold">{g}</span><span className="text-[13px] font-semibold tnum">{pkr(total)}</span></div>
              {subs.map((s) => (
                <div key={s}>
                  <div className="border-t border-[var(--line)] px-4 py-1.5 text-[11.5px] font-semibold tracking-[0.04em] text-[var(--ink-3)] uppercase">{s}</div>
                  {rows.filter((r) => r.acc.sub === s).map((r) => (
                    <div key={r.acc.code} className="flex items-center gap-4 border-t border-[#f2f2f0] px-4 py-2 text-[13px] hover:bg-[#fafaf8]">
                      <span className="w-20 font-mono text-[12px] text-[var(--ink-3)]">{r.acc.code}</span>
                      <span className="flex-1">{r.acc.name}</span>
                      <span className="w-36 text-right tnum">{num(Math.abs(r.balance))} {r.balance === 0 ? '' : r.balance > 0 ? 'Dr' : 'Cr'}</span>
                    </div>
                  ))}
                </div>
              ))}
            </div>
          );
        })}
      </div>
    </div>
  );
}

const FLOW: Voucher['status'][] = ['Prepared', 'Checked', 'Approved', 'Posted'];

function Vouchers() {
  const { state, update, toast, log, user, role } = useDemo();
  const [type, setType] = useState('All');
  const [q, setQ] = useState('');
  const [sel, setSel] = useState<string | null>(null);
  const [creating, setCreating] = useState(false);
  const accName = useMemo(() => Object.fromEntries(state.accounts.map((a) => [a.code, a.name])), [state.accounts]);
  const rows = state.vouchers.filter((v) => (type === 'All' || v.type === type) && (!q || `${v.no} ${v.narration}`.toLowerCase().includes(q.toLowerCase()))).sort((a, b) => b.date.localeCompare(a.date));
  const selected = state.vouchers.find((v) => v.id === sel) ?? null;

  function advance(v: Voucher) {
    const i = FLOW.indexOf(v.status);
    const to = FLOW[i + 1];
    if (v.preparedBy.startsWith(user.name) && to !== 'Checked') { toast('Maker cannot approve or post own voucher', 'Ask another officer', 'critical'); return; }
    update((d) => { d.vouchers.find((x) => x.id === v.id)!.status = to; });
    log(`${to} voucher`, v.no, v.narration);
    toast(`${v.no} ${to.toLowerCase()}`, to === 'Posted' ? 'Ledgers, trial balance and statements updated' : `Next: ${FLOW[i + 2] ?? ''}`, 'good');
  }
  function reverse(v: Voucher) {
    const no = `JV-2026-${String(state.vouchers.length + 1).padStart(4, '0')}`;
    update((d) => {
      d.vouchers.find((x) => x.id === v.id)!.status = 'Reversed';
      d.vouchers.unshift({ id: `v-${Date.now()}`, no, type: 'JV', date: nowIso(), narration: `Reversal of ${v.no}`, lines: v.lines.map((l) => ({ ...l, dr: l.cr, cr: l.dr })), status: 'Posted', source: 'Reversal', preparedBy: `${user.name} (${role})` });
    });
    log('Reversed voucher', v.no, `Reversing entry ${no}`, true);
    toast(`${v.no} reversed`, `Reversing entry ${no} posted — the original stays on record`, 'warning');
    setSel(null);
  }

  return (
    <div>
      <div className="mb-3 flex flex-wrap items-center gap-3">
        <SearchInput value={q} onChange={setQ} placeholder="Voucher no. or narration…" className="w-full max-w-[300px]" />
        <Segmented value={type} onChange={setType} options={['All', 'BRV', 'BPV', 'CRV', 'CPV', 'JV', 'PCV'].map((t) => ({ value: t, label: t }))} />
        <Button className="ml-auto" variant="primary" icon={<Plus className="size-4" />} onClick={() => setCreating(true)}>New voucher</Button>
      </div>
      <div className="-mx-5 border-t border-[var(--line)]">
        <DataTable rows={rows} onRowClick={(r) => setSel(r.id)} columns={[
          { key: 'no', label: 'Voucher', render: (r) => <span className="font-mono text-[12px] whitespace-nowrap">{r.no}</span> },
          { key: 'date', label: 'Date', sort: (r) => r.date, render: (r) => date(r.date) },
          { key: 'narration', label: 'Narration', render: (r) => <span className="line-clamp-1">{r.narration}</span> },
          { key: 'source', label: 'Source', render: (r) => <span className="text-[12px] text-[var(--ink-3)]">{r.source}</span> },
          { key: 'amount', label: 'Amount', align: 'right', sort: (r) => r.lines.reduce((a, l) => a + l.dr, 0), render: (r) => num(r.lines.reduce((a, l) => a + l.dr, 0)) },
          { key: 'status', label: 'Status', render: (r) => <StatusPill status={r.status} /> },
        ]} />
      </div>
      {selected && (
        <Drawer open onClose={() => setSel(null)} width={640} title={selected.no} subtitle={`${selected.type} · ${date(selected.date)} · prepared by ${selected.preparedBy}`} badge={<StatusPill status={selected.status} />}
          footer={<>
            {selected.status === 'Posted' && <Button variant="danger" icon={<Undo2 className="size-4" />} onClick={() => reverse(selected)}>Reverse</Button>}
            {FLOW.indexOf(selected.status) >= 0 && selected.status !== 'Posted' && <Button variant="primary" icon={<Check className="size-4" />} onClick={() => advance(selected)}>{{ Prepared: 'Check', Checked: 'Approve', Approved: 'Post' }[selected.status as 'Prepared']}</Button>}
          </>}>
          <div className="mb-4 flex gap-1.5">{FLOW.map((f, i) => <span key={f} className={cn('flex-1 rounded-full py-1 text-center text-[11.5px] font-medium', i <= FLOW.indexOf(selected.status) ? 'bg-[var(--brand)] text-white' : 'bg-[#f0f0ee] text-[var(--ink-3)]')}>{f}</span>)}</div>
          <p className="mb-3 text-[13px]">{selected.narration}</p>
          <table className="w-full text-[13px]">
            <thead><tr className="border-b border-[var(--line)] text-left text-[11.5px] text-[var(--ink-3)] uppercase"><th className="py-2">Account</th><th className="py-2 text-right">Debit</th><th className="py-2 text-right">Credit</th></tr></thead>
            <tbody>{selected.lines.map((l, i) => <tr key={i} className="border-b border-[#f0f0ee]"><td className="py-2"><span className="font-mono text-[11.5px] text-[var(--ink-3)]">{l.account}</span> {accName[l.account] ?? l.account}{l.costCentre && <span className="ml-2"><Tag>{l.costCentre}</Tag></span>}</td><td className="py-2 text-right tnum">{l.dr ? num(l.dr) : ''}</td><td className="py-2 text-right tnum">{l.cr ? num(l.cr) : ''}</td></tr>)}</tbody>
            <tfoot><tr className="font-semibold"><td className="py-2">Total</td><td className="py-2 text-right tnum">{num(selected.lines.reduce((a, l) => a + l.dr, 0))}</td><td className="py-2 text-right tnum">{num(selected.lines.reduce((a, l) => a + l.cr, 0))}</td></tr></tfoot>
          </table>
          {selected.status === 'Posted' && <div className="mt-4 flex items-center gap-2 text-[12px] text-[var(--ink-3)]"><Lock className="size-3.5" />Posted to the ledger table · cannot be edited or deleted · reversal only</div>}
        </Drawer>
      )}
      {creating && <NewVoucher onClose={() => setCreating(false)} onCreated={(id) => { setCreating(false); setSel(id); }} />}
    </div>
  );
}

function NewVoucher({ onClose, onCreated }: { onClose: () => void; onCreated: (id: string) => void }) {
  const { state, update, toast, log, user, role } = useDemo();
  const [type, setType] = useState<Voucher['type']>('CPV');
  const [narration, setNarration] = useState('');
  const [lines, setLines] = useState<VoucherLine[]>([{ account: '5-02-003', dr: 0, cr: 0, costCentre: 'Secretariat' }, { account: '1-01-001', dr: 0, cr: 0 }]);
  const dr = lines.reduce((a, l) => a + (Number(l.dr) || 0), 0);
  const cr = lines.reduce((a, l) => a + (Number(l.cr) || 0), 0);
  const balanced = dr > 0 && dr === cr;
  const opts = state.accounts.map((a) => ({ value: a.code, label: `${a.code} · ${a.name}` }));
  const set = (i: number, patch: Partial<VoucherLine>) => setLines(lines.map((l, k) => (k === i ? { ...l, ...patch } : l)));
  return (
    <Modal open onClose={onClose} width={820} title="New voucher" subtitle="Saved as Prepared — another officer checks and approves before it posts"
      footer={<><span className={cn('mr-auto flex items-center gap-1.5 text-[12.5px] font-medium', balanced ? 'text-[var(--good-ink)]' : 'text-[var(--critical-ink)]')}>{balanced ? <Check className="size-4" /> : null}{balanced ? 'Balanced' : `Difference ${num(Math.abs(dr - cr))}`}</span><Button onClick={onClose}>Cancel</Button><Button variant="primary" disabled={!balanced || !narration} onClick={() => {
        const id = `v-${Date.now()}`;
        const no = `${type}-2026-${String(state.vouchers.length + 1).padStart(4, '0')}`;
        update((d) => { d.vouchers.unshift({ id, no, type, date: nowIso(), narration, lines: lines.filter((l) => l.dr || l.cr).map((l) => ({ ...l, dr: Number(l.dr) || 0, cr: Number(l.cr) || 0 })), status: 'Prepared', source: 'Manual', preparedBy: `${user.name} (${role})` }); });
        log('Prepared voucher', no, narration);
        toast('Voucher prepared', `${no} · sent to checker`, 'good');
        onCreated(id);
      }}>Save voucher</Button></>}>
      <div className="mb-4 grid grid-cols-3 gap-3">
        <Field label="Type"><Select value={type} onChange={(e) => setType(e.target.value as Voucher['type'])} options={[{ value: 'CPV', label: 'CPV — cash payment' }, { value: 'CRV', label: 'CRV — cash receipt' }, { value: 'BPV', label: 'BPV — bank payment' }, { value: 'BRV', label: 'BRV — bank receipt' }, { value: 'JV', label: 'JV — journal' }, { value: 'PCV', label: 'PCV — petty cash' }]} /></Field>
        <Field label="Narration *" className="col-span-2"><Input value={narration} onChange={(e) => setNarration(e.target.value)} placeholder="e.g. Repair of generator — Chamber Hall" /></Field>
      </div>
      <table className="w-full text-[13px]">
        <thead><tr className="text-left text-[11.5px] text-[var(--ink-3)] uppercase"><th className="pb-2">Account</th><th className="pb-2">Cost centre</th><th className="w-32 pb-2 text-right">Debit</th><th className="w-32 pb-2 text-right">Credit</th><th className="w-8" /></tr></thead>
        <tbody>
          {lines.map((l, i) => (
            <tr key={i}>
              <td className="py-1 pr-2"><Select value={l.account} onChange={(e) => set(i, { account: e.target.value })} options={opts} /></td>
              <td className="py-1 pr-2"><Select value={l.costCentre ?? '—'} onChange={(e) => set(i, { costCentre: e.target.value === '—' ? undefined : e.target.value })} options={['—', 'Secretariat', 'Membership', 'Services', 'Expo 2027', 'Elections']} /></td>
              <td className="py-1 pr-2"><Input type="number" className="text-right" value={l.dr || ''} onChange={(e) => set(i, { dr: Number(e.target.value), cr: 0 })} /></td>
              <td className="py-1 pr-2"><Input type="number" className="text-right" value={l.cr || ''} onChange={(e) => set(i, { cr: Number(e.target.value), dr: 0 })} /></td>
              <td>{lines.length > 2 && <button onClick={() => setLines(lines.filter((_, k) => k !== i))} className="cursor-pointer text-[var(--ink-3)] hover:text-[var(--critical)]" aria-label="Remove line"><Trash2 className="size-4" /></button>}</td>
            </tr>
          ))}
        </tbody>
      </table>
      <Button size="sm" variant="ghost" className="mt-2" icon={<Plus className="size-3.5" />} onClick={() => setLines([...lines, { account: '5-02-002', dr: 0, cr: 0 }])}>Add line</Button>
      <div className="mt-3"><Notice tone="info" title="Budget check">Repair & maintenance budget has PKR 3.1 Lac available after this voucher.</Notice></div>
    </Modal>
  );
}

function TrialBalance() {
  const { toast } = useDemo();
  const { rows, surplusBf, totalDr, totalCr } = useLedger();
  return (
    <div>
      <div className="mb-3 flex flex-wrap items-center justify-between gap-x-3 gap-y-1.5">
        <div className="text-[12.5px] text-[var(--ink-3)]">As at {date(nowIso())} · posted vouchers only · opening balances from 1 July 2026</div>
        <Button size="sm" onClick={() => toast('Trial balance exported', 'Excel with drill-down by voucher', 'info')}>Export</Button>
      </div>
      <div className="overflow-hidden rounded-xl border border-[var(--line)]">
        <table className="w-full text-[13px]">
          <thead><tr className="bg-[var(--surface-2)] text-left text-[11.5px] text-[var(--ink-3)] uppercase"><th className="px-4 py-2.5">Code</th><th className="px-4 py-2.5">Account</th><th className="px-4 py-2.5">Group</th><th className="px-4 py-2.5 text-right">Debit</th><th className="px-4 py-2.5 text-right">Credit</th></tr></thead>
          <tbody>
            {rows.filter((r) => r.balance !== 0).map((r) => (
              <tr key={r.acc.code} className="border-t border-[#f0f0ee]"><td className="px-4 py-1.5 font-mono text-[12px] text-[var(--ink-3)]">{r.acc.code}</td><td className="px-4 py-1.5">{r.acc.name}</td><td className="px-4 py-1.5 text-[12px] text-[var(--ink-3)]">{r.acc.group}</td><td className="px-4 py-1.5 text-right tnum">{r.balance > 0 ? num(r.balance) : ''}</td><td className="px-4 py-1.5 text-right tnum">{r.balance < 0 ? num(-r.balance) : ''}</td></tr>
            ))}
            {surplusBf > 0 && <tr className="border-t border-[#f0f0ee]"><td className="px-4 py-1.5 font-mono text-[12px] text-[var(--ink-3)]">3-01-009</td><td className="px-4 py-1.5">Accumulated surplus brought forward</td><td className="px-4 py-1.5 text-[12px] text-[var(--ink-3)]">Funds</td><td /><td className="px-4 py-1.5 text-right tnum">{num(surplusBf)}</td></tr>}
          </tbody>
          <tfoot><tr className="border-t-2 border-[var(--ink)] font-semibold"><td className="px-4 py-2.5" colSpan={3}>Total</td><td className="px-4 py-2.5 text-right tnum">{num(totalDr)}</td><td className="px-4 py-2.5 text-right tnum">{num(totalCr)}</td></tr></tfoot>
        </table>
      </div>
      <div className="mt-3 flex items-center gap-1.5 text-[12.5px] text-[var(--good-ink)]"><Check className="size-4" />Debits equal credits</div>
    </div>
  );
}

function Reconciliation() {
  const { state, update, toast, log } = useDemo();
  const [running, setRunning] = useState(false);
  const [bank, setBank] = useState('All banks');
  const rows = state.bankLines.filter((b) => bank === 'All banks' || b.bank === bank);
  const counts = { Matched: 0, Suggested: 0, Unmatched: 0, 'Auto-posted': 0 } as Record<string, number>;
  state.bankLines.forEach((b) => counts[b.status]++);
  function autoMatch() {
    setRunning(true);
    setTimeout(() => {
      update((d) => { d.bankLines.forEach((b) => { if (b.status === 'Suggested') b.status = 'Matched'; }); });
      setRunning(false);
      log('Ran bank auto-match', 'Bank reconciliation', 'Suggestions accepted');
      toast('Auto-match complete', `${counts.Suggested} suggestions accepted · ${counts.Unmatched} lines need attention`, 'good');
    }, 1200);
  }
  return (
    <div>
      <div className="mb-4 grid grid-cols-2 gap-3 md:grid-cols-4">
        {(['Matched', 'Auto-posted', 'Suggested', 'Unmatched'] as const).map((s) => <div key={s} className="rounded-xl border border-[var(--line)] p-3"><StatusPill status={s} /><div className="mt-2 font-[family-name:var(--font-display)] text-[22px] font-bold tnum">{counts[s]}</div></div>)}
      </div>
      <div className="mb-3 flex flex-wrap items-center gap-3">
        <Select className="w-[180px]" value={bank} onChange={(e) => setBank(e.target.value)} options={['All banks', 'HBL 0042', 'Meezan 7781']} />
        <Button icon={<RefreshCcw className="size-4" />} onClick={() => toast('Statement imported', 'HBL 0042 · 12 Dec 2026 · 0 new lines', 'info')}>Import statement</Button>
        <Button variant="primary" icon={<Wand2 className="size-4" />} disabled={running || counts.Suggested === 0} onClick={autoMatch}>{running ? 'Matching…' : `Accept ${counts.Suggested} suggestions`}</Button>
      </div>
      <div className="-mx-5 border-t border-[var(--line)]">
        <DataTable rows={rows} columns={[
          { key: 'date', label: 'Date', render: (r) => date(r.date) },
          { key: 'bank', label: 'Bank' },
          { key: 'narration', label: 'Statement narration', render: (r) => <span className="font-mono text-[12px] whitespace-nowrap">{r.narration}</span> },
          { key: 'amount', label: 'Amount', align: 'right', render: (r) => <span className={r.amount < 0 ? 'text-[var(--critical-ink)]' : ''}>{num(r.amount)}</span> },
          { key: 'match', label: 'Matched to', render: (r) => (r.match ? <div><div className="text-[12.5px]">{r.match}</div><div className="flex items-center gap-1 text-[11px] text-[var(--ink-3)]"><Sparkles className="size-3" />{r.rule}</div></div> : <span className="text-[var(--ink-3)]">—</span>) },
          { key: 'status', label: 'Status', render: (r) => <StatusPill status={r.status} /> },
          { key: 'act', label: '', align: 'right', render: (r) => (r.status === 'Unmatched' ? <Button size="sm" onClick={() => { update((d) => { const t = d.bankLines.find((x) => x.id === r.id)!; t.status = 'Matched'; t.match = r.amount > 0 ? (r.narration.includes('TDR') ? 'JV accrual — profit on TDR' : 'Receipt created → member identified by staff') : 'BPV created for supplier payment'; t.rule = 'Manual assignment'; }); log('Manually matched bank line', r.narration); toast('Line matched', 'Voucher created and linked', 'good'); }}>Assign</Button> : r.status === 'Suggested' ? <Button size="sm" variant="primary" onClick={() => { update((d) => { d.bankLines.find((x) => x.id === r.id)!.status = 'Matched'; }); toast('Suggestion accepted', r.match, 'good'); }}>Accept</Button> : null) },
        ]} />
      </div>
    </div>
  );
}

function Statements() {
  const ledger = useLedger();
  const inc = ledger.rows.filter((r) => r.acc.group === 'Income' && r.balance !== 0);
  const exp = ledger.rows.filter((r) => r.acc.group === 'Expenditure' && r.balance !== 0);
  const ti = inc.reduce((a, r) => a - r.balance, 0);
  const te = exp.reduce((a, r) => a + r.balance, 0);
  const assets = ledger.rows.filter((r) => r.acc.group === 'Assets');
  const liab = ledger.rows.filter((r) => r.acc.group === 'Liabilities' || r.acc.group === 'Funds');
  const ta = assets.reduce((a, r) => a + r.balance, 0);
  const tl = liab.reduce((a, r) => a - r.balance, 0);
  const Section = ({ title, rows, sign, total }: { title: string; rows: typeof inc; sign: 1 | -1; total: number }) => (
    <div className="mb-3">
      <div className="mb-1 text-[12px] font-semibold tracking-[0.04em] text-[var(--ink-3)] uppercase">{title}</div>
      {rows.map((r) => <div key={r.acc.code} className="flex justify-between py-1 text-[13px]"><span>{r.acc.name}</span><span className="tnum">{num(sign * r.balance)}</span></div>)}
      <div className="flex justify-between border-t border-[var(--line)] pt-1.5 text-[13px] font-semibold"><span>Total {title.toLowerCase()}</span><span className="tnum">{num(total)}</span></div>
    </div>
  );
  return (
    <div className="grid gap-5 lg:grid-cols-2">
      <div className="rounded-xl border border-[var(--line)] p-5">
        <div className="mb-1 text-[15px] font-semibold">Income & expenditure account</div>
        <div className="mb-4 text-[12px] text-[var(--ink-3)]">For the period ended {date(nowIso())}</div>
        <Section title="Income" rows={inc} sign={-1} total={ti} />
        <Section title="Expenditure" rows={exp} sign={1} total={te} />
        <div className="mt-2 flex justify-between rounded-lg bg-[var(--good-soft)] px-3 py-2 text-[14px] font-semibold text-[var(--good-ink)]"><span>Surplus for the period</span><span className="tnum">{num(ti - te)}</span></div>
      </div>
      <div className="rounded-xl border border-[var(--line)] p-5">
        <div className="mb-1 text-[15px] font-semibold">Statement of financial position</div>
        <div className="mb-4 text-[12px] text-[var(--ink-3)]">As at {date(nowIso())}</div>
        <Section title="Assets" rows={assets.filter((r) => r.balance !== 0)} sign={1} total={ta} />
        <Section title="Funds & liabilities" rows={liab.filter((r) => r.balance !== 0)} sign={-1} total={tl} />
        <div className="flex justify-between py-1 text-[13px]"><span>Accumulated surplus (incl. current period)</span><span className="tnum">{num(ta - tl)}</span></div>
        <div className="mt-2 flex justify-between border-t-2 border-[var(--ink)] pt-2 text-[14px] font-semibold"><span>Total funds & liabilities</span><span className="tnum">{num(ta)}</span></div>
      </div>
    </div>
  );
}

export { CircleDollarSign, CardHeader, dateTime };
