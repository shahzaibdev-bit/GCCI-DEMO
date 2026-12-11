'use client';

import React, { useMemo, useState } from 'react';
import Link from 'next/link';
import { ArrowLeft, BadgeCheck, Bell, Download, FileText, IdCard, LogOut, Plane, Receipt, ShieldCheck, Smartphone, Upload, Users } from 'lucide-react';
import { Emblem, Logo } from '@/components/brand';
import { useDemo } from '@/lib/store';
import { memberDue, repOf } from '@/lib/actions';
import { cn, date, daysBetween, nowIso, pkr } from '@/lib/format';
import { Button, Card, Field, Input, Modal, Notice, Portrait, QrCode, Select, StatusPill, Textarea, Toaster } from '@/components/ui';
import { PaymentDialog } from '@/components/payment';
import { MembershipCertificate } from '@/components/modules/certificates';

function Crest() {
  return <Emblem className="size-10" />;
}

export default function PortalPage() {
  const { state, ready } = useDemo();
  const [memberId, setMemberId] = useState<string | null>(null);
  const demoMember = useMemo(() => state.members.find((m) => m.status === 'Due for renewal' && memberDue(state, m.id) > 0) ?? state.members.find((m) => m.status === 'Active')!, [state]);
  if (!ready) return null;
  return (
    <div className="min-h-dvh bg-[var(--workspace)]">
      {memberId ? <PortalHome memberId={memberId} onLogout={() => setMemberId(null)} /> : <Login mobile={repOf(demoMember).mobile} onLogin={() => setMemberId(demoMember.id)} />}
      <Toaster />
    </div>
  );
}

function Login({ mobile, onLogin }: { mobile: string; onLogin: () => void }) {
  const [step, setStep] = useState<'mobile' | 'otp'>('mobile');
  const [phone, setPhone] = useState(mobile);
  const [otp, setOtp] = useState('');
  return (
    <div className="grid min-h-dvh lg:grid-cols-2">
      <div className="relative hidden flex-col justify-between overflow-hidden border-r border-[var(--line)] bg-white p-10 lg:flex">
        <div className="pointer-events-none absolute -right-24 -bottom-24 size-[420px] rounded-full border-[56px] border-[#f4f4f5]" />
        <div className="pointer-events-none absolute top-0 left-0 h-1 w-full bg-[var(--accent)]" />
        <div className="relative"><Logo className="w-[340px]" /><div className="mt-4 inline-flex items-center gap-2 rounded-full border border-[var(--line)] bg-white px-3 py-1 text-[12px] font-bold"><span className="size-1.5 rounded-full bg-[var(--accent)]" />Member Portal</div></div>
        <div className="relative">
          <div className="font-[family-name:var(--font-display)] text-[40px] leading-[1.08] font-extrabold tracking-[-0.03em]">Your chamber,<br />open <span className="text-[var(--accent)]">24 hours.</span></div>
          <ul className="mt-7 space-y-3 text-[14.5px] font-semibold text-[var(--ink-2)]">
            {['Renew membership from any bank app', 'Download your certificate and ID card', 'Apply for visa letters without visiting', 'See every payment and record in one place'].map((x) => <li key={x} className="flex items-center gap-2.5"><span className="grid size-6 place-items-center rounded-full bg-[#111] text-white"><BadgeCheck className="size-3.5" /></span>{x}</li>)}
          </ul>
        </div>
        <div className="relative text-[12px] font-medium text-[var(--ink-3)]">Aiwan-e-Tijarat, GT Road, Gujranwala · 055-3256701</div>
      </div>
      <div className="grid place-items-center bg-[var(--workspace)] p-6">
        <Card className="w-full max-w-[400px] p-7">
          <div className="mb-6 flex items-center gap-3 lg:hidden"><Crest /><span className="font-semibold">GCCI Member Portal</span></div>
          <h1 className="font-[family-name:var(--font-display)] text-[22px] font-bold">Sign in</h1>
          <p className="mt-1 text-[13px] text-[var(--ink-3)]">{step === 'mobile' ? 'Use the mobile number registered with the chamber.' : `We sent a 6-digit code to ${phone}.`}</p>
          <div className="mt-6 space-y-4">
            {step === 'mobile' ? (
              <>
                <Field label="Mobile number"><Input value={phone} onChange={(e) => setPhone(e.target.value)} /></Field>
                <Button variant="primary" className="w-full" icon={<Smartphone className="size-4" />} onClick={() => setStep('otp')}>Send code</Button>
              </>
            ) : (
              <>
                <Field label="One-time code" hint="Demo code: 123456"><Input autoFocus inputMode="numeric" maxLength={6} value={otp} onChange={(e) => setOtp(e.target.value.replace(/\D/g, ''))} className="text-center font-mono text-[18px] tracking-[0.4em]" /></Field>
                <Button variant="primary" className="w-full" disabled={otp !== '123456'} onClick={onLogin}>Verify & continue</Button>
                <button className="w-full cursor-pointer text-[12.5px] text-[var(--brand)]" onClick={() => setOtp('123456')}>Fill demo code</button>
              </>
            )}
          </div>
          <Link href="/" className="mt-6 flex items-center justify-center gap-1.5 text-[12px] text-[var(--ink-3)] hover:text-[var(--ink)]"><ArrowLeft className="size-3.5" />Back to staff ERP</Link>
        </Card>
      </div>
    </div>
  );
}

