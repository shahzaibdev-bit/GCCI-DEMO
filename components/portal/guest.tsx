'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import {
  ArrowRight, BadgeCheck, Building2, CalendarDays, Check, Clock3, FileSignature, Handshake, IdCard, Link2, Lock, LogOut, Mail, Sparkles, Vote,
} from 'lucide-react';
import { Emblem } from '@/components/brand';
import { Button, Field, Input, Modal, Notice, StatusPill } from '@/components/ui';
import { useDemo } from '@/lib/store';
import { cn, date, nowIso, pkr } from '@/lib/format';
import { admissionFee, DEMO_PASSWORD, opportunities } from '@/lib/portal';
import type { Member } from '@/lib/types';
import { Join, saveAccount, type PortalAccount } from './auth';

/** Home for a signed-in account that is not (yet) a GCCI member. */
export function AccountHome({ account, demo, startJoin, onSignOut, onOpenMember }: { account: PortalAccount; demo: Member; startJoin?: boolean; onSignOut: () => void; onOpenMember: (memberId: string) => void }) {
  const { state } = useDemo();
  const [joining, setJoining] = useState(false);
  const [acc, setAcc] = useState(account);
  const [link, setLink] = useState(false);
  useEffect(() => { if (startJoin && !account.memberId) setJoining(true); }, [startJoin, account.memberId]);
  const app = acc.memberId ? state.members.find((m) => m.id === acc.memberId) : undefined;
  const first = acc.name.split(' ')[0];

  return (
    <div className="min-h-dvh bg-[var(--workspace)]">
      <header className="sticky top-0 z-20 border-b border-[var(--line)] bg-white/85 backdrop-blur-md">
        <div className="mx-auto flex h-16 max-w-[1080px] items-center gap-3 px-5">
          <Link href="/home" className="flex items-center gap-2.5"><Emblem className="size-9" /><div className="leading-tight"><div className="font-[family-name:var(--font-display)] text-[15px] font-bold">GCCI Portal</div><div className="text-[11px] text-[var(--ink-3)]">Gujranwala Chamber</div></div></Link>
          <div className="ml-auto hidden text-right leading-tight sm:block"><div className="text-[13px] font-bold">{acc.name}</div><div className="text-[11.5px] text-[var(--ink-3)]">{acc.email} · {app ? 'Applicant' : 'Account'}</div></div>
          <span className="grid size-9 place-items-center rounded-full bg-[#111] text-[12px] font-bold text-white">{acc.name.split(' ').map((p) => p[0]).slice(0, 2).join('')}</span>
          <Button size="sm" variant="ghost" icon={<LogOut className="size-4" />} onClick={onSignOut}>Sign out</Button>
        </div>
      </header>

      <main className="mx-auto max-w-[1080px] px-5 py-8">
        {joining ? (
          <div className="mx-auto max-w-[760px]"><Join account={acc} onCancel={() => setJoining(false)} onDone={(id) => { setAcc({ ...acc, memberId: id }); setJoining(false); }} /></div>
        ) : app ? (
          <ApplicationStatus m={app} name={first} onOpenMember={onOpenMember} />
        ) : (
          <div className="space-y-6">
            <div className="flex items-center gap-2 text-[13px] font-semibold text-[var(--good-ink)]"><Check className="size-4" />Account created {date(acc.created)} · email confirmed</div>
            <div className="relative overflow-hidden rounded-3xl bg-[#0b0b0c] p-7 text-white sm:p-9">
              <div className="pointer-events-none absolute -top-24 -right-16 size-80 rounded-full bg-[var(--accent)] opacity-30 blur-[100px]" />
              <div className="relative grid gap-7 md:grid-cols-[1fr_auto] md:items-center">
                <div>
                  <h1 className="font-[family-name:var(--font-display)] text-[30px] leading-tight font-extrabold tracking-[-0.03em] sm:text-[36px]">Welcome, {first}.<br />Ready to join GCCI?</h1>
                  <p className="mt-3 max-w-[520px] text-[15px] leading-relaxed text-white/70">Your account is set up. Apply for membership whenever you are ready — take photos of your CNIC, NTN and registration, and AI fills the form for you.</p>
                  <div className="mt-6 flex flex-wrap gap-2.5">
                    <Button variant="accent" className="h-12 px-6 text-[15px]" onClick={() => setJoining(true)}>Join GCCI<ArrowRight className="size-4" /></Button>
                    <button onClick={() => setLink(true)} className="inline-flex h-12 cursor-pointer items-center gap-2 rounded-xl border border-white/20 px-5 text-[14px] font-bold text-white hover:bg-white/10"><Link2 className="size-4" />Already a member? Link it</button>
                  </div>
                </div>
                <div className="grid gap-2.5 sm:grid-cols-2 md:w-[300px] md:grid-cols-1">
                  {(['Corporate', 'Associate'] as const).map((c) => <div key={c} className="rounded-2xl bg-white/[0.06] p-4 ring-1 ring-white/10"><div className="text-[12px] font-semibold text-white/60">{c} membership</div><div className="font-[family-name:var(--font-display)] text-[22px] font-extrabold">{pkr(admissionFee(c))}</div><div className="text-[11.5px] text-white/50">then {pkr(c === 'Corporate' ? 5500 : 3500)} a year</div></div>)}
                </div>
              </div>
            </div>

            <div>
              <div className="mb-3 text-[15px] font-bold">What membership unlocks</div>
              <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
                {([[IdCard, 'Certificate & QR card', 'On your phone, verifiable by anyone.'], [FileSignature, 'Visa letters & CoO', 'Apply online — AI fills the forms.'], [Handshake, 'Buyer enquiries', 'Matched to what you make.'], [Vote, 'Your vote', 'Elect the chamber’s leadership.']] as const).map(([I, t, d]) => (
                  <div key={t} className="rounded-2xl border border-[var(--line)] bg-white p-4"><span className="grid size-10 place-items-center rounded-xl bg-[#f2f2f3]"><I className="size-[18px]" /></span><div className="mt-3 text-[14px] font-bold">{t}</div><div className="text-[12.5px] text-[var(--ink-3)]">{d}</div></div>
                ))}
              </div>
            </div>

            <div className="grid gap-5 lg:grid-cols-[1.4fr_1fr]">
              <div className="rounded-3xl border border-[var(--line)] bg-white p-5">
                <div className="mb-3 flex flex-wrap items-center justify-between gap-x-3 gap-y-1.5"><div className="text-[15px] font-bold">Happening at GCCI</div><span className="text-[12px] text-[var(--ink-3)]">Public notices</span></div>
                <ul className="divide-y divide-[var(--line)]">
                  {opportunities(state).slice(0, 5).map((o) => { const locked = o.kind === 'Buyer enquiry'; return (
                    <li key={o.id} className="flex items-center gap-3 py-2.5">
                      <span className="rounded-md bg-[#f0f0f1] px-1.5 py-0.5 text-[10.5px] font-bold text-[var(--ink-2)]">{o.kind}</span>
                      <span className={cn('min-w-0 flex-1 truncate text-[13px] font-semibold', locked && 'blur-[3px] select-none')}>{o.title}</span>
                      {locked ? <span className="inline-flex items-center gap-1 text-[11.5px] font-bold text-[var(--ink-3)]"><Lock className="size-3.5" />Members</span> : <span className="text-[11.5px] text-[var(--ink-3)]">{date(o.date)}</span>}
                    </li>
                  ); })}
                </ul>
              </div>
              <div className="rounded-3xl border border-[var(--line)] bg-white p-5">
                <div className="text-[15px] font-bold">How joining works</div>
                <ol className="mt-3 space-y-3">
                  {[['Account', 'Done — you are signed in.', true], ['Apply', 'Photos of 3 documents, AI fills the form.', false], ['Pay', 'Bank app, card, JazzCash or Easypaisa.', false], ['Approved', 'Desk checks within a day; certificate unlocks.', false]].map(([t, d, ok], i) => (
                    <li key={t as string} className="flex gap-3"><span className={cn('grid size-6 shrink-0 place-items-center rounded-full text-[11px] font-bold', ok ? 'bg-[var(--good)] text-white' : 'bg-[#111] text-white')}>{ok ? <Check className="size-3.5" strokeWidth={3} /> : i + 1}</span><span><span className="block text-[13.5px] font-bold">{t as string}</span><span className="text-[12.5px] text-[var(--ink-3)]">{d as string}</span></span></li>
                  ))}
                </ol>
              </div>
            </div>
          </div>
        )}
      </main>

      {link && <LinkMembership demo={demo} onClose={() => setLink(false)} onLinked={() => { saveAccount({ ...acc, memberId: demo.id }); onOpenMember(demo.id); }} />}
    </div>
  );
}

