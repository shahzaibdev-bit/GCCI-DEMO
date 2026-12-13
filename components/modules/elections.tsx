'use client';

import React, { useMemo, useState } from 'react';
import { AlertTriangle, Check, Fingerprint, Lock, Printer, ShieldCheck, Trophy, UserX, Vote } from 'lucide-react';
import { useDemo } from '@/lib/store';
import { memberDue, repOf } from '@/lib/actions';
import type { Member } from '@/lib/types';
import { cn, date, daysBetween, maskCnic, nowIso, num } from '@/lib/format';
import { Avatar, Button, Card, CardHeader, DataTable, Field, Input, Modal, Notice, PageHeader, Portrait, Progress, SearchInput, Segmented, Select, StatTile, StatusPill, Tabs, Tag, Textarea, Timeline } from '@/components/ui';
import { Bars, Legend, SERIES } from '@/components/charts';

type Tab = 'overview' | 'voters' | 'objections' | 'nominations' | 'polling' | 'results';

function eligibility(m: Member, due: number) {
  const reasons: string[] = [];
  if (m.status !== 'Active') reasons.push(`Membership ${m.status.toLowerCase()}`);
  if (due > 0) reasons.push('Dues unpaid at cut-off');
  if (daysBetween(repOf(m).cnicExpiry) < 0) reasons.push('Representative CNIC expired');
  if (daysBetween(m.joined, '2026-10-01') > -365) reasons.push('Less than 1 year as member');
  return reasons;
}