function PortalHome({ memberId, onLogout }: { memberId: string; onLogout: () => void }) {
  const { state, update, toast } = useDemo();
  const m = state.members.find((x) => x.id === memberId)!;
  const rep = repOf(m);
  const due = memberDue(state, m.id);
  const open = state.invoices.filter((i) => i.memberId === m.id && (i.status === 'Unpaid' || i.status === 'Partially paid'));
  const receipts = state.receipts.filter((r) => r.memberId === m.id).slice(0, 5);
  const requests = state.services.filter((s) => s.memberId === m.id);
  const [pay, setPay] = useState<string | null>(null);
  const [cert, setCert] = useState(false);
  const [apply, setApply] = useState(false);
  const cnicDays = daysBetween(rep.cnicExpiry);
  const photo = m.photos.find((p) => p.status === 'Current') ?? m.photos[0];

  return (
    <>
      <header className="sticky top-0 z-30 border-b border-[var(--line)] bg-white/90 backdrop-blur">
        <div className="mx-auto flex h-16 max-w-[1100px] items-center gap-3 px-5">
          <Crest />
          <div className="min-w-0 flex-1"><div className="truncate text-[14px] font-semibold">{m.firm}</div><div className="text-[11.5px] text-[var(--ink-3)]">{m.no} · {m.cls} member</div></div>
          <button className="relative grid size-9 cursor-pointer place-items-center rounded-xl border border-[var(--line)]" aria-label="Notifications" onClick={() => toast('Renewal reminder', 'Your 2026-27 renewal is due by 31 March', 'info')}><Bell className="size-4" /><span className="absolute -top-1 -right-1 size-2.5 rounded-full bg-[var(--critical)]" /></button>
          <Button size="sm" variant="ghost" icon={<LogOut className="size-3.5" />} onClick={onLogout}>Sign out</Button>
        </div>
      </header>
      <main className="mx-auto max-w-[1100px] space-y-5 px-5 py-6">
        <div>
          <h1 className="font-[family-name:var(--font-display)] text-[24px] font-bold">Welcome, {rep.name.split(' ')[0]}</h1>
          <p className="text-[13px] text-[var(--ink-3)]">Everything about your membership in one place.</p>
        </div>
        {cnicDays < 60 && <Notice tone={cnicDays < 0 ? 'critical' : 'warning'} title={cnicDays < 0 ? 'Your CNIC on record has expired' : `Your CNIC expires in ${cnicDays} days`} action={<Button size="sm" icon={<Upload className="size-3.5" />} onClick={() => { update((d) => { const x = d.members.find((y) => y.id === m.id)!; x.documents.unshift({ id: `doc-${Date.now()}`, type: 'CNIC — authorized representative', year: 2026, uploaded: nowIso(), uploadedBy: 'Member (portal)', source: 'Portal', status: 'Pending review', expiry: '2036-05-01T00:00:00.000Z' }); }); toast('CNIC uploaded', 'The membership desk will review it within one working day', 'good'); }}>Upload new CNIC</Button>}>Services and voting need a valid CNIC.</Notice>}

        <div className="grid gap-4 md:grid-cols-3">
          <Card className={cn('p-5 md:col-span-2', due > 0 && 'ring-2 ring-[var(--warning)]/40')}>
            <div className="flex items-start justify-between">
              <div>
                <div className="text-[12.5px] text-[var(--ink-3)]">Amount due</div>
                <div className={cn('font-[family-name:var(--font-display)] text-[30px] font-bold tnum', due > 0 ? 'text-[var(--ink)]' : 'text-[var(--good-ink)]')}>{pkr(due)}</div>
                <div className="mt-1 text-[12.5px] text-[var(--ink-3)]">{due > 0 ? `${open.length} invoice${open.length > 1 ? 's' : ''} open` : 'You are all paid up. Thank you!'}</div>
              </div>
              <StatusPill status={m.status} />
            </div>
            {open.map((i) => (
              <div key={i.id} className="mt-4 flex flex-wrap items-center gap-3 rounded-xl border border-[var(--line)] p-3">
                <div className="min-w-0 flex-1"><div className="text-[13px] font-medium">{i.description}</div><div className="text-[12px] text-[var(--ink-3)]">1Bill ID <span className="font-mono">{i.billRef}</span> · due {date(i.due)}</div></div>
                <span className="font-semibold tnum">{pkr(i.amount - i.paid)}</span>
                <Button variant="primary" size="sm" icon={<Receipt className="size-3.5" />} onClick={() => setPay(i.id)}>Pay now</Button>
              </div>
            ))}
          </Card>
          <Card className="p-5">
            <div className="flex items-center justify-between"><span className="text-[13px] font-semibold">Membership card</span><IdCard className="size-4 text-[var(--ink-3)]" /></div>
            <div className="mt-3 rounded-xl bg-gradient-to-br from-[#1c1c1e] to-[#000] p-4 text-white">
              <div className="flex items-center gap-2"><Emblem className="size-6 rounded-full bg-white p-px" /><span className="text-[9.5px] font-bold tracking-[0.14em] uppercase opacity-85">Gujranwala Chamber of Commerce & Industry</span></div>
              <div className="mt-2 flex gap-3"><Portrait name={rep.name} hue={photo?.hue ?? 150} size={40} className="border-white/30" /><div className="min-w-0 text-[12px]"><div className="truncate font-semibold">{rep.name}</div><div className="font-mono text-[11px] opacity-90">{m.no}</div><div className="opacity-80">Valid till {date(m.expiry)}</div></div><div className="ml-auto rounded bg-white p-1"><QrCode value={m.no} size={38} /></div></div>
            </div>
            <div className="mt-3 grid grid-cols-2 gap-2">
              <Button size="sm" icon={<Download className="size-3.5" />} disabled={m.status !== 'Active'} onClick={() => setCert(true)}>Certificate</Button>
              <Button size="sm" icon={<Download className="size-3.5" />} disabled={m.status !== 'Active'} onClick={() => toast('ID card downloaded', 'PDF with QR', 'good')}>ID card</Button>
            </div>
            {m.status !== 'Active' && <p className="mt-2 text-[11.5px] text-[var(--ink-3)]">Downloads unlock after renewal payment.</p>}
          </Card>
        </div>

        <div className="grid gap-4 md:grid-cols-3">
          <Card className="p-5 md:col-span-2">
            <div className="mb-3 flex items-center justify-between"><span className="text-[14px] font-semibold">My requests</span><Button size="sm" variant="primary" icon={<Plane className="size-3.5" />} onClick={() => setApply(true)}>Apply for a service</Button></div>
            {requests.length === 0 && <p className="py-6 text-center text-[13px] text-[var(--ink-3)]">No requests yet.</p>}
            <div className="divide-y divide-[#f0f0ee]">
              {requests.map((r) => (
                <div key={r.id} className="flex items-center gap-3 py-2.5 text-[13px]"><FileText className="size-4 text-[var(--ink-3)]" /><div className="min-w-0 flex-1"><div className="font-medium">{r.type}</div><div className="text-[12px] text-[var(--ink-3)]">{r.no} · {date(r.submitted)}{r.serial ? ` · ${r.serial}` : ''}</div></div><StatusPill status={r.status} />{r.status === 'Issued' && <Button size="sm" variant="ghost" icon={<Download className="size-3.5" />} onClick={() => toast('Letter downloaded', `${r.serial} · verifiable by QR`, 'good')}>PDF</Button>}</div>
              ))}
            </div>
          </Card>
          <Card className="p-5">
            <div className="mb-3 text-[14px] font-semibold">Recent payments</div>
            {receipts.length === 0 && <p className="text-[12.5px] text-[var(--ink-3)]">No payments yet.</p>}
            {receipts.map((r) => <div key={r.id} className="flex items-center justify-between border-b border-[#f0f0ee] py-2 text-[12.5px] last:border-0"><div><div className="font-medium">{pkr(r.amount)}</div><div className="text-[11.5px] text-[var(--ink-3)]">{r.channel} · {date(r.date)}</div></div><button className="cursor-pointer text-[12px] text-[var(--brand)]" onClick={() => toast('Receipt downloaded', r.no, 'good')}>Receipt</button></div>)}
          </Card>
        </div>

        <div className="grid gap-4 md:grid-cols-3">
          <Card className="p-5">
            <div className="mb-2 flex items-center gap-2 text-[14px] font-semibold"><Users className="size-4" />Committees</div>
            <p className="text-[12.5px] text-[var(--ink-3)]">{m.committees.length ? m.committees.join(', ') : 'You are not on a committee this term.'}</p>
            <Button size="sm" className="mt-3" onClick={() => { update((d) => { d.records.committeeApps.unshift({ id: `ca-${Date.now()}`, member: m.firm, memberId: m.id, committee: 'Standing Committee on Exports', type: 'Standing', preference: 1, applied: nowIso(), status: 'Pending', position: '' }); }); toast('Application submitted', 'Standing Committee on Exports · decision by the President', 'good'); }}>Apply for a committee</Button>
          </Card>
          <Card className="p-5 md:col-span-2">
            <div className="mb-2 flex items-center gap-2 text-[14px] font-semibold"><ShieldCheck className="size-4" />My record with the chamber</div>
            <ol className="space-y-2">{m.history.filter((h) => !h.internal).slice().sort((a, b) => b.date.localeCompare(a.date)).slice(0, 6).map((h) => <li key={h.id} className="flex gap-3 text-[12.5px]"><span className="w-24 shrink-0 text-[var(--ink-3)]">{date(h.date)}</span><span>{h.text}</span></li>)}</ol>
          </Card>
        </div>
      </main>
      {pay && <PaymentDialog invoiceId={pay} portal channels={['1Bill', 'Card', 'JazzCash', 'Easypaisa']} onClose={() => setPay(null)} />}
      {cert && <Modal open onClose={() => setCert(false)} width={860} title="Your membership certificate" footer={<Button variant="primary" icon={<Download className="size-4" />} onClick={() => { toast('Certificate downloaded', 'PDF with QR verification', 'good'); setCert(false); }}>Download PDF</Button>}><MembershipCertificate member={m} /></Modal>}
      {apply && <ApplyService memberId={m.id} onClose={() => setApply(false)} />}
    </>
  );
}

