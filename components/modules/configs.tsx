'use client';

import React from 'react';
import type { GConfig, GView } from './generic';
import type { DemoState, GenericRecord } from '@/lib/types';
import { Card, CardHeader, Notice, Progress, QrCode, StatusPill } from '@/components/ui';
import { Bars, Legend, SERIES } from '@/components/charts';
import { compact, date, daysBetween, num, pkr, relative } from '@/lib/format';
import { sampleVerifyCode } from '@/lib/actions';

const R = (s: DemoState, k: string) => s.records[k] ?? [];
const count = (rows: GenericRecord[], key: string, val: string) => rows.filter((r) => r[key] === val).length;
const sum = (rows: GenericRecord[], key: string) => rows.reduce((a, r) => a + Number(r[key] ?? 0), 0);
const nextNo = (rows: GenericRecord[], key: string, prefix: string) => `${prefix}${String(rows.length + 1 + 60).padStart(3, '0')}`;
const s = (r: GenericRecord, ...keys: string[]) => keys.map((k) => String(r[k] ?? '')).join(' ');

function ChartCard({ title, subtitle, children, legend }: { title: string; subtitle?: string; children: React.ReactNode; legend?: React.ReactNode }) {
  return (
    <Card className="mb-4">
      <CardHeader title={title} subtitle={subtitle} />
      <div className="px-5 pb-4">{legend}{children}</div>
    </Card>
  );
}

/* 1 Website */
export const website: GConfig = {
  no: 1, title: 'Public Website', description: 'Publish notices, news and circulars to gcci.org.pk. The public QR verification page is served from here and shows only what is printed on the document.',
  kpis: (st) => [
    { label: 'Published items', value: count(R(st, 'website'), 'status', 'Published') },
    { label: 'Page views this month', value: num(sum(R(st, 'website'), 'views')), delta: '+18%' },
    { label: 'QR verifications this month', value: '1,284', hint: 'Embassies, buyers and banks' },
    { label: 'Scheduled / draft', value: count(R(st, 'website'), 'status', 'Scheduled') + count(R(st, 'website'), 'status', 'Draft') },
  ],
  top: (st) => (
    <Card className="mb-4 flex flex-wrap items-center gap-5 p-5">
      <QrCode value={sampleVerifyCode(st)} size={84} />
      <div className="min-w-0 flex-1">
        <div className="text-[14px] font-semibold">Public verification page</div>
        <p className="mt-1 text-[12.5px] text-[var(--ink-3)]">Anyone can scan the QR on a certificate or letter, or type its number. The page shows document type, number, firm, issue date, validity and status — nothing more.</p>
      </div>
      <a href={`/verify/${sampleVerifyCode(st)}`} target="_blank" className="rounded-xl border border-[var(--line-strong)] px-3.5 py-2 text-[13px] font-medium hover:bg-[#f6f6f4]">Open verification page ↗</a>
    </Card>
  ),
  views: [{
    key: 'content', label: 'Content', recordKey: 'website', entity: 'Web page', titleKey: 'title', statusKey: 'status', search: (r) => s(r, 'title', 'type', 'author'),
    columns: [{ key: 'title', label: 'Title', type: 'strong' }, { key: 'type', label: 'Type' }, { key: 'author', label: 'Author' }, { key: 'updated', label: 'Updated', type: 'date' }, { key: 'views', label: 'Views', type: 'number' }, { key: 'status', label: 'Status', type: 'status' }],
    create: { label: 'New post', fields: [{ key: 'title', label: 'Title', required: true, full: true }, { key: 'type', label: 'Type', type: 'select', options: ['Notice', 'News', 'Circular', 'Page'] }, { key: 'author', label: 'Author' }, { key: 'body', label: 'Content (English / Urdu)', type: 'textarea' }], defaults: () => ({ status: 'Draft', updated: new Date().toISOString(), views: 0 }), toast: (r) => `Draft “${r.title}” saved` },
    actions: [
      { label: 'Publish now', when: (r) => r.status !== 'Published', apply: () => ({ status: 'Published', updated: new Date().toISOString() }), toast: (r) => `“${r.title}” is live on the website`, variant: 'primary' },
      { label: 'Unpublish', when: (r) => r.status === 'Published', apply: () => ({ status: 'Draft' }), toast: (r) => `“${r.title}” moved to drafts (kept in archive)`, variant: 'danger' },
    ],
  }],
};

/* 9 Meetings */
export const meetings: GConfig = {
  no: 9, title: 'Board, Executive Committee & Meetings', description: 'Notice, agenda, attendance with quorum check, minutes and resolutions. Every decision becomes a tracked action with an owner and due date.',
  kpis: (st) => [
    { label: 'Meetings this term', value: R(st, 'meetings').length },
    { label: 'Resolutions open', value: R(st, 'resolutions').filter((r) => r.status !== 'Done').length, hint: `${count(R(st, 'resolutions'), 'status', 'Overdue')} overdue` },
    { label: 'Average EC attendance', value: '83%', delta: '+4%' },
    { label: 'Next meeting', value: '18 Dec', hint: 'EC Meeting No. 4/2026-27' },
  ],
  views: [
    {
      key: 'meetings', label: 'Meetings', recordKey: 'meetings', entity: 'Meeting', titleKey: 'title', statusKey: 'status', search: (r) => s(r, 'title', 'type', 'venue'),
      columns: [{ key: 'title', label: 'Meeting', type: 'strong' }, { key: 'type', label: 'Type' }, { key: 'date', label: 'Date & time', type: 'datetime' }, { key: 'venue', label: 'Venue' },
        { key: 'attendees', label: 'Attendance / quorum', render: (r) => <span className="tnum">{r.attendees} / {r.quorum} {Number(r.attendees) >= Number(r.quorum) ? <span className="text-[var(--good-ink)]">✓ quorum</span> : <span className="text-[var(--critical-ink)]">no quorum</span>}</span> },
        { key: 'decisions', label: 'Decisions', type: 'number' }, { key: 'status', label: 'Status', type: 'status' }],
      detail: (r) => (
        <div className="space-y-3">
          <div className="rounded-xl border border-[var(--line)] p-3">
            <div className="text-[12px] font-semibold text-[var(--ink-3)] uppercase">Agenda</div>
            <ol className="mt-2 list-decimal space-y-1 pl-5 text-[13px]"><li>Confirmation of minutes of previous meeting</li><li>Gujranwala Expo 2027 — budget and sponsors</li><li>Budget proposals 2027-28 (Taxation Committee)</li><li>Purchase of biometric scanners for elections</li><li>Any other item with permission of the chair</li></ol>
          </div>
          <div><div className="mb-1 flex justify-between text-[12px]"><span>Quorum</span><span className="tnum">{r.attendees}/{r.quorum} required</span></div><Progress value={(Number(r.attendees) / Number(r.quorum)) * 50} tone={Number(r.attendees) >= Number(r.quorum) ? 'good' : 'warning'} /></div>
        </div>
      ),
      create: { label: 'Schedule meeting', fields: [{ key: 'title', label: 'Title', required: true, full: true }, { key: 'type', label: 'Type', type: 'select', options: ['Executive Committee', 'Committee', 'AGM', 'EOGM'] }, { key: 'date', label: 'Date & time', type: 'datetime', required: true }, { key: 'venue', label: 'Venue' }, { key: 'quorum', label: 'Quorum required', type: 'number' }], defaults: () => ({ status: 'Scheduled', attendees: 0, decisions: 0 }), toast: (r) => `${r.title} scheduled` },
      actions: [
        { label: 'Send notice (portal + email)', when: (r) => r.status === 'Scheduled', apply: () => ({ status: 'Notice sent' }), toast: () => 'Notice sent to all members of the body', variant: 'primary' },
        { label: 'Mark attendance (QR)', when: (r) => r.status === 'Notice sent', apply: (r) => ({ attendees: Number(r.quorum) + 7, status: 'Minutes draft' }), toast: (r) => `Attendance recorded — quorum met (${r.attendees}/${r.quorum})` },
        { label: 'Approve minutes', when: (r) => r.status === 'Minutes draft', apply: (r) => ({ status: 'Minutes approved', decisions: Number(r.decisions) || 3 }), toast: () => 'Minutes approved and decisions converted to actions', variant: 'primary' },
      ],
    },
    {
      key: 'resolutions', label: 'Resolutions register', recordKey: 'resolutions', entity: 'Resolution', titleKey: 'no', subtitle: (r) => String(r.text), statusKey: 'status', search: (r) => s(r, 'no', 'text', 'owner'),
      columns: [{ key: 'no', label: 'No.', type: 'mono' }, { key: 'text', label: 'Decision' }, { key: 'owner', label: 'Owner' }, { key: 'due', label: 'Due', type: 'date' }, { key: 'status', label: 'Status', type: 'status' }],
      actions: [{ label: 'Mark done', when: (r) => r.status !== 'Done', apply: () => ({ status: 'Done' }), toast: (r) => `${r.no} marked done`, variant: 'primary' }],
    },
  ],
};

