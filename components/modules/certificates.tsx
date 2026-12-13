'use client';

import { Emblem, Logo } from '@/components/brand';
import React, { useMemo, useState } from 'react';
import { IdCard, Printer, ScanLine, ShieldCheck } from 'lucide-react';
import { useDemo } from '@/lib/store';
import { repOf, sampleVerifyCode } from '@/lib/actions';
import type { Member } from '@/lib/types';
import { date, nowIso } from '@/lib/format';
import { Button, Card, CardHeader, DataTable, Modal, PageHeader, Portrait, QrCode, SearchInput, StatTile, StatusPill, Tabs } from '@/components/ui';
import { Bars } from '@/components/charts';

export function MembershipCertificate({ member }: { member: Member }) {
  const rep = repOf(member);
  const photo = member.photos.find((p) => p.status === 'Current') ?? member.photos[0];
  const serial = member.no.replace(/\//g, '-');
  return (
    <div className="relative overflow-hidden rounded-xl border-[6px] border-double border-[#111] bg-[#fffdf7] p-8 text-[#111]" style={{ backgroundImage: 'radial-gradient(circle at 50% 50%, rgb(232 40 43 / 4%) 0, transparent 60%)' }}>
      <div className="pointer-events-none absolute inset-0 grid place-items-center opacity-[0.06]"><Emblem className="size-[360px]" /></div>
      <div className="relative text-center">
        <Logo className="mx-auto w-[300px]" />
        <div className="mt-1 text-[11px] text-[#55555c]">Aiwan-e-Tijarat, GT Road, Gujranwala · Licensed under the Trade Organizations Act 2013</div>
        <div className="mt-5 font-[family-name:var(--font-display)] text-[30px] font-bold tracking-[-0.01em]">Certificate of Membership</div>
        <div className="mx-auto mt-1 h-px w-40 bg-[#111]/40" />
      </div>
      <div className="relative mt-6 flex gap-6">
        <Portrait name={rep.name} hue={photo?.hue ?? 150} size={84} />
        <div className="flex-1 text-[14px] leading-relaxed">
          This is to certify that <b className="text-[16px]">{member.firm}</b>, represented by <b>{rep.name}</b>, is a <b>{member.cls}</b> member of the Gujranwala Chamber of Commerce & Industry under membership number <b className="font-mono">{member.no}</b>.
          <div className="mt-3 grid grid-cols-3 gap-3 text-[12.5px]">
            <div><div className="text-[#55555c]">NTN</div><div className="font-medium">{member.ntn}</div></div>
            <div><div className="text-[#55555c]">Member since</div><div className="font-medium">{date(member.joined)}</div></div>
            <div><div className="text-[#55555c]">Valid until</div><div className="font-medium">{date(member.expiry)}</div></div>
          </div>
        </div>
      </div>
      <div className="relative mt-8 flex flex-wrap items-end justify-between gap-x-3 gap-y-2">
        <div className="text-center"><div className="font-[family-name:var(--font-display)] text-[20px] italic text-[#c41a1d]">Shahid Mehmood</div><div className="mt-1 w-40 border-t border-[#111]/40 pt-1 text-[11.5px]">Secretary General</div></div>
        <div className="flex flex-col items-center gap-1"><div className="rounded-md bg-white p-1.5 ring-1 ring-[#111]/30"><QrCode value={serial} size={74} /></div><div className="font-mono text-[10px]">Verify: gcci.org.pk/verify/{serial}</div></div>
        <div className="text-center"><div className="font-[family-name:var(--font-display)] text-[20px] italic text-[#c41a1d]">Haroon R. Butt</div><div className="mt-1 w-40 border-t border-[#111]/40 pt-1 text-[11.5px]">President</div></div>
      </div>
      <div className="relative mt-4 text-center font-mono text-[10px] text-[#55555c]">Paper serial CP-018411 · Issued {date(nowIso())} · Photo version {photo?.version ?? 1}</div>
    </div>
  );
}

export function CertificatesModule() {
  const { state, toast, log } = useDemo();
  const [tab, setTab] = useState<'queue' | 'issued' | 'verify'>('queue');
  const [q, setQ] = useState('');
  const [preview, setPreview] = useState<Member | null>(null);
  const [printed, setPrinted] = useState<string[]>([]);

  const queue = useMemo(() => state.members.filter((m) => m.status === 'Active' && new Date(m.joined).getFullYear() === 2026 || (m.status === 'Active' && m.history.some((h) => h.text.startsWith('Paid Annual'))) ).filter((m) => !printed.includes(m.id)).slice(0, 14), [state.members, printed]);
  const issued = useMemo(() => state.members.filter((m) => m.status === 'Active').slice(0, 60).map((m, i) => ({ id: m.id, member: m, kind: i % 3 === 0 ? 'ID card' : 'Membership certificate', serial: `${i % 3 === 0 ? 'IDC' : 'MC'}/2026/${String(400 + i).padStart(4, '0')}`, issued: new Date(2026, (i % 11), 3 + (i % 25)).toISOString(), paper: i % 3 === 0 ? `PVC-${2100 + i}` : `CP-0${18000 + i}`, status: i === 7 ? 'Reprinted' : 'Issued' })).filter((r) => !q || `${r.member.firm} ${r.serial}`.toLowerCase().includes(q.toLowerCase())), [state.members, q]);
  const verifications = [
    { id: 'v1', at: '2026-12-12T09:42:00+05:00', doc: 'VL/2026/0412', who: 'Embassy of Saudi Arabia, Islamabad', result: 'Valid' },
    { id: 'v2', at: '2026-12-12T08:10:00+05:00', doc: 'GCCI-C-2011-00131', who: 'Habib Bank Ltd (trade finance)', result: 'Valid' },
    { id: 'v3', at: '2026-12-11T16:25:00+05:00', doc: 'CO/2026/0981', who: 'Al-Rajhi Trading, Riyadh', result: 'Valid' },
    { id: 'v4', at: '2026-12-11T12:03:00+05:00', doc: 'VL/2025/0077', who: 'Unknown (Dubai IP)', result: 'Expired' },
    { id: 'v5', at: '2026-12-10T15:47:00+05:00', doc: 'GCCI-A-2019-00999', who: 'Unknown', result: 'Not found' },
  ];

  return (
    <div>
      <PageHeader no={5} title="Certificates & ID Cards" description="Membership certificates and ID cards print with the current photo and a QR code. Anyone can verify a document online; every print consumes a serial-numbered sheet from stock." />
      <div className="mb-4 grid grid-cols-2 gap-4 xl:grid-cols-4">
        <StatTile label="Waiting to print" value={queue.length} hint="New and renewed members" />
        <StatTile label="Issued this year" value="1,912" delta="+9%" />
        <StatTile label="QR verifications (30 days)" value="1,284" hint="Embassies, banks, buyers" />
        <StatTile label="Security paper in stock" value="1,600" hint="Serials CP-018400 onward" />
      </div>
      <div className="mb-4 grid gap-4 xl:grid-cols-3">
        <Card className="xl:col-span-2">
          <CardHeader title="Documents issued per month, 2026" subtitle="Certificates and ID cards together" />
          <div className="px-5 pb-4"><Bars height={190} xKey="m" series={['n']} labels={{ n: 'Issued' }} fmt={(v) => String(v)} data={['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'].map((m, i) => ({ m, n: [412, 388, 301, 96, 74, 81, 102, 88, 93, 140, 77, 60][i] }))} /></div>
        </Card>
        <Card className="p-5">
          <div className="flex items-center gap-2 text-[13px] font-semibold"><ShieldCheck className="size-4 text-[var(--brand)]" />How verification works</div>
          <ol className="mt-3 list-decimal space-y-2 pl-4 text-[12.5px] text-[var(--ink-2)]">
            <li>Every certificate, card and letter carries a QR code with its serial.</li>
            <li>Scanning opens the GCCI verification page — no login needed.</li>
            <li>The page shows only what is printed: type, number, firm, dates and status.</li>
            <li>Cancelled or expired documents show clearly as not valid.</li>
          </ol>
          <a href={`/verify/${sampleVerifyCode(state)}`} target="_blank" className="mt-4 inline-flex items-center gap-1.5 text-[12.5px] font-medium text-[var(--brand)] hover:underline"><ScanLine className="size-3.5" />Try the verification page</a>
        </Card>
      </div>
      <Card>
        <Tabs className="px-3" value={tab} onChange={setTab} tabs={[{ value: 'queue', label: 'Print queue', count: queue.length }, { value: 'issued', label: 'Issued register', count: issued.length }, { value: 'verify', label: 'Verification log', count: verifications.length }]} />
        {tab === 'queue' && (
          <DataTable rows={queue} empty="Print queue is empty" columns={[
            { key: 'firm', label: 'Member', render: (m) => <div><div className="font-medium">{m.firm}</div><div className="font-mono text-[11.5px] text-[var(--ink-3)]">{m.no}</div></div> },
            { key: 'cls', label: 'Class' },
            { key: 'rep', label: 'Printed name', render: (m) => repOf(m).name },
            { key: 'expiry', label: 'Valid till', render: (m) => date(m.expiry) },
            { key: 'act', label: '', align: 'right', render: (m) => (
              <div className="flex justify-end gap-1.5" onClick={(e) => e.stopPropagation()}>
                <Button size="sm" variant="ghost" onClick={() => setPreview(m)}>Preview</Button>
                <Button size="sm" icon={<IdCard className="size-3.5" />} onClick={() => { log('Printed ID card', m.no); toast('ID card printed', m.firm, 'good'); }}>Card</Button>
                <Button size="sm" variant="primary" icon={<Printer className="size-3.5" />} onClick={() => { setPrinted((p) => [...p, m.id]); log('Printed certificate', m.no); toast('Certificate printed', `${m.firm} · paper serial consumed`, 'good'); }}>Certificate</Button>
              </div>
            ) },
          ]} onRowClick={(m) => setPreview(m)} />
        )}
        {tab === 'issued' && (
          <>
            <div className="px-4 py-3"><SearchInput value={q} onChange={setQ} placeholder="Firm or serial…" className="max-w-[320px]" /></div>
            <DataTable rows={issued} columns={[
              { key: 'serial', label: 'Serial', render: (r) => <span className="font-mono text-[12px] whitespace-nowrap">{r.serial}</span> },
              { key: 'kind', label: 'Document' },
              { key: 'firm', label: 'Member', render: (r) => r.member.firm },
              { key: 'issued', label: 'Issued', render: (r) => date(r.issued) },
              { key: 'paper', label: 'Paper / card serial', render: (r) => <span className="font-mono text-[12px] whitespace-nowrap">{r.paper}</span> },
              { key: 'status', label: 'Status', render: (r) => <StatusPill status={r.status} tone={r.status === 'Reprinted' ? 'info' : 'good'} /> },
            ]} onRowClick={(r) => setPreview(r.member)} />
          </>
        )}
        {tab === 'verify' && (
          <DataTable rows={verifications} columns={[
            { key: 'at', label: 'Time', render: (r) => new Date(r.at).toLocaleString('en-GB', { day: '2-digit', month: 'short', hour: '2-digit', minute: '2-digit' }) },
            { key: 'doc', label: 'Document', render: (r) => <span className="font-mono text-[12px] whitespace-nowrap">{r.doc}</span> },
            { key: 'who', label: 'Checked by' },
            { key: 'result', label: 'Result', render: (r) => <StatusPill status={r.result} tone={r.result === 'Valid' ? 'good' : r.result === 'Expired' ? 'warning' : 'critical'} /> },
          ]} />
        )}
      </Card>
      {preview && (
        <Modal open onClose={() => setPreview(null)} width={860} title="Certificate preview" subtitle={preview.firm} footer={<><Button onClick={() => setPreview(null)}>Close</Button><Button variant="primary" icon={<Printer className="size-4" />} onClick={() => { setPrinted((p) => [...p, preview.id]); log('Printed certificate', preview.no); toast('Certificate printed', preview.firm, 'good'); setPreview(null); }}>Print</Button></>}>
          <MembershipCertificate member={preview} />
        </Modal>
      )}
    </div>
  );
}
