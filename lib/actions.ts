import type { DemoState, Invoice, Member, PaymentChannel, Receipt, Voucher } from './types';
import { nowIso } from './format';

const pad = (n: number, w = 4) => String(n).padStart(w, '0');

export function nextSeq(list: { no: string }[], prefix: string) {
  const nums = list.filter((x) => x.no.startsWith(prefix)).map((x) => Number(x.no.slice(prefix.length).replace(/\D/g, '')) || 0);
  return Math.max(0, ...nums) + 1;
}

/** Records a payment against an invoice: receipt, voucher, ledger, member status and history. Returns the receipt. */
export function recordPayment(d: DemoState, invoiceId: string, channel: PaymentChannel, amount: number, by: string): Receipt | null {
  const inv = d.invoices.find((i) => i.id === invoiceId);
  if (!inv) return null;
  const at = nowIso();
  const vType = channel === 'Cash counter' ? 'CRV' : 'BRV';
  const voucherNo = `${vType}-2026-${pad(nextSeq(d.vouchers, `${vType}-2026-`))}`;
  const receipt: Receipt = {
    id: `r-${Date.now()}`,
    no: `RCPT-2026-${pad(nextSeq(d.receipts, 'RCPT-2026-'), 5)}`,
    invoiceId, memberId: inv.memberId, amount, channel, date: at, voucherNo,
    providerRef: channel === 'Cash counter' ? undefined : `TXN${Math.floor(10000000 + Math.random() * 89999999)}`,
    status: 'Confirmed',
  };
  d.receipts.unshift(receipt);
  inv.paid = Math.min(inv.amount, inv.paid + amount);
  inv.status = inv.paid >= inv.amount ? 'Paid' : 'Partially paid';
  const bankAcc = channel === 'Cash counter' ? '1-01-001' : channel === '1Bill' || channel === 'Card' || channel === 'JazzCash' || channel === 'Easypaisa' ? '1-01-020' : '1-01-010';
  const voucher: Voucher = {
    id: `v-${Date.now()}`, no: voucherNo, type: vType, date: at,
    narration: `${inv.description} — ${receipt.no} via ${channel}`,
    lines: [{ account: bankAcc, dr: amount, cr: 0 }, { account: '1-02-001', dr: 0, cr: amount }],
    status: 'Posted', source: channel === 'Cash counter' ? 'Counter receipt' : `${channel} callback (auto)`, preparedBy: by,
  };
  d.vouchers.unshift(voucher);
  const m = d.members.find((x) => x.id === inv.memberId);
  if (m) {
    if (inv.status === 'Paid' && inv.head === 'Annual subscription' && (m.status === 'Due for renewal' || m.status === 'Defaulter')) {
      m.status = 'Active';
      m.expiry = '2027-06-30T00:00:00.000Z';
    }
    m.history.unshift({ id: `h-${Date.now()}`, date: at, area: 'Finance', text: `Paid ${inv.description} — PKR ${amount.toLocaleString('en-PK')} via ${channel}`, ref: receipt.no });
  }
  d.audit.unshift({ id: `au-${Date.now()}`, at, user: by, action: 'Recorded payment', record: receipt.no, detail: `${inv.no} · PKR ${amount.toLocaleString('en-PK')} · ${channel} · ${voucherNo} posted`, ip: '192.168.10.24' });
  return receipt;
}

export function memberDue(d: DemoState, memberId: string) {
  return d.invoices.filter((i) => i.memberId === memberId && i.status !== 'Cancelled').reduce((a, i) => a + (i.amount - i.paid), 0);
}

export function repOf(m: Member) {
  return m.people.find((p) => p.id === m.repId) ?? m.people[0];
}

export function openInvoices(d: DemoState, memberId: string): Invoice[] {
  return d.invoices.filter((i) => i.memberId === memberId && (i.status === 'Unpaid' || i.status === 'Partially paid'));
}

export const CHANNEL_INFO: Record<PaymentChannel, { label: string; detail: string; fee: string }> = {
  '1Bill': { label: '1LINK 1Bill', detail: 'Pay from any bank app, ATM or wallet using the consumer reference', fee: 'Bank charge per transaction' },
  Card: { label: 'Debit / credit card', detail: 'Visa, Mastercard or PayPak through the payment aggregator', fee: 'About 2.5% MDR' },
  JazzCash: { label: 'JazzCash wallet', detail: 'Approve the request in the JazzCash app', fee: 'Wallet MDR' },
  Easypaisa: { label: 'Easypaisa wallet', detail: 'Approve the request in the Easypaisa app', fee: 'Wallet MDR' },
  'Cash counter': { label: 'Cash at counter', detail: 'Receipt printed at the membership counter', fee: 'None' },
  Cheque: { label: 'Cheque', detail: 'Receipt issued subject to clearance', fee: 'None' },
  'Bank deposit': { label: 'Bank deposit slip', detail: 'Member deposits at branch, accounts matches the slip', fee: 'None' },
};

export function sampleVerifyCode(d: DemoState) {
  const m = d.members.find((x) => x.status === 'Active');
  return (m?.no ?? 'GCCI-C-2009-00115').replace(/\//g, '-');
}