/* 11 Files */
export const files: GConfig = {
  no: 11, title: 'Administration & Physical Files', description: 'Every physical file has a number, a shelf location and a QR cover label. Each paper placed in a file is scanned into the same file in the system, page by page.',
  kpis: (st) => [
    { label: 'Open files', value: R(st, 'files').length },
    { label: 'Pages scanned', value: num(sum(R(st, 'files'), 'pages')), hint: 'Matches paper page numbers' },
    { label: 'Issued to officers', value: count(R(st, 'files'), 'status', 'Issued') },
    { label: 'Overdue returns', value: count(R(st, 'files'), 'status', 'Overdue'), hint: 'Escalated after 3 days' },
  ],
  views: [{
    key: 'files', label: 'Files', recordKey: 'files', entity: 'Physical file', titleKey: 'name', subtitle: (r) => `${r.fileNo} · ${r.location}`, statusKey: 'status', search: (r) => s(r, 'fileNo', 'name', 'category', 'holder'),
    columns: [{ key: 'fileNo', label: 'File no.', type: 'mono' }, { key: 'name', label: 'Name', type: 'strong' }, { key: 'category', label: 'Category' }, { key: 'location', label: 'Location' }, { key: 'holder', label: 'Current holder' }, { key: 'pages', label: 'Pages', type: 'number' }, { key: 'status', label: 'Status', type: 'status' }],
    detail: (r) => (
      <div className="flex gap-4 rounded-xl border border-[var(--line)] p-3">
        <QrCode value={String(r.fileNo)} size={76} />
        <div className="text-[12.5px]"><div className="font-semibold">Cover label</div><div className="font-mono">{r.fileNo}</div><div>{r.name}</div><div className="text-[var(--ink-3)]">{r.location}</div></div>
      </div>
    ),
    create: { label: 'Open new file', fields: [{ key: 'name', label: 'File name', required: true }, { key: 'category', label: 'Category', type: 'select', options: ['Government departments', 'Member files', 'Banks', 'Vendors', 'Legal cases', 'Elections', 'Committees', 'Staff personal files', 'General administration'] }, { key: 'location', label: 'Location (room · cabinet · shelf)', full: true }], defaults: (rows) => ({ fileNo: `GCCI/F/2026/${String(rows.length + 30).padStart(3, '0')}`, holder: 'Record Room', pages: 0, status: 'In record room', opened: new Date().toISOString() }), toast: (r) => `File ${r.fileNo} opened — cover label sent to printer` },
    actions: [
      { label: 'Issue to officer', when: (r) => r.status === 'In record room', apply: () => ({ status: 'Issued', holder: 'Secretary General' }), toast: (r) => `${r.fileNo} issued — return due in 3 days`, variant: 'primary' },
      { label: 'Record return', when: (r) => r.status !== 'In record room', apply: () => ({ status: 'In record room', holder: 'Record Room' }), toast: (r) => `${r.fileNo} returned to record room` },
      { label: 'Add scanned page', when: () => true, apply: (r) => ({ pages: Number(r.pages) + 1 }), toast: (r) => `Page ${r.pages} scanned and indexed (OCR)` },
    ],
  }],
};

/* 13 WhatsApp */
export const whatsapp: GConfig = {
  no: 13, title: 'WhatsApp Desk & Chatbot', description: 'Notices through the portal inbox, phone-app notifications, email and the GCCI WhatsApp channel, with delivery logs and cost (SMS only for election notices) — plus a self-service bot that answers dues, renewal, letter status and voter number.',
  kpis: (st) => {
    const c = R(st, 'whatsapp');
    return [
      { label: 'Messages delivered (30 days)', value: num(sum(c, 'delivered')), hint: `${sum(c, 'failed')} failed · retried by email` },
      { label: 'Messaging cost (30 days)', value: pkr(sum(c, 'cost')) },
      { label: 'Bot conversations today', value: 46, hint: '88% answered without staff' },
      { label: 'Handed to staff', value: count(R(st, 'chats'), 'handled', 'Staff') },
    ];
  },
  views: [
    {
      key: 'campaigns', label: 'Campaigns', recordKey: 'whatsapp', entity: 'Campaign', titleKey: 'campaign', statusKey: 'status', search: (r) => s(r, 'campaign', 'audience', 'channel'),
      columns: [{ key: 'campaign', label: 'Campaign', type: 'strong' }, { key: 'channel', label: 'Channel' }, { key: 'audience', label: 'Audience' }, { key: 'recipients', label: 'Sent', type: 'number' }, { key: 'delivered', label: 'Delivered', type: 'number' }, { key: 'failed', label: 'Failed', type: 'number' }, { key: 'cost', label: 'Cost', type: 'money' }, { key: 'status', label: 'Status', type: 'status' }],
      detail: () => (
        <div className="rounded-2xl bg-[#e9f6ee] p-4">
          <div className="max-w-[85%] rounded-xl rounded-tl-sm bg-white p-3 text-[13px] shadow-sm">
            <b>GCCI</b><br />Dear member, your membership renewal for 2027-28 opens on 1 January 2027. Amount: PKR 5,500. Pay from any bank app using 1Bill ref <b>100789000123</b>.<br /><span className="mt-1 block text-right text-[11px] text-[var(--ink-3)]">10:02 ✓✓</span>
          </div>
          <div className="mt-2 max-w-[85%] rounded-xl rounded-tl-sm bg-white p-3 text-[13px] shadow-sm" dir="rtl">محترم ممبر، سال 2027-28 کی ممبرشپ تجدید یکم جنوری سے شروع ہوگی۔<span className="mt-1 block text-left text-[11px] text-[var(--ink-3)]">10:02 ✓✓</span></div>
        </div>
      ),
      create: { label: 'New campaign', fields: [{ key: 'campaign', label: 'Campaign name', required: true, full: true }, { key: 'channel', label: 'Channel', type: 'select', options: ['Portal + app notification', 'Email', 'Portal + email', 'WhatsApp channel', 'SMS (election notices only)'] }, { key: 'audience', label: 'Audience', type: 'select', options: ['All active members', 'Defaulters', 'Corporate class', 'Associate class', 'Women entrepreneurs', 'Exporters (sector filter)', 'Executive Committee', 'Event participants'] }, { key: 'message', label: 'Message (merge fields: {name}, {amount}, {expiry})', type: 'textarea' }], defaults: () => ({ recipients: 118, delivered: 0, failed: 0, cost: 0, status: 'Scheduled', sent: new Date().toISOString() }), toast: (r) => `Campaign “${r.campaign}” scheduled` },
      actions: [{ label: 'Send now', when: (r) => r.status === 'Scheduled', apply: (r) => ({ status: 'Sent', delivered: Number(r.recipients) - 3, failed: 3, cost: Number(r.recipients) * 20, sent: new Date().toISOString() }), toast: (r) => `${r.delivered} delivered · ${r.failed} failed (will retry by email)`, variant: 'primary' }],
    },
    {
      key: 'chats', label: 'Chatbot inbox', recordKey: 'chats', entity: 'Conversation', titleKey: 'question', subtitle: (r) => `${r.member} · ${r.from}`, statusKey: 'handled', search: (r) => s(r, 'question', 'member', 'from'),
      columns: [{ key: 'from', label: 'From', type: 'mono' }, { key: 'member', label: 'Member' }, { key: 'question', label: 'Message' }, { key: 'bot', label: 'Reply' }, { key: 'handled', label: 'Handled by', type: 'status' }, { key: 'at', label: 'Time', type: 'datetime' }],
      actions: [{ label: 'Take over chat', when: (r) => r.handled === 'Bot', apply: () => ({ handled: 'Staff' }), toast: () => 'Conversation assigned to you' }],
    },
  ],
};