export function ElectionsModule() {
  const { state, update, toast, log, user, role } = useDemo();
  const [tab, setTab] = useState<Tab>('overview');
  const [q, setQ] = useState('');
  const [cls, setCls] = useState<'All' | 'Corporate' | 'Associate'>('All');
  const [show, setShow] = useState<'eligible' | 'excluded'>('eligible');

  const voters = useMemo(() => state.members.filter((m) => m.status !== 'Applied' && m.status !== 'Cancelled').map((m) => ({ id: m.id, m, reasons: eligibility(m, memberDue(state, m.id)) })), [state]);
  const eligible = voters.filter((v) => v.reasons.length === 0);
  const memberById = useMemo(() => Object.fromEntries(state.members.map((m) => [m.id, m])), [state.members]);
  const list = voters.filter((v) => (show === 'eligible' ? v.reasons.length === 0 : v.reasons.length > 0)).filter((v) => cls === 'All' || v.m.cls === cls).filter((v) => !q || `${v.m.firm} ${v.m.no} ${repOf(v.m).name}`.toLowerCase().includes(q.toLowerCase()));
  const turnout = state.pollingVerified.length + state.pollingManual.length;

  return (
    <div>
      <PageHeader no={7} title="Elections & Voters" description="Annual election under the Trade Organizations Act 2013: provisional voter list, objections, final list, nominations and scrutiny, biometric voter check at the booth and result release by two people. Who voted and how they voted are kept in separate stores."
        actions={<Tag className="h-8 px-3 text-[12.5px]">Election 2027-28 · polling 24 Sep 2027 (mock rehearsal today)</Tag>} />

      <div className="mb-4 grid grid-cols-2 gap-4 xl:grid-cols-4">
        <StatTile label="Eligible voters" value={num(eligible.length)} hint={`${eligible.filter((v) => v.m.cls === 'Corporate').length} Corporate · ${eligible.filter((v) => v.m.cls === 'Associate').length} Associate`} />
        <StatTile label="Excluded from list" value={voters.length - eligible.length} hint="Each with a written reason" />
        <StatTile label="Accepted nominations" value={state.nominations.filter((n) => n.status === 'Accepted').length} hint={`${state.nominations.filter((n) => n.status === 'Rejected').length} rejected at scrutiny`} />
        <StatTile label="Votes verified (mock)" value={turnout} hint={<span className="flex items-center gap-2"><Progress value={(turnout / Math.max(1, eligible.length)) * 100} className="w-20" />{Math.round((turnout / Math.max(1, eligible.length)) * 100)}% turnout</span>} />
      </div>

      <Card>
        <Tabs className="px-3" value={tab} onChange={setTab} tabs={[
          { value: 'overview', label: 'Schedule' }, { value: 'voters', label: 'Voter list', count: eligible.length }, { value: 'objections', label: 'Objections', count: state.objections.length },
          { value: 'nominations', label: 'Nominations', count: state.nominations.length }, { value: 'polling', label: 'Polling booth' }, { value: 'results', label: 'Results' },
        ]} />

        {tab === 'overview' && (
          <div className="grid gap-6 p-5 lg:grid-cols-2">
            <Timeline items={[
              { at: '30 Jun 2027', title: 'Cut-off: dues must be paid to vote', tone: 'good' },
              { at: '15 Jul 2027', title: 'Provisional voter list published (portal + notice board)', tone: 'good' },
              { at: '15–25 Jul 2027', title: 'Objections filed online or at the counter', detail: `${state.objections.length} objections in the mock run` },
              { at: '05 Aug 2027', title: 'Final voter list after hearings' },
              { at: '10–20 Aug 2027', title: 'Nomination papers, scrutiny and withdrawals', detail: 'Proposer and seconder must be eligible voters of the same class' },
              { at: '24 Sep 2027', title: 'Polling day — biometric voter check at each booth' },
              { at: '24 Sep 2027, evening', title: 'Count and result release (two-person confirmation)' },
            ]} />
            <div className="space-y-3">
              <Notice tone="info" title="Ballot secrecy by design">The booth records only that a voter received a ballot. Votes are counted separately and never linked to the voter. Neither staff nor the vendor can connect the two.</Notice>
              <Notice tone="warning" title="DGTO authorization">Biometric verification and any electronic counting are used only as authorized by the Director General of Trade Organizations; paper ballots remain the fallback.</Notice>
              <div className="rounded-xl border border-[var(--line)] p-4">
                <div className="mb-2 text-[13px] font-semibold">Why members are excluded</div>
                {Object.entries(voters.flatMap((v) => v.reasons).reduce<Record<string, number>>((a, r) => ((a[r] = (a[r] ?? 0) + 1), a), {})).map(([r, n]) => (
                  <div key={r} className="flex items-center justify-between py-1 text-[12.5px]"><span>{r}</span><span className="font-semibold tnum">{n}</span></div>
                ))}
              </div>
            </div>
          </div>
        )}

        {tab === 'voters' && (
          <>
            <div className="flex flex-wrap items-center gap-3 px-4 py-3">
              <SearchInput value={q} onChange={setQ} placeholder="Firm, membership no., voter name…" className="w-full max-w-[320px]" />
              <Segmented value={show} onChange={setShow} options={[{ value: 'eligible', label: 'Eligible', count: eligible.length }, { value: 'excluded', label: 'Excluded', count: voters.length - eligible.length }]} />
              <Segmented value={cls} onChange={setCls} options={[{ value: 'All', label: 'All classes' }, { value: 'Corporate', label: 'Corporate' }, { value: 'Associate', label: 'Associate' }]} />
              <Button className="ml-auto" icon={<Printer className="size-4" />} onClick={() => { log('Printed voter list', 'Election 2027-28', `${eligible.length} voters`); toast('Voter list PDF generated', 'With photos, class-wise, page-numbered', 'info'); }}>Print list</Button>
            </div>
            <DataTable rows={list} columns={[
              { key: 'sr', label: 'Voter no.', render: (v) => <span className="font-mono text-[12px] whitespace-nowrap">{v.m.cls === 'Corporate' ? 'C' : 'A'}-{String(eligible.indexOf(v) + 1).padStart(4, '0')}</span> },
              { key: 'voter', label: 'Voter (representative)', render: (v) => <div className="flex items-center gap-2.5"><Avatar name={repOf(v.m).name} size={28} /><div><div className="font-medium">{repOf(v.m).name}</div><div className="text-[11.5px] text-[var(--ink-3)]">{maskCnic(repOf(v.m).cnic)}</div></div></div> },
              { key: 'firm', label: 'Member firm', render: (v) => <div><div>{v.m.firm}</div><div className="font-mono text-[11.5px] text-[var(--ink-3)]">{v.m.no}</div></div> },
              { key: 'cls', label: 'Class', render: (v) => <Tag>{v.m.cls}</Tag> },
              { key: 'status', label: show === 'eligible' ? 'Status' : 'Reason', render: (v) => (v.reasons.length ? <span className="text-[12.5px] text-[var(--critical-ink)]">{v.reasons.join(' · ')}</span> : <StatusPill status="Eligible" tone="good" />) },
            ]} />
          </>
        )}

        {tab === 'objections' && (
          <div className="space-y-3 p-4">
            {state.objections.map((o) => (
              <div key={o.id} className="rounded-xl border border-[var(--line)] p-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div><span className="font-mono text-[12px] text-[var(--ink-3)]">{o.no}</span> <span className="ml-2 text-[13.5px] font-semibold">Filed by {memberById[o.by]?.firm}</span> <span className="text-[12px] text-[var(--ink-3)]">to {o.addressee} · {date(o.filed)}</span></div>
                  <StatusPill status={o.status} />
                </div>
                <ul className="mt-2 space-y-1 text-[12.5px]">{o.voters.map((v) => <li key={v.memberId} className="flex items-center gap-2"><UserX className="size-3.5 text-[var(--ink-3)]" /><span className="font-medium">{memberById[v.memberId]?.firm}</span><span className="text-[var(--ink-3)]">— {v.reason}</span></li>)}</ul>
                {(o.status === 'Filed' || o.status === 'Hearing fixed') && (
                  <div className="mt-3 flex justify-end gap-2">
                    {o.status === 'Filed' && <Button size="sm" onClick={() => { update((d) => { d.objections.find((x) => x.id === o.id)!.status = 'Hearing fixed'; }); toast('Hearing fixed for 22 Jul', 'Both parties notified by SMS and letter (election notice)', 'info'); }}>Fix hearing</Button>}
                    <Button size="sm" variant="danger" onClick={() => { update((d) => { d.objections.find((x) => x.id === o.id)!.status = 'Rejected'; }); log('Objection rejected', o.no); toast('Objection rejected', 'Voters remain on the list', 'warning'); }}>Reject</Button>
                    <Button size="sm" variant="primary" onClick={() => { update((d) => { d.objections.find((x) => x.id === o.id)!.status = 'Accepted'; }); log('Objection accepted', o.no); toast('Objection accepted', 'Names struck from the final list with the order reference', 'good'); }}>Accept</Button>
                  </div>
                )}
              </div>
            ))}
          </div>
        )}

        {tab === 'nominations' && <Nominations />}
        {tab === 'polling' && <PollingBooth eligibleIds={eligible.map((v) => v.id)} />}
        {tab === 'results' && <Results />}
      </Card>
    </div>
  );
}

