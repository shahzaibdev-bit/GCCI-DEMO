'use client';

import React, { useState } from 'react';
import { ArrowRight, Check, ShieldCheck, UserCheck, X } from 'lucide-react';
import { useDemo } from '@/lib/store';
import type { ApprovalRequest } from '@/lib/types';
import { cn, dateTime, nowIso, pkr, relative } from '@/lib/format';
import { Avatar, Button, Card, Field, Modal, Notice, PageHeader, Segmented, StatTile, StatusPill, Tag, Textarea } from '@/components/ui';

export function ApprovalsModule() {
  const { state, update, toast, log, user, role } = useDemo();
  const [filter, setFilter] = useState<'Pending' | 'Approved' | 'Rejected'>('Pending');
  const [rejecting, setRejecting] = useState<ApprovalRequest | null>(null);
  const rows = state.approvals.filter((a) => a.status === filter);
  const me = `${user.name} (${role})`;
  const canApprove = ['Secretary General', 'President', 'Accounts Officer'].includes(role);

  function approve(a: ApprovalRequest) {
    if (a.requestedBy.startsWith(user.name)) { toast('You cannot approve your own request', 'Maker and checker must be different people', 'critical'); return; }
    if (a.approvals.some((x) => x.by.startsWith(user.name))) { toast('Already approved by you', 'A second, different officer must approve', 'warning'); return; }
    const done = a.approvals.length + 1 >= a.required;
    update((d) => {
      const t = d.approvals.find((x) => x.id === a.id)!;
      t.approvals.push({ by: me, at: nowIso() });
      if (done) t.status = 'Approved';
    });
    log(done ? 'Final approval' : 'First approval', a.no, a.title, a.kind === 'Two-officer edit');
    toast(done ? 'Approved — change applied' : 'First approval recorded', done ? `${a.no} · old and new values kept in history` : `${a.no} now needs one more officer`, 'good');
  }

  return (
    <div>
      <PageHeader no={8} title="Approvals & Workflow" description="Maker-checker for every sensitive action. Finalized records — member details, posted vouchers, issued certificates — change only when two different senior officers approve. The requester can never approve their own request." />
      <div className="mb-4 grid grid-cols-2 gap-4 xl:grid-cols-4">
        <StatTile label="Waiting" value={state.approvals.filter((a) => a.status === 'Pending').length} hint={`${state.approvals.filter((a) => a.status === 'Pending' && a.required === 2).length} need two officers`} />
        <StatTile label="Approved this month" value={state.approvals.filter((a) => a.status === 'Approved').length + 37} />
        <StatTile label="Median time to approve" value="5.2 h" delta="-1.4 h" deltaGood={false} />
        <StatTile label="Signed in as" value={<span className="text-[17px]">{role}</span>} hint={canApprove ? 'Can approve' : 'Cannot approve — switch role from the top bar'} />
      </div>
      {!canApprove && <div className="mb-4"><Notice tone="warning" title={`${role} cannot approve`}>Switch to Secretary General, President or Accounts Officer from the user menu to try the two-officer flow.</Notice></div>}
      <div className="mb-3 flex flex-wrap items-center justify-between gap-x-3 gap-y-1.5"><Segmented value={filter} onChange={setFilter} options={(['Pending', 'Approved', 'Rejected'] as const).map((s) => ({ value: s, label: s, count: state.approvals.filter((a) => a.status === s).length }))} /></div>
      <div className="grid gap-3 xl:grid-cols-2">
        {rows.length === 0 && <Card className="col-span-2 py-12 text-center text-[13px] text-[var(--ink-3)]">Nothing here.</Card>}
        {rows.map((a) => (
          <Card key={a.id} className="p-4 anim-fade">
            <div className="flex items-start justify-between gap-3">
              <div className="min-w-0">
                <div className="flex flex-wrap items-center gap-2"><Tag>{a.kind}</Tag><span className="font-mono text-[11.5px] text-[var(--ink-3)]">{a.no}</span></div>
                <div className="mt-1.5 text-[14px] font-semibold">{a.title}</div>
                <div className="mt-0.5 text-[12.5px] text-[var(--ink-3)]">{a.detail}</div>
              </div>
              <StatusPill status={a.status} />
            </div>
            {(a.oldValue || a.newValue) && (
              <div className="mt-3 flex items-center gap-2 rounded-xl bg-[var(--surface-2)] p-3 text-[12.5px] ring-1 ring-[var(--line)]">
                <span className="min-w-0 flex-1"><span className="block text-[11px] text-[var(--ink-3)]">Current</span><span className="line-through decoration-[var(--critical)]/50">{a.oldValue}</span></span>
                <ArrowRight className="size-4 shrink-0 text-[var(--ink-3)]" />
                <span className="min-w-0 flex-1"><span className="block text-[11px] text-[var(--ink-3)]">Proposed</span><span className="font-medium">{a.newValue}</span></span>
              </div>
            )}
            {a.amount !== undefined && <div className="mt-2 text-[13px]">Amount <b className="tnum">{pkr(a.amount)}</b></div>}
            <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-2 text-[12px] text-[var(--ink-3)]">
              <span className="flex items-center gap-1.5"><Avatar name={a.requestedBy} size={20} />Requested by {a.requestedBy.split(' (')[0]} · {relative(a.requested)}</span>
            </div>
            <div className="mt-3 flex flex-wrap items-center gap-2">
              {Array.from({ length: a.required }, (_, i) => {
                const ap = a.approvals[i];
                return (
                  <div key={i} className={cn('flex min-w-[150px] flex-1 items-center gap-2 rounded-lg border px-2.5 py-2 text-[12px]', ap ? 'border-[var(--good)]/30 bg-[var(--good-soft)] text-[var(--good-ink)]' : 'border-dashed border-[var(--line-strong)] text-[var(--ink-3)]')}>
                    {ap ? <UserCheck className="size-4" /> : <ShieldCheck className="size-4" />}
                    <span className="min-w-0 truncate">{ap ? `${ap.by.split(' (')[0]} · ${dateTime(ap.at)}` : `Approver ${i + 1} — waiting`}</span>
                  </div>
                );
              })}
            </div>
            {a.status === 'Rejected' && a.reason && <div className="mt-2 text-[12.5px] text-[var(--critical-ink)]">Reason: {a.reason}</div>}
            {a.status === 'Pending' && (
              <div className="mt-3 flex justify-end gap-2">
                <Button size="sm" variant="danger" icon={<X className="size-3.5" />} disabled={!canApprove} onClick={() => setRejecting(a)}>Reject</Button>
                <Button size="sm" variant="primary" icon={<Check className="size-3.5" />} disabled={!canApprove} onClick={() => approve(a)}>{a.approvals.length === 0 && a.required === 2 ? 'Approve (1 of 2)' : 'Approve'}</Button>
              </div>
            )}
          </Card>
        ))}
      </div>
      {rejecting && <RejectModal a={rejecting} onClose={() => setRejecting(null)} onReject={(reason) => {
        update((d) => { const t = d.approvals.find((x) => x.id === rejecting.id)!; t.status = 'Rejected'; t.reason = reason; });
        log('Rejected request', rejecting.no, reason);
        toast('Request rejected', 'Requester notified with your reason', 'warning');
        setRejecting(null);
      }} />}
    </div>
  );
}

function RejectModal({ a, onClose, onReject }: { a: ApprovalRequest; onClose: () => void; onReject: (r: string) => void }) {
  const [reason, setReason] = useState('');
  return (
    <Modal open onClose={onClose} title="Reject request" subtitle={`${a.no} · ${a.title}`} footer={<><Button onClick={onClose}>Cancel</Button><Button variant="danger" disabled={reason.length < 5} onClick={() => onReject(reason)}>Reject</Button></>}>
      <Field label="Reason (required)"><Textarea autoFocus value={reason} onChange={(e) => setReason(e.target.value)} /></Field>
    </Modal>
  );
}
