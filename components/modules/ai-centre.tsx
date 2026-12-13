'use client';

import React, { useMemo, useState } from 'react';
import Link from 'next/link';
import {
  ArrowRight, Banknote, Bot, Check, CheckCircle2, ClipboardList, ExternalLink, FileText, Gauge, Inbox, Languages, LayoutList, Lock, Mail, Megaphone,
  MessageSquareWarning, Mic, Power, Scale, ScanLine, ShieldCheck, Sparkles, UserCheck, Users,
} from 'lucide-react';
import { Button, Card, Drawer, Notice, PageHeader, StatusPill, Textarea } from '@/components/ui';
import { useDemo } from '@/lib/store';
import { memberDue } from '@/lib/actions';
import { cn, date, nowIso, pkr } from '@/lib/format';
import { SECTORS } from '@/lib/seed';
import { AssistantModule } from './ops';

/* ================================================================== */
/* Workflow catalogue                                                  */
/* ================================================================== */
type WfKey = 'inward' | 'bank' | 'minutes' | 'letter' | 'quotes' | 'complaints' | 'briefing' | 'opportunity';
interface Wf { key: WfKey; title: string; who: string; icon: React.ComponentType<{ className?: string }>; before: string; after: string; saves: string }
const WORKFLOWS: Wf[] = [
  { key: 'opportunity', title: 'Publish a trade opportunity', who: 'Trade Promotion', icon: Megaphone, before: 'An SRO or buyer enquiry is photocopied and posted on the notice board; most members never see it.', after: 'Paste it once — AI writes a 3-line summary in English and Roman Urdu, picks the affected trades, and it reaches only those members’ portals.', saves: '2 hrs per notice' },
  { key: 'inward', title: 'Inward letter auto-entry', who: 'Record Room', icon: Inbox, before: 'The clerk types sender, subject and date into the diary register by hand, then walks the letter to an officer.', after: 'Scan the letter — AI fills the diary entry, suggests the officer and a reply deadline. The clerk checks and saves.', saves: '6 min per letter' },
  { key: 'bank', title: 'Bank reconciliation', who: 'Accounts', icon: Banknote, before: 'An accountant ticks bank statement lines against receipts by eye at month end.', after: 'AI reads the statement narration and proposes a match for every line. The accountant accepts or corrects each one.', saves: '2 days per month' },
  { key: 'minutes', title: 'Meeting minutes', who: 'Secretary General’s office', icon: Mic, before: 'Minutes are written from memory days later; decisions and owners get lost.', after: 'From the meeting recording, AI drafts minutes, decisions and action items with owners. The Secretary edits and approves.', saves: '3 hrs per meeting' },
  { key: 'letter', title: 'Letter drafting', who: 'Correspondence', icon: Mail, before: 'Each letter to SNGPL, FBR or a ministry is typed from scratch.', after: 'Pick the purpose and the facts — AI drafts in GCCI’s letter format, the officer edits, and it enters the normal approval chain.', saves: '40 min per letter' },
  { key: 'quotes', title: 'Quotation comparison', who: 'Purchase Committee', icon: Scale, before: 'Three vendor quotes are compared by hand; missing taxes and delivery terms are often missed.', after: 'Upload the quotes — AI builds the comparison table and flags gaps. The committee decides.', saves: '1 hr per purchase' },
  { key: 'complaints', title: 'Complaint sorting', who: 'Complaints desk', icon: MessageSquareWarning, before: 'Complaints arrive by phone, letter and WhatsApp and wait for someone to read and route them.', after: 'AI reads each complaint, sets category, desk and urgency. Staff confirm with one click.', saves: '1 day faster reply' },
  { key: 'briefing', title: 'President’s monthly briefing', who: 'Office bearers', icon: ClipboardList, before: 'Staff spend two days collecting numbers from each section for the monthly EC meeting.', after: 'AI writes a one-page briefing from live ERP numbers, every figure linked to its report.', saves: '2 days per month' },
];

