'use client';

import React, { useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import {
  ArrowRight, BadgeCheck, Camera, Check, CheckCircle2, Clock3, Download, ExternalLink, FileCheck2, FileSignature, Landmark, Mail, Plane, Receipt, ScanLine,
  Smartphone, Sparkles, Stamp, Wallet,
} from 'lucide-react';
import { Button, Card, Drawer, Field, Input, Notice, StatusPill } from '@/components/ui';
import { useDemo } from '@/lib/store';
import { memberDue, openInvoices, recordPayment, repOf } from '@/lib/actions';
import { cn, date, daysBetween, nowIso, pkr } from '@/lib/format';
import { SERVICES, type ServiceDef } from '@/lib/portal';
import type { PaymentChannel, ServiceRequest } from '@/lib/types';
import { usePortal } from './shell';

/* ================================================================== */
/* Payments                                                            */
/* ================================================================== */
export function PaymentsPage() {
  const { state, toast } = useDemo();
  const { m, pay } = usePortal();
  const due = memberDue(state, m.id);
  const open = openInvoices(state, m.id);
  const receipts = state.receipts.filter((r) => r.memberId === m.id);
  const paidYear = receipts.filter((r) => r.date >= '2026-01-01').reduce((a, r) => a + r.amount, 0);
  const ledger = useMemo(() => {
    const rows = [
      ...state.invoices.filter((i) => i.memberId === m.id && i.status !== 'Cancelled').map((i) => ({ at: i.issued, text: i.description, ref: i.no, dr: i.amount, cr: 0 })),
      ...receipts.map((r) => ({ at: r.date, text: `Payment by ${r.channel}`, ref: r.no, dr: 0, cr: r.amount })),
    ].sort((a, b) => a.at.localeCompare(b.at));
    let bal = 0;
    return rows.map((r) => { bal += r.dr - r.cr; return { ...r, bal }; }).reverse();
  }, [state, m.id, receipts]);

  return (
    <div className="space-y-5">
      <div className="grid gap-4 sm:grid-cols-3">
        <Card className={cn('p-5', due > 0 && 'ring-2 ring-[var(--accent)]/25')}><div className="text-[12.5px] font-semibold text-[var(--ink-3)]">Amount due</div><div className={cn('font-[family-name:var(--font-display)] text-[28px] font-extrabold tracking-[-0.03em]', due === 0 && 'text-[var(--good-ink)]')}>{pkr(due)}</div><div className="text-[12px] text-[var(--ink-3)]">{due > 0 ? `${open.length} open invoice${open.length > 1 ? 's' : ''}` : 'All paid — thank you'}</div></Card>
        <Card className="p-5"><div className="text-[12.5px] font-semibold text-[var(--ink-3)]">Paid in 2026</div><div className="font-[family-name:var(--font-display)] text-[28px] font-extrabold tracking-[-0.03em]">{pkr(paidYear)}</div><div className="text-[12px] text-[var(--ink-3)]">{receipts.filter((r) => r.date >= '2026-01-01').length} payments</div></Card>
        <Card className="p-5"><div className="text-[12.5px] font-semibold text-[var(--ink-3)]">Last payment</div><div className="font-[family-name:var(--font-display)] text-[28px] font-extrabold tracking-[-0.03em]">{receipts[0] ? pkr(receipts[0].amount) : '—'}</div><div className="text-[12px] text-[var(--ink-3)]">{receipts[0] ? `${receipts[0].channel} · ${date(receipts[0].date)}` : 'No payments yet'}</div></Card>
      </div>

      {open.length > 0 && (
        <Card className="p-5">
          <div className="mb-3 text-[15px] font-bold">To pay</div>
          <ul className="space-y-2.5">{open.map((i) => (
            <li key={i.id} className="flex flex-wrap items-center gap-3 rounded-2xl border border-[var(--line)] p-4">
              <span className="grid size-10 place-items-center rounded-xl bg-[var(--accent-soft)] text-[var(--accent-ink)]"><Receipt className="size-4" /></span>
              <div className="min-w-0 flex-1"><div className="text-[14px] font-bold">{i.description}</div><div className="text-[12px] text-[var(--ink-3)]">{i.no} · due {date(i.due)} · 1Bill <span className="font-mono font-semibold text-[var(--ink-2)]">{i.billRef}</span></div></div>
              <div className="text-[16px] font-extrabold tnum">{pkr(i.amount - i.paid)}</div>
              <Button variant="accent" onClick={() => pay(i.id)}>Pay now</Button>
            </li>
          ))}</ul>
          <div className="mt-4 grid gap-2 sm:grid-cols-4">{([['1Bill', Landmark, 'Any bank app, ATM or wallet'], ['Card', Wallet, 'Visa · Mastercard · PayPak'], ['JazzCash', Smartphone, 'Approve in app'], ['Easypaisa', Smartphone, 'Approve in app']] as const).map(([c, I, t]) => <div key={c} className="flex items-center gap-2.5 rounded-xl bg-[var(--surface-2)] p-2.5 ring-1 ring-[var(--line)]"><I className="size-4 text-[var(--ink-3)]" /><div><div className="text-[12.5px] font-bold">{c}</div><div className="text-[11px] text-[var(--ink-3)]">{t}</div></div></div>)}</div>
        </Card>
      )}

      <div className="grid gap-5 lg:grid-cols-[1fr_1.2fr]">
        <Card className="p-5">
          <div className="mb-2 text-[15px] font-bold">Receipts</div>
          <ul className="divide-y divide-[var(--line)]">
            {receipts.slice(0, 8).map((r) => <li key={r.id} className="flex items-center gap-3 py-2.5"><CheckCircle2 className="size-4 text-[var(--good)]" /><div className="min-w-0 flex-1"><div className="text-[13px] font-bold tnum">{pkr(r.amount)}</div><div className="text-[11.5px] text-[var(--ink-3)]">{r.no} · {r.channel} · {date(r.date)}</div></div><Button size="sm" variant="ghost" icon={<Download className="size-3.5" />} onClick={() => toast('Receipt downloaded', r.no, 'good')}>PDF</Button></li>)}
            {receipts.length === 0 && <li className="py-6 text-center text-[13px] text-[var(--ink-3)]">No payments yet.</li>}
          </ul>
        </Card>
        <Card className="overflow-hidden">
          <div className="flex items-center justify-between px-5 pt-4 pb-3"><div className="text-[15px] font-bold">Statement</div><Button size="sm" icon={<Download className="size-3.5" />} onClick={() => toast('Statement downloaded', 'PDF · all years', 'good')}>Download</Button></div>
          <div className="thin-scroll max-h-[340px] overflow-auto">
            <table className="w-full text-[12.5px]"><thead className="sticky top-0 bg-[var(--surface-2)] text-left text-[11px] font-bold text-[var(--ink-3)] uppercase"><tr><th className="px-5 py-2">Date</th><th className="py-2">Detail</th><th className="py-2 text-right">Charged</th><th className="py-2 text-right">Paid</th><th className="px-5 py-2 text-right">Balance</th></tr></thead>
              <tbody>{ledger.map((l, i) => <tr key={i} className="border-t border-[var(--line)]"><td className="px-5 py-2 whitespace-nowrap text-[var(--ink-3)]">{date(l.at)}</td><td className="py-2"><div className="font-semibold">{l.text}</div><div className="text-[11px] text-[var(--ink-3)]">{l.ref}</div></td><td className="py-2 text-right tnum">{l.dr ? pkr(l.dr) : ''}</td><td className="py-2 text-right text-[var(--good-ink)] tnum">{l.cr ? pkr(l.cr) : ''}</td><td className="px-5 py-2 text-right font-bold tnum">{pkr(l.bal)}</td></tr>)}</tbody>
            </table>
          </div>
        </Card>
      </div>
    </div>
  );
}

/* ================================================================== */
/* Services                                                            */
/* ================================================================== */
const SVC_ICON: Record<string, React.ComponentType<{ className?: string }>> = { visa: Plane, coo: Stamp, invite: Mail, twimc: FileSignature, attest: FileCheck2, verify: BadgeCheck };
const FLOW: ServiceRequest['status'][] = ['Submitted', 'Payment pending', 'Under review', 'Approved', 'Issued'];

export function ServicesPage() {
  const { state } = useDemo();
  const { m, arg } = usePortal();
  const [open, setOpen] = useState<ServiceDef | null>(null);
  useEffect(() => { if (arg) { const s = SERVICES.find((x) => x.key === arg); if (s) setOpen(s); } }, [arg]);
  const mine = state.services.filter((s) => s.memberId === m.id);
  return (
    <div className="space-y-6">
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        {SERVICES.map((s) => { const I = SVC_ICON[s.key] ?? FileSignature; return (
          <button key={s.key} onClick={() => setOpen(s)} className="group flex cursor-pointer flex-col rounded-3xl border border-[var(--line)] bg-white p-5 text-left shadow-[var(--shadow-card)] transition hover:-translate-y-0.5 hover:border-[#111] hover:shadow-[var(--shadow-hover)]">
            <div className="flex items-start justify-between"><span className="grid size-11 place-items-center rounded-2xl bg-[#f2f2f3] transition group-hover:bg-[#111] group-hover:text-white"><I className="size-5" /></span><span className="text-right"><span className="block text-[15px] font-extrabold">{pkr(s.fee)}</span>{s.feeNote && <span className="block text-[11px] text-[var(--ink-3)]">{s.feeNote}</span>}</span></div>
            <div className="mt-4 text-[15.5px] font-bold">{s.title}</div>
            <div className="text-[12px] text-[var(--ink-3)]">{s.urdu} · <Clock3 className="inline size-3" /> {s.time}</div>
            <div className="mt-3 flex items-start gap-2 rounded-xl bg-[var(--surface-2)] p-2.5 text-[12px] leading-snug text-[var(--ink-2)] ring-1 ring-[var(--line)]"><Sparkles className="mt-0.5 size-3.5 shrink-0 text-[var(--accent)]" />{s.ai}</div>
            <span className="mt-4 inline-flex items-center gap-1 text-[13px] font-bold">Apply<ArrowRight className="size-4 transition group-hover:translate-x-0.5" /></span>
          </button>
        ); })}
      </div>

      <Card>
        <div className="px-5 pt-4 pb-2 text-[15px] font-bold">My requests</div>
        <ul className="divide-y divide-[var(--line)]">
          {mine.map((r) => { const idx = FLOW.indexOf(r.status); return (
            <li key={r.id} className="px-5 py-4">
              <div className="flex flex-wrap items-center gap-3"><div className="min-w-0 flex-1"><div className="text-[14px] font-bold">{r.type}</div><div className="text-[12px] text-[var(--ink-3)]">{r.no} · {r.country} · {date(r.submitted)}{r.serial ? ` · ${r.serial}` : ''}</div></div><StatusPill status={r.status} />
                {r.status === 'Issued' && r.serial && <Link href={`/verify/${r.serial.replace(/\//g, '-')}`} target="_blank"><Button size="sm" icon={<ExternalLink className="size-3.5" />}>Verify page</Button></Link>}</div>
              {idx >= 0 && <div className="mt-3 flex items-center gap-1">{FLOW.map((f, i) => <div key={f} className="flex flex-1 flex-col gap-1"><div className={cn('h-1.5 rounded-full', i <= idx ? 'bg-[#111]' : 'bg-[#e8e8ea]')} /><span className={cn('hidden text-[10.5px] font-semibold sm:block', i <= idx ? 'text-[var(--ink)]' : 'text-[var(--ink-3)]')}>{f}</span></div>)}</div>}
            </li>
          ); })}
          {mine.length === 0 && <li className="px-5 pt-1 pb-5 text-[13px] text-[var(--ink-3)]">No requests yet — choose a service above.</li>}
        </ul>
      </Card>
      {open && <ApplyDrawer s={open} onClose={() => setOpen(null)} />}
    </div>
  );
}

const EXTRACT: Record<string, { doc: string; fields: [string, string][] }> = {
  visa: { doc: 'Passport + invitation', fields: [['Traveller', '—'], ['Passport no.', 'AB1234567'], ['Passport valid until', '18 Sep 2031'], ['Country', 'United Arab Emirates'], ['Inviting company', 'Gulf Home Appliances LLC, Dubai'], ['Travel dates', '12–18 Jan 2027'], ['Purpose', 'Meetings with distributors']] },
  coo: { doc: 'Commercial invoice', fields: [['Consignee', 'Al-Rajhi Trading Est., Riyadh'], ['Country of destination', 'Saudi Arabia'], ['Goods', '56" ceiling fans, copper winding'], ['HS code', '8414.51.00'], ['Quantity', '1,200 cartons'], ['Invoice value', 'USD 38,400'], ['Invoice no.', 'INV-EXP-2026-118']] },
  invite: { doc: 'Guest passport', fields: [['Guest', 'Mr. Liu Wei'], ['Nationality', 'China'], ['Passport no.', 'E98765432'], ['Company', 'Zhejiang Motor Parts Co.'], ['Visit dates', '3–7 Feb 2027'], ['Purpose', 'Factory visit and supply agreement']] },
  twimc: { doc: 'Purpose', fields: [['Addressee', 'Habib Bank Ltd, G.T. Road branch'], ['Purpose', 'Confirmation of membership for credit facility']] },
  attest: { doc: 'Document to attest', fields: [['Document', 'Packing list PL-2026-118'], ['Firm on document', '—'], ['NTN on document', '—'], ['Pages', '2']] },
  verify: { doc: 'Addressee', fields: [['Addressee', 'Embassy of the United Arab Emirates, Islamabad']] },
};

function ApplyDrawer({ s, onClose }: { s: ServiceDef; onClose: () => void }) {
  const { state, update, toast } = useDemo();
  const { m, pay, addInbox } = usePortal();
  const rep = repOf(m);
  const due = memberDue(state, m.id);
  const blocked = due > 0 || m.status !== 'Active';
  const cnicOk = daysBetween(rep.cnicExpiry) >= 0;
  const ex = EXTRACT[s.key];
  const fields = ex.fields.map(([k, v]) => [k, v === '—' ? (k.startsWith('Traveller') ? rep.name : k.startsWith('Firm') ? m.firm : k.startsWith('NTN') ? m.ntn : v) : v] as [string, string]);
  const [phase, setPhase] = useState<'upload' | 'scan' | 'form' | 'pay' | 'busy' | 'done'>(s.key === 'twimc' || s.key === 'verify' ? 'form' : 'upload');
  const [vals, setVals] = useState<Record<string, string>>(Object.fromEntries(fields));
  const [channel, setChannel] = useState<PaymentChannel>('JazzCash');
  const [no, setNo] = useState('');

  function submit() {
    setPhase('busy');
    setTimeout(() => {
      const prefix = { visa: 'VL', coo: 'CO', invite: 'IL', twimc: 'TW', attest: 'AT', verify: 'MV' }[s.key] ?? 'SR';
      const reqNo = `SR-2026-${String(state.services.length + 800).padStart(5, '0')}`;
      const at = nowIso();
      const instant = s.key === 'verify';
      update((d) => {
        const invId = `inv-svc-${Date.now()}`;
        d.invoices.unshift({ id: invId, no: `INV-2026-${String(9500 + d.invoices.length).padStart(5, '0')}`, memberId: m.id, head: 'Service fee', description: `${s.title} — ${reqNo}`, amount: s.fee, paid: 0, issued: at, due: at, status: 'Unpaid', billRef: `1002${String(Date.now()).slice(-10)}` });
        recordPayment(d, invId, channel, s.fee, `${rep.name} (Member portal)`);
        d.services.unshift({
          id: `sv-${Date.now()}`, no: reqNo, type: s.type, memberId: m.id, detail: vals.Purpose ?? vals.Goods ?? vals.Document ?? vals.Addressee ?? s.title,
          country: vals.Country ?? vals['Country of destination'] ?? vals.Nationality ?? 'Pakistan', travellers: s.key === 'visa' ? [vals.Traveller] : undefined, fee: s.fee, submitted: at,
          status: instant ? 'Issued' : 'Under review', serial: instant ? `GCCI/${prefix}/2026/${String(state.services.length + 900).padStart(4, '0')}` : undefined,
          checks: [{ label: 'Membership dues clear', ok: true }, { label: 'Membership active', ok: true }, { label: 'Representative CNIC valid', ok: cnicOk }, { label: 'Fee paid', ok: true }, { label: 'AI read documents — fields confirmed by member', ok: true }],
          trail: [{ at, by: `${rep.name} (Member portal)`, text: `Submitted online — documents read by AI, fee paid by ${channel}` }, ...(instant ? [{ at, by: 'System', text: 'Issued instantly with QR code' }] : [])],
        });
      });
      setNo(reqNo); setPhase('done');
      addInbox({ title: `${s.title}: ${instant ? 'issued' : 'received'}`, text: `${reqNo} — ${instant ? 'download it now from Services.' : 'the Services Desk will review it. You will be notified at each step.'}`, from: 'GCCI Services Desk', channel: ['Portal', 'Phone'], tag: 'Request', go: 'services' });
      toast(instant ? 'Letter issued' : 'Request submitted', `${reqNo} · fee ${pkr(s.fee)} paid`, 'good');
    }, 1800);
  }

  return (
    <Drawer open onClose={onClose} width={560} title={s.title} subtitle={`${pkr(s.fee)}${s.feeNote ? ` (${s.feeNote})` : ''} · ${s.time}`}
      footer={phase === 'form' ? <Button variant="primary" onClick={() => setPhase('pay')}>Continue to payment<ArrowRight className="size-4" /></Button>
        : phase === 'pay' ? <><Button onClick={() => setPhase('form')}>Back</Button><Button variant="accent" onClick={submit}>Pay {pkr(s.fee)} & submit</Button></>
          : phase === 'done' ? <Button variant="primary" onClick={onClose}>Done</Button> : undefined}>
      {blocked ? (
        <div className="space-y-4">
          <Notice tone="critical" title="Please renew your membership first">Services are for members whose dues are clear. It takes a minute.</Notice>
          <Button variant="accent" className="w-full" onClick={() => { onClose(); pay(); }}>Pay {pkr(due)} and renew</Button>
        </div>
      ) : (
        <>
          {(phase === 'upload' || phase === 'scan') && (
            <div>
              <div className="mb-3 text-[13px] text-[var(--ink-2)]">Needed: {s.needs.join(' · ')}</div>
              {phase === 'upload' ? (
                <button onClick={() => { setPhase('scan'); setTimeout(() => setPhase('form'), 1800); }} className="grid h-48 w-full cursor-pointer place-items-center rounded-2xl border-2 border-dashed border-[var(--line-strong)] hover:border-[#111]"><span className="flex flex-col items-center gap-2 text-[13.5px] font-bold"><span className="grid size-12 place-items-center rounded-full bg-[#111] text-white"><Camera className="size-5" /></span>Photo or PDF of the {ex.doc.toLowerCase()}<span className="text-[12px] font-medium text-[var(--ink-3)]">AI will read it and fill the form</span></span></button>
              ) : (
                <div className="relative h-48 overflow-hidden rounded-2xl bg-white p-5 ring-1 ring-[var(--line)]">
                  <div className="text-[11px] font-bold tracking-wide text-[var(--ink-3)] uppercase">{ex.doc}</div>
                  <div className="mt-3 space-y-2">{[92, 70, 84, 60, 76, 52].map((w, i) => <div key={i} className="h-2 rounded bg-[#111]/12" style={{ width: `${w}%` }} />)}</div>
                  <span className="scan-line absolute inset-x-0 h-0.5 bg-[var(--accent)] shadow-[0_0_14px_3px_rgb(232_40_43/55%)]" />
                  <span className="absolute right-3 bottom-3 inline-flex items-center gap-1 rounded-full bg-[#111]/85 px-2 py-0.5 text-[11px] font-bold text-white"><ScanLine className="size-3" />Reading…</span>
                </div>
              )}
            </div>
          )}
          {phase === 'form' && (
            <div className="anim-fade space-y-3.5">
              {s.key !== 'twimc' && s.key !== 'verify' && <Notice tone="good" title={`AI filled ${fields.length} fields from your ${ex.doc.toLowerCase()}`}>Check each one — you can correct anything.</Notice>}
              {Object.entries(vals).map(([k, v]) => <Field key={k} label={k}><div className="relative"><Input value={v} onChange={(e) => setVals({ ...vals, [k]: e.target.value })} className="pr-12" />{s.key !== 'twimc' && s.key !== 'verify' && <span className="absolute top-1/2 right-2.5 inline-flex -translate-y-1/2 items-center gap-0.5 rounded bg-[var(--accent-soft)] px-1 py-px text-[10px] font-bold text-[var(--accent-ink)]"><Sparkles className="size-2.5" />AI</span>}</div></Field>)}
              <div className="rounded-2xl bg-[var(--surface-2)] p-3.5 ring-1 ring-[var(--line)]"><div className="text-[12px] font-bold">Automatic checks</div><ul className="mt-2 grid gap-1.5 text-[12.5px] sm:grid-cols-2">{[['Dues clear', true], ['Membership active', true], ['CNIC valid', cnicOk], ['Firm & NTN match', true]].map(([t, ok]) => <li key={t as string} className="flex items-center gap-1.5">{ok ? <Check className="size-3.5 text-[var(--good)]" /> : <span className="size-3.5 text-[var(--critical)]">✕</span>}{t as string}</li>)}</ul></div>
            </div>
          )}
          {phase === 'pay' && (
            <div className="space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl bg-[#0b0b0c] p-5 text-white"><div><div className="text-[12.5px] text-white/60">{s.title}</div><div className="font-[family-name:var(--font-display)] text-[28px] font-extrabold">{pkr(s.fee)}</div></div><Receipt className="size-7 text-white/40" /></div>
              {(['1Bill', 'Card', 'JazzCash', 'Easypaisa'] as PaymentChannel[]).map((c) => <button key={c} onClick={() => setChannel(c)} className={cn('flex w-full cursor-pointer items-center gap-3 rounded-xl border-2 p-3 text-left', channel === c ? 'border-[#111]' : 'border-[var(--line)]')}><span className={cn('grid size-5 place-items-center rounded-full border-2', channel === c ? 'border-[#111] bg-[#111]' : 'border-[var(--line-strong)]')}>{channel === c && <Check className="size-3 text-white" strokeWidth={3} />}</span><span className="text-[13.5px] font-bold">{c}</span></button>)}
            </div>
          )}
          {phase === 'busy' && <div className="grid place-items-center py-16 text-center"><span className="size-8 animate-spin rounded-full border-[3px] border-[var(--line-strong)] border-t-[var(--accent)]" /><div className="mt-4 text-[14px] font-bold">{channel === 'JazzCash' || channel === 'Easypaisa' ? `Approve the payment in ${channel}…` : 'Processing payment…'}</div></div>}
          {phase === 'done' && (
            <div className="anim-pop py-6 text-center">
              <CheckCircle2 className="mx-auto size-12 text-[var(--good)]" />
              <div className="mt-3 text-[18px] font-bold">{s.key === 'verify' ? 'Letter issued' : 'Request submitted'}</div>
              <div className="mt-1 text-[13px] text-[var(--ink-3)]">{no} · fee paid · receipt in Payments</div>
              <ul className="mx-auto mt-5 max-w-[340px] space-y-2 text-left text-[13px]">{['Submitted with AI-read details', 'Fee paid and posted to accounts', s.key === 'verify' ? 'Issued instantly with QR code' : 'Services Desk reviews', s.key === 'verify' ? 'Download from My requests' : 'Officer signs · QR letter issued'].map((t, i) => <li key={t} className="flex items-center gap-2.5"><span className={cn('grid size-5 place-items-center rounded-full', i < 2 || s.key === 'verify' ? 'bg-[var(--good)] text-white' : 'bg-[#f0f0f1]')}>{(i < 2 || s.key === 'verify') && <Check className="size-3" strokeWidth={3} />}</span>{t}</li>)}</ul>
            </div>
          )}
        </>
      )}
    </Drawer>
  );
}
