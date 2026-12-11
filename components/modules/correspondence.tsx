'use client';

import { Emblem, Logo } from '@/components/brand';
import React, { useEffect, useMemo, useState } from 'react';
import { useSearchParams } from 'next/navigation';
import { FilePlus2, Inbox, Lock, Send, Upload } from 'lucide-react';
import { useDemo } from '@/lib/store';
import type { InwardEntry, Letter, LetterStage } from '@/lib/types';
import { cn, date, dateTime, daysBetween, nowIso } from '@/lib/format';
import { Button, Card, DataTable, Drawer, Field, Input, Modal, Notice, PageHeader, QrCode, SearchInput, Select, StatTile, StatusPill, Stepper, Tabs, Textarea } from '@/components/ui';

const STAGES: LetterStage[] = ['Draft', 'Under review', 'Text approved', 'Finalized', 'Signed', 'Diary number allotted', 'Dispatched', 'Filed'];
const NEXT: Partial<Record<LetterStage, { to: LetterStage; label: string }>> = {
  Draft: { to: 'Under review', label: 'Send for review' },
  'Under review': { to: 'Text approved', label: 'Approve text' },
  'Text approved': { to: 'Finalized', label: 'Finalize & print' },
  Finalized: { to: 'Signed', label: 'Upload signed scan' },
  Signed: { to: 'Diary number allotted', label: 'Allot diary number' },
  'Diary number allotted': { to: 'Dispatched', label: 'Record dispatch' },
  Dispatched: { to: 'Filed', label: 'File in physical file' },
};
const TEMPLATES: Record<string, string> = {
  'General letter': 'Dear Sir,\n\nWith reference to the above subject, ...\n\nRegards,',
  'Letter to government department': 'Respected Sir,\n\nThe Gujranwala Chamber of Commerce & Industry, representing the business community of the district, wishes to bring to your kind attention ...\n\nYour kind consideration is requested.\n\nRegards,',
  'Meeting notice': 'Dear Member,\n\nA meeting of the Executive Committee will be held on {date} at {time} in the Chamber Hall. The agenda is attached.\n\nRegards,',
  'Membership verification': 'To whom it may concern,\n\nThis is to verify that {firm} is a member of this Chamber under membership no. {no}, valid until {expiry}.\n\nRegards,',
};

