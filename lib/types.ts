export type MemberClass = 'Corporate' | 'Associate';
export type Gender = 'Male' | 'Female';
export type MemberStatus = 'Applied' | 'Active' | 'Due for renewal' | 'Defaulter' | 'Suspended' | 'Cancelled';

export interface Person {
  id: string;
  name: string;
  relation: string; // Father / Husband name
  role: 'Proprietor' | 'Partner' | 'Director' | 'Authorized representative';
  gender: Gender;
  cnic: string;
  cnicExpiry: string;
  mobile: string;
  share?: number;
}

export interface MemberDocument {
  id: string;
  type: string;
  year: number;
  uploaded: string;
  uploadedBy: string;
  source: 'Portal' | 'Office';
  expiry?: string;
  status: 'Pending review' | 'Approved' | 'Rejected' | 'Superseded';
  reviewer?: string;
  reason?: string;
}

export interface PhotoVersion {
  version: number;
  uploaded: string;
  source: 'Portal' | 'Webcam' | 'Scan';
  approvedBy?: string;
  status: 'Current' | 'Previous' | 'Pending review' | 'Rejected';
  from?: string;
  to?: string;
  hue: number;
}

export interface HistoryEntry {
  id: string;
  date: string;
  area: 'Membership' | 'Elections' | 'Offices' | 'Committees' | 'Services' | 'Events' | 'Finance' | 'Disputes' | 'Correspondence' | 'Awards';
  text: string;
  ref?: string;
  internal?: boolean;
  migrated?: boolean;
}

export interface Member {
  id: string;
  no: string;
  firm: string;
  cls: MemberClass;
  businessType: 'Sole proprietor' | 'Partnership' | 'Private limited' | 'Public limited' | 'AOP';
  nature: string;
  sector: string;
  city: string;
  address: string;
  ntn: string;
  strn?: string;
  phone: string;
  email: string;
  joined: string;
  expiry: string;
  status: MemberStatus;
  employees: number;
  established: number;
  markets: string[];
  people: Person[];
  repId: string;
  documents: MemberDocument[];
  photos: PhotoVersion[];
  history: HistoryEntry[];
  committees: string[];
  office?: string;
  directoryConsent: boolean;
}

export type InvoiceStatus = 'Unpaid' | 'Paid' | 'Partially paid' | 'Cancelled';
export interface Invoice {
  id: string;
  no: string;
  memberId: string;
  head: string;
  description: string;
  amount: number;
  paid: number;
  issued: string;
  due: string;
  status: InvoiceStatus;
  billRef: string; // 1Bill reference
}

export type PaymentChannel = '1Bill' | 'Card' | 'JazzCash' | 'Easypaisa' | 'Cash counter' | 'Cheque' | 'Bank deposit';
export interface Receipt {
  id: string;
  no: string;
  invoiceId: string;
  memberId: string;
  amount: number;
  channel: PaymentChannel;
  date: string;
  voucherNo: string;
  providerRef?: string;
  status: 'Confirmed' | 'Pending' | 'Reversed';
}

export type ServiceStatus = 'Submitted' | 'Payment pending' | 'Under review' | 'Approved' | 'Issued' | 'Rejected' | 'Cancelled';
export interface ServiceRequest {
  id: string;
  no: string;
  type: 'Visa recommendation letter' | 'Certificate of Origin' | 'Document attestation' | 'Membership verification letter' | 'Recommendation letter' | 'Invitation letter' | 'To whom it may concern letter';
  memberId: string;
  detail: string;
  country: string;
  travellers?: string[];
  fee: number;
  submitted: string;
  status: ServiceStatus;
  serial?: string;
  checks: { label: string; ok: boolean }[];
  trail: { at: string; by: string; text: string }[];
}