function ApplyService({ memberId, onClose }: { memberId: string; onClose: () => void }) {
  const { state, update, toast } = useDemo();
  const m = state.members.find((x) => x.id === memberId)!;
  const [type, setType] = useState('Visa recommendation letter');
  const [country, setCountry] = useState('United Arab Emirates');
  const [detail, setDetail] = useState('Meetings with distributors at Dubai trade week');
  const due = memberDue(state, memberId);
  const blocked = due > 0 || m.status !== 'Active';
  return (
    <Modal open onClose={onClose} title="Apply for a service" subtitle="The fee invoice comes with a 1Bill reference"
      footer={<><Button onClick={onClose}>Cancel</Button><Button variant="primary" disabled={blocked} onClick={() => {
        const no = `SR-2026-${String(state.services.length + 700).padStart(5, '0')}`;
        update((d) => { d.services.unshift({ id: `sv-${Date.now()}`, no, type: type as never, memberId, detail, country, travellers: [repOf(m).name], fee: type.startsWith('Visa') ? 2000 : 1000, submitted: nowIso(), status: 'Submitted', checks: [{ label: 'Membership dues clear', ok: true }, { label: 'Membership active', ok: true }, { label: 'Representative CNIC valid', ok: daysBetween(repOf(m).cnicExpiry) >= 0 }, { label: 'Fee paid', ok: false }], trail: [{ at: nowIso(), by: `${repOf(m).name} (Member portal)`, text: 'Submitted online' }] }); });
        toast('Request submitted', `${no} · you will get an SMS at each step`, 'good');
        onClose();
      }}>Submit request</Button></>}>
      {blocked && <div className="mb-4"><Notice tone="critical" title="Please clear your dues first">Services are available to members whose dues are paid. Pay from the dashboard — it takes a minute.</Notice></div>}
      <div className="space-y-4">
        <Field label="Service"><Select value={type} onChange={(e) => setType(e.target.value)} options={['Visa recommendation letter', 'Membership verification letter', 'Recommendation letter']} /></Field>
        <Field label="Country"><Input value={country} onChange={(e) => setCountry(e.target.value)} /></Field>
        <Field label="Purpose"><Textarea value={detail} onChange={(e) => setDetail(e.target.value)} /></Field>
      </div>
    </Modal>
  );
}
