'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import {
  ArrowLeft, ArrowRight, BadgeCheck, Building2, Camera, Check, CheckCircle2, ChevronRight, Eye, EyeOff, Globe, IdCard, Landmark, Lock,
  Mail, ScanLine, ShieldCheck, Smartphone, Sparkles, Store, User, Wallet, Wand2,
} from 'lucide-react';
import { Emblem } from '@/components/brand';
import { Button, Field, Input, Modal, Notice, Select, Stepper } from '@/components/ui';
import { useDemo } from '@/lib/store';
import { recordPayment, repOf } from '@/lib/actions';
import { cn, nowIso, pkr } from '@/lib/format';
import { admissionFee, DEMO_PASSWORD, maskEmail } from '@/lib/portal';
import { SECTORS } from '@/lib/seed';
import type { Member, PaymentChannel } from '@/lib/types';

/* ================================================================== */
/* Shell for the signed-out screens                                    */
/* ================================================================== */
/* Portal accounts: anyone can create one with an email (or Google). Membership is applied for later, from inside. */
export interface PortalAccount { name: string; email: string; pw: string; created: string; via: 'Email' | 'Google'; memberId?: string }
const ACC_KEY = 'gcci-portal-accounts';
export function loadAccounts(): PortalAccount[] { try { return JSON.parse(localStorage.getItem(ACC_KEY) ?? '[]'); } catch { return []; } }
export function saveAccount(a: PortalAccount) { const all = loadAccounts().filter((x) => x.email.toLowerCase() !== a.email.toLowerCase()); localStorage.setItem(ACC_KEY, JSON.stringify([a, ...all])); }
export function findAccount(email: string) { return loadAccounts().find((x) => x.email.toLowerCase() === email.trim().toLowerCase()); }

export function AuthScreen({ demo, onLogin, onAccount, startJoin }: { demo: Member; onLogin: (how: string) => void; onAccount: (email: string, how: string, wantJoin: boolean) => void; startJoin?: boolean }) {
  const [tab, setTab] = useState<'in' | 'up'>(startJoin ? 'up' : 'in');
  return (
    <div className="grid min-h-dvh lg:grid-cols-[minmax(0,1fr)_minmax(0,1.05fr)]">
      <BrandPanel />
      <div className="flex min-h-dvh flex-col bg-[var(--workspace)]">
        <div className="flex items-center justify-between px-6 pt-6">
          <Link href="/home" className="inline-flex items-center gap-1.5 text-[13px] font-semibold text-[var(--ink-3)] hover:text-[var(--ink)]"><ArrowLeft className="size-4" />gcci.org.pk</Link>
          <div className="flex items-center gap-2 lg:hidden"><Emblem className="size-8" /><span className="text-[14px] font-bold">GCCI Member Portal</span></div>
        </div>
        <div className="flex flex-1 items-center justify-center px-5 py-8">
          <div className="w-full max-w-[440px]">
            <div className="mb-6 inline-flex rounded-2xl border border-[var(--line)] bg-white p-1 shadow-[var(--shadow-card)]">
              {([['in', 'Sign in'], ['up', 'Create account']] as const).map(([k, l]) => <button key={k} onClick={() => setTab(k)} className={cn('cursor-pointer rounded-xl px-5 py-2 text-[13.5px] font-bold transition', tab === k ? 'bg-[#111] text-white' : 'text-[var(--ink-2)] hover:text-[var(--ink)]')}>{l}</button>)}
            </div>
            {tab === 'in' ? <SignIn demo={demo} onLogin={onLogin} onAccount={(e, how) => onAccount(e, how, false)} toSignUp={() => setTab('up')} />
              : <CreateAccount wantJoin={!!startJoin} onCreated={(e, how) => onAccount(e, how, !!startJoin)} toSignIn={() => setTab('in')} />}
          </div>
        </div>
      </div>
    </div>
  );
}

function BrandPanel() {
  return (
    <div className="relative hidden flex-col justify-between overflow-hidden bg-[#0b0b0c] p-10 text-white lg:flex">
      <div className="pointer-events-none absolute -top-40 -left-40 size-[560px] rounded-full bg-[var(--accent)] opacity-25 blur-[130px]" />
      <div className="pointer-events-none absolute inset-0 opacity-[0.06]" style={{ backgroundImage: 'linear-gradient(#fff 1px, transparent 1px), linear-gradient(90deg, #fff 1px, transparent 1px)', backgroundSize: '48px 48px', maskImage: 'radial-gradient(ellipse at 20% 30%, black 10%, transparent 70%)' }} />
      <Link href="/home" className="relative flex items-center gap-3"><Emblem className="size-11 rounded-full bg-white p-0.5" /><div><div className="font-[family-name:var(--font-display)] text-[17px] font-bold">GCCI Member Portal</div><div className="text-[12px] text-white/55">Gujranwala Chamber of Commerce & Industry</div></div></Link>
      <div className="relative">
        <h1 className="font-[family-name:var(--font-display)] text-[46px] leading-[1.04] font-extrabold tracking-[-0.04em]">Your chamber,<br />open <span className="text-[#ff6b6d]">24 hours.</span></h1>
        <ul className="mt-8 space-y-3.5">
          {[[Landmark, 'Renew and pay from any bank app, card or wallet'], [IdCard, 'Certificate and QR card on your phone'], [Sparkles, 'Buyer enquiries and SROs for your trade, explained by AI'], [Globe, 'Ask anything in English, Urdu or Roman Urdu']].map(([I, t]) => { const Ic = I as typeof Landmark; return <li key={t as string} className="flex items-center gap-3 text-[15px] font-semibold text-white/85"><span className="grid size-9 place-items-center rounded-xl bg-white/8 ring-1 ring-white/10"><Ic className="size-4" /></span>{t as string}</li>; })}
        </ul>
      </div>
      <div className="relative flex items-center gap-3 rounded-2xl border border-white/10 bg-white/[0.05] p-4 backdrop-blur">
        <ShieldCheck className="size-5 shrink-0 text-[#5ee36f]" />
        <div className="text-[13px] leading-snug text-white/70"><span className="font-bold text-white">Secure sign-in, no SMS codes.</span> Use your email and password or your Google account. Nothing to pay per login.</div>
      </div>
    </div>
  );
}

