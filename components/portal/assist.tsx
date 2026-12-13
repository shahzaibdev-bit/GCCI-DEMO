'use client';

import React, { useEffect, useRef, useState } from 'react';
import {
  ArrowRight, BellRing, BookOpen, Check, CheckCircle2, ChevronRight, Clock3, Fingerprint, Globe, KeyRound, Laptop, Mail, MessageCircle, Monitor,
  Phone, Send, ShieldCheck, Smartphone, Sparkles, Tag, Trash2, UserRound, X,
} from 'lucide-react';
import { Button, Card, Field, Modal, Notice, StatusPill, Textarea } from '@/components/ui';
import { useDemo } from '@/lib/store';
import { repOf } from '@/lib/actions';
import { cn, dateTime, nowIso, relative } from '@/lib/format';
import { askGcci, type AskReply } from '@/lib/portal';
import { GoogleG } from './auth';
import { usePortal, type Page } from './shell';

/* ================================================================== */
/* Ask GCCI chat                                                       */
/* ================================================================== */
type Msg = { from: 'me' | 'bot'; text: string; reply?: AskReply };

export function ChatPanel({ compact, initial, onClose }: { compact?: boolean; initial?: string; onClose?: () => void }) {
  const { state } = useDemo();
  const { m, go, pay, addInbox } = usePortal();
  const first = repOf(m).name.split(' ')[0];
  const [msgs, setMsgs] = useState<Msg[]>([{ from: 'bot', text: `Assalam-o-Alaikum ${first}! Ask me anything about your membership, fees, services, buyers or the election — in English, Urdu or Roman Urdu. I answer from GCCI’s rules and your own record, and show where every answer comes from.` }]);
  const [input, setInput] = useState('');
  const [typing, setTyping] = useState(false);
  const end = useRef<HTMLDivElement>(null);
  const started = useRef(false);
  useEffect(() => { end.current?.scrollIntoView({ behavior: 'smooth', block: 'end' }); }, [msgs, typing]);

  function send(text: string) {
    if (!text.trim()) return;
    setMsgs((x) => [...x, { from: 'me', text }]);
    setInput(''); setTyping(true);
    setTimeout(() => {
      const r = askGcci(text, state, m);
      setTyping(false);
      setMsgs((x) => [...x, { from: 'bot', text: r.text, reply: r }]);
      if (r.handoff) {
        addInbox({ title: 'Your question reached the membership desk', text: `“${text}” — a staff member will reply here.`, from: 'Ask GCCI', channel: ['Portal'], tag: 'Reply', go: 'inbox' });
        setTimeout(() => addInbox({ title: 'Reply from Saima Khalid (Membership Desk)', text: `About “${text}”: thank you for asking — I have checked and will call you on your registered number today. You can also reply here.`, from: 'Saima Khalid · Membership Desk', channel: ['Portal', 'Phone'], tag: 'Reply', go: 'inbox' }), 6000);
      }
    }, 750);
  }
  useEffect(() => { if (initial && !started.current) { started.current = true; send(initial); } }, []); // eslint-disable-line react-hooks/exhaustive-deps

  function act(to: string) {
    onClose?.();
    if (to === 'pay') return pay();
    if (to.startsWith('services:')) return go('services', to.split(':')[1]);
    if (to.startsWith('/')) return go('home');
    go(to as Page);
  }

  const suggestions = ['Meri membership kab khatam hogi?', 'How much do I owe?', 'Visa letter for Dubai', 'Can I vote in the election?', 'Any buyers for my products?', 'CNIC update karna hai'];
  return (
    <div className="flex h-full min-h-0 flex-col">
      <div className="flex items-center gap-3 border-b border-[var(--line)] px-4 py-3">
        <span className="grid size-9 place-items-center rounded-full bg-[#111] text-white"><Sparkles className="size-4" /></span>
        <div className="min-w-0 flex-1"><div className="text-[14.5px] font-bold">Ask GCCI</div><div className="flex items-center gap-1.5 text-[11.5px] text-[var(--ink-3)]"><span className="size-1.5 rounded-full bg-[var(--good)]" />English · اردو · Roman Urdu · answers with sources</div></div>
        {compact && <button onClick={onClose} className="grid size-8 cursor-pointer place-items-center rounded-lg hover:bg-[#f0f0f1]" aria-label="Close chat"><X className="size-4" /></button>}
      </div>
      <div className="thin-scroll min-h-0 flex-1 space-y-4 overflow-y-auto px-4 py-4">
        {msgs.map((x, i) => (
          <div key={i} className={cn('anim-fade flex gap-2.5', x.from === 'me' && 'justify-end')}>
            {x.from === 'bot' && <span className="mt-0.5 grid size-7 shrink-0 place-items-center rounded-full bg-[var(--accent)] text-white"><Sparkles className="size-3.5" /></span>}
            <div className={cn('max-w-[86%] rounded-2xl px-3.5 py-2.5 text-[13.5px] leading-relaxed', x.from === 'me' ? 'rounded-br-md bg-[#111] text-white' : 'rounded-tl-md bg-[var(--surface-2)] ring-1 ring-[var(--line)]')}>
              {x.text}
              {x.reply?.sources && x.reply.sources.length > 0 && <div className="mt-2 flex flex-wrap gap-1">{x.reply.sources.map((s) => <span key={s} className="rounded-md bg-white px-1.5 py-0.5 text-[10.5px] font-semibold text-[var(--ink-2)] ring-1 ring-[var(--line)]">↳ {s}</span>)}</div>}
              {x.reply?.actions && <div className="mt-2.5 flex flex-wrap gap-1.5">{x.reply.actions.map((a) => <button key={a.label} onClick={() => act(a.to)} className="inline-flex cursor-pointer items-center gap-1 rounded-lg bg-[#111] px-2.5 py-1.5 text-[12px] font-bold text-white hover:bg-black">{a.label}<ChevronRight className="size-3.5" /></button>)}</div>}
              {x.reply?.handoff && <div className="mt-2 inline-flex items-center gap-1 rounded-md bg-[var(--info-soft)] px-2 py-0.5 text-[11px] font-bold text-[var(--info-ink)]"><UserRound className="size-3" />Passed to a person</div>}
            </div>
          </div>
        ))}
        {typing && <div className="flex items-center gap-2.5"><span className="grid size-7 place-items-center rounded-full bg-[var(--accent)] text-white"><Sparkles className="size-3.5" /></span><span className="flex gap-1 rounded-2xl bg-[var(--surface-2)] px-3.5 py-3 ring-1 ring-[var(--line)]">{[0, 1, 2].map((d) => <span key={d} className="size-1.5 animate-bounce rounded-full bg-[var(--ink-3)]" style={{ animationDelay: `${d * 120}ms` }} />)}</span></div>}
        <div ref={end} />
      </div>
      <div className="border-t border-[var(--line)] p-3">
        <div className="thin-scroll mb-2.5 flex gap-1.5 overflow-x-auto pb-1">{suggestions.map((s) => <button key={s} onClick={() => send(s)} className="shrink-0 cursor-pointer rounded-full border border-[var(--line)] px-3 py-1 text-[12px] font-semibold whitespace-nowrap text-[var(--ink-2)] hover:border-[#111] hover:text-[var(--ink)]">{s}</button>)}</div>
        <form onSubmit={(e) => { e.preventDefault(); send(input); }} className="flex gap-2">
          <input value={input} onChange={(e) => setInput(e.target.value)} placeholder="Type in English or Urdu…" className="h-11 min-w-0 flex-1 rounded-xl border border-[var(--line-strong)] px-3.5 text-[14px] font-medium outline-none focus:border-[#111]" aria-label="Message" />
          <button type="submit" className="grid size-11 cursor-pointer place-items-center rounded-xl bg-[#111] text-white hover:bg-black" aria-label="Send"><Send className="size-4" /></button>
        </form>
      </div>
    </div>
  );
}