function ApplicationStatus({ m, name, onOpenMember }: { m: Member; name: string; onOpenMember: (id: string) => void }) {
  const { state, update, toast } = useDemo();
  const approved = m.status === 'Active';
  const receipt = state.receipts.find((r) => r.memberId === m.id);
  function approveAsStaff() {
    const no = `GCCI/${m.cls === 'Corporate' ? 'C' : 'A'}/2026/${String(800 + state.members.length).padStart(5, '0')}`;
    update((d) => {
      const x = d.members.find((y) => y.id === m.id)!;
      x.status = 'Active'; x.no = no;
      x.documents.forEach((doc) => { doc.status = 'Approved'; });
      x.photos.forEach((p) => { p.status = 'Current'; });
      x.history.unshift({ id: `h-ap-${Date.now()}`, date: nowIso(), area: 'Membership', text: `Application approved by Membership Officer — membership no. ${no} allotted` });
    });
    toast('Application approved (staff demo)', `Membership no. ${no}`, 'good');
  }
  const steps: [string, string, boolean][] = [
    ['Account created', 'Email confirmed', true],
    ['Application submitted', `${m.no.startsWith('APP') ? m.no : 'Application'} · documents read by AI`, true],
    ['Fee paid', receipt ? `${pkr(receipt.amount)} · ${receipt.channel} · ${receipt.no}` : 'Paid', true],
    ['Membership desk review', approved ? 'Approved' : 'Usually within one working day', approved],
    ['Certificate & member portal', approved ? `Membership no. ${m.no}` : 'Unlocks on approval', approved],
  ];
  return (
    <div className="mx-auto max-w-[760px] space-y-5">
      <div className="rounded-3xl border border-[var(--line)] bg-white p-7 shadow-[var(--shadow-card)]">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div><div className="text-[13px] font-semibold text-[var(--ink-3)]">Your GCCI application</div><h1 className="font-[family-name:var(--font-display)] text-[26px] font-extrabold tracking-[-0.03em]">{approved ? `Welcome to GCCI, ${name}!` : `Thanks ${name} — we have it.`}</h1><div className="mt-1 text-[14px] font-semibold">{m.firm} · {m.cls}</div></div>
          <StatusPill status={approved ? 'Active' : 'Under review'} />
        </div>
        <ol className="mt-6 space-y-3.5">
          {steps.map(([t, d, ok]) => <li key={t} className="flex gap-3"><span className={cn('grid size-7 shrink-0 place-items-center rounded-full', ok ? 'bg-[var(--good)] text-white' : 'bg-[#f0f0f1] text-[var(--ink-3)]')}>{ok ? <Check className="size-4" strokeWidth={3} /> : <Clock3 className="size-3.5" />}</span><span><span className={cn('block text-[14px]', ok ? 'font-bold' : 'font-semibold text-[var(--ink-2)]')}>{t}</span><span className="text-[12.5px] text-[var(--ink-3)]">{d}</span></span></li>)}
        </ol>
        <div className="mt-6 flex flex-wrap gap-2 border-t border-[var(--line)] pt-5">
          {approved ? <Button variant="accent" className="h-11" onClick={() => onOpenMember(m.id)} icon={<BadgeCheck className="size-4" />}>Open my member portal</Button>
            : <Link href="/members?tab=applications" target="_blank"><Button icon={<Building2 className="size-4" />}>See it in the staff ERP ↗</Button></Link>}
        </div>
      </div>
      {!approved && <Notice tone="info" title="Demo shortcut" action={<Button size="sm" variant="primary" onClick={approveAsStaff}>Approve as membership officer</Button>}>In real use a staff member approves this in the ERP. Click to play that part and see what the member gets next.</Notice>}
      <div className="flex flex-wrap gap-4 text-[12.5px] text-[var(--ink-3)]"><span className="inline-flex items-center gap-1.5"><Mail className="size-4" />Updates by email and in this portal — no SMS cost</span><span className="inline-flex items-center gap-1.5"><CalendarDays className="size-4" />Questions? (055) 9200391-4</span><span className="inline-flex items-center gap-1.5"><Sparkles className="size-4" />AI pre-checked your documents</span></div>
    </div>
  );
}