/* ================================================================== */
/* Sign in                                                             */
/* ================================================================== */
function SignIn({ demo, onLogin, onAccount, toSignUp }: { demo: Member; onLogin: (how: string) => void; onAccount: (email: string, how: string) => void; toSignUp: () => void }) {
  const rep = repOf(demo);
  const [id, setId] = useState('');
  const [pw, setPw] = useState('');
  const [show, setShow] = useState(false);
  const [err, setErr] = useState('');
  const [busy, setBusy] = useState(false);
  const [modal, setModal] = useState<'google' | 'forgot' | null>(null);

  function submit(e: React.FormEvent) {
    e.preventDefault();
    const acc = id.includes('@') ? findAccount(id) : undefined;
    if (acc) {
      if (acc.pw !== pw) { setErr('That password is not right for this email.'); return; }
      setErr(''); setBusy(true); setTimeout(() => onAccount(acc.email, 'Password'), 650); return;
    }
    const ok = (id.trim().toUpperCase() === demo.no.toUpperCase() || id.replace(/\D/g, '') === rep.cnic) && pw === DEMO_PASSWORD;
    if (!ok) { setErr(id.includes('@') ? 'No account with this email yet — create one first.' : 'Membership number, CNIC or password is not right. Use “Fill demo details” below.'); return; }
    setErr(''); setBusy(true);
    setTimeout(() => onLogin('Password'), 650);
  }

  return (
    <div className="anim-fade">
      <h2 className="font-[family-name:var(--font-display)] text-[28px] font-extrabold tracking-[-0.03em]">Welcome back</h2>
      <p className="mt-1 text-[14px] text-[var(--ink-3)]">Use your email, or your membership number / CNIC if you are already a member.</p>
      <form onSubmit={submit} className="mt-6 space-y-4">
        <Field label="Email, membership no. or CNIC"><div className="relative"><User className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-[var(--ink-3)]" /><Input value={id} onChange={(e) => setId(e.target.value)} placeholder="you@example.com or GCCI/C/2019/00142" className="pl-9" autoComplete="username" /></div></Field>
        <Field label="Password">
          <div className="relative"><Lock className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-[var(--ink-3)]" /><Input type={show ? 'text' : 'password'} value={pw} onChange={(e) => setPw(e.target.value)} className="pr-10 pl-9" autoComplete="current-password" />
            <button type="button" onClick={() => setShow((s) => !s)} className="absolute top-1/2 right-2 grid size-7 -translate-y-1/2 cursor-pointer place-items-center rounded-md text-[var(--ink-3)] hover:bg-[#f2f2f3]" aria-label={show ? 'Hide password' : 'Show password'}>{show ? <EyeOff className="size-4" /> : <Eye className="size-4" />}</button></div>
        </Field>
        <div className="flex items-center justify-between text-[13px]">
          <label className="flex cursor-pointer items-center gap-2 font-semibold text-[var(--ink-2)]"><input type="checkbox" defaultChecked className="size-4 accent-[#111]" />Remember this device</label>
          <button type="button" onClick={() => setModal('forgot')} className="cursor-pointer font-bold text-[var(--ink)] hover:text-[var(--accent)]">Forgot password?</button>
        </div>
        {err && <Notice tone="critical" title="Could not sign in">{err}</Notice>}
        <Button variant="primary" type="submit" className="h-11 w-full text-[14px]" disabled={busy}>{busy ? <><span className="size-4 animate-spin rounded-full border-2 border-white/30 border-t-white" />Signing in…</> : <>Sign in<ArrowRight className="size-4" /></>}</Button>
      </form>
      <button onClick={() => { setId(demo.no); setPw(DEMO_PASSWORD); setErr(''); }} className="mt-3 flex w-full cursor-pointer items-center justify-center gap-1.5 rounded-xl border border-dashed border-[var(--line-strong)] py-2 text-[12.5px] font-semibold text-[var(--ink-3)] hover:border-[#111] hover:text-[var(--ink)]"><Wand2 className="size-3.5" />Fill demo details ({demo.no} · {DEMO_PASSWORD})</button>

      <div className="my-6 flex items-center gap-3 text-[12px] font-semibold text-[var(--ink-3)]"><span className="h-px flex-1 bg-[var(--line)]" />or<span className="h-px flex-1 bg-[var(--line)]" /></div>
      <div>
        <button onClick={() => setModal('google')} className="press flex h-11 w-full cursor-pointer items-center justify-center gap-2.5 rounded-xl border border-[var(--line-strong)] bg-white text-[13.5px] font-bold hover:border-[#111]"><GoogleG />Continue with Google</button>
      </div>
      <p className="mt-5 text-center text-[13px] text-[var(--ink-2)]">New here? <button onClick={toSignUp} className="cursor-pointer font-bold text-[var(--ink)] underline underline-offset-2 hover:text-[var(--accent)]">Create a free account</button> — then apply for membership from inside.</p>
      <p className="mt-3 text-center text-[12.5px] leading-relaxed text-[var(--ink-3)]">No SMS codes are sent, so signing in is always free.</p>

      {modal === 'google' && <GoogleChooser email={demo.email} name={rep.name} onClose={() => setModal(null)} onPick={() => { setModal(null); onLogin('Google'); }} />}
      {modal === 'forgot' && <ForgotPassword email={demo.email} onClose={() => setModal(null)} />}
    </div>
  );
}

