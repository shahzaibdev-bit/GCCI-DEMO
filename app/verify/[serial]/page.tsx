'use client';

import { Emblem, Logo } from '@/components/brand';
import React, { useState } from 'react';
import Link from 'next/link';
import { useParams, useRouter } from 'next/navigation';
import { CheckCircle2, Search, XCircle } from 'lucide-react';
import { useDemo } from '@/lib/store';
import { repOf } from '@/lib/actions';
import { date, maskCnic } from '@/lib/format';
import { Button, Card, Input, QrCode } from '@/components/ui';

export default function VerifyPage() {
  const { serial } = useParams<{ serial: string }>();
  const router = useRouter();
  const { state, ready } = useDemo();
  const [input, setInput] = useState('');
  const code = decodeURIComponent(serial).toUpperCase();
  const asNo = code.replace(/-/g, '/');
  const member = state.members.find((m) => m.no.toUpperCase() === asNo);
  const service = state.services.find((s) => s.serial && s.serial.toUpperCase() === asNo);
  const sm = service ? state.members.find((m) => m.id === service.memberId) : undefined;

  const valid = member ? member.status === 'Active' || member.status === 'Due for renewal' : service ? service.status === 'Issued' : false;
  const found = !!member || !!service;

  if (!ready) return null;
  return (
    <div className="min-h-dvh bg-[var(--workspace)] px-4 py-10">
      <div className="mx-auto max-w-[560px]">
        <div className="mb-6 text-center">
          <Logo className="mx-auto mb-4 w-[280px]" />
          <h1 className="mt-1 font-[family-name:var(--font-display)] text-[24px] font-bold">Document verification</h1>
        </div>
        <Card className="overflow-hidden">
          <div className={`flex items-center gap-3 px-6 py-5 ${found && valid ? 'bg-[var(--good-soft)] text-[var(--good-ink)]' : 'bg-[var(--critical-soft)] text-[var(--critical-ink)]'}`}>
            {found && valid ? <CheckCircle2 className="size-7" /> : <XCircle className="size-7" />}
            <div><div className="text-[17px] font-semibold">{!found ? 'No document found' : valid ? 'This document is valid' : 'This document is not valid'}</div><div className="text-[12.5px] opacity-90">Checked against GCCI records just now</div></div>
          </div>
          {found && (
            <div className="space-y-3 px-6 py-5 text-[13.5px]">
              {[
                ['Document', member ? 'Membership certificate / ID card' : service!.type],
                ['Number', member ? member.no : service!.serial!],
                ['Member firm', (member ?? sm)!.firm],
                ['Representative', `${repOf((member ?? sm)!).name} (${maskCnic(repOf((member ?? sm)!).cnic)})`],
                ...(member ? [['Valid until', date(member.expiry)], ['Status', member.status]] : [['Issued for', service!.country || '—'], ['Status', service!.status]]),
              ].map(([k, v]) => <div key={k} className="flex justify-between gap-4 border-b border-[#f0f0ee] pb-2 last:border-0"><span className="text-[var(--ink-3)]">{k}</span><span className="text-right font-medium">{v}</span></div>)}
            </div>
          )}
          <div className="flex items-center gap-4 border-t border-[var(--line)] bg-[var(--surface-2)] px-6 py-4"><QrCode value={code} size={52} /><p className="text-[12px] text-[var(--ink-3)]">Only details printed on the document are shown here. For questions call 055-3256701.</p></div>
        </Card>
        <form className="mt-6 flex gap-2" onSubmit={(e) => { e.preventDefault(); if (input) router.push(`/verify/${input.trim().replace(/\//g, '-')}`); }}>
          <Input value={input} onChange={(e) => setInput(e.target.value)} placeholder="Enter another document number" />
          <Button type="submit" icon={<Search className="size-4" />}>Verify</Button>
        </form>
        <div className="mt-6 text-center"><Link href="/" className="text-[12px] text-[var(--ink-3)] hover:underline">Staff ERP</Link></div>
      </div>
    </div>
  );
}