/* 14 Tasks */
export const tasks: GConfig = {
  no: 14, title: 'Tasks, Mail & Projects', description: 'Every task comes from a meeting decision, a letter, a complaint or a manager — with an owner, a deadline and automatic escalation when it slips.',
  kpis: (st) => {
    const t = R(st, 'tasks');
    return [
      { label: 'Open tasks', value: t.filter((x) => x.status !== 'Done').length },
      { label: 'Overdue', value: count(t, 'status', 'Overdue'), hint: 'Escalated to Secretary General' },
      { label: 'Done this week', value: count(t, 'status', 'Done') + 11, delta: '+9%' },
      { label: 'On-time rate', value: '87%' },
    ];
  },
  views: [{
    key: 'tasks', label: 'Tasks', recordKey: 'tasks', entity: 'Task', titleKey: 'title', subtitle: (r) => `${r.source} · owner ${r.owner}`, statusKey: 'status', search: (r) => s(r, 'title', 'owner', 'source'),
    columns: [{ key: 'title', label: 'Task', type: 'strong' }, { key: 'owner', label: 'Owner' }, { key: 'source', label: 'Source' }, { key: 'due', label: 'Due', type: 'date' }, { key: 'priority', label: 'Priority', render: (r) => <StatusPill status={String(r.priority)} tone={r.priority === 'High' ? 'serious' : r.priority === 'Medium' ? 'warning' : 'neutral'} /> }, { key: 'status', label: 'Status', type: 'status' }],
    create: { label: 'New task', fields: [{ key: 'title', label: 'Task', required: true, full: true }, { key: 'owner', label: 'Owner', type: 'select', options: ['Ahmed Raza', 'Saima Khalid', 'Umer Farooq', 'Nabeel Akram', 'Rashid Mehmood', 'Fatima Zahra'] }, { key: 'priority', label: 'Priority', type: 'select', options: ['High', 'Medium', 'Low'] }, { key: 'due', label: 'Due date', type: 'date', required: true }, { key: 'source', label: 'Source', type: 'select', options: ['Manager', 'Meeting decision', 'Inward diary', 'Complaint', 'Project'] }], defaults: () => ({ status: 'Not started' }), toast: (r) => `Task assigned to ${r.owner} — notified in the ERP` },
    actions: [
      { label: 'Start', when: (r) => r.status === 'Not started', apply: () => ({ status: 'In progress' }), toast: (r) => `“${r.title}” started` },
      { label: 'Mark done', when: (r) => r.status !== 'Done', apply: () => ({ status: 'Done' }), toast: (r) => `“${r.title}” completed`, variant: 'primary' },
    ],
  }],
};

/* 16 Complaints */
export const complaints: GConfig = {
  no: 16, title: 'Complaints & Grievances', description: 'Members log issues with government departments or chamber services. Each ticket has an owner and an SLA; unresolved tickets escalate automatically.',
  kpis: (st) => {
    const c = R(st, 'complaints');
    return [
      { label: 'Open tickets', value: c.filter((x) => x.status !== 'Resolved').length },
      { label: 'Escalated', value: count(c, 'status', 'Escalated') },
      { label: 'Average resolution', value: '6.4 days', delta: '-1.2 d', deltaGood: false },
      { label: 'Resolved this year', value: 88 + count(c, 'status', 'Resolved') },
    ];
  },
  views: [{
    key: 'complaints', label: 'Tickets', recordKey: 'complaints', entity: 'Complaint', titleKey: 'ticket', subtitle: (r) => `${r.member} · ${r.category}`, statusKey: 'status', search: (r) => s(r, 'ticket', 'member', 'category', 'against'),
    columns: [{ key: 'ticket', label: 'Ticket', type: 'mono' }, { key: 'member', label: 'Member', type: 'strong' }, { key: 'category', label: 'Category' }, { key: 'against', label: 'Against' }, { key: 'assigned', label: 'Assigned to' },
      { key: 'opened', label: 'Age / SLA', render: (r) => { const age = -daysBetween(String(r.opened)); return <span className={age > Number(r.sla) && r.status !== 'Resolved' ? 'font-medium text-[var(--critical-ink)] tnum' : 'tnum'}>{age} / {String(r.sla)} days</span>; } }, { key: 'status', label: 'Status', type: 'status' }],
    create: { label: 'Log complaint', fields: [{ key: 'member', label: 'Member firm', required: true }, { key: 'category', label: 'Category', type: 'select', options: ['FBR / tax', 'Customs', 'Utilities (gas)', 'Utilities (electricity)', 'Police / law & order', 'District administration', 'Chamber service'] }, { key: 'against', label: 'Department / desk' }, { key: 'assigned', label: 'Assign to', type: 'select', options: ['Secretary General', 'Umer Farooq', 'Taxation Committee', 'Industry Committee'] }, { key: 'detail', label: 'Details', type: 'textarea' }], defaults: (rows) => ({ ticket: `CMP-2026-${String(96 + rows.length).padStart(4, '0')}`, opened: new Date().toISOString(), sla: 10, status: 'Open' }), toast: (r) => `Ticket ${r.ticket} created — member notified in the portal and by email` },
    actions: [
      { label: 'Escalate', when: (r) => r.status === 'Open' || r.status === 'In progress', apply: () => ({ status: 'Escalated' }), toast: (r) => `${r.ticket} escalated to Secretary General`, variant: 'danger' },
      { label: 'Resolve', when: (r) => r.status !== 'Resolved', apply: () => ({ status: 'Resolved' }), toast: (r) => `${r.ticket} resolved — member asked for feedback`, variant: 'primary' },
    ],
  }],
};