function Nominations() {
  const { state, update, toast, log } = useDemo();
  const memberById = Object.fromEntries(state.members.map((m) => [m.id, m]));
  const posts = Array.from(new Set(state.nominations.map((n) => n.post)));
  return (
    <div className="grid gap-4 p-4 lg:grid-cols-2">
      {posts.map((p) => {
        const list = state.nominations.filter((n) => n.post === p);
        return (
          <div key={p} className="rounded-xl border border-[var(--line)]">
            <div className="flex items-center justify-between border-b border-[var(--line)] px-4 py-2.5"><span className="text-[13.5px] font-semibold">{p}</span><span className="text-[12px] text-[var(--ink-3)]">{list.filter((n) => n.status === 'Accepted').length} accepted</span></div>
            <div className="divide-y divide-[#f0f0ee]">
              {list.map((n) => {
                const c = memberById[n.candidateId];
                return (
                  <div key={n.id} className="flex items-center gap-3 px-4 py-2.5">
                    <Avatar name={repOf(c).name} size={30} />
                    <div className="min-w-0 flex-1"><div className="truncate text-[13px] font-medium">{repOf(c).name}</div><div className="truncate text-[11.5px] text-[var(--ink-3)]">{c.firm} · proposer {memberById[n.proposerId]?.firm.split(' ')[0]} · {n.receipt}</div></div>
                    <StatusPill status={n.status} />
                    {n.status === 'Accepted' && <Button size="sm" variant="ghost" onClick={() => { update((d) => { d.nominations.find((x) => x.id === n.id)!.status = 'Withdrawn'; }); log('Nomination withdrawn', n.receipt); toast('Nomination withdrawn', `${repOf(c).name} · ballot paper updated`, 'info'); }}>Withdraw</Button>}
                  </div>
                );
              })}
            </div>
          </div>
        );
      })}
    </div>
  );
}