export function AssistantPage() {
  return (
    <div className="grid gap-5 lg:grid-cols-[1fr_320px]">
      <Card className="flex h-[calc(100dvh-170px)] min-h-[520px] flex-col overflow-hidden"><ChatPanel /></Card>
      <div className="space-y-4">
        <Card className="p-5">
          <div className="text-[14px] font-bold">How Ask GCCI works</div>
          <ol className="mt-3 space-y-3 text-[13px] text-[var(--ink-2)]">
            {[['Understands your language', 'English, Urdu script or Roman Urdu — it replies the same way.'], ['Looks things up', 'Searches GCCI’s rules, fee schedule and notices, plus your own record.'], ['Answers with a source', 'Every answer shows where it came from, so you can trust it.'], ['Hands over to a person', 'If it isn’t sure, it says so and sends your question to staff.']].map(([t, d], i) => (
              <li key={t} className="flex gap-3"><span className="grid size-6 shrink-0 place-items-center rounded-full bg-[#111] text-[11px] font-bold text-white">{i + 1}</span><span><span className="block font-bold text-[var(--ink)]">{t}</span>{d}</span></li>
            ))}
          </ol>
        </Card>
        <Card className="p-5">
          <div className="flex items-center gap-2 text-[14px] font-bold"><ShieldCheck className="size-4 text-[var(--good)]" />What it never does</div>
          <ul className="mt-3 space-y-2 text-[13px] text-[var(--ink-2)]">{['Change your record or approve anything', 'Show you another member’s data', 'Guess when the rules don’t say'].map((x) => <li key={x} className="flex gap-2"><X className="mt-0.5 size-4 shrink-0 text-[var(--critical)]" />{x}</li>)}</ul>
        </Card>
      </div>
    </div>
  );
}