export function CorrespondenceModule() {
  const { state, update, toast, log, user, role } = useDemo();
  const params = useSearchParams();
  const [tab, setTab] = useState<'letters' | 'inward' | 'outward'>('letters');
  const [stage, setStage] = useState<'All' | LetterStage>('All');
  const [q, setQ] = useState('');
  const [sel, setSel] = useState<string | null>(null);
  const [creating, setCreating] = useState(params.get('new') === '1');
  const [inwardNew, setInwardNew] = useState(false);
  useEffect(() => { if (params.get('new') === '1') setCreating(true); }, [params]);

  const letters = state.letters.filter((l) => (stage === 'All' || l.stage === stage) && (!q || `${l.ref} ${l.subject} ${l.addressee} ${l.diaryNo ?? ''}`.toLowerCase().includes(q.toLowerCase())));
  const selected = state.letters.find((l) => l.id === sel) ?? null;
  const outward = state.letters.filter((l) => l.diaryNo);
  const pipeline = STAGES.map((s) => ({ s, n: state.letters.filter((l) => l.stage === s).length }));

  function move(l: Letter) {
    const nx = NEXT[l.stage];
    if (!nx) return;
    const outSeq = state.letters.filter((x) => x.diaryNo).length + 298;
    update((d) => {
      const t = d.letters.find((x) => x.id === l.id)!;
      t.stage = nx.to;
      if (nx.to === 'Diary number allotted') t.diaryNo = `GCCI/OUT/2026/${String(outSeq).padStart(6, '0')}`;
      if (nx.to === 'Dispatched') t.dispatchMode = 'Registered post + email';
      if (nx.to === 'Filed') t.fileNo = t.fileNo ?? 'GCCI/F/2026/014';
      t.versions.push({ v: t.versions.length + 1, at: nowIso(), by: `${user.name} (${role})`, note: nx.label });
    });
    log(nx.label, l.ref, l.subject);
    toast(nx.label, nx.to === 'Diary number allotted' ? `Outward diary GCCI/OUT/2026/${String(outSeq).padStart(6, '0')}` : nx.to === 'Signed' ? 'Signed scan matched to the finalized PDF (page count and QR)' : l.ref, 'good');
  }

  return (
    <div>
      <PageHeader no={6} title="Letters & Diary" description="Every letter goes through nine controlled steps. Once finalized, the text is locked; the diary number is allotted only after the signed copy is scanned. Inward mail is diarized, marked to an officer and tracked to reply."
        actions={<>
          <Button icon={<Inbox className="size-4" />} onClick={() => setInwardNew(true)}>Diarize inward mail</Button>
          <Button variant="primary" icon={<FilePlus2 className="size-4" />} onClick={() => setCreating(true)}>Draft letter</Button>
        </>} />

      <div className="mb-4 grid grid-cols-2 gap-4 xl:grid-cols-4">
        <StatTile label="Letters in progress" value={state.letters.filter((l) => !['Filed', 'Cancelled', 'Dispatched'].includes(l.stage)).length} />
        <StatTile label="Waiting for signed scan" value={state.letters.filter((l) => l.stage === 'Finalized').length} hint="Diary number blocked until upload" />
        <StatTile label="Inward awaiting reply" value={state.inward.filter((i) => i.status === 'Marked' || i.status === 'Under process').length} hint={`${state.inward.filter((i) => daysBetween(i.due) < 0 && i.status !== 'Replied' && i.status !== 'Filed').length} past due date`} />
        <StatTile label="Outward this year" value={outward.length + 290} />
      </div>

      <Card className="mb-4 p-4">
        <div className="mb-2 text-[12px] font-semibold tracking-[0.05em] text-[var(--ink-3)] uppercase">Letter pipeline</div>
        <div className="grid grid-cols-4 gap-2 lg:grid-cols-8">
          {pipeline.map(({ s, n }, i) => (
            <button key={s} onClick={() => { setTab('letters'); setStage(stage === s ? 'All' : s); }} className={cn('cursor-pointer rounded-xl border p-3 text-left transition', stage === s ? 'border-[var(--brand)] bg-[var(--brand-tint)]' : 'border-[var(--line)] hover:bg-[#fafaf8]')}>
              <div className="text-[11px] text-[var(--ink-3)] tnum">Step {i + 1}</div>
              <div className="truncate text-[12.5px] font-medium">{s}</div>
              <div className="mt-1 font-[family-name:var(--font-display)] text-[20px] font-bold tnum">{n}</div>
            </button>
          ))}
        </div>
      </Card>

      <Card>
        <Tabs className="px-3" value={tab} onChange={setTab} tabs={[{ value: 'letters', label: 'Letters', count: state.letters.length }, { value: 'inward', label: 'Inward diary', count: state.inward.length }, { value: 'outward', label: 'Outward diary', count: outward.length }]} />
        <div className="flex items-center gap-3 px-4 py-3"><SearchInput value={q} onChange={setQ} placeholder="Reference, subject, addressee, diary no…" className="w-full max-w-[340px]" />{stage !== 'All' && tab === 'letters' && <Button size="sm" variant="ghost" onClick={() => setStage('All')}>Clear stage filter</Button>}</div>
        {tab === 'letters' && (
          <DataTable rows={letters} onRowClick={(r) => setSel(r.id)} columns={[
            { key: 'ref', label: 'Reference', render: (r) => <span className="font-mono text-[12px] whitespace-nowrap">{r.ref}</span> },
            { key: 'subject', label: 'Subject', render: (r) => <span className="font-medium">{r.subject}</span> },
            { key: 'addressee', label: 'To' },
            { key: 'drafter', label: 'Drafted by' },
            { key: 'created', label: 'Created', sort: (r) => r.created, render: (r) => date(r.created) },
            { key: 'stage', label: 'Stage', render: (r) => <span className="flex items-center gap-2"><span className="text-[11px] text-[var(--ink-3)] tnum">{STAGES.indexOf(r.stage) + 1}/8</span><StatusPill status={r.stage} /></span> },
          ]} />
        )}
        {tab === 'inward' && (
          <DataTable rows={state.inward.filter((i) => !q || `${i.diaryNo} ${i.from} ${i.subject}`.toLowerCase().includes(q.toLowerCase()))} columns={[
            { key: 'diaryNo', label: 'Diary no.', render: (r) => <span className="font-mono text-[12px] whitespace-nowrap">{r.diaryNo}</span> },
            { key: 'received', label: 'Received', sort: (r) => r.received, render: (r) => date(r.received) },
            { key: 'from', label: 'From', render: (r) => <span className="font-medium">{r.from}</span> },
            { key: 'subject', label: 'Subject' },
            { key: 'mode', label: 'Mode' },
            { key: 'markedTo', label: 'Marked to' },
            { key: 'due', label: 'Reply due', render: (r) => <span className={daysBetween(r.due) < 0 && !['Replied', 'Filed'].includes(r.status) ? 'font-medium text-[var(--critical-ink)]' : ''}>{date(r.due)}</span> },
            { key: 'status', label: 'Status', render: (r) => <StatusPill status={r.status} /> },
            { key: 'act', label: '', align: 'right', render: (r: InwardEntry) => (r.status !== 'Replied' && r.status !== 'Filed' ? <Button size="sm" onClick={(e) => { e.stopPropagation(); update((d) => { const t = d.inward.find((x) => x.id === r.id)!; t.status = r.status === 'Received' ? 'Marked' : r.status === 'Marked' ? 'Under process' : 'Replied'; }); log('Updated inward entry', r.diaryNo); toast(r.status === 'Received' ? `Marked to ${r.markedTo}` : r.status === 'Marked' ? 'Taken up for action' : 'Reply linked — entry closed', r.diaryNo, 'good'); }}>{r.status === 'Received' ? 'Mark' : r.status === 'Marked' ? 'Start' : 'Close'}</Button> : null) },
          ]} />
        )}
        {tab === 'outward' && (
          <DataTable rows={outward} columns={[
            { key: 'diaryNo', label: 'Outward no.', render: (r) => <span className="font-mono text-[12px] whitespace-nowrap">{r.diaryNo}</span> },
            { key: 'ref', label: 'Letter ref', render: (r) => <span className="font-mono text-[12px] whitespace-nowrap">{r.ref}</span> },
            { key: 'subject', label: 'Subject' },
            { key: 'addressee', label: 'To' },
            { key: 'dispatchMode', label: 'Dispatch', render: (r) => r.dispatchMode ?? '—' },
            { key: 'fileNo', label: 'File', render: (r) => r.fileNo ?? '—' },
            { key: 'stage', label: 'Stage', render: (r) => <StatusPill status={r.stage} /> },
          ]} onRowClick={(r) => setSel(r.id)} />
        )}
      </Card>

      {selected && (
        <Drawer open onClose={() => setSel(null)} width={680} title={selected.subject} subtitle={`${selected.ref} · to ${selected.addressee}`} badge={<StatusPill status={selected.stage} />}
          footer={<>
            {['Draft', 'Under review'].includes(selected.stage) && <Button variant="danger" onClick={() => { update((d) => { d.letters.find((x) => x.id === selected.id)!.stage = 'Cancelled'; }); log('Cancelled letter', selected.ref); toast('Letter cancelled', 'Kept in the register with reason', 'warning'); }}>Cancel letter</Button>}
            {selected.stage === 'Under review' && <Button onClick={() => { update((d) => { const t = d.letters.find((x) => x.id === selected.id)!; t.stage = 'Draft'; t.versions.push({ v: t.versions.length + 1, at: nowIso(), by: user.name, note: 'Returned with comments' }); }); toast('Returned to drafter', 'Comments added', 'info'); }}>Return with comments</Button>}
            {NEXT[selected.stage] && <Button variant="primary" icon={selected.stage === 'Finalized' ? <Upload className="size-4" /> : selected.stage === 'Diary number allotted' ? <Send className="size-4" /> : undefined} onClick={() => move(selected)}>{NEXT[selected.stage]!.label}</Button>}
          </>}>
          <div className="mb-4"><Stepper steps={STAGES} current={Math.max(0, STAGES.indexOf(selected.stage))} /></div>
          {selected.stage === 'Finalized' && <div className="mb-4"><Notice tone="warning" title="Waiting for the signed copy">The diary number is allotted only after the signed letter is scanned and matched to this finalized version.</Notice></div>}
          <div className="relative rounded-xl border border-[var(--line)] bg-[#fffefb] p-6 text-[13px] leading-relaxed">
            {STAGES.indexOf(selected.stage) >= 3 && <span className="absolute top-3 right-3 flex items-center gap-1 rounded-full bg-[#f0f0ee] px-2 py-0.5 text-[11px] text-[var(--ink-2)]"><Lock className="size-3" />Text locked</span>}
            <div className="flex items-start justify-between">
              <div><Logo className="w-[210px]" /><div className="mt-2 font-mono text-[11px] text-[var(--ink-3)]">No. {selected.diaryNo ?? selected.ref} · {date(selected.created)}</div></div>
              {STAGES.indexOf(selected.stage) >= 3 && <QrCode value={selected.ref} size={54} />}
            </div>
            <p className="mt-4">{selected.addressee}</p>
            <p className="mt-3 font-semibold">Subject: {selected.subject}</p>
            {selected.stage === 'Draft' ? (
              <Textarea className="mt-3 min-h-40 bg-white" defaultValue={selected.body} onBlur={(e) => update((d) => { d.letters.find((x) => x.id === selected.id)!.body = e.target.value; })} />
            ) : <p className="mt-3 whitespace-pre-line">{selected.body}</p>}
            <p className="mt-6 text-right">Secretary General</p>
          </div>
          <div className="mt-5 grid grid-cols-2 gap-4 text-[12.5px]">
            <div><div className="text-[var(--ink-3)]">Template</div><div>{selected.template}</div></div>
            <div><div className="text-[var(--ink-3)]">Drafted by → approver</div><div>{selected.drafter} → {selected.approver}</div></div>
            <div><div className="text-[var(--ink-3)]">Outward diary</div><div className="font-mono">{selected.diaryNo ?? '—'}</div></div>
            <div><div className="text-[var(--ink-3)]">Physical file</div><div className="font-mono">{selected.fileNo ?? '—'}</div></div>
          </div>
          <div className="mt-5 text-[12px] font-semibold tracking-[0.05em] text-[var(--ink-3)] uppercase">Versions</div>
          <ol className="mt-2 space-y-1.5 text-[12.5px]">{selected.versions.slice().reverse().map((v) => <li key={v.v} className="flex gap-3"><span className="w-10 shrink-0 font-mono text-[var(--ink-3)]">v{v.v}</span><span className="w-32 shrink-0 text-[var(--ink-3)]">{dateTime(v.at)}</span><span>{v.note} — {v.by}</span></li>)}</ol>
        </Drawer>
      )}

      {creating && <NewLetter onClose={() => setCreating(false)} onCreated={(id) => { setCreating(false); setSel(id); }} />}
      {inwardNew && <NewInward onClose={() => setInwardNew(false)} />}
    </div>
  );
}

