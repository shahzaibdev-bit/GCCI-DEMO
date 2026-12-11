'use client';

import React, { useMemo, useState } from 'react';
import Link from 'next/link';
import { AlertTriangle, ArrowRight, Banknote, Building2, CalendarDays, CheckCircle2, ClipboardCheck, FileSignature, FilePlus2, Landmark, ListChecks, Plus, Receipt, Table2, Vote, BarChart3 } from 'lucide-react';
import { useDemo } from '@/lib/store';
import { MONTHLY } from '@/lib/seed';
import { date, daysBetween, num, pkr, relative, TODAY } from '@/lib/format';
import { Button, Card, CardHeader, Progress, Segmented, StatTile, StatusPill } from '@/components/ui';
import { Bars, ChartTable, Donut, Legend, Lines, SERIES } from '@/components/charts';

export function Dashboard() {
  const { state, user, role } = useDemo();
  const [incomeView, setIncomeView] = useState<'chart' | 'table'>('chart');
  const [period, setPeriod] = useState<'12m' | '6m'>('12m');

  const m = state.members;
  const active = m.filter((x) => x.status === 'Active').length;
  const corporate = m.filter((x) => x.status === 'Active' && x.cls === 'Corporate').length;
  const female = m.filter((x) => x.status !== 'Cancelled' && x.people[0].gender === 'Female').length;
  const applied = m.filter((x) => x.status === 'Applied').length;

  const renewalInv = state.invoices.filter((i) => i.head === 'Annual subscription');
  const billed = renewalInv.reduce((a, i) => a + i.amount, 0);
  const collected = renewalInv.reduce((a, i) => a + i.paid, 0);

  const monthCollections = state.receipts.filter((r) => r.date.startsWith('2026-12') || r.date.startsWith('2026-11')).reduce((a, r) => a + r.amount, 0);
  const pending = state.approvals.filter((a) => a.status === 'Pending');
  const openServices = state.services.filter((s) => ['Submitted', 'Payment pending', 'Under review', 'Approved'].includes(s.status));
  const unmatched = state.bankLines.filter((b) => b.status === 'Unmatched').length;

  const incomeData = useMemo(() => {
    const rows = MONTHLY.months.map((mo, i) => ({ month: mo, income: MONTHLY.income[i], expense: MONTHLY.expense[i] }));
    return period === '6m' ? rows.slice(6) : rows;
  }, [period]);
  const ytdIncome = MONTHLY.income.reduce((a, b) => a + b, 0);
  const ytdExpense = MONTHLY.expense.reduce((a, b) => a + b, 0);

  const channels = useMemo(() => {
    const totals: Record<string, number> = {};
    state.receipts.forEach((r) => {
      const key = r.channel === '1Bill' ? '1Bill (bank apps)' : r.channel === 'Cash counter' || r.channel === 'Cheque' ? 'Counter (cash/cheque)' : 'Card & wallets';
      totals[key] = (totals[key] ?? 0) + r.amount;
    });
    return ['1Bill (bank apps)', 'Counter (cash/cheque)', 'Card & wallets'].map((name) => ({ name, value: totals[name] ?? 0 }));
  }, [state.receipts]);
  const channelTotal = channels.reduce((a, c) => a + c.value, 0);

  const servicesByType = useMemo(() => {
    const types = ['Visa recommendation letter', 'Certificate of Origin', 'Document attestation', 'Membership verification letter', 'Recommendation letter'];
    const short: Record<string, string> = { 'Visa recommendation letter': 'Visa letters', 'Certificate of Origin': 'Cert. of Origin', 'Document attestation': 'Attestation', 'Membership verification letter': 'Verification', 'Recommendation letter': 'Recommendation' };
    return types.map((t) => ({ type: short[t], issued: state.services.filter((s) => s.type === t && s.status === 'Issued').length, open: state.services.filter((s) => s.type === t && !['Issued', 'Rejected', 'Cancelled'].includes(s.status)).length }));
  }, [state.services]);

  const sectors = useMemo(() => {
    const counts: Record<string, number> = {};
    m.filter((x) => x.status === 'Active').forEach((x) => (counts[x.sector] = (counts[x.sector] ?? 0) + 1));
    return Object.entries(counts).sort((a, b) => b[1] - a[1]).slice(0, 6).map(([sector, members]) => ({ sector, members }));
  }, [m]);

  const expiring = m.filter((x) => x.status !== 'Cancelled' && daysBetween(x.people[0].cnicExpiry) <= 60).length;
  const lettersPendingScan = state.letters.filter((l) => l.stage === 'Finalized').length;
  const overdueTasks = (state.records.tasks ?? []).filter((t) => t.status === 'Overdue').length;

  const attention = [
    { icon: ListChecks, label: `${pending.length} approvals waiting`, detail: pending.filter((p) => p.required === 2).length + ' need two officers', href: '/approvals', tone: 'warning' },
    { icon: AlertTriangle, label: `${expiring} representative CNICs expired or expiring`, detail: 'Blocks services, committees and voter list', href: '/members?tab=expiry', tone: 'serious' },
    { icon: FileSignature, label: `${lettersPendingScan} letter waiting for signed scan`, detail: 'Outward diary number is blocked until upload', href: '/correspondence', tone: 'warning' },
    { icon: Banknote, label: `${unmatched} bank lines unmatched`, detail: 'HBL 0042 and Meezan 7781 statements', href: '/accounts?tab=reconciliation', tone: 'info' },
    { icon: ClipboardCheck, label: `${overdueTasks} staff tasks overdue`, detail: 'Escalated to Secretary General', href: '/tasks', tone: 'serious' },
  ];

  const hour = TODAY.getHours();
  const greet = hour < 12 ? 'Good morning' : hour < 17 ? 'Good afternoon' : 'Good evening';

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-end justify-between gap-4 anim-fade">
        <div>
          <div className="text-[12.5px] text-[var(--ink-3)]">Saturday, {date(TODAY.toISOString())} · Membership year 2026-27 · Fiscal year 2026-27</div>
          <h1 className="mt-1 font-[family-name:var(--font-display)] text-[28px] font-bold tracking-[-0.02em]">{greet}, {user.name.split(' ')[0]}</h1>
          <p className="mt-0.5 text-[13.5px] text-[var(--ink-3)]">Here is what needs the {role}’s attention across the chamber today.</p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Link href="/members?new=1"><Button icon={<Plus className="size-4" />}>Register member</Button></Link>
          <Link href="/billing?collect=1"><Button icon={<Receipt className="size-4" />}>Record payment</Button></Link>
          <Link href="/correspondence?new=1"><Button variant="primary" icon={<FilePlus2 className="size-4" />}>Draft letter</Button></Link>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-4 xl:grid-cols-4">
        <Link href="/members"><StatTile label="Active members" value={num(active)} delta="+6.2%" hint={<>{corporate} Corporate · {active - corporate} Associate · {female} women-led</>} icon={<Building2 className="size-4" />} /></Link>
        <Link href="/billing"><StatTile label="Renewal 2026-27 collected" value={pkr(collected, { compact: true })} hint={<span className="flex items-center gap-2"><Progress value={(collected / billed) * 100} tone="good" className="w-24" /><span className="tnum">{Math.round((collected / billed) * 100)}% of {pkr(billed, { compact: true })}</span></span>} icon={<Receipt className="size-4" />} /></Link>
        <Link href="/accounts"><StatTile label="Collections, Nov–Dec" value={pkr(monthCollections + 1100000, { compact: true })} delta="+12.4%" hint="All channels, vs same period last year" icon={<Landmark className="size-4" />} /></Link>
        <Link href="/approvals"><StatTile label="Waiting for approval" value={pending.length} hint={<>{openServices.length} service requests open · {applied} new applications</>} icon={<ListChecks className="size-4" />} /></Link>
      </div>

      <div className="grid gap-4 xl:grid-cols-3">
        <Card className="xl:col-span-2">
          <CardHeader title="Income and expenditure, 2026" subtitle={`Posted vouchers by month · Year to date: income ${pkr(ytdIncome, { compact: true })}, expenditure ${pkr(ytdExpense, { compact: true })}`}
            actions={<>
              <Segmented value={period} onChange={setPeriod} options={[{ value: '6m', label: '6 months' }, { value: '12m', label: '12 months' }]} />
              <Button size="sm" variant="ghost" onClick={() => setIncomeView(incomeView === 'chart' ? 'table' : 'chart')} icon={incomeView === 'chart' ? <Table2 className="size-3.5" /> : <BarChart3 className="size-3.5" />}>{incomeView === 'chart' ? 'Table' : 'Chart'}</Button>
            </>} />
          <div className="px-5 pb-4">
            <Legend items={[{ label: 'Income', color: SERIES[0] }, { label: 'Expenditure', color: SERIES[1] }]} />
            <div className="mt-2">
              {incomeView === 'chart'
                ? <Bars data={incomeData} xKey="month" series={['income', 'expense']} labels={{ income: 'Income', expense: 'Expenditure' }} height={260} />
                : <div className="max-h-[260px] overflow-y-auto"><ChartTable rows={incomeData} columns={[{ key: 'month', label: 'Month' }, { key: 'income', label: 'Income (PKR)', fmt: num }, { key: 'expense', label: 'Expenditure (PKR)', fmt: num }]} /></div>}
            </div>
            <p className="mt-2 text-[12px] text-[var(--ink-3)]">Renewal season (Jan–Mar) and Gujranwala Expo (Oct) drive the peaks. Surplus year to date: <b className="text-[var(--good-ink)]">{pkr(ytdIncome - ytdExpense, { compact: true })}</b>.</p>
          </div>
        </Card>

        <Card>
          <CardHeader title="How members pay" subtitle="Share of 2026 receipts by channel" actions={<Link href="/billing" className="text-[12.5px] font-medium text-[var(--brand)] hover:underline">Billing</Link>} />
          <div className="px-5 pb-5">
            <Donut data={channels} height={190} center={{ value: pkr(channelTotal, { compact: true }), label: 'collected in 2026' }} />
            <div className="mt-3 space-y-2">
              {channels.map((c, i) => (
                <div key={c.name} className="flex items-center gap-2 text-[12.5px]">
                  <span className="size-2.5 rounded-[3px]" style={{ background: SERIES[i] }} />
                  <span className="text-[var(--ink-2)]">{c.name}</span>
                  <span className="ml-auto font-semibold tnum">{Math.round((c.value / channelTotal) * 100)}%</span>
                  <span className="w-20 text-right text-[var(--ink-3)] tnum">{pkr(c.value, { compact: true })}</span>
                </div>
              ))}
            </div>
          </div>
        </Card>
      </div>

      <div className="grid gap-4 xl:grid-cols-3">
        <Card>
          <CardHeader title="Needs attention" subtitle="Live counts from every module" />
          <div className="space-y-1 px-3 pb-3">
            {attention.map((a) => (
              <Link key={a.label} href={a.href} className="group flex items-center gap-3 rounded-xl px-2 py-2.5 hover:bg-[#f6f6f4]">
                <span className={`grid size-8 shrink-0 place-items-center rounded-lg ${a.tone === 'serious' ? 'bg-[var(--serious-soft)] text-[var(--serious-ink)]' : a.tone === 'warning' ? 'bg-[var(--warning-soft)] text-[var(--warning-ink)]' : 'bg-[var(--info-soft)] text-[var(--info-ink)]'}`}><a.icon className="size-4" /></span>
                <span className="min-w-0 flex-1"><span className="block text-[13px] font-medium">{a.label}</span><span className="block truncate text-[12px] text-[var(--ink-3)]">{a.detail}</span></span>
                <ArrowRight className="size-4 text-[var(--ink-3)] opacity-0 transition group-hover:opacity-100" />
              </Link>
            ))}
          </div>
        </Card>

        <Card>
          <CardHeader title="Member services, 2026" subtitle="Issued and in progress, by service type" actions={<Link href="/services" className="text-[12.5px] font-medium text-[var(--brand)] hover:underline">Services</Link>} />
          <div className="px-5 pb-4">
            <Legend items={[{ label: 'Issued', color: SERIES[0] }, { label: 'In progress', color: SERIES[1] }]} />
            <Bars data={servicesByType} xKey="type" series={['issued', 'open']} labels={{ issued: 'Issued', open: 'In progress' }} stacked horizontal height={220} fmt={(v) => String(v)} />
            <div className="mt-1 flex items-center justify-between rounded-xl bg-[var(--surface-2)] px-3 py-2 text-[12px]"><span className="text-[var(--ink-3)]">Average processing time</span><span className="font-semibold">1.8 working days</span></div>
          </div>
        </Card>

        <Card>
          <CardHeader title="Active members by sector" subtitle="Top six sectors" actions={<Link href="/directory" className="text-[12.5px] font-medium text-[var(--brand)] hover:underline">Directory</Link>} />
          <div className="px-5 pb-4">
            <Bars data={sectors} xKey="sector" series={['members']} labels={{ members: 'Active members' }} horizontal height={238} fmt={(v) => String(v)} />
          </div>
        </Card>
      </div>

      <div className="grid gap-4 xl:grid-cols-3">
        <Card>
          <CardHeader title="Membership trend" subtitle="Active members at year end" />
          <div className="px-5 pb-4">
            <Lines data={[2019, 2020, 2021, 2022, 2023, 2024, 2025, 2026].map((y, i) => ({ year: String(y), members: [2410, 2386, 2455, 2512, 2604, 2671, 2758, 2846][i] }))} xKey="year" series={['members']} labels={{ members: 'Active members' }} height={200} fmt={(v) => num(v)} />
            <p className="text-[12px] text-[var(--ink-3)]">The chamber-wide figure includes members migrated from the old register (demo shows a 148-firm sample).</p>
          </div>
        </Card>

        <Card>
          <CardHeader title="Upcoming" subtitle="Meetings, events and deadlines" />
          <div className="divide-y divide-[#f0f0ee] px-5 pb-3">
            {[
              { d: '15 Dec', t: 'WhatsApp: Budget proposals call (Urdu)', s: 'Scheduled', href: '/whatsapp' },
              { d: '17 Dec', t: 'Hearing — DSP-2026-014 (Bench A)', s: 'Hearing', href: '/legal' },
              { d: '18 Dec', t: 'Executive Committee Meeting No. 4/2026-27', s: 'Notice sent', href: '/meetings' },
              { d: '19 Dec', t: 'Seminar: Export finance schemes', s: 'Registration open', href: '/events' },
              { d: '01 Jan', t: 'Renewal 2027-28 opens · 1Bill challans issued', s: 'Scheduled', href: '/billing' },
              { d: '20 Feb', t: 'Gujranwala Expo 2027', s: 'Registration open', href: '/exhibitions' },
            ].map((u) => (
              <Link key={u.t} href={u.href} className="flex items-center gap-3 py-2.5 hover:opacity-80">
                <span className="w-12 shrink-0 rounded-lg bg-[var(--surface-2)] py-1 text-center text-[11.5px] font-semibold text-[var(--ink-2)] ring-1 ring-[var(--line)]">{u.d}</span>
                <span className="min-w-0 flex-1 truncate text-[13px]">{u.t}</span>
                <StatusPill status={u.s} />
              </Link>
            ))}
          </div>
        </Card>

        <Card>
          <CardHeader title="Recent activity" subtitle="From the audit log" actions={<Link href="/security?tab=audit" className="text-[12.5px] font-medium text-[var(--brand)] hover:underline">Audit log</Link>} />
          <div className="space-y-3 px-5 pb-4">
            {state.audit.slice(0, 6).map((a) => (
              <div key={a.id} className="flex gap-3 text-[12.5px]">
                <span className="mt-1 size-1.5 shrink-0 rounded-full bg-[var(--brand)]" />
                <div className="min-w-0 flex-1"><span className="font-medium">{a.user.split(' (')[0]}</span> <span className="text-[var(--ink-2)]">{a.action.toLowerCase()}</span> <span className="font-mono text-[11.5px] text-[var(--ink-3)]">{a.record}</span></div>
                <span className="shrink-0 text-[11.5px] text-[var(--ink-3)]">{relative(a.at)}</span>
              </div>
            ))}
          </div>
        </Card>
      </div>

      <Card className="flex flex-wrap items-center gap-4 p-4">
        <span className="grid size-10 place-items-center rounded-xl bg-[var(--brand-soft)] text-[var(--brand)]"><Vote className="size-5" /></span>
        <div className="min-w-0 flex-1">
          <div className="text-[14px] font-semibold">Election 2027-28 · mock election rehearsal is ready</div>
          <div className="text-[12.5px] text-[var(--ink-3)]">{state.nominations.filter((n) => n.status === 'Accepted').length} accepted nominations · {state.objections.length} voter-list objections · biometric booth simulator available</div>
        </div>
        <Link href="/elections"><Button icon={<CalendarDays className="size-4" />}>Open elections</Button></Link>
        <span className="flex items-center gap-1.5 text-[12px] text-[var(--good-ink)]"><CheckCircle2 className="size-4" />Ballot secrecy: separate “who voted” and “votes” stores</span>
      </Card>
    </div>
  );
}