export type LetterStage = 'Draft' | 'Under review' | 'Text approved' | 'Finalized' | 'Signed' | 'Diary number allotted' | 'Dispatched' | 'Filed' | 'Cancelled';
export interface Letter {
  id: string;
  ref: string;
  subject: string;
  addressee: string;
  template: string;
  stage: LetterStage;
  drafter: string;
  approver: string;
  versions: { v: number; at: string; by: string; note: string }[];
  diaryNo?: string;
  dispatchMode?: string;
  fileNo?: string;
  memberId?: string;
  created: string;
  body: string;
}

export interface InwardEntry {
  id: string;
  diaryNo: string;
  received: string;
  from: string;
  subject: string;
  mode: 'Hand' | 'Post' | 'Courier' | 'Email' | 'Portal' | 'Fax';
  pages: number;
  markedTo: string;
  due: string;
  status: 'Received' | 'Marked' | 'Under process' | 'Replied' | 'Filed';
  fileNo?: string;
}

export interface ApprovalRequest {
  id: string;
  no: string;
  kind: 'Two-officer edit' | 'Voucher' | 'Fee waiver' | 'Membership' | 'Service' | 'Rights change' | 'Period reopen' | 'Purchase order';
  title: string;
  detail: string;
  requestedBy: string;
  requested: string;
  amount?: number;
  oldValue?: string;
  newValue?: string;
  required: number;
  approvals: { by: string; at: string }[];
  status: 'Pending' | 'Approved' | 'Rejected';
  reason?: string;
}

export interface VoucherLine { account: string; dr: number; cr: number; costCentre?: string }
export interface Voucher {
  id: string;
  no: string;
  type: 'CRV' | 'CPV' | 'BRV' | 'BPV' | 'JV' | 'CV' | 'PCV' | 'RV';
  date: string;
  narration: string;
  lines: VoucherLine[];
  status: 'Prepared' | 'Checked' | 'Approved' | 'Posted' | 'Reversed';
  source: string;
  preparedBy: string;
}

export interface Account { code: string; name: string; group: 'Assets' | 'Liabilities' | 'Funds' | 'Income' | 'Expenditure'; sub: string; opening: number }

export interface BankLine {
  id: string;
  date: string;
  narration: string;
  amount: number;
  bank: string;
  status: 'Unmatched' | 'Suggested' | 'Matched' | 'Auto-posted';
  match?: string;
  rule?: string;
}

export interface AuditEntry { id: string; at: string; user: string; action: string; record: string; detail: string; ip: string; sensitive?: boolean }
export interface Notice { id: string; at: string; title: string; detail: string; href: string; tone: 'info' | 'warning' | 'critical' | 'good'; read: boolean }

export interface VoterObjection {
  id: string; no: string; by: string; addressee: 'Secretary General' | 'Election Commission';
  voters: { memberId: string; reason: string }[]; filed: string; status: 'Filed' | 'Hearing fixed' | 'Accepted' | 'Rejected';
}
export interface Nomination {
  id: string; receipt: string; candidateId: string; post: string; cls: 'Corporate' | 'Associate' | 'Office bearer';
  proposerId: string; seconderId: string; filed: string; status: 'Submitted' | 'Accepted' | 'Rejected' | 'Withdrawn'; votes?: number;
}

export interface GenericRecord {
  id: string;
  [key: string]: string | number | boolean | undefined | string[];
}

export interface DemoState {
  version: number;
  members: Member[];
  invoices: Invoice[];
  receipts: Receipt[];
  services: ServiceRequest[];
  letters: Letter[];
  inward: InwardEntry[];
  approvals: ApprovalRequest[];
  vouchers: Voucher[];
  accounts: Account[];
  bankLines: BankLine[];
  audit: AuditEntry[];
  notices: Notice[];
  objections: VoterObjection[];
  nominations: Nomination[];
  pollingVerified: string[];
  pollingManual: string[];
  resultsReleased: boolean;
  records: Record<string, GenericRecord[]>;
  integrity: { lastCheck: string; ok: boolean; digests: { date: string; hash: string; ok: boolean }[] };
}