/* 17 CRM */
export const crm: GConfig = {
  no: 17, title: 'Customer Relationship Management', description: 'Sponsors, advertisers, government contacts, partners and foreign buyers — every interaction and the next follow-up, with a named owner.',
  kpis: (st) => {
    const c = R(st, 'crm');
    return [
      { label: 'Active contacts', value: c.length + 212 },
      { label: 'Sponsorship pipeline', value: pkr(sum(c, 'value'), { compact: true }), hint: 'Expo 2027' },
      { label: 'Follow-ups due', value: c.filter((x) => daysBetween(String(x.next)) <= 1).length },
      { label: 'Won this year', value: pkr(5400000, { compact: true }) },
    ];
  },
  views: [{
    key: 'crm', label: 'Contacts', recordKey: 'crm', entity: 'Contact', titleKey: 'contact', subtitle: (r) => `${r.type} · owner ${r.owner}`, statusKey: 'stage', search: (r) => s(r, 'contact', 'type', 'owner'),
    columns: [{ key: 'contact', label: 'Contact', type: 'strong' }, { key: 'type', label: 'Type' }, { key: 'owner', label: 'Owner' }, { key: 'last', label: 'Last contact', type: 'date' }, { key: 'next', label: 'Next follow-up', type: 'date' }, { key: 'value', label: 'Value', type: 'money' }, { key: 'stage', label: 'Stage', type: 'status' }],
    create: { label: 'Add contact', fields: [{ key: 'contact', label: 'Organization / person', required: true }, { key: 'type', label: 'Type', type: 'select', options: ['Sponsor', 'Advertiser', 'Government', 'Partner', 'Foreign buyer', 'Tenant'] }, { key: 'owner', label: 'Owner', type: 'select', options: ['Events Desk', 'Secretary General', 'Umer Farooq'] }, { key: 'value', label: 'Expected value (PKR)', type: 'number' }, { key: 'next', label: 'Next follow-up', type: 'date' }], defaults: () => ({ last: new Date().toISOString(), stage: 'New' }), toast: (r) => `${r.contact} added to CRM` },
    actions: [
      { label: 'Log call', when: () => true, apply: () => ({ last: new Date().toISOString(), next: new Date(Date.now() + 5 * 864e5).toISOString() }), toast: (r) => `Call logged · next follow-up ${date(String(r.next))}` },
      { label: 'Mark won', when: (r) => r.type === 'Sponsor' && r.stage !== 'Won', apply: () => ({ stage: 'Won' }), toast: (r) => `${r.contact} won — sponsorship invoice drafted`, variant: 'primary' },
    ],
  }],
};

/* 18 Events */
export const events: GConfig = {
  no: 18, title: 'Events & Training', description: 'Seminars, trainings, exhibitions and dinners with online registration, fees posted to accounts, QR check-in, participation certificates and event-wise profit and loss.',
  kpis: (st) => {
    const e = R(st, 'events');
    return [
      { label: 'Upcoming events', value: e.filter((x) => x.status !== 'Completed').length },
      { label: 'Registrations', value: num(sum(e, 'registered')) },
      { label: 'Event income (FY)', value: pkr(sum(e, 'income'), { compact: true }) },
      { label: 'Net surplus (FY)', value: pkr(sum(e, 'income') - sum(e, 'expense'), { compact: true }), delta: '+21%' },
    ];
  },
  top: (st) => (
    <ChartCard title="Income and cost by event" subtitle="Each event is its own cost centre (accounting A17)" legend={<Legend items={[{ label: 'Income', color: SERIES[0] }, { label: 'Cost', color: SERIES[1] }]} />}>
      <Bars data={R(st, 'events').map((e) => ({ event: String(e.title).split(' — ')[0].slice(0, 22), income: Number(e.income), expense: Number(e.expense) }))} xKey="event" series={['income', 'expense']} labels={{ income: 'Income', expense: 'Cost' }} height={220} />
    </ChartCard>
  ),
  views: [{
    key: 'events', label: 'Events', recordKey: 'events', entity: 'Event', titleKey: 'title', subtitle: (r) => `${r.type} · ${r.venue}`, statusKey: 'status', search: (r) => s(r, 'title', 'type', 'venue'),
    columns: [{ key: 'title', label: 'Event', type: 'strong' }, { key: 'type', label: 'Type' }, { key: 'date', label: 'Date', type: 'date' },
      { key: 'registered', label: 'Registered', render: (r) => <div className="w-28"><div className="text-[12px] tnum">{String(r.registered)} / {String(r.capacity)}</div><Progress value={(Number(r.registered) / Number(r.capacity)) * 100} /></div> },
      { key: 'fee', label: 'Fee', type: 'money' }, { key: 'income', label: 'Income', type: 'money' }, { key: 'expense', label: 'Cost', type: 'money', hideInTable: true }, { key: 'status', label: 'Status', type: 'status' }],
    detail: (r) => (
      <div className="grid grid-cols-3 gap-3">
        {[['Income', pkr(Number(r.income))], ['Cost', pkr(Number(r.expense))], ['Surplus', pkr(Number(r.income) - Number(r.expense))]].map(([k, v]) => <div key={k} className="rounded-xl bg-[var(--surface-2)] p-3 ring-1 ring-[var(--line)]"><div className="text-[11.5px] text-[var(--ink-3)]">{k}</div><div className="mt-0.5 text-[14px] font-semibold tnum">{v}</div></div>)}
      </div>
    ),
    create: { label: 'Create event', fields: [{ key: 'title', label: 'Title', required: true, full: true }, { key: 'type', label: 'Type', type: 'select', options: ['Seminar', 'Training', 'Workshop', 'Exhibition', 'Delegation', 'Ceremony'] }, { key: 'date', label: 'Date', type: 'date', required: true }, { key: 'venue', label: 'Venue' }, { key: 'capacity', label: 'Capacity', type: 'number' }, { key: 'fee', label: 'Member fee (PKR)', type: 'number' }], defaults: () => ({ registered: 0, income: 0, expense: 0, status: 'Registration open' }), toast: (r) => `${r.title} created — registration link live in the portal` },
    actions: [
      { label: 'Simulate QR check-in', when: (r) => r.status !== 'Completed', apply: (r) => ({ registered: Math.min(Number(r.capacity), Number(r.registered) + 1), income: Number(r.income) + Number(r.fee) }), toast: (r) => `Attendee checked in by QR · ${r.registered}/${r.capacity}` },
      { label: 'Close & send certificates', when: (r) => r.status !== 'Completed', apply: () => ({ status: 'Completed' }), toast: (r) => `${r.registered} participation certificates emailed`, variant: 'primary' },
    ],
  }],
};

/* 21 Budget */
export const budget: GConfig = {
  no: 21, title: 'Budgeting & Financial Planning', description: 'Annual budget by account head and cost centre, approved by the Executive Committee. Purchase orders reserve budget before the bill arrives; overspending is warned or blocked.',
  kpis: (st) => {
    const b = R(st, 'budget');
    const rev = sum(b, 'revised'), act = sum(b, 'actual'), com = sum(b, 'committed');
    return [
      { label: 'Revised budget 2026-27', value: pkr(rev, { compact: true }) },
      { label: 'Spent to date', value: pkr(act, { compact: true }), hint: `${Math.round((act / rev) * 100)}% used at 45% of year` },
      { label: 'Committed (open POs)', value: pkr(com, { compact: true }) },
      { label: 'Available', value: pkr(rev - act - com, { compact: true }) },
    ];
  },
  top: (st) => (
    <ChartCard title="Budget vs actual by head" subtitle="Revised budget, committed and actual spending" legend={<Legend items={[{ label: 'Actual', color: SERIES[0] }, { label: 'Committed', color: SERIES[1] }, { label: 'Remaining', color: '#d6d6dd' }]} />}>
      <Bars horizontal stacked height={280} xKey="head" series={['actual', 'committed', 'remaining']} colors={[SERIES[0], SERIES[1], '#d6d6dd']} labels={{ actual: 'Actual', committed: 'Committed', remaining: 'Remaining' }}
        data={R(st, 'budget').map((b) => ({ head: String(b.head), actual: Number(b.actual), committed: Number(b.committed), remaining: Math.max(0, Number(b.revised) - Number(b.actual) - Number(b.committed)) }))} />
    </ChartCard>
  ),
  views: [{
    key: 'budget', label: 'Budget lines', recordKey: 'budget', entity: 'Budget line', titleKey: 'head', subtitle: (r) => `Cost centre: ${r.costCentre}`, search: (r) => s(r, 'head', 'costCentre'),
    columns: [{ key: 'head', label: 'Account head', type: 'strong' }, { key: 'costCentre', label: 'Cost centre' }, { key: 'budget', label: 'Original', type: 'money' }, { key: 'revised', label: 'Revised', type: 'money' }, { key: 'committed', label: 'Committed', type: 'money' }, { key: 'actual', label: 'Actual', type: 'money' },
      { key: 'used', label: 'Used', render: (r) => { const p = Math.round(((Number(r.actual) + Number(r.committed)) / Number(r.revised)) * 100); return <div className="flex w-28 items-center gap-2"><Progress value={p} tone={p > 95 ? 'critical' : p > 75 ? 'warning' : 'good'} /><span className="text-[12px] tnum">{p}%</span></div>; } }],
    actions: [{ label: 'Request revision (+10%)', when: () => true, apply: (r) => ({ revised: Math.round(Number(r.revised) * 1.1) }), toast: (r) => `Revision to ${pkr(Number(r.revised))} sent for EC approval (original kept)` }],
  }],
};