/* ================================================================== */
/* Module                                                              */
/* ================================================================== */
export function AiCentreModule() {
  const [tab, setTab] = useState<'workflows' | 'ask' | 'guard'>('workflows');
  const [open, setOpen] = useState<WfKey | null>(null);
  const [off, setOff] = useState<WfKey[]>([]);
  const [runs, setRuns] = useState<{ at: string; wf: string; what: string; by: string }[]>([
    { at: '2026-12-12T05:40:00.000Z', wf: 'Inward letter auto-entry', what: 'GCCI/IN/2026/000470 — letter from RTO Gujranwala', by: 'Rashid Mehmood' },
    { at: '2026-12-12T04:15:00.000Z', wf: 'Bank reconciliation', what: '11 lines matched, 1 corrected by staff', by: 'Nabeel Akram' },
    { at: '2026-12-11T10:05:00.000Z', wf: 'Complaint sorting', what: 'CMP-2026-0093 routed to Secretary General', by: 'Umer Farooq' },
  ]);
  const record = (wf: string, what: string, by = 'You') => setRuns((r) => [{ at: nowIso(), wf, what, by }, ...r]);
  const wf = WORKFLOWS.find((w) => w.key === open);

  return (
    <div>
      <PageHeader no={35} title="AI Centre" description="Where AI does the typing, reading and sorting for GCCI staff. Every workflow ends with a person approving — AI never changes a record on its own, only reads what the user’s role may see, and every use is logged."
        actions={<Link href="/member-portal" target="_blank"><Button icon={<ExternalLink className="size-4" />}>Member-side AI (portal)</Button></Link>} />

      <div className="mb-5 flex flex-wrap items-center gap-2">
        {([['workflows', 'Staff workflows', LayoutList], ['ask', 'Ask the ERP', Bot], ['guard', 'Guardrails & cost', ShieldCheck]] as const).map(([k, l, I]) => (
          <button key={k} onClick={() => setTab(k)} className={cn('inline-flex cursor-pointer items-center gap-2 rounded-xl px-3.5 py-2 text-[13px] font-semibold transition', tab === k ? 'bg-[#111] text-white' : 'border border-[var(--line)] bg-white text-[var(--ink-2)] hover:border-[#111]')}><I className="size-4" />{l}</button>
        ))}
        <span className="ml-auto hidden items-center gap-1.5 text-[12px] text-[var(--ink-3)] md:inline-flex"><Gauge className="size-4" />This month: PKR 1,640 of PKR 5,000 cap</span>
      </div>

      {tab === 'workflows' && (
        <>
          <div className="mb-5 grid gap-3 sm:grid-cols-3">
            {[['Staff hours saved / month', '≈ 160'], ['Runs this month', '1,284'], ['Approved by a person', '100%']].map(([l, v]) => <Card key={l} className="p-4"><div className="text-[12px] font-semibold text-[var(--ink-3)]">{l}</div><div className="font-[family-name:var(--font-display)] text-[24px] font-extrabold tracking-[-0.02em]">{v}</div></Card>)}
          </div>
          <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
            {WORKFLOWS.map((w) => { const disabled = off.includes(w.key); return (
              <button key={w.key} disabled={disabled} onClick={() => setOpen(w.key)} className={cn('group flex cursor-pointer flex-col rounded-2xl border border-[var(--line)] bg-white p-4 text-left shadow-[var(--shadow-card)] transition hover:-translate-y-0.5 hover:border-[#111] hover:shadow-[var(--shadow-hover)] disabled:cursor-not-allowed disabled:opacity-50', w.key === 'opportunity' && 'ring-2 ring-[var(--accent)]/20')}>
                <div className="flex items-center justify-between"><span className="grid size-10 place-items-center rounded-xl bg-[#f2f2f3] transition group-hover:bg-[#111] group-hover:text-white"><w.icon className="size-[18px]" /></span><span className="rounded-full bg-[var(--good-soft)] px-2 py-0.5 text-[11px] font-bold text-[var(--good-ink)]">saves {w.saves}</span></div>
                <div className="mt-3 text-[14.5px] font-bold">{w.title}</div>
                <div className="text-[11.5px] font-semibold text-[var(--ink-3)]">{w.who}</div>
                <p className="mt-2 text-[12.5px] leading-snug text-[var(--ink-2)]">{w.after}</p>
                <span className="mt-auto inline-flex items-center gap-1 pt-3 text-[12.5px] font-bold">{disabled ? 'Switched off' : 'Try it'}<ArrowRight className="size-3.5 transition group-hover:translate-x-0.5" /></span>
              </button>
            ); })}
          </div>
          <Card className="mt-5 p-5">
            <div className="mb-3 text-[14px] font-bold">Recent AI runs — each one approved by a named person</div>
            <ul className="divide-y divide-[var(--line)]">{runs.slice(0, 6).map((r, i) => <li key={i} className="flex flex-wrap items-center gap-3 py-2.5 text-[13px]"><Sparkles className="size-4 text-[var(--accent)]" /><span className="font-semibold">{r.wf}</span><span className="min-w-0 flex-1 truncate text-[var(--ink-3)]">{r.what}</span><span className="inline-flex items-center gap-1 text-[12px] text-[var(--ink-2)]"><UserCheck className="size-3.5" />{r.by}</span><span className="text-[12px] text-[var(--ink-3)]">{date(r.at)}</span></li>)}</ul>
          </Card>
        </>
      )}
      {tab === 'ask' && <AssistantModule embedded />}
      {tab === 'guard' && <Guardrails off={off} setOff={setOff} />}

      {wf && (
        <Drawer open onClose={() => setOpen(null)} width={640} title={wf.title} subtitle={wf.who} badge={<span className="rounded-full bg-[var(--good-soft)] px-2 py-0.5 text-[11px] font-bold text-[var(--good-ink)]">saves {wf.saves}</span>}>
          <div className="mb-5 grid gap-2 sm:grid-cols-2">
            <div className="rounded-xl bg-[var(--surface-2)] p-3 ring-1 ring-[var(--line)]"><div className="text-[10.5px] font-bold tracking-[0.08em] text-[var(--ink-3)] uppercase">Today</div><p className="mt-1 text-[12.5px] leading-snug text-[var(--ink-2)]">{wf.before}</p></div>
            <div className="rounded-xl bg-[#0b0b0c] p-3 text-white"><div className="text-[10.5px] font-bold tracking-[0.08em] text-[#ff8a8c] uppercase">With AI</div><p className="mt-1 text-[12.5px] leading-snug text-white/80">{wf.after}</p></div>
          </div>
          {wf.key === 'opportunity' && <OpportunityWf done={(w) => { record(wf.title, w); }} />}
          {wf.key === 'inward' && <InwardWf done={(w) => record(wf.title, w)} />}
          {wf.key === 'bank' && <BankWf done={(w) => record(wf.title, w)} />}
          {wf.key === 'minutes' && <MinutesWf done={(w) => record(wf.title, w)} />}
          {wf.key === 'letter' && <LetterWf done={(w) => record(wf.title, w)} />}
          {wf.key === 'quotes' && <QuotesWf done={(w) => record(wf.title, w)} />}
          {wf.key === 'complaints' && <ComplaintsWf done={(w) => record(wf.title, w)} />}
          {wf.key === 'briefing' && <BriefingWf />}
        </Drawer>
      )}
    </div>
  );
}

/* ================================================================== */
/* Shared pieces                                                       */
/* ================================================================== */
function Thinking({ text }: { text: string }) {
  return <div className="flex items-center gap-2.5 rounded-xl bg-[var(--surface-2)] p-4 text-[13px] font-semibold text-[var(--ink-2)] ring-1 ring-[var(--line)]"><span className="size-4 animate-spin rounded-full border-2 border-[var(--line-strong)] border-t-[var(--accent)]" />{text}</div>;
}
function AiHead({ children }: { children: React.ReactNode }) {
  return <div className="mb-2 flex items-center gap-1.5 text-[11px] font-bold tracking-[0.08em] text-[var(--accent)] uppercase"><Sparkles className="size-3.5" />{children}</div>;
}
function Approved({ title, children, link }: { title: string; children?: React.ReactNode; link?: { href: string; label: string } }) {
  return (
    <div className="anim-pop rounded-2xl bg-[var(--good-soft)] p-4 ring-1 ring-[var(--good)]/25">
      <div className="flex items-center gap-2 text-[14px] font-bold text-[var(--good-ink)]"><CheckCircle2 className="size-5" />{title}</div>
      {children && <div className="mt-1.5 text-[12.5px] text-[var(--good-ink)]">{children}</div>}
      {link && <Link href={link.href} className="mt-3 inline-flex items-center gap-1 text-[12.5px] font-bold text-[var(--good-ink)] underline underline-offset-2">{link.label}<ArrowRight className="size-3.5" /></Link>}
    </div>
  );
}
function useRun(ms = 1400) {
  const [phase, setPhase] = useState<'idle' | 'busy' | 'ready' | 'done'>('idle');
  const run = () => { setPhase('busy'); setTimeout(() => setPhase('ready'), ms); };
  return { phase, run, finish: () => setPhase('done') };
}
const Field2 = ({ k, v, edit }: { k: string; v: React.ReactNode; edit?: boolean }) => (
  <div className="flex items-start justify-between gap-3 border-b border-[var(--line)] py-2 text-[13px] last:border-0"><span className="shrink-0 text-[var(--ink-3)]">{k}</span><span className="text-right font-semibold">{v}{edit && <span className="ml-1.5 inline-flex items-center gap-0.5 rounded bg-[var(--accent-soft)] px-1 text-[10px] font-bold text-[var(--accent-ink)]"><Sparkles className="size-2.5" />AI</span>}</span></div>
);