function NewLetter({ onClose, onCreated }: { onClose: () => void; onCreated: (id: string) => void }) {
  const { state, update, toast, log, user, role } = useDemo();
  const [template, setTemplate] = useState('Letter to government department');
  const [subject, setSubject] = useState('');
  const [addressee, setAddressee] = useState('The Deputy Commissioner, Gujranwala');
  const [body, setBody] = useState(TEMPLATES[template]);
  return (
    <Modal open onClose={onClose} width={680} title="Draft letter" subtitle="Reference number is allotted now; the outward diary number comes after signing"
      footer={<><Button onClick={onClose}>Cancel</Button><Button variant="primary" disabled={!subject} onClick={() => {
        const id = `lt-${Date.now()}`;
        const ref = `GCCI/LTR/2026/${String(state.letters.length + 420).padStart(4, '0')}`;
        update((d) => { d.letters.unshift({ id, ref, subject, addressee, template, stage: 'Draft', drafter: user.name, approver: 'Secretary General', versions: [{ v: 1, at: nowIso(), by: `${user.name} (${role})`, note: 'Draft created' }], created: nowIso(), body }); });
        log('Drafted letter', ref, subject);
        toast('Draft saved', ref, 'good');
        onCreated(id);
      }}>Save draft</Button></>}>
      <div className="grid grid-cols-2 gap-4">
        <Field label="Template"><Select value={template} onChange={(e) => { setTemplate(e.target.value); setBody(TEMPLATES[e.target.value]); }} options={Object.keys(TEMPLATES)} /></Field>
        <Field label="Addressee"><Input value={addressee} onChange={(e) => setAddressee(e.target.value)} /></Field>
        <Field label="Subject *" className="col-span-2"><Input autoFocus value={subject} onChange={(e) => setSubject(e.target.value)} placeholder="e.g. Load-shedding schedule for industrial feeders" /></Field>
        <Field label="Body" className="col-span-2"><Textarea className="min-h-48" value={body} onChange={(e) => setBody(e.target.value)} /></Field>
      </div>
    </Modal>
  );
}