/* 23 Procurement */
const PROC_STAGES = ['Requisition', 'Comparative statement', 'PO approval', 'Goods received', 'Paid'];
export const procurement: GConfig = {
  no: 23, title: 'Procurement & Purchase', description: 'Requisition → approval → three quotations → comparative statement → purchase order → goods received note → three-way match → payment with withholding tax.',
  kpis: (st) => {
    const p = R(st, 'procurement');
    return [
      { label: 'Open requisitions', value: p.filter((x) => x.stage !== 'Paid').length },
      { label: 'Value in pipeline', value: pkr(p.filter((x) => x.stage !== 'Paid').reduce((a, x) => a + Number(x.estimate), 0), { compact: true }) },
      { label: 'Awaiting PO approval', value: count(p, 'stage', 'PO approval') },
      { label: 'Three-way match exceptions', value: 0, hint: 'Bill vs PO vs GRN' },
    ];
  },
  views: [{
    key: 'procurement', label: 'Requisitions', recordKey: 'procurement', entity: 'Requisition', titleKey: 'item', subtitle: (r) => `${r.no} · ${r.dept}`, statusKey: 'stage', search: (r) => s(r, 'no', 'item', 'dept', 'vendor'),
    columns: [{ key: 'no', label: 'No.', type: 'mono' }, { key: 'item', label: 'Item', type: 'strong' }, { key: 'dept', label: 'Department' }, { key: 'estimate', label: 'Estimate', type: 'money' }, { key: 'quotes', label: 'Quotes', type: 'number' }, { key: 'vendor', label: 'Vendor' }, { key: 'stage', label: 'Stage', type: 'status' }],
    detail: (r) => {
      const idx = PROC_STAGES.indexOf(String(r.stage));
      return (
        <div className="space-y-3">
          <div className="flex flex-wrap gap-1.5">{PROC_STAGES.map((st, i) => <span key={st} className={`rounded-full px-2.5 py-1 text-[11.5px] font-medium ${i <= idx ? 'bg-[var(--brand)] text-white' : 'bg-[#f0f0ee] text-[var(--ink-3)]'}`}>{i + 1}. {st}</span>)}</div>
          {Number(r.quotes) > 0 && (
            <table className="w-full text-[12.5px]"><thead><tr className="text-left text-[var(--ink-3)]"><th className="py-1">Vendor quote</th><th className="py-1 text-right">Amount</th></tr></thead>
              <tbody>{['Secure Tech Lahore', 'Digital Systems Gujranwala', 'NetCore Islamabad'].slice(0, Number(r.quotes)).map((v, i) => <tr key={v} className="border-t border-[#f0f0ee]"><td className="py-1.5">{v} {i === 0 && <StatusPill status="Lowest" tone="good" />}</td><td className="py-1.5 text-right tnum">{pkr(Math.round(Number(r.estimate) * (0.97 + i * 0.05)))}</td></tr>)}</tbody></table>
          )}
        </div>
      );
    },
    create: { label: 'New requisition', fields: [{ key: 'item', label: 'Item / service', required: true, full: true }, { key: 'dept', label: 'Department', type: 'select', options: ['Admin', 'IT', 'Events', 'Services', 'Elections', 'Membership'] }, { key: 'estimate', label: 'Estimated cost (PKR)', type: 'number', required: true, hint: 'Budget availability is checked on save' }, { key: 'purpose', label: 'Purpose', type: 'textarea' }], defaults: (rows) => ({ no: nextNo(rows, 'no', 'PR-2026-0'), quotes: 0, vendor: '—', stage: 'Requisition', updated: new Date().toISOString() }), toast: (r) => `${r.no} submitted — budget available, sent to department head` },
    actions: [{ label: 'Move to next stage', when: (r) => r.stage !== 'Paid', apply: (r) => { const i = PROC_STAGES.indexOf(String(r.stage)); return { stage: PROC_STAGES[i + 1], quotes: Math.max(3, Number(r.quotes)), vendor: r.vendor === '—' ? 'Secure Tech Lahore' : r.vendor }; }, toast: (r) => `${r.no} → ${r.stage}`, variant: 'primary' }],
  }],
};

/* 24 Inventory */
export const inventory: GConfig = {
  no: 24, title: 'Inventory & Store', description: 'Stationery and supplies by item and location, with serial-number control for security stationery: blank certificate paper, letterheads and CoO forms.',
  kpis: (st) => {
    const i = R(st, 'inventory');
    return [
      { label: 'Stock value', value: pkr(sum(i, 'value'), { compact: true }), hint: 'Weighted average cost' },
      { label: 'Items below minimum', value: i.filter((x) => Number(x.onHand) < Number(x.min)).length },
      { label: 'Security serials in stock', value: num(Number(i[0]?.onHand ?? 0) + Number(i[1]?.onHand ?? 0) + Number(i[2]?.onHand ?? 0)) },
      { label: 'Issues this month', value: 64 },
    ];
  },
  top: (st) => {
    const low = R(st, 'inventory').filter((x) => Number(x.onHand) < Number(x.min));
    return low.length ? <div className="mb-4"><Notice tone="serious" title={`${low.length} item below minimum stock`}>{low.map((x) => `${x.item} (${x.onHand} ${x.unit}, minimum ${x.min})`).join(' · ')} — reorder suggestion sent to procurement.</Notice></div> : null;
  },
  views: [{
    key: 'inventory', label: 'Items', recordKey: 'inventory', entity: 'Stock item', titleKey: 'item', subtitle: (r) => `Serials: ${r.serial}`, search: (r) => s(r, 'item', 'serial'),
    columns: [{ key: 'item', label: 'Item', type: 'strong' }, { key: 'serial', label: 'Serial range', type: 'mono' },
      { key: 'onHand', label: 'On hand', align: 'right', render: (r) => <span className={Number(r.onHand) < Number(r.min) ? 'font-semibold text-[var(--critical-ink)] tnum' : 'tnum'}>{num(Number(r.onHand))} {String(r.unit)}</span> },
      { key: 'min', label: 'Minimum', type: 'number' }, { key: 'issued', label: 'Issued (FY)', type: 'number' }, { key: 'value', label: 'Value', type: 'money' }],
    actions: [
      { label: 'Issue 10 to department', when: (r) => Number(r.onHand) >= 10, apply: (r) => ({ onHand: Number(r.onHand) - 10, issued: Number(r.issued) + 10 }), toast: (r) => `10 ${r.unit} issued · balance ${r.onHand}` },
      { label: 'Receive stock (GRN)', when: () => true, apply: (r) => ({ onHand: Number(r.onHand) + Math.max(100, Number(r.min)) }), toast: (r) => `GRN posted · new balance ${r.onHand} ${r.unit}`, variant: 'primary' },
    ],
  }],
};

