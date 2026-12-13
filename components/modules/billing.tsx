'use client';

import React, { useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import { CheckCircle2, CreditCard, Download, Landmark, Plug, Send, Smartphone, Wallet } from 'lucide-react';
import { useDemo } from '@/lib/store';
import type { Invoice } from '@/lib/types';
import { date, dateTime, pkr, num, nowIso } from '@/lib/format';
import { Button, Card, CardHeader, DataTable, Field, Modal, Notice, PageHeader, Progress, SearchInput, Segmented, Select, StatTile, StatusPill, Tabs, Loader } from '@/components/ui';
import { Bars, Donut, Legend, SERIES } from '@/components/charts';
import { PaymentDialog } from '@/components/payment';
import { CHANNEL_INFO } from '@/lib/actions';

type Tab = 'invoices' | 'receipts' | 'renewal' | 'gateways';

export function BillingModule() {
  const { state, update, toast, log, user, role } = useDemo();
  const params = useSearchParams();
  const [tab, setTab] = useState<Tab>('invoices');
  const [status, setStatus] = useState<'open' | 'Paid' | 'all'>('open');
  const [q, setQ] = useState('');
  const [pay, setPay] = useState<string | null>(params.get('invoice'));
  const [picker, setPicker] = useState(params.get('collect') === '1');
  const [runState, setRunState] = useState<'idle' | 'running' | 'done'>('idle');

  useEffect(() => { if (params.get('invoice')) setPay(params.get('invoice')); if (params.get('collect') === '1') setPicker(true); }, [params]);

  const memberById = useMemo(() => Object.fromEntries(state.members.map((m) => [m.id, m])), [state.members]);
  const invoices = useMemo(() => state.invoices
    .filter((i) => status === 'all' || (status === 'open' ? i.status === 'Unpaid' || i.status === 'Partially paid' : i.status === 'Paid'))
    .filter((i) => !q || `${i.no} ${i.billRef} ${memberById[i.memberId]?.firm} ${memberById[i.memberId]?.no}`.toLowerCase().includes(q.toLowerCase())), [state.invoices, status, q, memberById]);
  const receipts = useMemo(() => state.receipts.filter((r) => !q || `${r.no} ${r.voucherNo} ${memberById[r.memberId]?.firm} ${r.providerRef ?? ''}`.toLowerCase().includes(q.toLowerCase())), [state.receipts, q, memberById]);

  const renewal = state.invoices.filter((i) => i.head === 'Annual subscription');
  const billed = renewal.reduce((a, i) => a + i.amount, 0);
  const collected = renewal.reduce((a, i) => a + i.paid, 0);
  const outstanding = state.invoices.filter((i) => i.status !== 'Cancelled').reduce((a, i) => a + i.amount - i.paid, 0);

  const byChannel = useMemo(() => {
    const t: Record<string, number> = {};
    state.receipts.forEach((r) => { t[r.channel] = (t[r.channel] ?? 0) + 1; });
    return t;
  }, [state.receipts]);
  const monthly = useMemo(() => {
    const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
    return months.map((m, i) => {
      const rs = state.receipts.filter((r) => new Date(r.date).getMonth() === i && new Date(r.date).getFullYear() === 2026);
      return { m, online: rs.filter((r) => ['1Bill', 'Card', 'JazzCash', 'Easypaisa'].includes(r.channel)).reduce((a, r) => a + r.amount, 0), counter: rs.filter((r) => !['1Bill', 'Card', 'JazzCash', 'Easypaisa'].includes(r.channel)).reduce((a, r) => a + r.amount, 0) };
    });
  }, [state.receipts]);

  function runRenewal() {
    setRunState('running');
    setTimeout(() => {
      const eligible = state.members.filter((m) => m.status === 'Active' || m.status === 'Due for renewal');
      update((d) => {
        eligible.slice(0, 40).forEach((m, k) => {
          d.invoices.push({ id: `inv-r27-${m.id}`, no: `INV-2027-${String(k + 1).padStart(5, '0')}`, memberId: m.id, head: 'Annual subscription 2027-28', description: `Annual subscription 2027-28 (${m.cls})`, amount: m.cls === 'Corporate' ? 5500 : 3500, paid: 0, issued: nowIso(), due: '2027-03-31T00:00:00.000Z', status: 'Unpaid', billRef: `1007891${String(k).padStart(5, '0')}` });
        });
      });
      log('Generated renewal invoices', 'Renewal 2027-28', `${eligible.length} invoices · 1Bill references registered with 1LINK`);
      setRunState('done');
      toast('Renewal run complete', `${eligible.length} invoices · ${eligible.length} portal, app and email reminders queued for 1 January`, 'good');
    }, 1800);
  }

  return (
    <div>
      <PageHeader no={22} title="Fee Collection, Billing & Renewals" description="Every fee is an invoice with its own 1Bill reference. Payments through 1Bill, card, JazzCash, Easypaisa or the counter post to the member ledger and accounts automatically — no manual entry."
        actions={<>
          <Button icon={<Download className="size-4" />} onClick={() => toast('Defaulter list exported', 'Excel · with mobile numbers for follow-up', 'info')}>Defaulter list</Button>
          <Button variant="primary" icon={<CreditCard className="size-4" />} onClick={() => setPicker(true)}>Record payment</Button>
        </>} />

      <div className="mb-4 grid grid-cols-2 gap-4 xl:grid-cols-4">
        <StatTile label="Renewal 2026-27 collected" value={pkr(collected, { compact: true })} hint={<span className="flex items-center gap-2"><Progress value={(collected / billed) * 100} tone="good" className="w-24" />{Math.round((collected / billed) * 100)}% of {pkr(billed, { compact: true })}</span>} />
        <StatTile label="Outstanding (all invoices)" value={pkr(outstanding, { compact: true })} hint={`${state.invoices.filter((i) => i.status === 'Unpaid' || i.status === 'Partially paid').length} open invoices`} />
        <StatTile label="Paid online" value={`${Math.round((state.receipts.filter((r) => ['1Bill', 'Card', 'JazzCash', 'Easypaisa'].includes(r.channel)).length / state.receipts.length) * 100)}%`} delta="+14%" hint="Share of receipts not at the counter" />
        <StatTile label="Receipts this year" value={num(state.receipts.length)} hint="Each with an auto-posted voucher" />
      </div>

      <div className="mb-4 grid gap-4 xl:grid-cols-3">
        <Card className="xl:col-span-2">
          <CardHeader title="Collections by month, 2026" subtitle="Online channels vs counter (cash and cheque)" />
          <div className="px-5 pb-4">
            <Legend items={[{ label: 'Online (1Bill, card, wallets)', color: SERIES[0] }, { label: 'Counter', color: SERIES[1] }]} />
            <Bars stacked height={220} xKey="m" series={['online', 'counter']} labels={{ online: 'Online', counter: 'Counter' }} data={monthly} />
          </div>
        </Card>
        <Card>
          <CardHeader title="Receipts by channel" subtitle="Count of payments, 2026" />
          <div className="px-5 pb-4">
            <Donut height={170} data={[{ name: '1Bill', value: byChannel['1Bill'] ?? 0 }, { name: 'Counter', value: (byChannel['Cash counter'] ?? 0) + (byChannel['Cheque'] ?? 0) }, { name: 'Card & wallets', value: (byChannel['Card'] ?? 0) + (byChannel['JazzCash'] ?? 0) + (byChannel['Easypaisa'] ?? 0) }]} center={{ value: String(state.receipts.length), label: 'receipts' }} />
            <div className="mt-2"><Legend items={[{ label: '1Bill', color: SERIES[0] }, { label: 'Counter', color: SERIES[1] }, { label: 'Card & wallets', color: SERIES[2] }]} /></div>
          </div>
        </Card>
      </div>

      <Card>
        <Tabs className="px-3" value={tab} onChange={setTab} tabs={[{ value: 'invoices', label: 'Invoices', count: state.invoices.length }, { value: 'receipts', label: 'Receipts', count: state.receipts.length }, { value: 'renewal', label: 'Renewal run 2027-28' }, { value: 'gateways', label: 'Payment channels' }]} />
        {(tab === 'invoices' || tab === 'receipts') && (
          <div className="flex flex-wrap items-center gap-3 px-4 py-3">
            <SearchInput value={q} onChange={setQ} placeholder="Invoice, 1Bill ref, receipt, member…" className="w-full max-w-[340px]" />
            {tab === 'invoices' && <Segmented value={status} onChange={setStatus} options={[{ value: 'open', label: 'Open' }, { value: 'Paid', label: 'Paid' }, { value: 'all', label: 'All' }]} />}
          </div>
        )}
        {tab === 'invoices' && (
          <DataTable rows={invoices} columns={[
            { key: 'no', label: 'Invoice', sort: (r) => r.no, render: (r) => <span className="font-mono text-[12px] whitespace-nowrap">{r.no}</span> },
            { key: 'member', label: 'Member', sort: (r) => memberById[r.memberId]?.firm ?? '', render: (r) => <Link href={`/member/${r.memberId}`} onClick={(e) => e.stopPropagation()} className="hover:underline">{memberById[r.memberId]?.firm}</Link> },
            { key: 'description', label: 'Description' },
            { key: 'billRef', label: '1Bill reference', render: (r) => <span className="font-mono text-[12px] whitespace-nowrap text-[var(--ink-2)]">{r.billRef}</span> },
            { key: 'due', label: 'Due', sort: (r) => r.due, render: (r) => date(r.due) },
            { key: 'amount', label: 'Amount', align: 'right', sort: (r) => r.amount, render: (r) => pkr(r.amount) },
            { key: 'status', label: 'Status', render: (r) => <StatusPill status={r.status} /> },
            { key: 'act', label: '', align: 'right', render: (r: Invoice) => (r.status === 'Unpaid' || r.status === 'Partially paid' ? <Button size="sm" variant="primary" onClick={(e) => { e.stopPropagation(); setPay(r.id); }}>Collect</Button> : null) },
          ]} />
        )}
        {tab === 'receipts' && (
          <DataTable rows={receipts} columns={[
            { key: 'no', label: 'Receipt', render: (r) => <span className="font-mono text-[12px] whitespace-nowrap">{r.no}</span> },
            { key: 'date', label: 'Date', sort: (r) => r.date, render: (r) => dateTime(r.date) },
            { key: 'member', label: 'Member', render: (r) => memberById[r.memberId]?.firm },
            { key: 'channel', label: 'Channel', render: (r) => CHANNEL_INFO[r.channel].label },
            { key: 'providerRef', label: 'Provider ref', render: (r) => <span className="font-mono text-[12px] text-[var(--ink-3)]">{r.providerRef ?? '—'}</span> },
            { key: 'voucherNo', label: 'Voucher', render: (r) => <span className="font-mono text-[12px] whitespace-nowrap">{r.voucherNo}</span> },
            { key: 'amount', label: 'Amount', align: 'right', sort: (r) => r.amount, render: (r) => pkr(r.amount) },
            { key: 'status', label: 'Status', render: (r) => <StatusPill status={r.status} /> },
          ]} />
        )}
        {tab === 'renewal' && (
          <div className="grid gap-5 p-5 lg:grid-cols-2">
            <div className="space-y-3">
              <h3 className="text-[15px] font-semibold">Annual renewal run — membership year 2027-28</h3>
              <p className="text-[13px] text-[var(--ink-2)]">One click raises a renewal invoice for every active member, registers each 1Bill reference with 1LINK and schedules portal, phone-app and email reminders on 1 January. Reminders repeat on 1 February and 1 March; unpaid members become defaulters after 31 March.</p>
              <div className="grid grid-cols-2 gap-3 text-[13px]">
                {[['Corporate members', `${state.members.filter((m) => m.cls === 'Corporate' && (m.status === 'Active' || m.status === 'Due for renewal')).length} × PKR 5,500`], ['Associate members', `${state.members.filter((m) => m.cls === 'Associate' && (m.status === 'Active' || m.status === 'Due for renewal')).length} × PKR 3,500`], ['Notice date', '01 Jan 2027'], ['Defaulter cut-off', '31 Mar 2027']].map(([k, v]) => <div key={k} className="rounded-xl bg-[var(--surface-2)] p-3 ring-1 ring-[var(--line)]"><div className="text-[11.5px] text-[var(--ink-3)]">{k}</div><div className="font-semibold">{v}</div></div>)}
              </div>
              {runState === 'idle' && <Button variant="primary" icon={<Send className="size-4" />} onClick={runRenewal}>Generate renewal invoices</Button>}
              {runState === 'running' && <Loader label="Raising invoices and registering 1Bill references…" />}
              {runState === 'done' && <Notice tone="good" title="Renewal invoices generated">Members see them in the portal now. Messages go out on 1 January.</Notice>}
            </div>
            <div className="rounded-xl border border-[var(--line)] p-4">
              <div className="mb-3 text-[13px] font-semibold">Reminder preview (English / Urdu)</div>
              <div className="rounded-xl bg-[#f4f4f2] p-3 text-[13px]">GCCI: Dear Member, your membership renewal 2027-28 of Rs. 5,500 is due. Pay via any bank app / ATM using 1Bill ID 1007891000123 by 31-Mar-2027. Info: 055-3256701</div>
              <div className="mt-2 rounded-xl bg-[#f4f4f2] p-3 text-right text-[13px]" dir="rtl">جی سی سی آئی: محترم ممبر، ممبرشپ تجدید 2027-28 کی فیس 5,500 روپے واجب الادا ہے۔ کسی بھی بینک ایپ سے 1Bill آئی ڈی 1007891000123 کے ذریعے 31 مارچ تک ادا کریں۔</div>
            </div>
          </div>
        )}
        {tab === 'gateways' && (
          <div className="grid gap-3 p-5 md:grid-cols-2 xl:grid-cols-4">
            {[
              { name: '1LINK 1Bill', icon: Landmark, via: 'Sponsor bank: Meezan Bank', status: 'Connected', last: 'Bill inquiry 2 min ago', settle: 'T+1 to collection account 7781' },
              { name: 'Cards (Visa / Mastercard / PayPak)', icon: CreditCard, via: 'Payment aggregator (hosted page)', status: 'Connected', last: 'Callback 41 min ago', settle: 'T+2, MDR ≈ 2.5%' },
              { name: 'JazzCash', icon: Smartphone, via: 'Through aggregator', status: 'Connected', last: 'Callback 3 h ago', settle: 'T+2' },
              { name: 'Easypaisa', icon: Wallet, via: 'Through aggregator', status: 'Connected', last: 'Callback yesterday', settle: 'T+2' },
            ].map((g) => (
              <div key={g.name} className="rounded-xl border border-[var(--line)] p-4">
                <div className="flex items-center justify-between"><g.icon className="size-5 text-[var(--ink-3)]" /><StatusPill status={g.status} tone="good" /></div>
                <div className="mt-3 text-[13.5px] font-semibold">{g.name}</div>
                <div className="text-[12px] text-[var(--ink-3)]">{g.via}</div>
                <div className="mt-3 space-y-1 text-[12px]"><div className="flex items-center gap-1.5"><Plug className="size-3.5 text-[var(--ink-3)]" />{g.last}</div><div className="flex items-center gap-1.5"><CheckCircle2 className="size-3.5 text-[var(--ink-3)]" />{g.settle}</div></div>
                <Button size="sm" className="mt-3 w-full" onClick={() => toast(`${g.name}: test successful`, 'Signature and callback URL verified', 'good')}>Test connection</Button>
              </div>
            ))}
            <div className="md:col-span-2 xl:col-span-4"><Notice tone="info" title="Daily settlement check">Each morning the ERP compares gateway settlement files with receipts and bank credits. Differences appear in Bank Reconciliation.</Notice></div>
          </div>
        )}
      </Card>

      {pay && <PaymentDialog invoiceId={pay} onClose={() => setPay(null)} />}
      {picker && <InvoicePicker onPick={(id) => { setPicker(false); setPay(id); }} onClose={() => setPicker(false)} />}
    </div>
  );
}

function InvoicePicker({ onPick, onClose }: { onPick: (id: string) => void; onClose: () => void }) {
  const { state } = useDemo();
  const [q, setQ] = useState('');
  const open = state.invoices.filter((i) => i.status === 'Unpaid' || i.status === 'Partially paid');
  const rows = open.map((i) => ({ i, m: state.members.find((m) => m.id === i.memberId)! })).filter(({ i, m }) => !q || `${m.firm} ${m.no} ${i.no} ${i.billRef}`.toLowerCase().includes(q.toLowerCase())).slice(0, 8);
  return (
    <Modal open onClose={onClose} title="Record payment" subtitle="Find the member or invoice">
      <SearchInput value={q} onChange={setQ} placeholder="Firm, membership no., invoice or 1Bill ref…" />
      <div className="mt-3 divide-y divide-[#f0f0ee] rounded-xl border border-[var(--line)]">
        {rows.map(({ i, m }) => (
          <button key={i.id} onClick={() => onPick(i.id)} className="flex w-full cursor-pointer items-center justify-between gap-3 px-4 py-3 text-left hover:bg-[#fafaf8]">
            <span className="min-w-0"><span className="block truncate text-[13px] font-medium">{m.firm}</span><span className="block text-[12px] text-[var(--ink-3)]">{i.no} · {i.description}</span></span>
            <span className="shrink-0 text-[13px] font-semibold tnum">{pkr(i.amount - i.paid)}</span>
          </button>
        ))}
        {rows.length === 0 && <div className="px-4 py-6 text-center text-[12.5px] text-[var(--ink-3)]">No open invoices match</div>}
      </div>
    </Modal>
  );
}

export { Field, Select };