/* ================================================================== */
/* Inbox                                                               */
/* ================================================================== */
const CH_ICON: Record<string, React.ComponentType<{ className?: string }>> = { Portal: Monitor, Phone: Smartphone, Email: Mail };
export function InboxPage() {
  const { inbox, markRead, go } = usePortal();
  const [filter, setFilter] = useState<string>('All');
  const tags = ['All', 'Reminder', 'For your trade', 'Request', 'Receipt', 'Reply', 'Notice'];
  const shown = filter === 'All' ? inbox : inbox.filter((i) => i.tag === filter);
  return (
    <div className="grid gap-5 lg:grid-cols-[1fr_320px]">
      <Card className="overflow-hidden">
        <div className="thin-scroll flex gap-1.5 overflow-x-auto border-b border-[var(--line)] p-3">{tags.map((t) => <button key={t} onClick={() => setFilter(t)} className={cn('shrink-0 cursor-pointer rounded-lg px-3 py-1.5 text-[12.5px] font-bold', filter === t ? 'bg-[#111] text-white' : 'text-[var(--ink-2)] hover:bg-[#f0f0f1]')}>{t}</button>)}</div>
        <ul className="divide-y divide-[var(--line)]">
          {shown.map((i) => (
            <li key={i.id}>
              <button onClick={() => { markRead(i.id); if (i.go) go(i.go); }} className="flex w-full cursor-pointer gap-3 px-4 py-3.5 text-left hover:bg-[var(--surface-2)]">
                <span className={cn('mt-1.5 size-2 shrink-0 rounded-full', i.read ? 'bg-transparent' : 'bg-[var(--accent)]')} />
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2"><span className={cn('text-[13.5px]', i.read ? 'font-semibold' : 'font-bold')}>{i.title}</span><span className="rounded-md bg-[#f0f0f1] px-1.5 py-0.5 text-[10.5px] font-bold text-[var(--ink-2)]">{i.tag}</span></div>
                  <p className="mt-0.5 line-clamp-2 text-[12.5px] text-[var(--ink-3)]">{i.text}</p>
                  <div className="mt-1.5 flex items-center gap-2 text-[11px] text-[var(--ink-3)]"><span>{i.from}</span><span>·</span><span>{relative(i.at)}</span><span className="ml-1 inline-flex items-center gap-1">{i.channel.map((c) => { const I = CH_ICON[c] ?? Monitor; return <I key={c} className="size-3" />; })}</span></div>
                </div>
              </button>
            </li>
          ))}
          {shown.length === 0 && <li className="p-10 text-center text-[13px] text-[var(--ink-3)]">Nothing here.</li>}
        </ul>
      </Card>
      <NotifyPrefs />
    </div>
  );
}

function NotifyPrefs() {
  const [p, setP] = useState({ phone: true, email: true, whatsapp: false });
  const row = (k: keyof typeof p, icon: React.ReactNode, title: string, text: string) => (
    <button onClick={() => setP({ ...p, [k]: !p[k] })} className="flex w-full cursor-pointer items-center gap-3 py-2.5 text-left">
      <span className="grid size-9 shrink-0 place-items-center rounded-xl bg-[#f2f2f3]">{icon}</span>
      <span className="min-w-0 flex-1"><span className="block text-[13px] font-bold">{title}</span><span className="block text-[11.5px] text-[var(--ink-3)]">{text}</span></span>
      <span className={cn('relative h-5 w-9 shrink-0 rounded-full transition', p[k] ? 'bg-[#111]' : 'bg-[#d4d4d8]')}><span className={cn('absolute top-0.5 size-4 rounded-full bg-white shadow transition-all', p[k] ? 'left-[18px]' : 'left-0.5')} /></span>
    </button>
  );
  return (
    <Card className="h-fit p-5">
      <div className="text-[14px] font-bold">How we reach you</div>
      <p className="mt-0.5 text-[12.5px] text-[var(--ink-3)]">All free channels. Messages always stay in this inbox too.</p>
      <div className="mt-3 divide-y divide-[var(--line)]">
        <div className="flex items-center gap-3 py-2.5"><span className="grid size-9 place-items-center rounded-xl bg-[#111] text-white"><Monitor className="size-4" /></span><span className="flex-1"><span className="block text-[13px] font-bold">Portal inbox</span><span className="block text-[11.5px] text-[var(--ink-3)]">Always on</span></span><Check className="size-4 text-[var(--good)]" /></div>
        {row('phone', <BellRing className="size-4" />, 'Phone notifications', 'Pop-ups from the portal app on your home screen')}
        {row('email', <Mail className="size-4" />, 'Email', 'Receipts, reminders and circulars')}
        {row('whatsapp', <MessageCircle className="size-4" />, 'GCCI WhatsApp channel', 'Follow for public announcements')}
      </div>
      <div className="mt-3 rounded-xl bg-[var(--surface-2)] p-3 text-[11.5px] leading-relaxed text-[var(--ink-3)] ring-1 ring-[var(--line)]"><span className="font-bold text-[var(--ink-2)]">SMS</span> is used only for critical election notices, so GCCI’s costs stay low.</div>
    </Card>
  );
}

/* ================================================================== */
/* Help & issues — AI sorts the issue to the right desk                */
/* ================================================================== */
function triage(text: string) {
  const s = text.toLowerCase();
  const r = (category: string, desk: string, days: number) => ({ category, desk, days });
  let t = r('General enquiry', 'Membership Desk', 3);
  if (/gas|sngpl/.test(s)) t = r('Utilities (gas)', 'Industry Committee', 15);
  else if (/electric|bijli|wapda|gepco|load.?shed/.test(s)) t = r('Utilities (electricity)', 'Industry Committee', 15);
  else if (/fbr|tax|refund|sales tax|withholding/.test(s)) t = r('FBR / tax', 'Taxation Committee', 15);
  else if (/custom|port|container|shipment|clearance/.test(s)) t = r('Customs', 'Services Desk', 10);
  else if (/police|theft|chori|law/.test(s)) t = r('Police / law & order', 'Law & Order Committee', 7);
  else if (/budget|proposal/.test(s)) t = r('Budget proposal', 'Taxation Committee', 30);
  else if (/staff|desk|late|delay|certificate|letter|rude|service/.test(s)) t = r('Chamber service', 'Secretary General', 5);
  const urgent = /urgent|stuck|today|kal|foran|jaldi|shipment|container/.test(s);
  return { ...t, urgent, days: urgent ? Math.max(2, Math.round(t.days / 3)) : t.days };
}

export function HelpPage() {
  const { state, update, toast } = useDemo();
  const { m, addInbox, openChat } = usePortal();
  const [text, setText] = useState('');
  const [result, setResult] = useState<ReturnType<typeof triage> | null>(null);
  const [busy, setBusy] = useState(false);
  const mine = (state.records.complaints ?? []).filter((c) => c.member === m.firm);
  const examples = ['Our export container is stuck at Dry Port Sialkot for 6 days', 'Gas pressure in our factory is very low since Monday', 'My visa letter request is delayed', 'Sales tax refund pending for 8 months'];

  function analyse() {
    if (!text.trim()) return;
    setBusy(true); setResult(null);
    setTimeout(() => { setResult(triage(text)); setBusy(false); }, 900);
  }
  function submit() {
    if (!result) return;
    const ticket = `CMP-2026-${String(100 + (state.records.complaints ?? []).length).padStart(4, '0')}`;
    update((d) => { d.records.complaints = [{ id: `cp-${Date.now()}`, ticket, member: m.firm, category: result.category, against: result.category.includes('gas') ? 'SNGPL' : result.category === 'Customs' ? 'Customs — Dry Port Sialkot' : result.category === 'FBR / tax' ? 'RTO Gujranwala' : '—', assigned: result.desk, opened: nowIso(), sla: result.days, status: 'Open', detail: text, priority: result.urgent ? 'High' : 'Normal', source: 'Member portal · AI-sorted' }, ...(d.records.complaints ?? [])]; });
    addInbox({ title: `Issue ${ticket} received`, text: `Sent to ${result.desk}. Expected reply within ${result.days} days.`, from: 'GCCI Complaints', channel: ['Portal', 'Email'], tag: 'Request', go: 'help' });
    toast('Issue submitted', `${ticket} · ${result.desk}`, 'good');
    setText(''); setResult(null);
  }

  return (
    <div className="grid gap-5 lg:grid-cols-[1fr_340px]">
      <div className="space-y-5">
        <Card className="p-5 sm:p-6">
          <div className="text-[17px] font-bold">Raise an issue</div>
          <p className="mt-0.5 text-[13px] text-[var(--ink-3)]">Describe it in your own words, in English or Urdu. AI sends it to the right desk and tells you when to expect a reply.</p>
          <Textarea value={text} onChange={(e) => { setText(e.target.value); setResult(null); }} placeholder="What happened?" className="mt-4 min-h-28" />
          <div className="mt-2 flex flex-wrap gap-1.5">{examples.map((e) => <button key={e} onClick={() => { setText(e); setResult(null); }} className="cursor-pointer rounded-full border border-[var(--line)] px-2.5 py-1 text-[11.5px] font-semibold text-[var(--ink-2)] hover:border-[#111]">{e}</button>)}</div>
          {busy && <div className="mt-4 flex items-center gap-2 text-[13px] text-[var(--ink-3)]"><span className="size-4 animate-spin rounded-full border-2 border-[var(--line-strong)] border-t-[var(--accent)]" />Reading your issue…</div>}
          {result && (
            <div className="anim-fade mt-4 rounded-2xl border border-[var(--line)] bg-[var(--surface-2)] p-4">
              <div className="flex items-center gap-1.5 text-[11px] font-bold tracking-[0.08em] text-[var(--accent)] uppercase"><Sparkles className="size-3.5" />AI sorted your issue</div>
              <div className="mt-3 grid gap-3 sm:grid-cols-3">
                <div><div className="text-[11.5px] text-[var(--ink-3)]">Category</div><div className="text-[13.5px] font-bold">{result.category}</div></div>
                <div><div className="text-[11.5px] text-[var(--ink-3)]">Goes to</div><div className="text-[13.5px] font-bold">{result.desk}</div></div>
                <div><div className="text-[11.5px] text-[var(--ink-3)]">Reply expected</div><div className="text-[13.5px] font-bold">Within {result.days} days {result.urgent && <StatusPill status="Urgent" tone="serious" className="ml-1" />}</div></div>
              </div>
              <p className="mt-3 text-[12px] text-[var(--ink-3)]">Staff can change the category if AI got it wrong. Nothing is decided by AI.</p>
            </div>
          )}
          <div className="mt-4 flex justify-end gap-2">{!result ? <Button variant="primary" onClick={analyse} disabled={!text.trim() || busy} icon={<Sparkles className="size-4" />}>Continue</Button> : <Button variant="primary" onClick={submit} icon={<Send className="size-4" />}>Submit issue</Button>}</div>
        </Card>
        <Card>
          <div className="px-5 pt-4 pb-2 text-[15px] font-bold">My issues</div>
          <ul className="divide-y divide-[var(--line)]">
            {mine.map((c) => <li key={c.id} className="flex items-center gap-3 px-5 py-3 text-[13px]"><Tag className="size-4 text-[var(--ink-3)]" /><div className="min-w-0 flex-1"><div className="font-bold">{String(c.category)}</div><div className="truncate text-[12px] text-[var(--ink-3)]">{String(c.ticket)} · {String(c.assigned)} · {relative(String(c.opened))}</div></div><StatusPill status={String(c.status)} /></li>)}
            {mine.length === 0 && <li className="px-5 pt-1 pb-5 text-[13px] text-[var(--ink-3)]">No issues raised yet.</li>}
          </ul>
        </Card>
      </div>
      <div className="space-y-4">
        <Card className="p-5">
          <div className="flex items-center gap-2 text-[14px] font-bold"><BookOpen className="size-4" />Quick answers</div>
          <ul className="mt-2 divide-y divide-[var(--line)]">{['How do I renew?', 'Visa letter documents?', 'How do I change my membership class?', 'Lost my ID card'].map((q) => <li key={q}><button onClick={() => openChat(q)} className="flex w-full cursor-pointer items-center justify-between py-2.5 text-left text-[13px] font-semibold hover:text-[var(--accent)]">{q}<ArrowRight className="size-3.5" /></button></li>)}</ul>
        </Card>
        <Card className="p-5">
          <div className="text-[14px] font-bold">Talk to a person</div>
          <ul className="mt-3 space-y-2.5 text-[13px] text-[var(--ink-2)]"><li className="flex gap-2"><Phone className="mt-0.5 size-4 text-[var(--ink-3)]" />(055) 9200391-4</li><li className="flex gap-2"><Mail className="mt-0.5 size-4 text-[var(--ink-3)]" />gcci@gcci.org.pk</li><li className="flex gap-2"><Clock3 className="mt-0.5 size-4 text-[var(--ink-3)]" />Mon–Sat 9–5 · Fri 9–1</li></ul>
        </Card>
      </div>
    </div>
  );
}

/* ================================================================== */
/* Sign-in & security                                                  */
/* ================================================================== */
export function SettingsPage() {
  const { toast } = useDemo();
  const { m, signedInWith } = usePortal();
  const [google, setGoogle] = useState(true);
  const [passkeys, setPasskeys] = useState<{ id: string; name: string; added: string }[]>([]);
  const [enrol, setEnrol] = useState(false);
  const [devices, setDevices] = useState([{ id: 'd1', name: 'Chrome on Windows', where: 'Gujranwala', at: nowIso(), current: true, icon: Laptop }, { id: 'd2', name: 'Portal app on Android', where: 'Gujranwala', at: '2026-12-10T12:20:00.000Z', current: false, icon: Smartphone }]);
  const [pwOpen, setPwOpen] = useState(false);
  const [lang, setLang] = useState('English');
  const log = [{ at: nowIso(), how: signedInWith, dev: 'Chrome on Windows', ok: true }, { at: '2026-12-10T12:20:00.000Z', how: 'Password', dev: 'Android phone', ok: true }, { at: '2026-12-08T04:05:00.000Z', how: 'Password', dev: 'Chrome on Windows', ok: true }, { at: '2026-12-08T04:04:00.000Z', how: 'Password', dev: 'Chrome on Windows', ok: false }];

  return (
    <div className="grid gap-5 lg:grid-cols-2">
      <Card className="p-5 sm:p-6">
        <div className="text-[16px] font-bold">Ways to sign in</div>
        <p className="mt-0.5 text-[12.5px] text-[var(--ink-3)]">All free. No SMS codes — safer and nothing to pay per login.</p>
        <div className="mt-4 space-y-2.5">
          <div className="flex items-center gap-3 rounded-2xl border border-[var(--line)] p-3.5"><span className="grid size-10 place-items-center rounded-xl bg-[#f2f2f3]"><KeyRound className="size-4" /></span><div className="flex-1"><div className="text-[13.5px] font-bold">Password</div><div className="text-[12px] text-[var(--ink-3)]">Username: {m.no} or the representative’s CNIC</div></div><Button size="sm" onClick={() => setPwOpen(true)}>Change</Button></div>
          <div className="flex items-center gap-3 rounded-2xl border border-[var(--line)] p-3.5"><span className="grid size-10 place-items-center rounded-xl bg-[#f2f2f3]"><GoogleG /></span><div className="flex-1"><div className="text-[13.5px] font-bold">Google account</div><div className="text-[12px] text-[var(--ink-3)]">{google ? 'Linked' : 'Not linked'}</div></div><Button size="sm" onClick={() => { setGoogle(!google); toast(google ? 'Google unlinked' : 'Google linked', undefined, 'info'); }}>{google ? 'Unlink' : 'Link'}</Button></div>
          <div className="rounded-2xl border border-[var(--line)] p-3.5">
            <div className="flex items-center gap-3"><span className="grid size-10 place-items-center rounded-xl bg-[#f2f2f3]"><Fingerprint className="size-4" /></span><div className="flex-1"><div className="text-[13.5px] font-bold">Fingerprint / face</div><div className="text-[12px] text-[var(--ink-3)]">{passkeys.length ? `${passkeys.length} device${passkeys.length === 1 ? '' : 's'} registered` : 'Not set up — optional'}</div></div><Button size="sm" variant="primary" onClick={() => setEnrol(true)}>Register fingerprint</Button></div>
            {passkeys.length === 0 && <p className="mt-2.5 text-[12px] leading-relaxed text-[var(--ink-3)]">Register your fingerprint or face on this phone or computer to confirm payments and service requests with a touch, and for quicker sign-in on this device only. Your fingerprint never leaves the device.</p>}
            <ul className="mt-3 space-y-1.5">{passkeys.map((p) => <li key={p.id} className="flex items-center justify-between rounded-xl bg-[var(--surface-2)] px-3 py-2 text-[12.5px]"><span className="font-semibold">{p.name}</span><span className="flex items-center gap-2 text-[var(--ink-3)]">added {relative(p.added)}<button onClick={() => setPasskeys((x) => x.filter((y) => y.id !== p.id))} className="cursor-pointer rounded p-1 hover:bg-white hover:text-[var(--critical)]" aria-label={`Remove ${p.name}`}><Trash2 className="size-3.5" /></button></span></li>)}</ul>
          </div>
        </div>
      </Card>
      <Card className="p-5 sm:p-6">
        <div className="text-[16px] font-bold">Where you’re signed in</div>
        <ul className="mt-4 space-y-2.5">
          {devices.map((d) => <li key={d.id} className="flex items-center gap-3 rounded-2xl border border-[var(--line)] p-3.5"><span className="grid size-10 place-items-center rounded-xl bg-[#f2f2f3]"><d.icon className="size-4" /></span><div className="flex-1"><div className="text-[13.5px] font-bold">{d.name} {d.current && <span className="ml-1 rounded-md bg-[var(--good-soft)] px-1.5 py-0.5 text-[10.5px] font-bold text-[var(--good-ink)]">This device</span>}</div><div className="text-[12px] text-[var(--ink-3)]">{d.where} · {relative(d.at)}</div></div>{!d.current && <Button size="sm" variant="danger" onClick={() => { setDevices((x) => x.filter((y) => y.id !== d.id)); toast('Signed out of that device', d.name, 'info'); }}>Sign out</Button>}</li>)}
        </ul>
        <div className="mt-5 text-[14px] font-bold">Recent sign-ins</div>
        <ul className="mt-2 divide-y divide-[var(--line)]">{log.map((l, i) => <li key={i} className="flex items-center gap-3 py-2 text-[12.5px]">{l.ok ? <CheckCircle2 className="size-4 text-[var(--good)]" /> : <X className="size-4 text-[var(--critical)]" />}<span className="flex-1"><span className="font-semibold">{l.ok ? `Signed in with ${l.how.toLowerCase()}` : 'Wrong password'}</span><span className="text-[var(--ink-3)]"> · {l.dev}</span></span><span className="text-[var(--ink-3)]">{dateTime(l.at)}</span></li>)}</ul>
        <div className="mt-3"><Notice tone="info" title="We alert you about new devices">If someone signs in from a new device, you get a notice in your inbox and by email straight away.</Notice></div>
      </Card>
      <Card className="p-5 sm:p-6 lg:col-span-2">
        <div className="flex flex-wrap items-center gap-4">
          <span className="grid size-10 place-items-center rounded-xl bg-[#f2f2f3]"><Globe className="size-4" /></span>
          <div className="min-w-0 flex-1"><div className="text-[14px] font-bold">Language</div><div className="text-[12.5px] text-[var(--ink-3)]">For notices, reminders and Ask GCCI replies.</div></div>
          <div className="flex rounded-xl border border-[var(--line)] p-1">{['English', 'اردو', 'Roman Urdu'].map((l) => <button key={l} onClick={() => setLang(l)} className={cn('cursor-pointer rounded-lg px-3 py-1.5 text-[12.5px] font-bold', lang === l ? 'bg-[#111] text-white' : 'text-[var(--ink-2)]')}>{l}</button>)}</div>
        </div>
      </Card>
      {enrol && <EnrolFingerprint onClose={() => setEnrol(false)} onDone={() => { setEnrol(false); setPasskeys((p) => [...p, { id: `pk${Date.now()}`, name: 'This device (fingerprint / face)', added: nowIso() }]); toast('Fingerprint registered', 'Confirm payments and requests with a touch on this device', 'good'); }} />}
      {pwOpen && <Modal open onClose={() => setPwOpen(false)} width={420} title="Change password" footer={<><Button onClick={() => setPwOpen(false)}>Cancel</Button><Button variant="primary" onClick={() => { setPwOpen(false); toast('Password changed', 'Other devices stay signed in', 'good'); }}>Save</Button></>}><div className="space-y-3"><Field label="Current password"><input type="password" className="h-10 w-full rounded-xl border border-[var(--line-strong)] px-3" /></Field><Field label="New password" hint="At least 8 characters"><input type="password" className="h-10 w-full rounded-xl border border-[var(--line-strong)] px-3" /></Field></div></Modal>}
    </div>
  );
}

function EnrolFingerprint({ onClose, onDone }: { onClose: () => void; onDone: () => void }) {
  const [n, setN] = useState(0);
  const total = 3;
  useEffect(() => { if (n === total) { const t = setTimeout(onDone, 900); return () => clearTimeout(t); } }, [n, onDone]);
  return (
    <Modal open onClose={onClose} width={400} title="Register your fingerprint" subtitle="Uses this device’s own sensor — nothing is sent to GCCI">
      <div className="grid place-items-center py-5 text-center">
        <button onClick={() => setN((x) => Math.min(total, x + 1))} disabled={n === total} className={cn('grid size-28 cursor-pointer place-items-center rounded-full transition-colors duration-500', n === total ? 'bg-[var(--good-soft)] text-[var(--good-ink)]' : 'pulse-ring bg-[#111] text-white')} aria-label="Touch the sensor">
          {n === total ? <Check className="size-12" strokeWidth={3} /> : <Fingerprint className="size-14" />}
        </button>
        <div className="mt-5 text-[15px] font-bold">{n === total ? 'Fingerprint registered' : n === 0 ? 'Touch the fingerprint sensor' : 'Lift and touch again'}</div>
        <div className="mt-3 flex gap-1.5">{Array.from({ length: total }, (_, i) => <span key={i} className={cn('h-1.5 w-10 rounded-full transition', i < n ? 'bg-[var(--good)]' : 'bg-[#e4e4e7]')} />)}</div>
        <p className="mt-3 max-w-[280px] text-[12px] text-[var(--ink-3)]">{n === total ? 'Saving to this device…' : 'Demo: tap the circle to simulate a touch. GCCI only stores a key that says “this device, this member”.'}</p>
      </div>
    </Modal>
  );
}