export function GoogleG({ className = 'size-[18px]' }: { className?: string }) {
  return (
    <svg viewBox="0 0 48 48" className={className} aria-hidden>
      <path fill="#FFC107" d="M43.6 20.5H42V20H24v8h11.3C33.7 32.7 29.2 36 24 36c-6.6 0-12-5.4-12-12s5.4-12 12-12c3 0 5.8 1.1 7.9 3l5.7-5.7C34.1 6.1 29.3 4 24 4 12.9 4 4 12.9 4 24s8.9 20 20 20 20-8.9 20-20c0-1.2-.1-2.3-.4-3.5z" />
      <path fill="#FF3D00" d="m6.3 14.7 6.6 4.8C14.7 15.1 19 12 24 12c3 0 5.8 1.1 7.9 3l5.7-5.7C34.1 6.1 29.3 4 24 4 16.3 4 9.7 8.3 6.3 14.7z" />
      <path fill="#4CAF50" d="M24 44c5.2 0 9.9-2 13.4-5.2l-6.2-5.2C29.2 35.1 26.7 36 24 36c-5.2 0-9.6-3.3-11.3-8l-6.5 5C9.5 39.6 16.2 44 24 44z" />
      <path fill="#1976D2" d="M43.6 20.5H42V20H24v8h11.3c-.8 2.2-2.2 4.2-4.1 5.6l6.2 5.2C37 39.2 44 34 44 24c0-1.2-.1-2.3-.4-3.5z" />
    </svg>
  );
}

function GoogleChooser({ email, name, onClose, onPick }: { email: string; name: string; onClose: () => void; onPick: () => void }) {
  const [busy, setBusy] = useState(false);
  return (
    <Modal open onClose={onClose} width={420} title="Choose an account" subtitle="to continue to GCCI Member Portal">
      <div className="-mx-1 space-y-1">
        <button onClick={() => { setBusy(true); setTimeout(onPick, 700); }} className="flex w-full cursor-pointer items-center gap-3 rounded-xl px-3 py-3 text-left hover:bg-[#f4f4f5]">
          <span className="grid size-9 place-items-center rounded-full bg-[#1976D2] text-[14px] font-bold text-white">{name[0]}</span>
          <span className="min-w-0 flex-1"><span className="block text-[14px] font-bold">{name}</span><span className="block truncate text-[12.5px] text-[var(--ink-3)]">{email.replace(/^info@/, `${name.split(' ')[0].toLowerCase()}.`).replace(/\.pk$/, '.pk')}</span></span>
          {busy ? <span className="size-4 animate-spin rounded-full border-2 border-[var(--line-strong)] border-t-[#1976D2]" /> : <ChevronRight className="size-4 text-[var(--ink-3)]" />}
        </button>
        <div className="flex items-center gap-3 rounded-xl px-3 py-3 text-[13.5px] font-semibold text-[var(--ink-3)]"><span className="grid size-9 place-items-center rounded-full border border-[var(--line)]"><User className="size-4" /></span>Use another account</div>
      </div>
      <p className="mt-3 border-t border-[var(--line)] pt-3 text-[12px] leading-relaxed text-[var(--ink-3)]">Demo of Google sign-in. GCCI receives only your name and email — never your Google password. The account must already be linked to a member firm.</p>
    </Modal>
  );
}