function LinkMembership({ demo, onClose, onLinked }: { demo: Member; onClose: () => void; onLinked: () => void }) {
  const [no, setNo] = useState('');
  const [pw, setPw] = useState('');
  const [err, setErr] = useState('');
  return (
    <Modal open onClose={onClose} width={460} title="Link your existing membership" subtitle="For firms that are already GCCI members"
      footer={<><Button onClick={onClose}>Cancel</Button><Button variant="primary" onClick={() => { if (no.trim().toUpperCase() === demo.no.toUpperCase() && pw === DEMO_PASSWORD) onLinked(); else setErr('Membership number or portal password is not right.'); }}>Link membership</Button></>}>
      <div className="space-y-3">
        <Field label="Membership number"><Input value={no} onChange={(e) => setNo(e.target.value)} placeholder="GCCI/C/2019/00142" /></Field>
        <Field label="Password from the membership desk" hint="Every existing member gets one with the renewal notice."><Input type="password" value={pw} onChange={(e) => setPw(e.target.value)} /></Field>
        {err && <Notice tone="critical" title="Could not link">{err}</Notice>}
        <button onClick={() => { setNo(demo.no); setPw(DEMO_PASSWORD); setErr(''); }} className="w-full cursor-pointer rounded-xl border border-dashed border-[var(--line-strong)] py-2 text-[12.5px] font-semibold text-[var(--ink-3)] hover:border-[#111] hover:text-[var(--ink)]">Fill demo details</button>
      </div>
    </Modal>
  );
}