function NewInward({ onClose }: { onClose: () => void }) {
  const { state, update, toast, log } = useDemo();
  const [from, setFrom] = useState('');
  const [subject, setSubject] = useState('');
  const [mode, setMode] = useState<InwardEntry['mode']>('Post');
  const [markedTo, setMarkedTo] = useState('Secretary General');
  const [pages, setPages] = useState(2);
  return (
    <Modal open onClose={onClose} title="Diarize inward mail" subtitle="Scan the letter; the diary number is stamped on the first page"
      footer={<><Button onClick={onClose}>Cancel</Button><Button variant="primary" disabled={!from || !subject} onClick={() => {
        const diaryNo = `GCCI/IN/2026/${String(state.inward.length + 460).padStart(6, '0')}`;
        update((d) => { d.inward.unshift({ id: `in-${Date.now()}`, diaryNo, received: nowIso(), from, subject, mode, pages, markedTo, due: new Date(Date.now() + 7 * 864e5).toISOString(), status: 'Marked' }); });
        log('Diarized inward mail', diaryNo, `${from} — ${subject}`);
        toast('Inward entry created', `${diaryNo} · marked to ${markedTo} · reply due in 7 days`, 'good');
        onClose();
      }}>Diarize</Button></>}>
      <div className="grid grid-cols-2 gap-4">
        <Field label="From *" className="col-span-2"><Input value={from} onChange={(e) => setFrom(e.target.value)} placeholder="e.g. FBR Regional Tax Office, Gujranwala" /></Field>
        <Field label="Subject *" className="col-span-2"><Input value={subject} onChange={(e) => setSubject(e.target.value)} /></Field>
        <Field label="Mode"><Select value={mode} onChange={(e) => setMode(e.target.value as InwardEntry['mode'])} options={['Hand', 'Post', 'Courier', 'Email', 'Portal', 'Fax']} /></Field>
        <Field label="Pages scanned"><Input type="number" value={pages} onChange={(e) => setPages(Number(e.target.value))} /></Field>
        <Field label="Mark to" className="col-span-2"><Select value={markedTo} onChange={(e) => setMarkedTo(e.target.value)} options={['Secretary General', 'Membership Desk', 'Services Desk', 'Accounts', 'Taxation Committee', 'Events Desk']} /></Field>
      </div>
    </Modal>
  );
}

export { useMemo };