/* 25 Assets */
export const assets: GConfig = {
  no: 25, title: 'Fixed Assets & Property', description: 'Asset register with QR tags, custodian and location. Depreciation posts automatically each month; disposals record gain or loss with approval.',
  kpis: (st) => {
    const a = R(st, 'assets');
    return [
      { label: 'Assets registered', value: 412, hint: `${a.length} shown in this sample` },
      { label: 'Cost', value: pkr(sum(a, 'cost'), { compact: true }) },
      { label: 'Book value', value: pkr(sum(a, 'bookValue'), { compact: true }) },
      { label: 'Depreciation (Nov)', value: pkr(186000), hint: 'Posted by JV automatically' },
    ];
  },
  views: [{
    key: 'assets', label: 'Asset register', recordKey: 'assets', entity: 'Asset', titleKey: 'asset', subtitle: (r) => `${r.tag} · ${r.location}`, statusKey: 'status', search: (r) => s(r, 'tag', 'asset', 'category', 'custodian'),
    columns: [{ key: 'tag', label: 'Tag', type: 'mono' }, { key: 'asset', label: 'Asset', type: 'strong' }, { key: 'category', label: 'Category' }, { key: 'custodian', label: 'Custodian' }, { key: 'cost', label: 'Cost', type: 'money' }, { key: 'bookValue', label: 'Book value', type: 'money' }, { key: 'purchased', label: 'Purchased', type: 'date', hideInTable: true }, { key: 'status', label: 'Status', type: 'status' }],
    detail: (r) => (
      <div className="flex gap-4 rounded-xl border border-[var(--line)] p-3">
        <QrCode value={String(r.tag)} size={72} />
        <div className="flex-1 text-[12.5px]">
          <div className="font-semibold">Straight-line depreciation</div>
          <div className="text-[var(--ink-3)]">Cost {pkr(Number(r.cost))} over useful life · monthly charge {pkr(Math.round(Number(r.cost) / 60))}</div>
          <Progress className="mt-2" value={(Number(r.bookValue) / Number(r.cost)) * 100} tone="series" /><div className="mt-1 text-[11.5px] text-[var(--ink-3)]">{Math.round((Number(r.bookValue) / Number(r.cost)) * 100)}% of cost remaining</div>
        </div>
      </div>
    ),
    actions: [
      { label: 'Verify by QR scan', when: () => true, apply: () => ({}), toast: (r) => `${r.tag} verified at ${r.location}` },
      { label: 'Transfer custodian', when: (r) => r.status === 'In use', apply: () => ({ custodian: 'Admin Officer', location: 'Store' }), toast: (r) => `${r.tag} transferred to Admin Officer` },
      { label: 'Approve disposal', when: (r) => r.status === 'Disposal proposed', apply: () => ({ status: 'Disposed', bookValue: 0 }), toast: (r) => `${r.tag} disposed — gain/loss JV posted`, variant: 'danger' },
    ],
  }],
};

/* 26 HR */
export const hr: GConfig = {
  no: 26, title: 'HR & Employee Management', description: 'Complete service record of every employee: appointment, grade, increments, leave, enquiries and incidents with members. Each staff member is linked to their system user.',
  kpis: (st) => {
    const e = R(st, 'employees');
    return [
      { label: 'Employees', value: 26, hint: `${e.filter((x) => x.gender === 'Female').length + 6} women · ${count(e, 'status', 'Contract') + 2} on contract` },
      { label: 'Leave requests pending', value: count(R(st, 'leave'), 'status', 'Pending') },
      { label: 'Open enquiries', value: 1, hint: 'Restricted to HR and SG' },
      { label: 'Attendance today', value: '24 / 26', hint: '1 on leave · 1 late' },
    ];
  },
  views: [
    {
      key: 'employees', label: 'Employees', recordKey: 'employees', entity: 'Employee', titleKey: 'name', subtitle: (r) => `${r.empNo} · ${r.designation}`, statusKey: 'status', search: (r) => s(r, 'name', 'empNo', 'designation', 'dept'),
      columns: [{ key: 'empNo', label: 'No.', type: 'mono' }, { key: 'name', label: 'Name', type: 'strong' }, { key: 'designation', label: 'Designation' }, { key: 'dept', label: 'Department' }, { key: 'grade', label: 'Grade' }, { key: 'joined', label: 'Joined', type: 'date' }, { key: 'leave', label: 'Leave balance', render: (r) => <span className="tnum">{String(r.leave)} days</span> }, { key: 'salary', label: 'Salary', type: 'money', hideInTable: true }, { key: 'status', label: 'Type', type: 'status' }],
      detail: (r) => (
        <div className="rounded-xl border border-[var(--line)] p-3 text-[12.5px]">
          <div className="mb-2 font-semibold">Service history</div>
          <ul className="space-y-1 text-[var(--ink-2)]"><li>{date(String(r.joined))} — Appointed as {String(r.designation)}</li><li>01 Jul 2025 — Annual increment 8% (approval letter HR/2025/114)</li><li>01 Jul 2026 — Annual increment 10%</li><li>Mar 2026 — Appreciation letter: renewal season</li></ul>
        </div>
      ),
      actions: [{ label: 'Propose increment (8%)', when: () => true, apply: (r) => ({ salary: Math.round(Number(r.salary) * 1.08) }), toast: (r) => `Increment to ${pkr(Number(r.salary))} sent for approval — applies only after approval` }],
    },
    {
      key: 'leave', label: 'Leave requests', recordKey: 'leave', entity: 'Leave request', titleKey: 'employee', subtitle: (r) => String(r.type), statusKey: 'status', search: (r) => s(r, 'employee', 'type'),
      columns: [{ key: 'employee', label: 'Employee', type: 'strong' }, { key: 'type', label: 'Leave type' }, { key: 'from', label: 'From', type: 'date' }, { key: 'to', label: 'To', type: 'date' }, { key: 'days', label: 'Days', type: 'number' }, { key: 'status', label: 'Status', type: 'status' }],
      create: { label: 'Apply leave', fields: [{ key: 'employee', label: 'Employee', type: 'select', options: ['Rashid Mehmood', 'Nabeel Akram', 'Saima Khalid', 'Ahmed Raza', 'Umer Farooq', 'Fatima Zahra', 'Hamza Tariq', 'Zainab Ali'] }, { key: 'type', label: 'Leave type', type: 'select', options: ['Annual leave', 'Sick leave', 'Casual leave', 'Half-day leave', 'Without-pay leave'] }, { key: 'from', label: 'From', type: 'date', required: true }, { key: 'to', label: 'To', type: 'date', required: true }, { key: 'days', label: 'Days', type: 'number' }], defaults: () => ({ status: 'Pending' }), toast: (r) => `Leave request for ${r.employee} sent to reporting officer` },
      actions: [
        { label: 'Approve', when: (r) => r.status === 'Pending', apply: () => ({ status: 'Approved' }), toast: (r) => `Leave approved for ${r.employee} — balance updated`, variant: 'primary' },
        { label: 'Reject', when: (r) => r.status === 'Pending', apply: () => ({ status: 'Rejected' }), toast: (r) => `Leave rejected for ${r.employee}`, variant: 'danger' },
      ],
    },
  ],
};