function PollingBooth({ eligibleIds }: { eligibleIds: string[] }) {
  const { state, update, toast, log } = useDemo();
  const [input, setInput] = useState('');
  const [current, setCurrent] = useState<Member | null>(null);
  const [phase, setPhase] = useState<'idle' | 'scanning' | 'match' | 'nomatch' | 'already' | 'ineligible'>('idle');
  const [manual, setManual] = useState(false);
  const done = new Set([...state.pollingVerified, ...state.pollingManual]);
  const queue = eligibleIds.filter((id) => !done.has(id));

  function load(m: Member | undefined) {
    if (!m) { toast('Voter not found', 'Check the voter number or CNIC', 'warning'); return; }
    setCurrent(m);
    setPhase(done.has(m.id) ? 'already' : eligibleIds.includes(m.id) ? 'idle' : 'ineligible');
  }
  function scan(fail = false) {
    setPhase('scanning');
    setTimeout(() => setPhase(fail ? 'nomatch' : 'match'), 1700);
  }
  function issue(manualReason?: string) {
    if (!current) return;
    update((d) => { (manualReason ? d.pollingManual : d.pollingVerified).push(current.id); });
    log(manualReason ? 'Manual voter verification' : 'Biometric voter verification', `Booth 1 · ${current.cls === 'Corporate' ? 'C' : 'A'}-${String(eligibleIds.indexOf(current.id) + 1).padStart(4, '0')}`, manualReason ?? 'NADRA match', !!manualReason);
    toast('Ballot issued', manualReason ? 'Manual verification recorded with presiding officer reason' : 'Fingerprint matched — ballot paper issued', 'good');
    setCurrent(null); setPhase('idle'); setInput('');
  }

  const rep = current ? repOf(current) : null;
  return (
    <div className="grid gap-4 p-4 lg:grid-cols-[1fr_340px]">
      <div className="rounded-2xl border border-[var(--line)] p-5">
        <div className="mb-4 flex flex-wrap items-center gap-2">
          <Input className="max-w-[260px]" value={input} onChange={(e) => setInput(e.target.value)} placeholder="Voter no. (C-0001) or CNIC" onKeyDown={(e) => { if (e.key === 'Enter') { const idx = Number(input.replace(/\D/g, '')) - 1; load(state.members.find((m) => m.id === eligibleIds[idx]) ?? state.members.find((m) => repOf(m).cnic === input)); } }} />
          <Button onClick={() => { const idx = Number(input.replace(/\D/g, '')) - 1; load(state.members.find((m) => m.id === eligibleIds[idx]) ?? state.members.find((m) => repOf(m).cnic === input)); }}>Find voter</Button>
          <Button variant="primary" disabled={queue.length === 0} onClick={() => load(state.members.find((m) => m.id === queue[0]))}>Next in queue</Button>
          <Button variant="ghost" onClick={() => load(state.members.find((m) => m.status === 'Defaulter'))}>Try a defaulter</Button>
        </div>
        {!current && <div className="grid h-[300px] place-items-center rounded-xl bg-[var(--surface-2)] text-center text-[13px] text-[var(--ink-3)]"><div><Fingerprint className="mx-auto mb-2 size-10 text-[#c4c4cc]" />Load a voter to start verification</div></div>}
        {current && rep && (
          <div className="grid gap-5 md:grid-cols-[auto_1fr] anim-fade">
            <div className="flex flex-col items-center gap-3">
              <Portrait name={rep.name} hue={current.photos.find((p) => p.status === 'Current')?.hue ?? 120} size={110} />
              <div className={cn('relative grid size-[120px] place-items-center overflow-hidden rounded-2xl border-2', phase === 'match' ? 'border-[var(--good)] bg-[var(--good-soft)]' : phase === 'nomatch' ? 'border-[var(--critical)] bg-[var(--critical-soft)]' : 'border-[var(--line-strong)] bg-[#fafaf8]', phase === 'idle' && 'pulse-ring')}>
                <Fingerprint className={cn('size-16', phase === 'match' ? 'text-[var(--good)]' : phase === 'nomatch' ? 'text-[var(--critical)]' : 'text-[#9a9aa3]')} />
                {phase === 'scanning' && <span className="scan-line absolute inset-x-2 h-[3px] rounded bg-[var(--brand)] shadow-[0_0_12px_var(--brand)]" />}
              </div>
            </div>
            <div>
              <div className="text-[18px] font-semibold">{rep.name}</div>
              <div className="text-[13px] text-[var(--ink-3)]">{current.firm} · {current.cls}</div>
              <div className="mt-2 grid grid-cols-2 gap-2 text-[12.5px]"><span>Voter no. <b className="font-mono">{current.cls === 'Corporate' ? 'C' : 'A'}-{String(eligibleIds.indexOf(current.id) + 1).padStart(4, '0')}</b></span><span>CNIC {maskCnic(rep.cnic)}</span></div>
              <div className="mt-4">
                {phase === 'idle' && <div className="flex gap-2"><Button variant="primary" icon={<Fingerprint className="size-4" />} onClick={() => scan(false)}>Scan right thumb</Button><Button variant="ghost" onClick={() => scan(true)}>Simulate no match</Button></div>}
                {phase === 'scanning' && <div className="text-[13px] text-[var(--ink-2)]">Matching with NADRA…</div>}
                {phase === 'match' && <div className="space-y-3"><Notice tone="good" title="Fingerprint matched">Identity confirmed against NADRA. Issue the ballot papers for President, SVP, VP and {current.cls} EC seats.</Notice><Button variant="primary" icon={<Vote className="size-4" />} onClick={() => issue()}>Issue ballot</Button></div>}
                {phase === 'nomatch' && <div className="space-y-3"><Notice tone="critical" title="No match after 3 attempts">Worn fingerprints are common. The presiding officer may verify manually with the original CNIC; this is logged separately.</Notice><div className="flex gap-2"><Button onClick={() => scan(false)}>Try another finger</Button><Button variant="primary" onClick={() => setManual(true)}>Manual verification</Button></div></div>}
                {phase === 'already' && <Notice tone="critical" title="Already voted">This voter has already received a ballot today. Attempt logged for the Election Commission.</Notice>}
                {phase === 'ineligible' && <Notice tone="critical" title="Not on the final voter list">{eligibility(current, memberDue(state, current.id)).join(' · ')}</Notice>}
              </div>
            </div>
          </div>
        )}
      </div>
      <div className="space-y-3">
        <Card className="p-4">
          <div className="text-[13px] font-semibold">Booth 1 · Chamber Hall</div>
          <div className="mt-3 grid grid-cols-3 gap-2 text-center">
            {[['Biometric', state.pollingVerified.length], ['Manual', state.pollingManual.length], ['Remaining', queue.length]].map(([k, v]) => <div key={String(k)} className="rounded-xl bg-[var(--surface-2)] py-2 ring-1 ring-[var(--line)]"><div className="font-[family-name:var(--font-display)] text-[20px] font-bold tnum">{v}</div><div className="text-[11px] text-[var(--ink-3)]">{k}</div></div>)}
          </div>
        </Card>
        <Card className="p-4 text-[12.5px] text-[var(--ink-2)]">
          <div className="mb-2 flex items-center gap-2 text-[13px] font-semibold text-[var(--ink)]"><Lock className="size-4" />What is stored</div>
          <ul className="list-disc space-y-1 pl-4"><li>Voter number, time and method (biometric/manual)</li><li>Presiding officer reason for manual checks</li><li>No fingerprint images are stored</li><li>Nothing links a voter to a ballot</li></ul>
        </Card>
        {state.pollingVerified.length + state.pollingManual.length > 0 && <Button variant="ghost" className="w-full" onClick={() => { update((d) => { d.pollingVerified = []; d.pollingManual = []; }); toast('Mock polling reset', '', 'info'); }}>Reset mock polling</Button>}
      </div>
      {manual && <ManualDialog onClose={() => setManual(false)} onConfirm={(r) => { setManual(false); issue(r); }} />}
    </div>
  );
}

