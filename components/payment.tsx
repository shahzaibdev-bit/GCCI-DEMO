'use client';

import React, { useState } from 'react';
import { Banknote, Building2, Check, CreditCard, Landmark, Smartphone, Wallet } from 'lucide-react';
import { useDemo } from '@/lib/store';
import { CHANNEL_INFO, recordPayment } from '@/lib/actions';
import type { PaymentChannel, Receipt } from '@/lib/types';
import { cn, dateTime, pkr } from '@/lib/format';
import { Button, Field, Input, Modal, Notice, QrCode } from './ui';

const ICONS: Record<PaymentChannel, React.ComponentType<{ className?: string }>> = {
  '1Bill': Landmark, Card: CreditCard, JazzCash: Smartphone, Easypaisa: Wallet, 'Cash counter': Banknote, Cheque: Building2, 'Bank deposit': Building2,
};

export function PaymentDialog({ invoiceId, onClose, channels = ['1Bill', 'Card', 'JazzCash', 'Easypaisa', 'Cash counter', 'Cheque'], portal }: { invoiceId: string; onClose: () => void; channels?: PaymentChannel[]; portal?: boolean }) {
  const { state, update, toast, user, role } = useDemo();
  const inv = state.invoices.find((i) => i.id === invoiceId);
  const member = state.members.find((m) => m.id === inv?.memberId);
  const [channel, setChannel] = useState<PaymentChannel>(channels[0]);
  const [phase, setPhase] = useState<'choose' | 'processing' | 'done'>('choose');
  const [step, setStep] = useState(0);
  const [mobile, setMobile] = useState('0300-1234567');
  const [tendered, setTendered] = useState('');
  const receipt: Receipt | null = phase === 'done' ? state.receipts.find((r) => r.invoiceId === invoiceId) ?? null : null;
  if (!inv || !member) return null;
  const due = inv.amount - inv.paid;

  const steps: Record<PaymentChannel, string[]> = {
    '1Bill': ['Member opens bank app → Bill payments → 1Bill', `Bill inquiry for ${inv.billRef} answered by GCCI ERP`, 'Bank debits member account', '1LINK sends payment notification to ERP'],
    Card: ['Redirect to aggregator hosted page', '3-D Secure OTP confirmed by card holder', 'Aggregator calls back with signed result', 'Signature verified by ERP'],
    JazzCash: [`Payment request sent to ${mobile}`, 'Member approves with MPIN in JazzCash app', 'JazzCash posts result (HMAC-SHA256 verified)'],
    Easypaisa: [`Payment request sent to ${mobile}`, 'Member approves in Easypaisa app', 'Easypaisa posts result (hash verified)'],
    'Cash counter': ['Cash counted at membership counter', 'Cashier session updated'],
    Cheque: ['Cheque details recorded', 'Marked for clearance in bank reconciliation'],
    'Bank deposit': ['Deposit slip scanned', 'Sent to accounts for matching'],
  };

  function pay() {
    setPhase('processing');
    const list = steps[channel];
    list.forEach((_, i) => setTimeout(() => setStep(i + 1), 650 * (i + 1)));
    setTimeout(() => {
      update((d) => { recordPayment(d, inv!.id, channel, due, portal ? `${member!.people[0].name} (Member portal)` : `${user.name} (${role})`); });
      setTimeout(() => {
        setPhase('done');
        toast('Payment received', `${pkr(due)} · ${channel} · voucher posted automatically`, 'good');
      }, 50);
    }, 650 * (list.length + 1));
  }

  return (
    <Modal open onClose={onClose} width={640} title={phase === 'done' ? 'Payment confirmed' : `Pay ${inv.no}`} subtitle={`${member.firm} · ${inv.description}`}
      footer={phase === 'choose' ? <><Button onClick={onClose}>Cancel</Button><Button variant="primary" onClick={pay} disabled={channel === 'Cash counter' && Number(tendered || due) < due}>{channel === '1Bill' ? 'Simulate 1Bill payment' : `Pay ${pkr(due)}`}</Button></>
        : phase === 'done' ? <><Button onClick={() => { toast('Receipt sent to printer', receipt?.no, 'info'); }}>Print receipt</Button><Button variant="primary" onClick={onClose}>Done</Button></> : undefined}>
      {phase === 'choose' && (
        <div className="space-y-4">
          <div className="flex items-center justify-between rounded-xl bg-[var(--surface-2)] px-4 py-3 ring-1 ring-[var(--line)]">
            <div><div className="text-[12px] text-[var(--ink-3)]">Amount due</div><div className="font-[family-name:var(--font-display)] text-[22px] font-bold tnum">{pkr(due)}</div></div>
            <div className="text-right text-[12px] text-[var(--ink-3)]"><div>1Bill consumer reference</div><div className="font-mono text-[14px] font-semibold text-[var(--ink)]">{inv.billRef}</div></div>
          </div>
          <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
            {channels.map((c) => {
              const Icon = ICONS[c];
              return (
                <button key={c} onClick={() => setChannel(c)} className={cn('flex cursor-pointer flex-col items-start gap-1.5 rounded-xl border p-3 text-left transition', channel === c ? 'border-[var(--brand)] bg-[var(--brand-tint)] ring-2 ring-[var(--brand-soft)]' : 'border-[var(--line)] hover:border-[var(--line-strong)]')}>
                  <Icon className={cn('size-4', channel === c ? 'text-[var(--brand)]' : 'text-[var(--ink-3)]')} />
                  <span className="text-[13px] font-semibold">{CHANNEL_INFO[c].label}</span>
                  <span className="text-[11.5px] leading-snug text-[var(--ink-3)]">{CHANNEL_INFO[c].fee}</span>
                </button>
              );
            })}
          </div>
          <p className="text-[12.5px] text-[var(--ink-2)]">{CHANNEL_INFO[channel].detail}.</p>
          {channel === '1Bill' && (
            <div className="flex items-center gap-4 rounded-xl border border-dashed border-[var(--line-strong)] p-3">
              <QrCode value={inv.billRef} size={72} />
              <div className="text-[12.5px] text-[var(--ink-2)]">The challan, portal and email carry this reference. When the member pays from HBL, Meezan, UBL, JazzCash or any 1LINK bank, 1LINK asks the ERP for the amount, then confirms the payment — no staff entry is needed.</div>
            </div>
          )}
          {(channel === 'JazzCash' || channel === 'Easypaisa') && <Field label="Wallet mobile number"><Input value={mobile} onChange={(e) => setMobile(e.target.value)} /></Field>}
          {channel === 'Card' && <Notice tone="info" title="Card details are never entered in the ERP">The member is redirected to the aggregator’s hosted page. The ERP only receives the signed result.</Notice>}
          {channel === 'Cash counter' && <Field label="Cash tendered (PKR)" hint={Number(tendered) > due ? `Change to return: ${pkr(Number(tendered) - due)}` : 'Leave blank for exact amount'}><Input type="number" value={tendered} onChange={(e) => setTendered(e.target.value)} placeholder={String(due)} /></Field>}
          {channel === 'Cheque' && <div className="grid grid-cols-2 gap-3"><Field label="Cheque no."><Input defaultValue="00481273" /></Field><Field label="Bank"><Input defaultValue="Bank Alfalah, GT Road" /></Field></div>}
        </div>
      )}
      {phase === 'processing' && (
        <ol className="space-y-3 py-2">
          {steps[channel].map((s, i) => (
            <li key={s} className="flex items-center gap-3 text-[13px]">
              <span className={cn('grid size-6 place-items-center rounded-full text-[11px] font-semibold transition', step > i ? 'bg-[var(--good)] text-white' : step === i ? 'bg-[var(--brand-soft)] text-[var(--brand)]' : 'bg-[#f0f0ee] text-[var(--ink-3)]')}>
                {step > i ? <Check className="size-3.5" /> : step === i ? <span className="size-3 animate-spin rounded-full border-2 border-[var(--brand-soft)] border-t-[var(--brand)]" /> : i + 1}
              </span>
              <span className={step >= i ? 'text-[var(--ink)]' : 'text-[var(--ink-3)]'}>{s}</span>
            </li>
          ))}
        </ol>
      )}
      {phase === 'done' && receipt && (
        <div className="space-y-4">
          <div className="flex items-center gap-3 rounded-xl bg-[var(--good-soft)] px-4 py-3 text-[var(--good-ink)]"><span className="grid size-8 place-items-center rounded-full bg-[var(--good)] text-white"><Check className="size-4" /></span><div><div className="text-[14px] font-semibold">{pkr(receipt.amount)} received</div><div className="text-[12px]">Receipt sent to {member.people[0].name} — portal inbox, phone notification and email</div></div></div>
          <div className="rounded-xl border border-[var(--line)]">
            {[['Receipt', receipt.no], ['Channel', CHANNEL_INFO[receipt.channel].label], ['Provider reference', receipt.providerRef ?? '—'], ['Date', dateTime(receipt.date)], ['Voucher posted', receipt.voucherNo], ['Invoice', `${inv.no} → Paid`]].map(([k, v]) => (
              <div key={k} className="flex justify-between border-b border-[#f0f0ee] px-4 py-2 text-[13px] last:border-0"><span className="text-[var(--ink-3)]">{k}</span><span className="font-medium tnum">{v}</span></div>
            ))}
          </div>
          <p className="text-[12px] text-[var(--ink-3)]">Accounting entry: Dr {receipt.channel === 'Cash counter' ? 'Cash in hand' : '1Bill / gateway clearing'} · Cr Member receivables. The member ledger, renewal status and lifetime history are already updated.</p>
        </div>
      )}
    </Modal>
  );
}