/* 27 Payroll */
export const payroll: GConfig = {
  no: 27, title: 'Payroll & Attendance', description: 'Monthly payroll from attendance and leave, with income tax, EOBI and provident fund. Payslips go to the staff portal; the run posts to accounts automatically once approved and locked.',
  kpis: (st) => {
    const p = R(st, 'payroll')[0];
    return [
      { label: 'Gross salary (Nov)', value: pkr(Number(p?.gross ?? 0), { compact: true }) },
      { label: 'Income tax deducted', value: pkr(Number(p?.tax ?? 0), { compact: true }) },
      { label: 'EOBI + provident fund', value: pkr(Number(p?.eobi ?? 0) + Number(p?.pf ?? 0), { compact: true }), hint: 'Employer and employee shares' },
      { label: 'Net paid by bank file', value: pkr(Number(p?.net ?? 0), { compact: true }) },
    ];
  },
  top: (st) => (
    <ChartCard title="Where the salary bill goes" subtitle="Monthly gross split into net pay and deductions" legend={<Legend items={[{ label: 'Net pay', color: SERIES[0] }, { label: 'Income tax', color: SERIES[1] }, { label: 'EOBI + PF', color: SERIES[2] }]} />}>
      <Bars stacked height={200} xKey="month" series={['net', 'tax', 'funds']} labels={{ net: 'Net pay', tax: 'Income tax', funds: 'EOBI + PF' }}
        data={[...R(st, 'payroll')].reverse().map((p) => ({ month: String(p.month).replace(' 2026', ''), net: Number(p.net), tax: Number(p.tax), funds: Number(p.eobi) + Number(p.pf) }))} />
    </ChartCard>
  ),
  views: [{
    key: 'payroll', label: 'Payroll runs', recordKey: 'payroll', entity: 'Payroll run', titleKey: 'month', statusKey: 'status', search: (r) => s(r, 'month'),
    columns: [{ key: 'month', label: 'Month', type: 'strong' }, { key: 'employees', label: 'Employees', type: 'number' }, { key: 'gross', label: 'Gross', type: 'money' }, { key: 'tax', label: 'Income tax', type: 'money' }, { key: 'eobi', label: 'EOBI', type: 'money' }, { key: 'pf', label: 'Provident fund', type: 'money' }, { key: 'net', label: 'Net pay', type: 'money' }, { key: 'status', label: 'Status', type: 'status' }],
    detail: (r) => (
      <div className="rounded-xl border border-[var(--line)] p-3 text-[12.5px]">
        <div className="mb-2 font-semibold">Accounting entry on posting (A16)</div>
        <table className="w-full"><tbody>
          {[['Salaries & benefits', Number(r.gross), 0], ['Income tax payable', 0, Number(r.tax)], ['EOBI & PF payable', 0, Number(r.eobi) + Number(r.pf)], ['Bank — net salary', 0, Number(r.net)]].map(([a, dr, cr]) => <tr key={String(a)} className="border-t border-[#f0f0ee]"><td className="py-1.5">{a}</td><td className="py-1.5 text-right tnum">{dr ? num(Number(dr)) : ''}</td><td className="py-1.5 text-right tnum">{cr ? num(Number(cr)) : ''}</td></tr>)}
        </tbody></table>
      </div>
    ),
    actions: [
      { label: 'Approve & lock', when: (r) => r.status === 'Draft', apply: () => ({ status: 'Approved' }), toast: (r) => `${r.month} payroll approved and locked`, variant: 'primary' },
      { label: 'Post to accounts & send payslips', when: (r) => r.status === 'Approved', apply: () => ({ status: 'Posted' }), toast: (r) => `${r.month}: JV posted, bank file generated, ${r.employees} payslips emailed`, variant: 'primary' },
    ],
  }],
};

/* 28 Performance */
export const performance: GConfig = {
  no: 28, title: 'Employee Performance & Task Monitoring', description: 'Annual appraisals backed by real task data — tasks completed and on-time rate come from the task and workflow modules, not from memory.',
  kpis: (st) => {
    const p = R(st, 'performance');
    return [
      { label: 'Appraisals 2025-26', value: p.length + 21 },
      { label: 'Average on-time rate', value: `${Math.round(sum(p, 'onTime') / p.length)}%` },
      { label: 'Pending review', value: count(p, 'status', 'Under review') },
      { label: 'Average increment', value: `${(sum(p, 'increment') / p.length).toFixed(1)}%` },
    ];
  },
  top: (st) => (
    <ChartCard title="On-time task completion by employee" subtitle="From the task tracker, 2025-26">
      <Bars horizontal height={200} xKey="employee" series={['onTime']} labels={{ onTime: 'On-time %' }} fmt={(v) => `${v}%`} data={R(st, 'performance').map((p) => ({ employee: String(p.employee), onTime: Number(p.onTime) }))} />
    </ChartCard>
  ),
  views: [{
    key: 'performance', label: 'Appraisals', recordKey: 'performance', entity: 'Appraisal', titleKey: 'employee', subtitle: (r) => `Period ${r.period}`, statusKey: 'status', search: (r) => s(r, 'employee', 'rating'),
    columns: [{ key: 'employee', label: 'Employee', type: 'strong' }, { key: 'period', label: 'Period' }, { key: 'tasksDone', label: 'Tasks done', type: 'number' }, { key: 'onTime', label: 'On time', type: 'percent' }, { key: 'rating', label: 'Rating', type: 'status' }, { key: 'increment', label: 'Recommended increment', type: 'percent' }, { key: 'status', label: 'Status', type: 'status' }],
    actions: [{ label: 'Approve appraisal', when: (r) => r.status === 'Under review', apply: () => ({ status: 'Approved' }), toast: (r) => `${r.employee}'s appraisal approved — increment goes to payroll`, variant: 'primary' }],
  }],
};

/* 29 Legal */
export const legal: GConfig = {
  no: 29, title: 'Legal Affairs & Dispute Resolution', description: 'Disputes filed by members are heard by the Dispute Resolution Committee: summons, hearings, decision and compliance — recorded in every party’s lifetime history. GCCI’s own court cases are tracked separately.',
  kpis: (st) => {
    const l = R(st, 'legal');
    return [
      { label: 'Open cases', value: l.filter((x) => !String(x.stage).includes('Settled')).length },
      { label: 'Amount in dispute', value: pkr(sum(l, 'amount'), { compact: true }) },
      { label: 'Hearings this month', value: 4 },
      { label: 'Average time to decide', value: '38 days' },
    ];
  },
  views: [{
    key: 'legal', label: 'Cases', recordKey: 'legal', entity: 'Case', titleKey: 'caseNo', subtitle: (r) => `${r.complainant} vs ${r.respondent}`, statusKey: 'stage', search: (r) => s(r, 'caseNo', 'complainant', 'respondent', 'type'),
    columns: [{ key: 'caseNo', label: 'Case', type: 'mono' }, { key: 'type', label: 'Type' }, { key: 'complainant', label: 'Complainant', type: 'strong' }, { key: 'respondent', label: 'Respondent' }, { key: 'amount', label: 'Amount', type: 'money' }, { key: 'nextHearing', label: 'Next hearing', type: 'datetime' }, { key: 'bench', label: 'Bench', hideInTable: true }, { key: 'stage', label: 'Stage', type: 'status' }],
    detail: (r) => (
      <div className="rounded-xl border border-[var(--line)] p-3 text-[12.5px]">
        <div className="mb-2 font-semibold">Proceedings</div>
        <ul className="space-y-1 text-[var(--ink-2)]"><li>Filed via member portal · inward diary GCCI/IN/2026/000441</li><li>Filing fee PKR 5,000 invoiced to complainant ledger</li><li>Summons drafted through Correspondence (diary GCCI/OUT/2026/000298)</li><li>Hearing 1: both parties present · documents produced · adjourned</li></ul>
      </div>
    ),
    create: { label: 'Register dispute', fields: [{ key: 'complainant', label: 'Complainant member', required: true }, { key: 'respondent', label: 'Respondent (member or party)', required: true }, { key: 'type', label: 'Type', type: 'select', options: ['Member vs member', 'Member vs foreign buyer', 'Member vs non-member', 'Referred by department'] }, { key: 'amount', label: 'Amount involved (PKR)', type: 'number' }, { key: 'facts', label: 'Facts and relief sought', type: 'textarea' }], defaults: (rows) => ({ caseNo: `DSP-2026-0${16 + rows.length}`, stage: 'Summons issued', bench: 'Dispute Resolution Committee (Bench A)', nextHearing: new Date(Date.now() + 10 * 864e5).toISOString() }), toast: (r) => `${r.caseNo} registered — acknowledgement and summons sent` },
    actions: [
      { label: 'Record hearing', when: (r) => !String(r.stage).includes('Settled'), apply: () => ({ stage: 'Hearing', nextHearing: new Date(Date.now() + 14 * 864e5).toISOString() }), toast: (r) => `Hearing recorded · next date ${date(String(r.nextHearing))} · parties notified by email and letter` },
      { label: 'Record settlement', when: (r) => !String(r.stage).includes('Settled'), apply: () => ({ stage: 'Settled amicably', nextHearing: '' }), toast: (r) => `${r.caseNo} settled — decision letter issued to both parties`, variant: 'primary' },
    ],
  }],
};