function ForgotPassword({ email, onClose }: { email: string; onClose: () => void }) {
  const [sent, setSent] = useState(false);
  return (
    <Modal open onClose={onClose} width={480} title="Reset your password" subtitle="Two free ways — no SMS needed">
      {sent ? (
        <div className="py-4 text-center"><CheckCircle2 className="mx-auto size-10 text-[var(--good)]" /><div className="mt-3 text-[15px] font-bold">Reset link sent</div><p className="mt-1 text-[13px] text-[var(--ink-3)]">Check {maskEmail(email)}. The link works once and expires in 30 minutes.</p><Button className="mt-5" onClick={onClose}>Back to sign in</Button></div>
      ) : (
        <div className="space-y-3">
          <button onClick={() => setSent(true)} className="flex w-full cursor-pointer items-start gap-3 rounded-2xl border border-[var(--line)] p-4 text-left hover:border-[#111]">
            <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-[#111] text-white"><Mail className="size-4" /></span>
            <span><span className="block text-[14px] font-bold">Email me a reset link</span><span className="block text-[12.5px] text-[var(--ink-3)]">Sent to the email on your record: {maskEmail(email)}</span></span>
          </button>
          <div className="flex items-start gap-3 rounded-2xl border border-[var(--line)] p-4">
            <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-[#f2f2f3]"><Store className="size-4" /></span>
            <span><span className="block text-[14px] font-bold">No email? Visit or call the membership desk</span><span className="block text-[12.5px] text-[var(--ink-3)]">Bring the representative’s CNIC, or call (055) 9200391-4. Staff verify you and issue a one-time reset — about 2 minutes.</span></span>
          </div>
        </div>
      )}
    </Modal>
  );
}

/* ================================================================== */
/* Create account — step 1, before any membership application          */
/* ================================================================== */
function CreateAccount({ wantJoin, onCreated, toSignIn }: { wantJoin: boolean; onCreated: (email: string, how: string) => void; toSignIn: () => void }) {
  const [f, setF] = useState({ name: '', email: '', pw: '', agree: true });
  const [show, setShow] = useState(false);
  const [err, setErr] = useState('');
  const [phase, setPhase] = useState<'form' | 'verify' | 'verified'>('form');
  const [google, setGoogle] = useState(false);

  function submit(e: React.FormEvent) {
    e.preventDefault();
    if (!f.name.trim()) return setErr('Please enter your full name.');
    if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(f.email.trim())) return setErr('Please enter a valid email address.');
    if (f.pw.length < 8) return setErr('Password needs at least 8 characters.');
    if (findAccount(f.email)) return setErr('An account with this email already exists — sign in instead.');
    setErr(''); setPhase('verify');
  }
  function verified() {
    saveAccount({ name: f.name.trim(), email: f.email.trim(), pw: f.pw, created: nowIso(), via: 'Email' });
    setPhase('verified');
    setTimeout(() => onCreated(f.email.trim(), 'Password'), 900);
  }
  function viaGoogle() {
    const email = 'abdul.rehman.butt@gmail.com';
    if (!findAccount(email)) saveAccount({ name: 'Abdul Rehman Butt', email, pw: '', created: nowIso(), via: 'Google' });
    onCreated(email, 'Google');
  }

  if (phase !== 'form') return (
    <div className="anim-fade rounded-3xl border border-[var(--line)] bg-white p-7 text-center shadow-[var(--shadow-card)]">
      <div className={cn('mx-auto grid size-16 place-items-center rounded-full', phase === 'verified' ? 'bg-[var(--good-soft)] text-[var(--good-ink)]' : 'bg-[#111] text-white')}>{phase === 'verified' ? <Check className="size-8" strokeWidth={3} /> : <Mail className="size-7" />}</div>
      <h2 className="mt-4 font-[family-name:var(--font-display)] text-[22px] font-extrabold tracking-[-0.02em]">{phase === 'verified' ? 'Email confirmed' : 'Check your email'}</h2>
      {phase === 'verify' ? <>
        <p className="mt-1.5 text-[13.5px] text-[var(--ink-3)]">We sent a confirmation link to <span className="font-bold text-[var(--ink)]">{f.email}</span>. Click it to activate your account. Email is free — no SMS needed.</p>
        <div className="mt-5 rounded-2xl border border-dashed border-[var(--line-strong)] p-4 text-left">
          <div className="text-[11px] font-bold tracking-[0.08em] text-[var(--ink-3)] uppercase">Demo inbox</div>
          <div className="mt-1 text-[13.5px] font-bold">GCCI — confirm your email</div>
          <p className="text-[12.5px] text-[var(--ink-3)]">Assalam-o-Alaikum {f.name.split(' ')[0]}, tap below to confirm your GCCI portal account.</p>
          <Button variant="primary" className="mt-3 w-full" onClick={verified}>Confirm my email</Button>
        </div>
        <button onClick={() => setPhase('form')} className="mt-4 cursor-pointer text-[12.5px] font-semibold text-[var(--ink-3)] hover:text-[var(--ink)]">Wrong email? Go back</button>
      </> : <p className="mt-1.5 text-[13.5px] text-[var(--ink-3)]">Signing you in…</p>}
    </div>
  );

  return (
    <div className="anim-fade">
      <h2 className="font-[family-name:var(--font-display)] text-[28px] font-extrabold tracking-[-0.03em]">Create your account</h2>
      <p className="mt-1 text-[14px] text-[var(--ink-3)]">{wantJoin ? 'First create a free account. Then you can apply for GCCI membership from inside.' : 'Free, takes a minute. Apply for membership whenever you are ready.'}</p>
      <button onClick={() => setGoogle(true)} className="press mt-6 flex h-11 w-full cursor-pointer items-center justify-center gap-2.5 rounded-xl border border-[var(--line-strong)] bg-white text-[13.5px] font-bold hover:border-[#111]"><GoogleG />Sign up with Google</button>
      <div className="my-5 flex items-center gap-3 text-[12px] font-semibold text-[var(--ink-3)]"><span className="h-px flex-1 bg-[var(--line)]" />or with your email<span className="h-px flex-1 bg-[var(--line)]" /></div>
      <form onSubmit={submit} className="space-y-4">
        <Field label="Full name"><div className="relative"><User className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-[var(--ink-3)]" /><Input value={f.name} onChange={(e) => setF({ ...f, name: e.target.value })} placeholder="Abdul Rehman Butt" className="pl-9" autoComplete="name" /></div></Field>
        <Field label="Email"><div className="relative"><Mail className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-[var(--ink-3)]" /><Input type="email" value={f.email} onChange={(e) => setF({ ...f, email: e.target.value })} placeholder="you@example.com" className="pl-9" autoComplete="email" /></div></Field>
        <Field label="Password" hint="At least 8 characters.">
          <div className="relative"><Lock className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-[var(--ink-3)]" /><Input type={show ? 'text' : 'password'} value={f.pw} onChange={(e) => setF({ ...f, pw: e.target.value })} className="pr-10 pl-9" autoComplete="new-password" />
            <button type="button" onClick={() => setShow((s) => !s)} className="absolute top-1/2 right-2 grid size-7 -translate-y-1/2 cursor-pointer place-items-center rounded-md text-[var(--ink-3)] hover:bg-[#f2f2f3]" aria-label={show ? 'Hide password' : 'Show password'}>{show ? <EyeOff className="size-4" /> : <Eye className="size-4" />}</button></div>
        </Field>
        <label className="flex cursor-pointer items-start gap-2 text-[12.5px] text-[var(--ink-2)]"><input type="checkbox" checked={f.agree} onChange={(e) => setF({ ...f, agree: e.target.checked })} className="mt-0.5 size-4 accent-[#111]" />I agree to GCCI’s portal terms and privacy notice.</label>
        {err && <Notice tone="critical" title="Please check">{err}</Notice>}
        <Button variant="primary" type="submit" className="h-11 w-full text-[14px]" disabled={!f.agree}>Create account<ArrowRight className="size-4" /></Button>
      </form>
      <button onClick={() => { setF({ name: 'Abdul Rehman Butt', email: `rehman.${Math.floor(Math.random() * 900 + 100)}@gmail.com`, pw: 'gcci-new-2026', agree: true }); setErr(''); }} className="mt-3 flex w-full cursor-pointer items-center justify-center gap-1.5 rounded-xl border border-dashed border-[var(--line-strong)] py-2 text-[12.5px] font-semibold text-[var(--ink-3)] hover:border-[#111] hover:text-[var(--ink)]"><Wand2 className="size-3.5" />Fill demo details</button>
      <p className="mt-5 text-center text-[13px] text-[var(--ink-2)]">Already have an account? <button onClick={toSignIn} className="cursor-pointer font-bold text-[var(--ink)] underline underline-offset-2 hover:text-[var(--accent)]">Sign in</button></p>
      {google && (
        <Modal open onClose={() => setGoogle(false)} width={420} title="Choose an account" subtitle="to continue to GCCI Member Portal">
          <button onClick={viaGoogle} className="flex w-full cursor-pointer items-center gap-3 rounded-xl px-3 py-3 text-left hover:bg-[#f4f4f5]"><span className="grid size-9 place-items-center rounded-full bg-[#1976D2] text-[14px] font-bold text-white">A</span><span className="min-w-0 flex-1"><span className="block text-[14px] font-bold">Abdul Rehman Butt</span><span className="block truncate text-[12.5px] text-[var(--ink-3)]">abdul.rehman.butt@gmail.com</span></span><ChevronRight className="size-4 text-[var(--ink-3)]" /></button>
          <p className="mt-3 border-t border-[var(--line)] pt-3 text-[12px] leading-relaxed text-[var(--ink-3)]">Demo of Google sign-up. Google has already confirmed this email, so no confirmation link is needed.</p>
        </Modal>
      )}
    </div>
  );
}

/* ================================================================== */
/* Join GCCI — online admission with AI document reading               */
/* ================================================================== */
type DocKey = 'cnic' | 'ntn' | 'reg';
const SAMPLE = {
  typedFirm: 'Rehman Fans Industries',
  firm: 'Rehman Fan Industries',
  ntn: '7245519-3',
  address: '41-B, Small Industrial Estate, Gujranwala',
  rep: 'Abdul Rehman Butt',
  father: 'Muhammad Rafiq Butt',
  cnic: '34101-6627193-5',
  dob: '14 Aug 1984',
  cnicExpiry: '12 Mar 2031',
  regNo: 'GRW-RF-2018-0442',
  regDate: '03 Feb 2018',
};
const DOCS: Record<DocKey, { label: string; hint: string; fields: [string, string][] }> = {
  cnic: { label: 'CNIC — front', hint: 'Owner or authorised representative', fields: [['Name', SAMPLE.rep], ['Father name', SAMPLE.father], ['CNIC number', SAMPLE.cnic], ['Date of birth', SAMPLE.dob], ['Valid until', SAMPLE.cnicExpiry]] },
  ntn: { label: 'NTN certificate', hint: 'From FBR IRIS', fields: [['Business name', SAMPLE.firm], ['NTN', SAMPLE.ntn], ['Registered address', SAMPLE.address], ['Principal activity', 'Manufacture of electric fans']] },
  reg: { label: 'Registration', hint: 'Registrar of Firms / SECP', fields: [['Registration no.', SAMPLE.regNo], ['Registered on', SAMPLE.regDate], ['Type', 'Sole proprietorship'], ['Proprietor', SAMPLE.rep]] },
};

export function Join({ account, onCancel, onDone }: { account: PortalAccount; onCancel: () => void; onDone: (memberId: string) => void }) {
  const { state, update, toast } = useDemo();
  const steps = ['Firm', 'Scan documents', 'Check details', 'Pay & submit'];
  const [step, setStep] = useState(0);
  const [cls, setCls] = useState<'Corporate' | 'Associate'>('Corporate');
  const [btype, setBtype] = useState('Sole proprietor');
  const [sector, setSector] = useState('Electric fans');
  const [firm, setFirm] = useState(SAMPLE.typedFirm);
  const [scanned, setScanned] = useState<Record<DocKey, 'none' | 'scanning' | 'done'>>({ cnic: 'none', ntn: 'none', reg: 'none' });
  const [fixedName, setFixedName] = useState(false);
  const [details, setDetails] = useState({ products: 'Ceiling fans, pedestal fans, exhaust fans', markets: 'Saudi Arabia, Kenya', mobile: '0321-6627193', email: account.email, employees: '45', consent: true });
  const [channel, setChannel] = useState<PaymentChannel>('JazzCash');
  const [paying, setPaying] = useState<'idle' | 'busy' | 'paid'>('idle');
  const [appNo, setAppNo] = useState('');
  const [newId, setNewId] = useState('');
  const fee = admissionFee(cls);
  const allScanned = (Object.values(scanned) as string[]).every((s) => s === 'done');

  function scan(k: DocKey) {
    setScanned((s) => ({ ...s, [k]: 'scanning' }));
    setTimeout(() => setScanned((s) => ({ ...s, [k]: 'done' })), 1700);
  }

  function submit() {
    setPaying('busy');
    setTimeout(() => {
      const no = `APP-2026-${String(400 + state.members.filter((m) => m.status === 'Applied').length + 1).padStart(4, '0')}`;
      const at = nowIso();
      const id = `m-new-${Date.now()}`;
      const invId = `inv-new-${Date.now()}`;
      update((d) => {
        const pid = `p-new-${Date.now()}`;
        d.members.unshift({
          id, no, firm: fixedName ? SAMPLE.firm : firm, cls, businessType: btype as Member['businessType'], nature: 'Manufacturer & exporter', sector, city: 'Gujranwala', address: SAMPLE.address,
          ntn: SAMPLE.ntn, phone: details.mobile, email: details.email || '—', joined: at, expiry: '2027-06-30T00:00:00.000Z', status: 'Applied', employees: Number(details.employees) || 10, established: 2018,
          markets: details.markets.split(',').map((x) => x.trim()).filter(Boolean),
          people: [{ id: pid, name: SAMPLE.rep, relation: SAMPLE.father, role: 'Proprietor', gender: 'Male', cnic: SAMPLE.cnic.replace(/-/g, ''), cnicExpiry: '2031-03-12T00:00:00.000Z', mobile: details.mobile.replace(/-/g, '') }],
          repId: pid,
          documents: (['CNIC — proprietor', 'NTN certificate', 'Registration certificate'] as const).map((t, i) => ({ id: `doc-new-${i}-${Date.now()}`, type: t, year: 2026, uploaded: at, uploadedBy: 'Applicant (portal)', source: 'Portal' as const, status: 'Pending review' as const, expiry: i === 0 ? '2031-03-12T00:00:00.000Z' : undefined })),
          photos: [{ version: 1, uploaded: at, source: 'Portal', status: 'Pending review', hue: 210 }],
          history: [{ id: `h-new-${Date.now()}`, date: at, area: 'Membership', text: `Applied online for ${cls} membership — documents read and pre-checked by AI (3 of 3 passed, 1 name corrected by applicant)` }],
          committees: [], directoryConsent: details.consent,
        });
        d.invoices.unshift({ id: invId, no: `INV-2026-${String(9000 + d.invoices.length).padStart(5, '0')}`, memberId: id, head: 'Admission fee', description: `New ${cls} membership with certificate & card`, amount: fee, paid: 0, issued: at, due: at, status: 'Unpaid', billRef: `1001${String(Date.now()).slice(-10)}` });
        recordPayment(d, invId, channel, fee, `${SAMPLE.rep} (Online application)`);
        d.notices.unshift({ id: `n-new-${Date.now()}`, at, title: 'New online application', detail: `${fixedName ? SAMPLE.firm : firm} · ${no} · fee paid by ${channel} · AI pre-check passed`, href: '/members', tone: 'info', read: false });
      });
      saveAccount({ ...account, memberId: id });
      setAppNo(no); setNewId(id); setPaying('paid');
      toast('Application submitted', `${no} · the membership desk has it now`, 'good');
    }, 2200);
  }

  return (
    <div className="anim-fade rounded-3xl border border-[var(--line)] bg-white p-6 shadow-[var(--shadow-card)] sm:p-8">
      {paying !== 'paid' && <>
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div><h2 className="font-[family-name:var(--font-display)] text-[24px] font-extrabold tracking-[-0.03em]">Become a GCCI member</h2><p className="mt-0.5 text-[13.5px] text-[var(--ink-3)]">Applying as {account.name} · {account.email}. About 5 minutes — photos of your documents are enough, AI fills the form.</p></div>
          <span className="inline-flex items-center gap-1.5 rounded-full bg-[var(--accent-soft)] px-3 py-1 text-[12px] font-bold text-[var(--accent-ink)]"><Sparkles className="size-3.5" />AI-assisted</span>
        </div>
        <div className="mt-5"><Stepper steps={steps} current={step} /></div>
      </>}

      <div className="mt-6">
        {step === 0 && (
          <div className="space-y-5">
            <div className="grid gap-3 sm:grid-cols-2">
              {(['Corporate', 'Associate'] as const).map((c) => (
                <button key={c} onClick={() => setCls(c)} className={cn('cursor-pointer rounded-2xl border-2 p-4 text-left transition', cls === c ? 'border-[#111] bg-[#fafafa]' : 'border-[var(--line)] hover:border-[var(--line-strong)]')}>
                  <div className="flex items-center justify-between"><span className="text-[14.5px] font-bold">{c} class</span>{cls === c && <span className="grid size-5 place-items-center rounded-full bg-[#111] text-white"><Check className="size-3" strokeWidth={3} /></span>}</div>
                  <div className="mt-1 font-[family-name:var(--font-display)] text-[22px] font-extrabold">{pkr(admissionFee(c))}</div>
                  <div className="text-[12px] text-[var(--ink-3)]">{c === 'Corporate' ? 'Companies, firms with NTN & sales tax registration' : 'Traders and small businesses'} · renewal {pkr(c === 'Corporate' ? 5500 : 3500)}/yr</div>
                </button>
              ))}
            </div>
            <div className="grid gap-4 sm:grid-cols-2">
              <Field label="Firm name (as you write it)"><Input value={firm} onChange={(e) => setFirm(e.target.value)} /></Field>
              <Field label="Business type"><Select value={btype} onChange={(e) => setBtype(e.target.value)} options={['Sole proprietor', 'Partnership', 'Private limited', 'Public limited', 'AOP']} /></Field>
              <Field label="What do you make or trade?" className="sm:col-span-2"><Select value={sector} onChange={(e) => setSector(e.target.value)} options={[...SECTORS]} /></Field>
            </div>
          </div>
        )}

        {step === 1 && (
          <div>
            <p className="mb-4 text-[13.5px] text-[var(--ink-2)]">Take a photo of each document. AI reads it, fills your form and checks that everything matches.</p>
            <div className="grid gap-3 md:grid-cols-3">
              {(Object.keys(DOCS) as DocKey[]).map((k) => <DocSlot key={k} k={k} status={scanned[k]} onScan={() => scan(k)} />)}
            </div>
            {scanned.ntn === 'done' && firm.trim() !== SAMPLE.firm && !fixedName && (
              <div className="anim-fade mt-4"><Notice tone="warning" title="AI found a difference" action={<Button size="sm" variant="primary" onClick={() => { setFixedName(true); setFirm(SAMPLE.firm); }}>Use “{SAMPLE.firm}”</Button>}>You typed “{firm}”, but your NTN certificate says “{SAMPLE.firm}”. Certificates must match FBR’s record.</Notice></div>
            )}
            {fixedName && <div className="anim-fade mt-4"><Notice tone="good" title="Firm name corrected to match FBR">Fixed now — no rejection later.</Notice></div>}
            {allScanned && <div className="anim-fade mt-3"><Notice tone="good" title="All 3 documents read and checked">CNIC valid until {SAMPLE.cnicExpiry} · NTN active · proprietor name matches on CNIC and registration.</Notice></div>}
          </div>
        )}

        {step === 2 && (
          <div className="space-y-4">
            <div className="flex items-center gap-2 rounded-xl bg-[var(--surface-2)] px-3.5 py-2.5 text-[12.5px] font-semibold text-[var(--ink-2)] ring-1 ring-[var(--line)]"><Sparkles className="size-4 text-[var(--accent)]" />Fields marked <AiTag /> were filled from your documents. Check and correct anything.</div>
            <div className="grid gap-4 sm:grid-cols-2">
              <Field label="Firm name"><AiInput value={fixedName ? SAMPLE.firm : firm} /></Field>
              <Field label="NTN"><AiInput value={SAMPLE.ntn} /></Field>
              <Field label="Address" className="sm:col-span-2"><AiInput value={SAMPLE.address} /></Field>
              <Field label="Proprietor / representative"><AiInput value={SAMPLE.rep} /></Field>
              <Field label="CNIC"><AiInput value={SAMPLE.cnic} /></Field>
              <Field label="Mobile number"><Input value={details.mobile} onChange={(e) => setDetails({ ...details, mobile: e.target.value })} /></Field>
              <Field label="Email" hint="From your portal account."><Input value={details.email} onChange={(e) => setDetails({ ...details, email: e.target.value })} /></Field>
              <Field label="Products (for buyers and the directory)" className="sm:col-span-2"><Input value={details.products} onChange={(e) => setDetails({ ...details, products: e.target.value })} /></Field>
              <Field label="Countries you sell to"><Input value={details.markets} onChange={(e) => setDetails({ ...details, markets: e.target.value })} /></Field>
              <Field label="Employees"><Input value={details.employees} onChange={(e) => setDetails({ ...details, employees: e.target.value })} inputMode="numeric" /></Field>
            </div>
            <label className="flex cursor-pointer items-start gap-2.5 rounded-xl border border-[var(--line)] p-3.5 text-[13px]"><input type="checkbox" checked={details.consent} onChange={(e) => setDetails({ ...details, consent: e.target.checked })} className="mt-0.5 size-4 accent-[#111]" /><span><span className="font-bold">List my firm in the public business directory</span><span className="block text-[12.5px] text-[var(--ink-3)]">So foreign buyers and embassies can find you. You can switch this off any time.</span></span></label>
          </div>
        )}

        {step === 3 && paying !== 'paid' && (
          <div className="space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl bg-[#0b0b0c] p-5 text-white">
              <div><div className="text-[12.5px] text-white/60">{cls} membership · certificate & QR card</div><div className="font-[family-name:var(--font-display)] text-[30px] font-extrabold">{pkr(fee)}</div></div>
              <div className="text-right text-[12px] text-white/60"><div>Firm</div><div className="text-[14px] font-bold text-white">{fixedName ? SAMPLE.firm : firm}</div></div>
            </div>
            <div className="grid gap-2 sm:grid-cols-2">
              {([['1Bill', Landmark, 'Any bank app or ATM'], ['Card', Wallet, 'Visa, Mastercard, PayPak'], ['JazzCash', Smartphone, 'Approve in the app'], ['Easypaisa', Smartphone, 'Approve in the app']] as const).map(([c, I, t]) => (
                <button key={c} onClick={() => setChannel(c)} disabled={paying === 'busy'} className={cn('flex cursor-pointer items-center gap-3 rounded-xl border-2 p-3 text-left transition', channel === c ? 'border-[#111]' : 'border-[var(--line)] hover:border-[var(--line-strong)]')}><span className="grid size-9 place-items-center rounded-lg bg-[#f2f2f3]"><I className="size-4" /></span><span><span className="block text-[13.5px] font-bold">{c}</span><span className="block text-[12px] text-[var(--ink-3)]">{t}</span></span></button>
              ))}
            </div>
            {paying === 'busy' && <div className="flex items-center gap-2 rounded-xl bg-[var(--surface-2)] px-4 py-3 text-[13px] font-semibold ring-1 ring-[var(--line)]"><span className="size-4 animate-spin rounded-full border-2 border-[var(--line-strong)] border-t-[var(--accent)]" />{channel === 'JazzCash' || channel === 'Easypaisa' ? `Waiting for you to approve in ${channel}…` : 'Processing payment…'}</div>}
          </div>
        )}

        {paying === 'paid' && (
          <div className="anim-pop py-2 text-center">
            <div className="mx-auto grid size-16 place-items-center rounded-full bg-[var(--good-soft)] text-[var(--good-ink)]"><BadgeCheck className="size-8" /></div>
            <h2 className="mt-4 font-[family-name:var(--font-display)] text-[26px] font-extrabold tracking-[-0.03em]">Application submitted</h2>
            <p className="mt-1 text-[14px] text-[var(--ink-3)]">Application no. <span className="font-mono font-bold text-[var(--ink)]">{appNo}</span> · fee {pkr(fee)} paid by {channel}</p>
            <ol className="mx-auto mt-6 max-w-[420px] space-y-2.5 text-left">
              {[['Documents read and checked by AI', true], ['Fee paid — receipt and voucher posted automatically', true], ['Membership desk reviews (usually within a day)', false], ['Certificate & QR card unlock in your portal', false]].map(([t, ok]) => (
                <li key={t as string} className="flex items-center gap-3 text-[13.5px]"><span className={cn('grid size-6 place-items-center rounded-full', ok ? 'bg-[var(--good)] text-white' : 'bg-[#f0f0f1] text-[var(--ink-3)]')}>{ok ? <Check className="size-3.5" strokeWidth={3} /> : <span className="size-1.5 rounded-full bg-current" />}</span><span className={ok ? 'font-semibold' : 'text-[var(--ink-2)]'}>{t as string}</span></li>
              ))}
            </ol>
            <div className="mt-7 flex flex-wrap justify-center gap-2">
              <Link href="/members?tab=applications" target="_blank"><Button icon={<Building2 className="size-4" />}>See it in the staff ERP ↗</Button></Link>
              <Button variant="primary" onClick={() => onDone(newId)}>Go to my account<ArrowRight className="size-4" /></Button>
            </div>
          </div>
        )}
      </div>

      {paying !== 'paid' && (
        <div className="mt-7 flex flex-wrap items-center justify-between gap-3 border-t border-[var(--line)] pt-5">
          <Button variant="ghost" onClick={() => (step === 0 ? onCancel() : setStep((s) => s - 1))} disabled={paying === 'busy'} icon={<ArrowLeft className="size-4" />}>{step === 0 ? 'Cancel' : 'Back'}</Button>
          {step < 3 ? (
            <Button variant="primary" onClick={() => setStep((s) => s + 1)} disabled={(step === 0 && !firm.trim()) || (step === 1 && (!allScanned || (firm.trim() !== SAMPLE.firm && !fixedName)))}>Continue<ArrowRight className="size-4" /></Button>
          ) : (
            <Button variant="accent" onClick={submit} disabled={paying === 'busy'}>Pay {pkr(fee)} & submit<ArrowRight className="size-4" /></Button>
          )}
        </div>
      )}
    </div>
  );
}

function DocSlot({ k, status, onScan }: { k: DocKey; status: 'none' | 'scanning' | 'done'; onScan: () => void }) {
  const d = DOCS[k];
  return (
    <div className={cn('flex flex-col rounded-2xl border-2 p-3.5 transition', status === 'done' ? 'border-[var(--good)]/50 bg-[#fbfefb]' : 'border-dashed border-[var(--line-strong)]')}>
      <div className="flex items-center justify-between"><span className="text-[13.5px] font-bold">{d.label}</span>{status === 'done' && <CheckCircle2 className="size-4 text-[var(--good)]" />}</div>
      <div className="text-[11.5px] text-[var(--ink-3)]">{d.hint}</div>
      <div className="relative mt-3 h-[104px] overflow-hidden rounded-xl bg-gradient-to-br from-[#eef3ee] to-[#dfe8e4] ring-1 ring-[var(--line)]">
        {status === 'none' ? (
          <button onClick={onScan} className="absolute inset-0 grid cursor-pointer place-items-center bg-white text-[var(--ink-2)] transition hover:bg-[#fafafa]"><span className="flex flex-col items-center gap-1.5 text-[12.5px] font-bold"><span className="grid size-10 place-items-center rounded-full bg-[#111] text-white"><Camera className="size-4" /></span>Take photo</span></button>
        ) : (
          <>
            <FakeDoc k={k} />
            {status === 'scanning' && <><span className="scan-line absolute inset-x-0 h-0.5 bg-[var(--accent)] shadow-[0_0_14px_3px_rgb(232_40_43/55%)]" /><span className="absolute right-2 bottom-2 inline-flex items-center gap-1 rounded-full bg-[#111]/85 px-2 py-0.5 text-[10.5px] font-bold text-white"><ScanLine className="size-3" />Reading…</span></>}
          </>
        )}
      </div>
      {status === 'done' && (
        <dl className="anim-fade mt-3 space-y-1">
          {d.fields.map(([a, b]) => <div key={a} className="flex justify-between gap-2 text-[11.5px]"><dt className="text-[var(--ink-3)]">{a}</dt><dd className="truncate text-right font-bold">{b}</dd></div>)}
        </dl>
      )}
    </div>
  );
}

function FakeDoc({ k }: { k: DocKey }) {
  if (k === 'cnic') return (
    <div className="absolute inset-2 rounded-lg bg-gradient-to-br from-[#e8f3ea] to-[#cfe6d4] p-2">
      <div className="text-[6.5px] font-bold tracking-wide text-[#1f6b35]">PAKISTAN · NATIONAL IDENTITY CARD</div>
      <div className="mt-1.5 flex gap-2"><div className="h-12 w-9 rounded bg-[#9fb8a6]" /><div className="flex-1 space-y-1 pt-0.5">{[80, 60, 70, 50].map((w, i) => <div key={i} className="h-1.5 rounded bg-[#1f3b29]/35" style={{ width: `${w}%` }} />)}</div></div>
      <div className="mt-1.5 font-mono text-[7px] font-bold text-[#1f3b29]">{SAMPLE.cnic}</div>
    </div>
  );
  return (
    <div className="absolute inset-2 rounded-lg bg-white p-2 shadow-sm">
      <div className="flex items-center gap-1"><div className="size-3 rounded-full bg-[#1f6b35]/70" /><div className="text-[6.5px] font-bold tracking-wide">{k === 'ntn' ? 'FEDERAL BOARD OF REVENUE · NTN CERTIFICATE' : 'REGISTRAR OF FIRMS · CERTIFICATE'}</div></div>
      <div className="mt-2 space-y-1">{[90, 65, 80, 55, 70].map((w, i) => <div key={i} className="h-1.5 rounded bg-[#111]/15" style={{ width: `${w}%` }} />)}</div>
      <div className="mt-1.5 text-[7px] font-bold">{k === 'ntn' ? SAMPLE.firm : SAMPLE.regNo}</div>
    </div>
  );
}

function AiTag() { return <span className="inline-flex items-center gap-0.5 rounded bg-[var(--accent-soft)] px-1 py-px text-[10px] font-bold text-[var(--accent-ink)]"><Sparkles className="size-2.5" />AI</span>; }
function AiInput({ value }: { value: string }) {
  const [v, setV] = useState(value);
  return <div className="relative"><Input value={v} onChange={(e) => setV(e.target.value)} className="pr-12" /><span className="absolute top-1/2 right-2.5 -translate-y-1/2"><AiTag /></span></div>;
}