function ManualDialog({ onClose, onConfirm }: { onClose: () => void; onConfirm: (r: string) => void }) {
  const [r, setR] = useState('Fingerprints worn — identity confirmed from original CNIC and photo on voter list');
  return <Modal open onClose={onClose} title="Manual verification" subtitle="Presiding officer" footer={<><Button onClick={onClose}>Cancel</Button><Button variant="primary" onClick={() => onConfirm(r)}>Confirm & issue ballot</Button></>}><Field label="Reason (logged)"><Textarea value={r} onChange={(e) => setR(e.target.value)} /></Field></Modal>;
}

function Results() {
  const { state, update, toast, log, user, role } = useDemo();
  const [confirms, setConfirms] = useState<string[]>([]);
  const memberById = Object.fromEntries(state.members.map((m) => [m.id, m]));
  const posts = Array.from(new Set(state.nominations.map((n) => n.post)));
  const votes = (id: string) => { let h = 0; for (const c of id) h = (h * 31 + c.charCodeAt(0)) % 997; return 40 + (h % 160); };
  const released = state.resultsReleased;
  const officers = ['Presiding Officer (Election Commission)', 'Chairman, Election Commission'];
  return (
    <div className="p-4">
      {!released ? (
        <div className="mx-auto max-w-xl py-6 text-center">
          <Lock className="mx-auto size-8 text-[var(--ink-3)]" />
          <div className="mt-2 text-[15px] font-semibold">Results are sealed</div>
          <p className="mt-1 text-[13px] text-[var(--ink-3)]">Counts are visible only after two people from the Election Commission confirm the count sheets. Each confirmation is logged.</p>
          <div className="mt-5 grid gap-2">
            {officers.map((o) => (
              <div key={o} className="flex items-center justify-between rounded-xl border border-[var(--line)] px-4 py-3 text-left">
                <span className="text-[13px]">{o}</span>
                {confirms.includes(o) ? <StatusPill status="Confirmed" /> : <Button size="sm" onClick={() => { const next = [...confirms, o]; setConfirms(next); log('Confirmed count sheet', 'Election 2027-28', o, true); if (next.length === 2) { update((d) => { d.resultsReleased = true; }); toast('Results released', 'Published to portal and notice board', 'good'); } else toast('First confirmation recorded', 'One more confirmation needed', 'info'); }}>Confirm count</Button>}
              </div>
            ))}
          </div>
        </div>
      ) : (
        <div className="grid gap-4 lg:grid-cols-2">
          {posts.map((p) => {
            const list = state.nominations.filter((n) => n.post === p && n.status === 'Accepted').map((n) => ({ n, v: votes(n.id), c: memberById[n.candidateId] })).sort((a, b) => b.v - a.v);
            const seats = p.startsWith('Executive') ? 5 : 1;
            return (
              <Card key={p}>
                <CardHeader title={p} subtitle={`${seats} seat${seats > 1 ? 's' : ''} · ${list.reduce((a, x) => a + x.v, 0)} valid votes`} />
                <div className="px-5 pb-4">
                  <Bars horizontal height={Math.max(120, list.length * 34)} xKey="name" series={['votes']} labels={{ votes: 'Votes' }} fmt={(v) => String(v)} data={list.map((x) => ({ name: repOf(x.c).name, votes: x.v }))} />
                  <div className="mt-2 flex flex-wrap gap-2">{list.slice(0, seats).map((x) => <span key={x.n.id} className="flex items-center gap-1.5 rounded-full bg-[var(--good-soft)] px-2.5 py-1 text-[12px] font-medium text-[var(--good-ink)]"><Trophy className="size-3.5" />{repOf(x.c).name}</span>)}</div>
                </div>
              </Card>
            );
          })}
        </div>
      )}
    </div>
  );
}

export { ShieldCheck, AlertTriangle, Check, Select, Legend, SERIES, nowIso };