/* ================================================================== */
/* 1. Opportunity publishing                                           */
/* ================================================================== */
const SAMPLE_SRO = `GOVERNMENT OF PAKISTAN — REVENUE DIVISION (FEDERAL BOARD OF REVENUE)
Notification S.R.O. 1911(I)/2026, Islamabad, 10 December 2026
In exercise of the powers conferred by section 19 of the Sales Tax Act, 1990, the Federal Board is pleased to direct that the rate of sales tax on locally manufactured electric fans and electric motors of energy efficiency class A and above shall be reduced from 18% to 15% with effect from 1 January 2027, subject to registration of the product model with the Pakistan Energy Efficiency and Conservation Authority (PEECA) and display of the PEECA label at the point of sale. Manufacturers shall submit the list of registered models to the concerned RTO by 31 December 2026.`;

function OpportunityWf({ done }: { done: (what: string) => void }) {
  const { state, update, toast } = useDemo();
  const [text, setText] = useState(SAMPLE_SRO);
  const { phase, run, finish } = useRun(1700);
  const [ur, setUr] = useState(false);
  const sectors = ['Electric fans', 'Electric motors'];
  const reach = state.members.filter((m) => sectors.includes(m.sector) && (m.status === 'Active' || m.status === 'Due for renewal')).length;
  const out = {
    title: 'Sales tax on efficient fans and motors cut to 15% from 1 January',
    summaryEn: 'From 1 Jan 2027, sales tax on Class-A efficient fans and motors drops from 18% to 15%. Register your models with PEECA and send the list to your RTO by 31 December.',
    summaryUr: '1 January 2027 se Class-A fans aur motors par sales tax 18% se 15% ho jayega. Apne models PEECA ke saath register karwain aur list 31 December tak RTO ko bhejein.',
  };
  function publish() {
    update((d) => { d.records.opportunities = [{ id: `op-${Date.now()}`, kind: 'SRO', title: out.title, source: 'FBR S.R.O. 1911(I)/2026', date: nowIso(), sectors, deadline: '2026-12-31T00:00:00.000Z', status: 'Published', reach, summaryEn: out.summaryEn, summaryUr: out.summaryUr, detail: text.slice(0, 600) }, ...(d.records.opportunities ?? [])]; });
    toast('Published to members’ portals', `${reach} fan and motor makers notified · no SMS cost`, 'good');
    done(`SRO 1911(I)/2026 sent to ${reach} member firms`); finish();
  }
  return (
    <div className="space-y-4">
      <div><div className="mb-1.5 text-[12.5px] font-bold">Paste the SRO, circular or buyer enquiry</div><Textarea value={text} onChange={(e) => setText(e.target.value)} className="min-h-40 font-mono text-[12px]" /></div>
      {phase === 'idle' && <Button variant="primary" onClick={run} icon={<Sparkles className="size-4" />}>Summarise and match members</Button>}
      {phase === 'busy' && <Thinking text="Reading the notification and matching trades…" />}
      {(phase === 'ready' || phase === 'done') && (
        <div className="anim-fade space-y-3">
          <div className="rounded-2xl border border-[var(--line)] p-4">
            <AiHead>Draft for members</AiHead>
            <div className="text-[15px] font-bold">{out.title}</div>
            <div className="mt-2 flex items-start justify-between gap-2 rounded-xl bg-[var(--surface-2)] p-3 ring-1 ring-[var(--line)]"><p className="text-[13px] leading-relaxed text-[var(--ink-2)]">{ur ? out.summaryUr : out.summaryEn}</p><button onClick={() => setUr(!ur)} className="inline-flex shrink-0 cursor-pointer items-center gap-1 rounded-md px-1.5 py-0.5 text-[11.5px] font-bold hover:bg-white"><Languages className="size-3.5" />{ur ? 'English' : 'Roman Urdu'}</button></div>
            <div className="mt-3 grid gap-3 sm:grid-cols-3">
              <div><div className="text-[11.5px] text-[var(--ink-3)]">Trades affected</div><div className="mt-1 flex flex-wrap gap-1">{sectors.map((s) => <span key={s} className="rounded-full bg-[#111] px-2 py-0.5 text-[11px] font-bold text-white">{s}</span>)}</div></div>
              <div><div className="text-[11.5px] text-[var(--ink-3)]">Members who receive it</div><div className="text-[18px] font-extrabold">{reach} firms</div></div>
              <div><div className="text-[11.5px] text-[var(--ink-3)]">Action deadline</div><div className="text-[14px] font-bold">31 Dec 2026</div></div>
            </div>
            <div className="mt-3 text-[11.5px] text-[var(--ink-3)]">Not matched: {SECTORS.filter((s) => !sectors.includes(s)).slice(0, 5).join(', ')}… — they won’t be disturbed.</div>
          </div>
          {phase === 'ready' ? <div className="flex gap-2"><Button variant="accent" onClick={publish} icon={<Megaphone className="size-4" />}>Approve and publish</Button><Button onClick={run}>Redo</Button></div>
            : <Approved title="Published" link={{ href: '/member-portal#opportunities', label: 'See it as a member in the portal' }}>Appears in “For your trade” and the inbox of {reach} firms. Cost: portal + phone notification, PKR 0.</Approved>}
        </div>
      )}
    </div>
  );
}

