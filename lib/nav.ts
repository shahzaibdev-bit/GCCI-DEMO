import {
  Activity, Archive, BadgeCheck, Banknote, Bot, Briefcase, Building2, CalendarDays, ClipboardList, Contact, FileSignature, FileText,
  Gavel, Globe, Handshake, Inbox, KeyRound, Landmark, LayoutDashboard, LineChart, ListChecks, MessageCircle, Package, PiggyBank,
  Plane, Receipt, IdCard, Scale, Megaphone, Coins, Handshake as HandshakeIcon, ChartPie, ScrollText, ShieldCheck, ShoppingCart, Store, Ticket, TrendingUp, UserCog, Users, UsersRound, Vote, Wallet, Warehouse, BookUser, DoorOpen,
} from 'lucide-react';
import type { LucideIcon } from 'lucide-react';

export interface NavItem { no: number; slug: string; label: string; short?: string; icon: LucideIcon; desc: string }
export interface NavGroup { key: string; label: string; icon: LucideIcon; items: NavItem[] }

export const NAV: NavGroup[] = [
  { key: 'A', icon: IdCard, label: 'Membership & Services', items: [
    { no: 1, slug: 'website', label: 'Public Website', icon: Globe, desc: 'Pages, notices, circulars and QR verification page' },
    { no: 2, slug: 'portal', label: 'Member Online Portal', icon: Users, desc: 'What members see: apply, renew, pay, request, download' },
    { no: 3, slug: 'members', label: 'Membership Management', icon: Building2, desc: 'One record per firm with people, photos, documents and history' },
    { no: 4, slug: 'services', label: 'Member Services', icon: FileSignature, desc: 'Visa letters, Certificates of Origin, attestation' },
    { no: 5, slug: 'certificates', label: 'Certificates & ID Cards', icon: BadgeCheck, desc: 'Membership certificates and cards with QR verification' },
    { no: 6, slug: 'correspondence', label: 'Letters & Diary', icon: ScrollText, desc: 'Inward/outward diary and the 9-step letter life cycle' },
  ] },
  { key: 'B', icon: Scale, label: 'Governance & Admin', items: [
    { no: 7, slug: 'elections', label: 'Elections & Voters', icon: Vote, desc: 'Voter list, objections, nominations, biometric polling, results' },
    { no: 8, slug: 'approvals', label: 'Approvals & Workflow', icon: ListChecks, desc: 'Maker-checker, amount limits and two-officer approvals' },
    { no: 9, slug: 'meetings', label: 'Board & Meetings', icon: CalendarDays, desc: 'EC and AGM meetings, quorum, minutes, resolutions' },
    { no: 10, slug: 'committees', label: 'Committees', icon: UsersRound, desc: 'Standing and departmental committee applications and rosters' },
    { no: 11, slug: 'files', label: 'Administration & Files', icon: Archive, desc: 'Physical file register, movement and scanning' },
    { no: 12, slug: 'security', label: 'Security Centre', icon: ShieldCheck, desc: 'Users, rights, audit log, integrity checks, backups' },
  ] },
  { key: 'C', icon: Megaphone, label: 'Communication & Ops', items: [
    { no: 13, slug: 'whatsapp', label: 'WhatsApp Desk & Chatbot', icon: MessageCircle, desc: 'Campaigns, delivery logs and self-service chatbot' },
    { no: 14, slug: 'tasks', label: 'Tasks & Projects', icon: ClipboardList, desc: 'Staff tasks with owners, deadlines and escalation' },
    { no: 15, slug: 'queue', label: 'Token & Queue', icon: Ticket, desc: 'Counter tokens and live queue display' },
    { no: 16, slug: 'complaints', label: 'Complaints & Grievances', icon: Inbox, desc: 'Tickets, SLA tracking and escalation' },
    { no: 17, slug: 'crm', label: 'CRM', icon: Contact, desc: 'Sponsors, buyers, partners and follow-ups' },
    { no: 18, slug: 'events', label: 'Events & Training', icon: CalendarDays, desc: 'Registration, QR check-in, certificates, event P&L' },
  ] },
  { key: 'D', icon: Coins, label: 'Finance & Resources', items: [
    { no: 19, slug: 'exhibitions', label: 'Exhibitions & Fairs', icon: Store, desc: 'Stall map, booking and stall invoicing' },
    { no: 20, slug: 'accounts', label: 'Accounts & Finance', icon: Landmark, desc: '21 accounting sub-modules: ledger, banks, reconciliation, statements' },
    { no: 21, slug: 'budget', label: 'Budgeting', icon: PiggyBank, desc: 'Budget vs actual, commitments and revisions' },
    { no: 22, slug: 'billing', label: 'Fee Collection & Billing', icon: Receipt, desc: 'Invoices, renewals, 1Bill, cards, wallets and counter' },
    { no: 23, slug: 'procurement', label: 'Procurement', icon: ShoppingCart, desc: 'Requisition to PO, GRN, three-way match and payment' },
    { no: 24, slug: 'inventory', label: 'Inventory & Store', icon: Warehouse, desc: 'Stock, security stationery by serial, reorder alerts' },
    { no: 25, slug: 'assets', label: 'Fixed Assets', icon: Package, desc: 'Asset register, QR tags, depreciation, disposal' },
  ] },
  { key: 'E', icon: Briefcase, label: 'People & HR', items: [
    { no: 26, slug: 'hr', label: 'HR & Employees', icon: UserCog, desc: 'Staff records, leave, conduct and service history' },
    { no: 27, slug: 'payroll', label: 'Payroll & Attendance', icon: Wallet, desc: 'Monthly payroll, EOBI, provident fund, payslips' },
    { no: 28, slug: 'performance', label: 'Employee Performance', icon: TrendingUp, desc: 'Appraisals, task completion and increments' },
    { no: 29, slug: 'legal', label: 'Legal & Disputes', icon: Gavel, desc: 'Dispute cases, hearings, summons and decisions' },
  ] },
  { key: 'F', icon: HandshakeIcon, label: 'Business Development', items: [
    { no: 30, slug: 'trade', label: 'Trade Promotion', icon: Handshake, desc: 'Buyer enquiries matched to member firms' },
    { no: 31, slug: 'delegations', label: 'Trade Delegations', icon: Plane, desc: 'Outbound and inbound delegations with cost sharing' },
    { no: 32, slug: 'directory', label: 'Business Directory', icon: BookUser, desc: 'Consent-based public directory of member firms' },
    { no: 33, slug: 'visitors', label: 'Visitors & Gate Pass', icon: DoorOpen, desc: 'Visitor check-in, passes and who is inside' },
  ] },
  { key: 'G', icon: ChartPie, label: 'Reports & Intelligence', items: [
    { no: 34, slug: 'reports', label: 'Reports & Dashboards', icon: LineChart, desc: 'Every report with filters and PDF/Excel export' },
    { no: 35, slug: 'assistant', label: 'AI Centre', icon: Bot, desc: 'Staff AI workflows, Ask the ERP, guardrails and cost' },
  ] },
];

export const ALL_ITEMS = NAV.flatMap((g) => g.items);
export const findItem = (slug: string) => ALL_ITEMS.find((i) => i.slug === slug);
export const EXTRA = { dashboard: { label: 'Dashboard', icon: LayoutDashboard }, activity: Activity, banknote: Banknote, briefcase: Briefcase, file: FileText, key: KeyRound };