/* 30 Trade */
export const trade: GConfig = {
  no: 30, title: 'Trade Promotion & Export Facilitation', description: 'Buyer enquiries from embassies, TDAP and foreign buyers are matched to member firms by sector and shared with consenting members.',
  kpis: (st) => [
    { label: 'Enquiries this year', value: 64 + R(st, 'trade').length },
    { label: 'Members matched', value: sum(R(st, 'trade'), 'matched') + 210 },
    { label: 'Deals reported', value: 11 },
    { label: 'Top market', value: 'Saudi Arabia' },
  ],
  views: [{
    key: 'trade', label: 'Enquiries', recordKey: 'trade', entity: 'Trade enquiry', titleKey: 'enquiry', subtitle: (r) => `${r.buyer} · ${r.country}`, statusKey: 'status', search: (r) => s(r, 'enquiry', 'buyer', 'country', 'sector'),
    columns: [{ key: 'enquiry', label: 'Enquiry', type: 'strong' }, { key: 'buyer', label: 'Buyer' }, { key: 'country', label: 'Country' }, { key: 'sector', label: 'Sector' }, { key: 'received', label: 'Received', type: 'date' }, { key: 'matched', label: 'Matched firms', type: 'number' }, { key: 'status', label: 'Status', type: 'status' }],
    detail: (r, st) => {
      const firms = st.members.filter((m) => m.sector === r.sector && m.status === 'Active' && m.directoryConsent).slice(0, 6);
      return <div className="rounded-xl border border-[var(--line)] p-3 text-[12.5px]"><div className="mb-2 font-semibold">Matching member firms ({firms.length})</div>{firms.map((f) => <div key={f.id} className="flex justify-between border-t border-[#f0f0ee] py-1.5"><span>{f.firm}</span><span className="text-[var(--ink-3)]">{f.markets.join(', ') || 'Local'}</span></div>)}</div>;
    },
    create: { label: 'Log enquiry', fields: [{ key: 'enquiry', label: 'Product / requirement', required: true, full: true }, { key: 'buyer', label: 'Buyer', required: true }, { key: 'country', label: 'Country' }, { key: 'sector', label: 'Sector', type: 'select', options: ['Electric fans', 'Sanitary fittings', 'Cutlery', 'Rice processing', 'Textile & hosiery', 'Steel & iron', 'Electric motors'] }], defaults: () => ({ received: new Date().toISOString(), matched: 0, status: 'New' }), toast: (r) => `Enquiry from ${r.buyer} logged` },
    actions: [{ label: 'Share with matched members', when: (r) => r.status === 'New', apply: (r, st) => ({ status: 'Shared with members', matched: st.members.filter((m) => m.sector === r.sector && m.status === 'Active').length }), toast: (r) => `Lead shared by email + WhatsApp with ${r.matched} firms`, variant: 'primary' }],
  }],
};

/* 31 Delegations */
export const delegations: GConfig = {
  no: 31, title: 'Trade Delegation & International Relations', description: 'Outbound and inbound delegations: participants, passports, visa letters from Member Services, and travel and hotel cost shared per participant through their member ledger.',
  kpis: (st) => {
    const d = R(st, 'delegations');
    return [
      { label: 'Delegations this year', value: d.length },
      { label: 'Participants', value: sum(d, 'participants') },
      { label: 'Visa letters issued', value: sum(d, 'visaLetters') },
      { label: 'Cost share collected', value: pkr(sum(d, 'collected'), { compact: true }) },
    ];
  },
  views: [{
    key: 'delegations', label: 'Delegations', recordKey: 'delegations', entity: 'Delegation', titleKey: 'title', subtitle: (r) => `${r.direction} · ${r.dates}`, statusKey: 'status', search: (r) => s(r, 'title', 'direction'),
    columns: [{ key: 'title', label: 'Delegation', type: 'strong' }, { key: 'direction', label: 'Direction' }, { key: 'dates', label: 'Dates' }, { key: 'participants', label: 'Participants', type: 'number' }, { key: 'visaLetters', label: 'Visa letters', type: 'number' }, { key: 'costShare', label: 'Cost share / person', type: 'money' }, { key: 'collected', label: 'Collected', type: 'money' }, { key: 'status', label: 'Status', type: 'status' }],
    create: { label: 'Plan delegation', fields: [{ key: 'title', label: 'Title', required: true, full: true }, { key: 'direction', label: 'Direction', type: 'select', options: ['Outbound', 'Inbound'] }, { key: 'dates', label: 'Dates' }, { key: 'costShare', label: 'Cost share per participant (PKR)', type: 'number' }], defaults: () => ({ participants: 0, visaLetters: 0, collected: 0, status: 'Planning' }), toast: (r) => `${r.title} created` },
    actions: [
      { label: 'Add participant', when: (r) => r.status !== 'Completed', apply: (r) => ({ participants: Number(r.participants) + 1, collected: Number(r.collected) + Number(r.costShare) }), toast: (r) => `Participant added · cost share invoiced (${r.participants} total)` },
      { label: 'Issue visa letters', when: (r) => r.direction === 'Outbound' && Number(r.visaLetters) < Number(r.participants), apply: (r) => ({ visaLetters: r.participants, status: 'Visa processing' }), toast: (r) => `${r.visaLetters} visa recommendation letters generated with QR`, variant: 'primary' },
    ],
  }],
};

/* 33 Visitors */
export const visitors: GConfig = {
  no: 33, title: 'Visitor & Gate Pass Management', description: 'Reception records every visitor with host, purpose and a numbered pass. Entry and exit times show who is inside the building right now.',
  kpis: (st) => [
    { label: 'Inside now', value: count(R(st, 'visitors'), 'status', 'Inside') },
    { label: 'Visitors today', value: 37 },
    { label: 'Appointments today', value: 9 },
    { label: 'Passes not returned', value: 0 },
  ],
  views: [{
    key: 'visitors', label: 'Visitor log', recordKey: 'visitors', entity: 'Visitor', titleKey: 'name', subtitle: (r) => `${r.company} · pass ${r.pass}`, statusKey: 'status', search: (r) => s(r, 'name', 'company', 'host', 'purpose'),
    columns: [{ key: 'name', label: 'Visitor', type: 'strong' }, { key: 'company', label: 'Organization' }, { key: 'host', label: 'Meeting' }, { key: 'purpose', label: 'Purpose' }, { key: 'pass', label: 'Pass', type: 'mono' }, { key: 'in', label: 'In', type: 'datetime' }, { key: 'out', label: 'Out', type: 'datetime' }, { key: 'status', label: 'Status', type: 'status' }],
    create: { label: 'Check in visitor', fields: [{ key: 'name', label: 'Name', required: true }, { key: 'cnic', label: 'CNIC / passport' }, { key: 'company', label: 'Organization' }, { key: 'host', label: 'Meeting', type: 'select', options: ['Secretary General', 'President', 'Membership Desk', 'Services Desk', 'Accounts', 'Events Desk'] }, { key: 'purpose', label: 'Purpose', full: true }], defaults: (rows) => ({ in: new Date().toISOString(), out: '', pass: `VP-0${43 + rows.length}`, status: 'Inside' }), toast: (r) => `Pass ${r.pass} printed — host notified in the ERP` },
    actions: [{ label: 'Check out', when: (r) => r.status === 'Inside', apply: () => ({ status: 'Checked out', out: new Date().toISOString() }), toast: (r) => `${r.name} checked out · pass ${r.pass} returned`, variant: 'primary' }],
  }],
};

export const GENERIC: Record<string, GConfig> = { website, meetings, files, whatsapp, tasks, complaints, crm, events, budget, procurement, inventory, assets, hr, payroll, performance, legal, trade, delegations, visitors };
export type { GView };
export { compact, relative };