/* ================================================================== */
/* 2. Inward letter                                                    */
/* ================================================================== */
function InwardWf({ done }: { done: (w: string) => void }) {
  const { state, update, toast } = useDemo();
  const { phase, run, finish } = useRun(1800);
  const [no, setNo] = useState('');
  const f = { from: 'Regional Tax Office, Gujranwala', subject: 'Withholding tax data of member firms for tax year 2026', date: '09 Dec 2026', ref: 'RTO/GRW/WHT/2026/1184', mode: 'Post' as const, pages: 3, markedTo: 'Taxation Committee', due: '2026-12-20T00:00:00.000Z' };
  function save() {
    const diaryNo = `GCCI/IN/2026/${String(457 + state.inward.length + 20).padStart(6, '0')}`;
    update((d) => { d.inward.unshift({ id: `in-ai-${Date.now()}`, diaryNo, received: nowIso(), from: f.from, subject: f.subject, mode: f.mode, pages: f.pages, markedTo: f.markedTo, due: f.due, status: 'Marked' }); });
    setNo(diaryNo); toast('Diary entry saved', `${diaryNo} · marked to ${f.markedTo}`, 'good'); done(`${diaryNo} — ${f.from}`); finish();
  }
  return (
    <div className="space-y-4">
      <div className="relative overflow-hidden rounded-2xl bg-white p-5 shadow-[var(--shadow-card)] ring-1 ring-[var(--line)]">
        <div className="text-center text-[11px] font-bold tracking-wide">GOVERNMENT OF PAKISTAN · FEDERAL BOARD OF REVENUE</div>
        <div className="text-center text-[10.5px] text-[var(--ink-3)]">Regional Tax Office, Gujranwala</div>
        <div className="mt-3 flex justify-between text-[10.5px]"><span>No. {f.ref}</span><span>Dated: {f.date}</span></div>
        <div className="mt-2 text-[10.5px]">The Secretary General, Gujranwala Chamber of Commerce & Industry</div>
        <div className="mt-2 text-[11px] font-bold underline">Subject: {f.subject.toUpperCase()}</div>
        <div className="mt-2 space-y-1.5">{[96, 88, 92, 70].map((w, i) => <div key={i} className="h-1.5 rounded bg-[#111]/12" style={{ width: `${w}%` }} />)}</div>
        {phase === 'busy' && <span className="scan-line absolute inset-x-0 h-0.5 bg-[var(--accent)] shadow-[0_0_14px_3px_rgb(232_40_43/55%)]" />}
      </div>
      {phase === 'idle' && <Button variant="primary" onClick={run} icon={<ScanLine className="size-4" />}>Scan and read</Button>}
      {phase === 'busy' && <Thinking text="Reading the letter…" />}
      {(phase === 'ready' || phase === 'done') && (
        <div className="anim-fade rounded-2xl border border-[var(--line)] p-4">
          <AiHead>Diary entry filled by AI</AiHead>
          <Field2 k="From" v={f.from} edit /><Field2 k="Their reference" v={f.ref} edit /><Field2 k="Subject" v={f.subject} edit /><Field2 k="Letter date" v={f.date} edit /><Field2 k="Pages · mode" v={`${f.pages} · ${f.mode}`} edit />
          <Field2 k="Suggested officer" v={<>{f.markedTo} <span className="font-normal text-[var(--ink-3)]">— FBR letters went there 14 of last 15 times</span></>} edit />
          <Field2 k="Reply needed by" v="20 Dec 2026 (letter asks within 10 days)" edit />
        </div>
      )}
      {phase === 'ready' && <Button variant="primary" onClick={save} icon={<Check className="size-4" />}>Check and save to diary</Button>}
      {phase === 'done' && <Approved title={`Saved as ${no}`} link={{ href: '/correspondence', label: 'Open correspondence (inward diary)' }}>Marked to {f.markedTo}; a reminder is set for 20 Dec.</Approved>}
    </div>
  );
}

/* ================================================================== */
/* 3. Bank reconciliation                                              */
/* ================================================================== */
function BankWf({ done }: { done: (w: string) => void }) {
  const { state, update, toast } = useDemo();
  const { phase, run, finish } = useRun(1500);
  const lines = state.bankLines.filter((b) => b.status === 'Unmatched' || b.status === 'Suggested');
  const guess = (n: string, amt: number) => {
    if (/1BILL|GCCI\/[CA]\//.test(n)) return { match: 'Oldest open renewal invoice of that member', why: 'Membership no. in narration', conf: 97 };
    if (/GATEWAY/.test(n)) return { match: 'Card payments batch, fee booked to bank charges', why: 'Gateway settlement file', conf: 95 };
    if (amt === 7000) return { match: 'Visa letter fee — Zahid Iqbal (SR-2026-00731)', why: 'Amount + depositor name + CNIC digits', conf: 82 };
    if (amt < 0) return { match: '5-04-002 Bank charges', why: 'Recurring pattern', conf: 90 };
    return { match: 'Open invoice with same amount', why: 'Amount and date', conf: 70 };
  };
  const [picked, setPicked] = useState<string[]>([]);
  const [shown] = useState(lines);
  function accept() {
    update((d) => { d.bankLines.forEach((b) => { const s = shown.find((x) => x.id === b.id); if (s && picked.includes(b.id)) { b.status = 'Matched'; b.match = guess(s.narration, s.amount).match; b.rule = `AI suggestion accepted by staff`; } }); });
    toast('Matches posted', `${picked.length} bank lines reconciled`, 'good'); done(`${picked.length} bank lines matched`); finish();
  }
  return (
    <div className="space-y-4">
      {phase === 'idle' && <><p className="text-[13px] text-[var(--ink-2)]">{shown.length} bank lines are waiting for a match.</p><Button variant="primary" onClick={() => { run(); setPicked(shown.map((s) => s.id)); }} icon={<Sparkles className="size-4" />}>Suggest matches</Button></>}
      {phase === 'busy' && <Thinking text="Reading statement narrations against invoices and receipts…" />}
      {(phase === 'ready' || phase === 'done') && (
        <div className="anim-fade overflow-hidden rounded-2xl border border-[var(--line)]">
          {shown.map((b) => { const g = guess(b.narration, b.amount); const on = picked.includes(b.id); return (
            <label key={b.id} className="flex cursor-pointer gap-3 border-b border-[var(--line)] p-3.5 last:border-0 hover:bg-[var(--surface-2)]">
              <input type="checkbox" checked={on} disabled={phase === 'done'} onChange={() => setPicked((p) => (on ? p.filter((x) => x !== b.id) : [...p, b.id]))} className="mt-1 size-4 accent-[#111]" />
              <div className="min-w-0 flex-1">
                <div className="flex justify-between gap-2"><span className="truncate font-mono text-[12px]">{b.narration}</span><span className="text-[13px] font-bold tnum">{pkr(b.amount)}</span></div>
                <div className="mt-1 flex flex-wrap items-center gap-2 text-[12.5px]"><ArrowRight className="size-3.5 text-[var(--accent)]" /><span className="font-semibold">{g.match}</span><span className="text-[var(--ink-3)]">· {g.why}</span><span className={cn('ml-auto rounded-full px-2 py-0.5 text-[10.5px] font-bold', g.conf >= 90 ? 'bg-[var(--good-soft)] text-[var(--good-ink)]' : 'bg-[var(--warning-soft)] text-[var(--warning-ink)]')}>{g.conf}% sure</span></div>
              </div>
            </label>
          ); })}
        </div>
      )}
      {phase === 'ready' && <><Notice tone="info" title="Low-confidence lines are for a person to check">Untick anything that looks wrong — it stays unmatched for manual work.</Notice><Button variant="primary" onClick={accept} disabled={!picked.length}>Accept {picked.length} matches</Button></>}
      {phase === 'done' && <Approved title="Reconciled" link={{ href: '/accounts', label: 'Open accounts (bank reconciliation tab)' }}>Each match is posted with the accepting officer’s name in the audit log.</Approved>}
    </div>
  );
}

/* ================================================================== */
/* 4. Meeting minutes                                                  */
/* ================================================================== */
const TRANSCRIPT = [
  ['President', 'Gas pressure complaints barh gayi hain, SNGPL ke GM se meeting chahiye is hafte.'],
  ['Secretary General', 'I will write to SNGPL today and request a meeting on Thursday.'],
  ['VP', 'Expo 2027 ke stalls 60% book ho chuke hain. Remaining ke liye Lahore aur Sialkot chambers ko invite karein.'],
  ['Treasurer', 'Biometric scanners ki teen quotations aa gayi hain, purchase committee dekh le.'],
  ['President', 'Theek hai, purchase committee next week report de.'],
];
function MinutesWf({ done }: { done: (w: string) => void }) {
  const { update, toast } = useDemo();
  const { phase, run, finish } = useRun(1900);
  const actions = [
    { title: 'Write to SNGPL GM requesting meeting on gas pressure (Thursday)', owner: 'Secretary General', due: 2 },
    { title: 'Invite Lahore and Sialkot chambers to book Expo 2027 stalls', owner: 'Events Desk', due: 7 },
    { title: 'Purchase committee report on biometric scanner quotations', owner: 'Admin Officer', due: 7 },
  ];
  function approve() {
    update((d) => { d.records.tasks = [...actions.map((a, i) => ({ id: `t-ai-${Date.now()}-${i}`, title: a.title, owner: a.owner, source: 'EC meeting 5/2026-27 (AI minutes)', due: new Date(Date.now() + a.due * 864e5).toISOString(), priority: i === 0 ? 'High' : 'Medium', status: 'Not started' })), ...(d.records.tasks ?? [])]; });
    toast('Minutes approved', '3 action items assigned with deadlines', 'good'); done('EC meeting 5/2026-27 — 3 decisions, 3 tasks'); finish();
  }
  return (
    <div className="space-y-4">
      <div className="rounded-2xl border border-[var(--line)] p-4">
        <div className="mb-2 flex items-center gap-2 text-[12.5px] font-bold"><Mic className="size-4" />Recording — EC meeting 5/2026-27 · 48 min · Urdu & English</div>
        <ul className="space-y-1.5">{TRANSCRIPT.map(([w, t], i) => <li key={i} className="text-[12.5px]"><span className="font-bold">{w}:</span> <span className="text-[var(--ink-2)]">{t}</span></li>)}</ul>
        <div className="mt-1 text-[11.5px] text-[var(--ink-3)]">… 46 more minutes</div>
      </div>
      {phase === 'idle' && <Button variant="primary" onClick={run} icon={<Sparkles className="size-4" />}>Draft minutes</Button>}
      {phase === 'busy' && <Thinking text="Transcribing and drafting minutes in English…" />}
      {(phase === 'ready' || phase === 'done') && (
        <div className="anim-fade rounded-2xl border border-[var(--line)] p-4">
          <AiHead>Draft minutes</AiHead>
          <div className="text-[13px] font-bold">Decisions</div>
          <ol className="mt-1 list-decimal space-y-1 pl-5 text-[13px] text-[var(--ink-2)]"><li>The chamber will seek an urgent meeting with SNGPL on falling gas pressure.</li><li>Remaining Expo 2027 stalls will be offered to Lahore and Sialkot chambers.</li><li>Purchase committee to evaluate the three biometric scanner quotations.</li></ol>
          <div className="mt-3 text-[13px] font-bold">Action items</div>
          <ul className="mt-1 divide-y divide-[var(--line)]">{actions.map((a) => <li key={a.title} className="flex items-center gap-2 py-2 text-[12.5px]"><Users className="size-3.5 text-[var(--ink-3)]" /><span className="flex-1">{a.title}</span><span className="font-semibold">{a.owner}</span><span className="text-[var(--ink-3)]">{a.due}d</span></li>)}</ul>
        </div>
      )}
      {phase === 'ready' && <Button variant="primary" onClick={approve} icon={<Check className="size-4" />}>Approve minutes and assign tasks</Button>}
      {phase === 'done' && <Approved title="Minutes approved, tasks assigned" link={{ href: '/tasks', label: 'Open tasks' }}>Each owner sees the task in the ERP with its deadline.</Approved>}
    </div>
  );
}

/* ================================================================== */
/* 5. Letter drafting                                                  */
/* ================================================================== */
function LetterWf({ done }: { done: (w: string) => void }) {
  const { state, update, toast, user } = useDemo();
  const { phase, run, finish } = useRun(1500);
  const complaints = (state.records.complaints ?? []).filter((c) => String(c.category).includes('gas')).length + 23;
  const [ref, setRef] = useState('');
  const body = `Dear Sir,\n\nThe Gujranwala Chamber of Commerce & Industry has received ${complaints} complaints from member industries in the last 30 days about low gas pressure in the G.T. Road, Small Industrial Estate and Sialkot Road areas. Several fan, steel and ceramics units report production losses of up to 40%.\n\nWe request a meeting with your office on Thursday, 17 December 2026, to agree a restoration schedule for industrial feeders, and an interim load-management plan that protects export orders.\n\nA list of affected units is enclosed.\n\nYours sincerely,\nSecretary General`;
  function save() {
    const r = `GCCI/LTR/2026/${String(420 + state.letters.length).padStart(4, '0')}`;
    update((d) => { d.letters.unshift({ id: `l-ai-${Date.now()}`, ref: r, subject: 'Low gas pressure in industrial areas of Gujranwala — request for meeting', addressee: 'General Manager, SNGPL Gujranwala Region', template: 'Representation to department', stage: 'Under review', drafter: `${user.name} (AI draft)`, approver: 'Secretary General', versions: [{ v: 1, at: nowIso(), by: 'AI draft, checked by ' + user.name, note: 'Drafted from complaint data' }], created: nowIso(), body }); });
    setRef(r); toast('Draft sent for approval', r, 'good'); done(`${r} to SNGPL`); finish();
  }
  return (
    <div className="space-y-4">
      <div className="grid gap-2 sm:grid-cols-3">{[['To', 'SNGPL, Gujranwala'], ['Purpose', 'Low gas pressure — meeting'], ['Facts from ERP', `${complaints} gas complaints, 30 days`]].map(([k, v]) => <div key={k} className="rounded-xl bg-[var(--surface-2)] p-3 ring-1 ring-[var(--line)]"><div className="text-[11px] text-[var(--ink-3)]">{k}</div><div className="text-[13px] font-bold">{v}</div></div>)}</div>
      {phase === 'idle' && <Button variant="primary" onClick={run} icon={<Sparkles className="size-4" />}>Draft the letter</Button>}
      {phase === 'busy' && <Thinking text="Drafting in GCCI’s letter format…" />}
      {(phase === 'ready' || phase === 'done') && <div className="anim-fade rounded-2xl border border-[var(--line)] p-5"><AiHead>Draft — edit freely</AiHead><div className="mb-2 text-[12.5px] font-bold">Subject: Low gas pressure in industrial areas of Gujranwala — request for meeting</div><pre className="font-sans text-[13px] leading-relaxed whitespace-pre-wrap text-[var(--ink-2)]">{body}</pre></div>}
      {phase === 'ready' && <Button variant="primary" onClick={save} icon={<FileText className="size-4" />}>Send to Secretary General for approval</Button>}
      {phase === 'done' && <Approved title={`Saved as ${ref}`} link={{ href: '/correspondence', label: 'Open correspondence' }}>It follows the normal chain: review → sign → diary number → dispatch.</Approved>}
    </div>
  );
}

/* ================================================================== */
/* 6. Quotations                                                       */
/* ================================================================== */
function QuotesWf({ done }: { done: (w: string) => void }) {
  const { update, toast } = useDemo();
  const { phase, run, finish } = useRun(1600);
  const q = [
    { v: 'Secure Tech, Lahore', price: 186000, tax: 'Included (18% GST)', delivery: '7 days', warranty: '1 year', flag: '' },
    { v: 'BioPoint Systems, Islamabad', price: 158000, tax: 'Not mentioned', delivery: '30 days', warranty: '6 months', flag: 'No GST shown — real cost may be PKR 186,440' },
    { v: 'ZK Solutions, Gujranwala', price: 171000, tax: 'Included (18% GST)', delivery: '5 days', warranty: '2 years', flag: '' },
  ];
  function send() {
    update((d) => { d.approvals.unshift({ id: `ap-ai-${Date.now()}`, no: `APR-2026-${String(d.approvals.length + 400).padStart(4, '0')}`, kind: 'Purchase order', title: 'Biometric scanners × 6 — ZK Solutions', detail: 'AI comparison attached: lowest all-in cost with 2-year warranty and 5-day delivery', requestedBy: 'Purchase Committee (AI comparison)', requested: nowIso(), amount: 171000, required: 2, approvals: [], status: 'Pending' }); });
    toast('Sent for two-officer approval', 'PKR 171,000 · ZK Solutions', 'good'); done('Biometric scanners — 3 quotes compared'); finish();
  }
  return (
    <div className="space-y-4">
      <div className="flex gap-2">{q.map((x) => <div key={x.v} className="flex-1 rounded-xl border border-dashed border-[var(--line-strong)] p-3 text-[12px]"><FileText className="mb-1 size-4 text-[var(--ink-3)]" />{x.v}.pdf</div>)}</div>
      {phase === 'idle' && <Button variant="primary" onClick={run} icon={<Sparkles className="size-4" />}>Compare quotations</Button>}
      {phase === 'busy' && <Thinking text="Reading three quotations…" />}
      {(phase === 'ready' || phase === 'done') && (
        <div className="anim-fade overflow-x-auto rounded-2xl border border-[var(--line)]">
          <table className="w-full text-[12.5px]"><thead className="bg-[var(--surface-2)] text-left text-[11px] font-bold text-[var(--ink-3)] uppercase"><tr><th className="p-3">Vendor</th><th className="p-3 text-right">Price</th><th className="p-3">Tax</th><th className="p-3">Delivery</th><th className="p-3">Warranty</th></tr></thead>
            <tbody>{q.map((x, i) => <tr key={x.v} className={cn('border-t border-[var(--line)]', i === 2 && 'bg-[var(--good-soft)]/50')}><td className="p-3 font-semibold">{x.v}{x.flag && <div className="mt-0.5 text-[11.5px] font-semibold text-[var(--warning-ink)]">⚠ {x.flag}</div>}{i === 2 && <div className="mt-0.5 text-[11.5px] font-bold text-[var(--good-ink)]">Best overall value</div>}</td><td className="p-3 text-right font-bold tnum">{pkr(x.price)}</td><td className="p-3">{x.tax}</td><td className="p-3">{x.delivery}</td><td className="p-3">{x.warranty}</td></tr>)}</tbody>
          </table>
        </div>
      )}
      {phase === 'ready' && <Button variant="primary" onClick={send}>Send recommendation for approval</Button>}
      {phase === 'done' && <Approved title="Sent for two-officer approval" link={{ href: '/approvals', label: 'Open approvals' }}>The committee decides; AI only prepared the comparison.</Approved>}
    </div>
  );
}

/* ================================================================== */
/* 7. Complaints                                                       */
/* ================================================================== */
function ComplaintsWf({ done }: { done: (w: string) => void }) {
  const { update, toast } = useDemo();
  const { phase, run, finish } = useRun(1500);
  const incoming = [
    { text: 'Hamari factory mein Monday se gas bilkul nahi aa rahi, production band hai.', via: 'WhatsApp', member: 'Taj Fan Industries', cat: 'Utilities (gas)', desk: 'Industry Committee', pri: 'High', sla: 5 },
    { text: 'Our container has been held at Dry Port Sialkot for 6 days for re-examination.', via: 'Email', member: 'Javed Kitchenware Industries', cat: 'Customs', desk: 'Services Desk', pri: 'High', sla: 3 },
    { text: 'Sales tax refund claim pending since March, RTO not responding.', via: 'Letter', member: 'Hilal Polymer Industries', cat: 'FBR / tax', desk: 'Taxation Committee', pri: 'Normal', sla: 15 },
    { text: 'Certificate of origin counter was closed at 3pm on Friday.', via: 'Phone', member: 'Ravi Food Industries', cat: 'Chamber service', desk: 'Secretary General', pri: 'Normal', sla: 5 },
  ];
  function apply() {
    update((d) => { const base = (d.records.complaints ?? []).length; d.records.complaints = [...incoming.map((c, i) => ({ id: `cp-ai-${Date.now()}-${i}`, ticket: `CMP-2026-${String(100 + base + i).padStart(4, '0')}`, member: c.member, category: c.cat, against: c.cat === 'Utilities (gas)' ? 'SNGPL' : c.cat === 'Customs' ? 'Customs — Dry Port Sialkot' : c.cat === 'FBR / tax' ? 'RTO Gujranwala' : 'Services Desk', assigned: c.desk, opened: nowIso(), sla: c.sla, status: 'Open', detail: c.text, priority: c.pri, source: `${c.via} · AI-sorted` })), ...(d.records.complaints ?? [])]; });
    toast('4 complaints routed', 'Each member notified in the portal', 'good'); done('4 complaints sorted and routed'); finish();
  }
  return (
    <div className="space-y-3">
      {phase === 'idle' && <><p className="text-[13px] text-[var(--ink-2)]">4 new complaints arrived overnight by WhatsApp, email, letter and phone.</p><Button variant="primary" onClick={run} icon={<Sparkles className="size-4" />}>Sort them</Button></>}
      {phase === 'busy' && <Thinking text="Reading complaints in Urdu and English…" />}
      {(phase === 'ready' || phase === 'done') && incoming.map((c) => (
        <div key={c.text} className="anim-fade rounded-2xl border border-[var(--line)] p-3.5">
          <div className="flex items-center gap-2 text-[11.5px] text-[var(--ink-3)]"><span className="rounded-md bg-[#f0f0f1] px-1.5 py-0.5 font-bold text-[var(--ink-2)]">{c.via}</span>{c.member}</div>
          <p className="mt-1.5 text-[13px]">“{c.text}”</p>
          <div className="mt-2 flex flex-wrap items-center gap-1.5 text-[11.5px]"><Sparkles className="size-3.5 text-[var(--accent)]" /><span className="rounded-full bg-[#111] px-2 py-0.5 font-bold text-white">{c.cat}</span><span className="rounded-full bg-[#f0f0f1] px-2 py-0.5 font-bold">→ {c.desk}</span><StatusPill status={c.pri === 'High' ? 'Urgent' : 'Normal'} tone={c.pri === 'High' ? 'serious' : 'neutral'} /><span className="text-[var(--ink-3)]">reply within {c.sla} days</span></div>
        </div>
      ))}
      {phase === 'ready' && <Button variant="primary" onClick={apply}>Confirm and route all</Button>}
      {phase === 'done' && <Approved title="Routed" link={{ href: '/complaints', label: 'Open complaints' }}>Each desk sees its tickets with the deadline; members are told who has it.</Approved>}
    </div>
  );
}

/* ================================================================== */
/* 8. Briefing                                                         */
/* ================================================================== */
function BriefingWf() {
  const { state } = useDemo();
  const { phase, run } = useRun(1700);
  const s = useMemo(() => {
    const active = state.members.filter((m) => m.status === 'Active').length;
    const due = state.members.filter((m) => m.status === 'Due for renewal' || m.status === 'Defaulter');
    const owed = due.reduce((a, m) => a + memberDue(state, m.id), 0);
    const collected = state.receipts.filter((r) => r.date >= '2026-12-01').reduce((a, r) => a + r.amount, 0);
    const issued = state.services.filter((x) => x.status === 'Issued').length;
    const open = (state.records.complaints ?? []).filter((c) => c.status !== 'Resolved').length;
    return { active, due: due.length, owed, collected, issued, open, applied: state.members.filter((m) => m.status === 'Applied').length };
  }, [state]);
  return (
    <div className="space-y-4">
      {phase === 'idle' && <Button variant="primary" onClick={run} icon={<Sparkles className="size-4" />}>Write December briefing</Button>}
      {phase === 'busy' && <Thinking text="Collecting numbers from every module…" />}
      {phase !== 'idle' && phase !== 'busy' && (
        <div className="anim-fade rounded-2xl border border-[var(--line)] bg-white p-6 shadow-[var(--shadow-card)]">
          <div className="text-[11px] font-bold tracking-[0.1em] text-[var(--ink-3)] uppercase">For the President · December 2026</div>
          <div className="mt-1 font-[family-name:var(--font-display)] text-[20px] font-extrabold">Monthly briefing</div>
          <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-4">{[['Active members', s.active], ['New applications', s.applied], ['Collected this month', pkr(s.collected)], ['Letters issued', s.issued]].map(([k, v]) => <div key={String(k)} className="rounded-xl bg-[var(--surface-2)] p-3 ring-1 ring-[var(--line)]"><div className="text-[11px] text-[var(--ink-3)]">{k}</div><div className="text-[16px] font-extrabold">{v}</div></div>)}</div>
          <ul className="mt-4 space-y-2 text-[13px] leading-relaxed text-[var(--ink-2)]">
            <li><span className="font-bold text-[var(--ink)]">Renewals:</span> {s.due} members still owe {pkr(s.owed)}. Reminders go out on 1 January through the portal, phone notification and email — no SMS cost. <span className="text-[11px] text-[var(--ink-3)]">↳ Billing</span></li>
            <li><span className="font-bold text-[var(--ink)]">Complaints:</span> {s.open} open; gas pressure is the top issue this month. A letter to SNGPL is drafted. <span className="text-[11px] text-[var(--ink-3)]">↳ Complaints</span></li>
            <li><span className="font-bold text-[var(--ink)]">Trade:</span> a Saudi buyer enquiry for 12,000 fans was sent to 14 fan makers; Canton Fair delegation registration closes 31 January. <span className="text-[11px] text-[var(--ink-3)]">↳ Trade Promotion</span></li>
            <li><span className="font-bold text-[var(--ink)]">Needs your decision:</span> purchase of biometric scanners (PKR 171,000) and the EC meeting date for budget proposals. <span className="text-[11px] text-[var(--ink-3)]">↳ Approvals</span></li>
          </ul>
          <div className="mt-4 border-t border-[var(--line)] pt-3 text-[11.5px] text-[var(--ink-3)]">Every number is read live from the ERP. AI wrote the sentences; nothing was estimated.</div>
        </div>
      )}
    </div>
  );
}

/* ================================================================== */
/* Guardrails & cost                                                   */
/* ================================================================== */
function Guardrails({ off, setOff }: { off: WfKey[]; setOff: React.Dispatch<React.SetStateAction<WfKey[]>> }) {
  const { toast } = useDemo();
  const usage = [
    ['Ask GCCI — member questions', '4,000 questions', 820],
    ['Document reading (CNIC, NTN, passports, letters)', '900 documents', 540],
    ['Opportunity summaries (English + Urdu)', '40 notices', 30],
    ['Minutes, letters, briefings', '60 drafts', 210],
    ['Bank lines and complaint sorting', '1,500 items', 120],
    ['Smart directory search', '2,000 searches', 80],
  ] as const;
  const total = usage.reduce((a, u) => a + u[2], 0);
  return (
    <div className="grid gap-5 lg:grid-cols-[1.1fr_1fr]">
      <Card className="p-5">
        <div className="flex items-center gap-2 text-[15px] font-bold"><Gauge className="size-4" />What AI costs GCCI per month</div>
        <p className="mt-0.5 text-[12.5px] text-[var(--ink-3)]">Estimated at full use, with a small, fast model. A hard monthly cap stops spending.</p>
        <table className="mt-4 w-full text-[13px]"><tbody>{usage.map(([k, v, c]) => <tr key={k} className="border-t border-[var(--line)]"><td className="py-2.5 pr-2">{k}</td><td className="py-2.5 text-[var(--ink-3)]">{v}</td><td className="py-2.5 text-right font-bold tnum">{pkr(c)}</td></tr>)}
          <tr className="border-t-2 border-[#111]"><td className="py-3 font-bold">Total</td><td /><td className="py-3 text-right text-[18px] font-extrabold tnum">{pkr(total)}</td></tr></tbody></table>
        <div className="mt-2 rounded-xl bg-[var(--surface-2)] p-3 text-[12px] text-[var(--ink-2)] ring-1 ring-[var(--line)]">For comparison: one SMS OTP per login for 20,000 members would cost far more every month. Cap set at <span className="font-bold">PKR 5,000/month</span>.</div>
      </Card>
      <div className="space-y-5">
        <Card className="p-5">
          <div className="flex items-center gap-2 text-[15px] font-bold"><ShieldCheck className="size-4" />Rules AI always follows</div>
          <ul className="mt-3 space-y-2.5 text-[13px]">{[
            [UserCheck, 'A person approves', 'AI drafts and suggests. Saving, paying, publishing or sending always needs a named staff member.'],
            [Lock, 'Only what your role may see', 'The assistant searches with the same permissions as the user asking.'],
            [FileText, 'Answers cite sources', 'Every answer links the rule, notice or report it came from — no source, no answer.'],
            [ShieldCheck, 'Private data masked', 'CNIC and mobile numbers are masked before text is sent to the AI service.'],
            [ClipboardList, 'Everything logged', 'Each AI run is in the audit log with who approved it.'],
          ].map(([I, t, d]) => { const Ic = I as React.ComponentType<{ className?: string }>; return <li key={t as string} className="flex gap-3"><span className="grid size-8 shrink-0 place-items-center rounded-lg bg-[#f2f2f3]"><Ic className="size-4" /></span><span><span className="block font-bold">{t as string}</span><span className="text-[12.5px] text-[var(--ink-3)]">{d as string}</span></span></li>; })}</ul>
        </Card>
        <Card className="p-5">
          <div className="flex items-center gap-2 text-[15px] font-bold"><Power className="size-4" />Off switches</div>
          <p className="mt-0.5 text-[12.5px] text-[var(--ink-3)]">The Secretary General can switch any workflow off. The manual process keeps working.</p>
          <ul className="mt-3 divide-y divide-[var(--line)]">{WORKFLOWS.map((w) => { const on = !off.includes(w.key); return (
            <li key={w.key} className="flex items-center justify-between py-2 text-[13px]"><span>{w.title}</span>
              <button onClick={() => { setOff((o) => (on ? [...o, w.key] : o.filter((x) => x !== w.key))); toast(on ? `${w.title} switched off` : `${w.title} switched on`, undefined, 'info'); }} className={cn('relative h-5 w-9 cursor-pointer rounded-full transition', on ? 'bg-[#111]' : 'bg-[#d4d4d8]')} aria-label={`Toggle ${w.title}`}><span className={cn('absolute top-0.5 size-4 rounded-full bg-white shadow transition-all', on ? 'left-[18px]' : 'left-0.5')} /></button>
            </li>
          ); })}</ul>
        </Card>
      </div>
    </div>
  );
}
