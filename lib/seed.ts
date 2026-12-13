import type {
  Account, ApprovalRequest, AuditEntry, BankLine, DemoState, GenericRecord, HistoryEntry, InwardEntry, Invoice, Letter, Member,
  MemberDocument, MemberStatus, Nomination, Notice, Person, Receipt, ServiceRequest, Voucher, VoterObjection, PaymentChannel,
} from './types';

export const DATA_VERSION = 8;

function rng(seed: number) {
  let a = seed;
  return () => {
    a |= 0; a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
const r = rng(20261212);
const pick = <T,>(list: readonly T[]) => list[Math.floor(r() * list.length)];
const int = (min: number, max: number) => Math.floor(r() * (max - min + 1)) + min;
const pad = (n: number, w = 5) => String(n).padStart(w, '0');
const iso = (y: number, m: number, d: number, h = 10, min = 0) => new Date(Date.UTC(y, m - 1, d, h - 5, min)).toISOString();
const daysAgo = (n: number, h = 9) => { const d = new Date(Date.UTC(2026, 11, 12, h - 5, int(0, 59))); d.setUTCDate(d.getUTCDate() - n); return d.toISOString(); };

export const SECTORS = ['Electric fans', 'Sanitary fittings', 'Steel & iron', 'Cutlery', 'Textile & hosiery', 'PVC pipes', 'Rice processing', 'Electric motors', 'Ceramics', 'Leather goods', 'Auto parts', 'Food processing', 'Packaging', 'Furniture'] as const;
const SECTOR_WORD: Record<string, string[]> = {
  'Electric fans': ['Fans', 'Fan Industries', 'Electric Works'],
  'Sanitary fittings': ['Sanitary Works', 'Sanitary Industries', 'Bath Fittings'],
  'Steel & iron': ['Steel Mills', 'Steel Re-Rolling', 'Iron Works'],
  Cutlery: ['Cutlery Works', 'Kitchenware'],
  'Textile & hosiery': ['Textiles', 'Hosiery', 'Weaving Mills'],
  'PVC pipes': ['Pipes', 'Polymer Industries'],
  'Rice processing': ['Rice Mills', 'Rice Exporters'],
  'Electric motors': ['Motors', 'Electric Motors', 'Winding Works'],
  Ceramics: ['Ceramics', 'Tiles'],
  'Leather goods': ['Leather', 'Tanneries'],
  'Auto parts': ['Auto Parts', 'Engineering'],
  'Food processing': ['Foods', 'Food Industries'],
  Packaging: ['Packages', 'Printing & Packaging'],
  Furniture: ['Furniture', 'Woodworks'],
};
const FIRM_PREFIX = ['Al-Noor', 'Rehman', 'Crescent', 'Madina', 'Al-Fatah', 'Shalimar', 'Ittefaq', 'Royal', 'Star', 'Ravi', 'Chenab', 'Kohinoor', 'Zam Zam', 'Al-Hamd', 'Super Asia', 'Javed', 'Bismillah', 'Fazal', 'Haji Bashir', 'Mughal', 'Butt', 'Chaudhry', 'Pak Gulf', 'Sitara', 'Millat', 'Faisal', 'Amin', 'Younas', 'Nishat', 'Gulshan', 'Iqbal', 'New Lahore', 'United', 'Prime', 'Elite', 'Hilal', 'Taj', 'Afzal', 'Sardar', 'Waheed'];
const SUFFIX = ['(Pvt) Ltd', 'Industries', '& Co.', 'Traders', 'Enterprises', 'Corporation'];
const MALE = ['Muhammad Asif', 'Tariq Mehmood', 'Imran Ali', 'Usman Ghani', 'Bilal Ahmad', 'Kashif Iqbal', 'Nadeem Akhtar', 'Shahid Mehmood', 'Zahid Hussain', 'Waqar Younas', 'Adnan Rafiq', 'Faisal Javed', 'Haroon Rasheed', 'Sajid Mehmood', 'Amjad Pervaiz', 'Javed Iqbal', 'Arshad Mahmood', 'Rizwan Haider', 'Khalid Saeed', 'Naveed Anjum', 'Asim Raza', 'Shehzad Ali', 'Mubashir Hassan', 'Ehsan Ullah'];
const FEMALE = ['Ayesha Siddiqa', 'Sadia Noreen', 'Nadia Batool', 'Farah Naz', 'Sana Tariq', 'Hina Pervaiz', 'Rabia Anwar', 'Amna Riaz', 'Mehwish Ali', 'Samina Kausar'];
const SURNAME = ['Butt', 'Chaudhry', 'Mughal', 'Sheikh', 'Rana', 'Malik', 'Qureshi', 'Awan', 'Gill', 'Bajwa', 'Cheema', 'Ansari', 'Dar', 'Warraich'];
const AREAS = ['G.T. Road', 'Small Industrial Estate', 'Sialkot Road', 'Pasrur Road', 'Gondlanwala Road', 'Kangniwala', 'Hafizabad Road', 'Wazirabad Road', 'Satellite Town', 'Model Town', 'Lohianwala Bazar', 'Shaheenabad'];
const MARKETS = ['UAE', 'Saudi Arabia', 'UK', 'Germany', 'USA', 'Afghanistan', 'China', 'Kenya', 'Iraq', 'Oman', 'Bangladesh', 'Sri Lanka'];
export const STAFF = ['Ahmed Raza (Membership Desk)', 'Saima Khalid (Membership Desk)', 'Umer Farooq (Services Desk)', 'Nabeel Akram (Accounts)', 'Rashid Mehmood (Record Room)', 'Fatima Zahra (HR)'];

const cnic = () => `34101${pad(int(1000000, 9999999), 7)}${int(1, 9)}`;
const mobile = () => `03${pick(['00', '01', '02', '03', '05', '08', '21', '33', '45'])}${pad(int(1000000, 9999999), 7)}`;

function makePerson(role: Person['role'], gender: Person['gender'], idx: number): Person {
  const first = gender === 'Female' ? pick(FEMALE) : pick(MALE);
  const name = `${first} ${pick(SURNAME)}`;
  const expiryYear = r() < 0.1 ? 2026 : int(2027, 2034);
  const expiryMonth = expiryYear === 2026 ? int(1, 12) : int(1, 12);
  return {
    id: `p${idx}-${role[0]}${int(100, 999)}`,
    name,
    relation: `${gender === 'Female' ? 'D/o' : 'S/o'} ${pick(MALE)} ${pick(SURNAME)}`,
    role,
    gender,
    cnic: cnic(),
    cnicExpiry: iso(expiryYear, expiryMonth, int(1, 28)),
    mobile: mobile(),
    share: undefined,
  };
}

function makeMembers(): Member[] {
  const used = new Set<string>();
  const members: Member[] = [];
  let fanDue = false; // the portal demo signs in a fan maker whose renewal is due
  for (let i = 0; i < 148; i++) {
    const sector = pick(SECTORS);
    let firm = '';
    do { firm = `${pick(FIRM_PREFIX)} ${pick(SECTOR_WORD[sector])} ${pick(SUFFIX)}`; } while (used.has(firm));
    used.add(firm);
    const cls = r() < 0.38 ? 'Corporate' : 'Associate';
    const joinedYear = i % 16 === 7 ? 2026 : int(1996, 2025);
    const joined = iso(joinedYear, int(1, 12), int(1, 28));
    const businessType = firm.includes('Ltd') ? 'Private limited' : pick(['Sole proprietor', 'Partnership', 'Partnership', 'Sole proprietor', 'AOP'] as const);
    const repGender = r() < 0.12 ? 'Female' : 'Male';
    const people: Person[] = [];
    if (businessType === 'Sole proprietor') {
      people.push({ ...makePerson('Proprietor', repGender, i), share: 100 });
    } else {
      const count = int(2, 3);
      for (let k = 0; k < count; k++) {
        people.push({ ...makePerson(businessType === 'Private limited' ? 'Director' : 'Partner', k === 0 ? repGender : r() < 0.15 ? 'Female' : 'Male', i * 10 + k), share: Math.round(100 / count) });
      }
    }
    const rep = { ...people[0], id: `${people[0].id}-rep`, role: 'Authorized representative' as const };
    people.unshift(rep);
    let status: MemberStatus = 'Active';
    const roll = r();
    if (i % 16 === 7) status = 'Applied';
    else if (roll < 0.07) status = 'Defaulter';
    else if (roll < 0.1) status = 'Suspended';
    else if (roll < 0.13) status = 'Cancelled';
    else if (roll < 0.2) status = 'Due for renewal';
    if (!fanDue && sector === 'Electric fans' && status === 'Active' && joinedYear < 2015) { status = 'Due for renewal'; fanDue = true; }
    const prefix = cls === 'Corporate' ? 'C' : 'A';
    const no = status === 'Applied' ? `APP-2026-${pad(i + 300, 4)}` : `GCCI/${prefix}/${joinedYear}/${pad(i + 101)}`;
    const ntn = `${pad(int(1000000, 9999999), 7)}-${int(1, 9)}`;
    const docs: MemberDocument[] = [];
    const year = 2026;
    const base: [string, string | undefined][] = [
      ['CNIC — authorized representative', rep.cnicExpiry],
      ['Passport-size photograph', undefined],
      ['NTN certificate (FBR)', undefined],
      ['Utility bill / tenancy proof', undefined],
    ];
    if (businessType === 'Private limited') base.push(['SECP incorporation certificate', undefined], ['Form 29', undefined]);
    if (businessType === 'Partnership' || businessType === 'AOP') base.push(['Partnership deed', undefined]);
    if (cls === 'Corporate') base.push(['Sales tax registration (STRN)', undefined]);
    base.forEach(([type, expiry], k) => {
      const pending = status === 'Applied' ? r() < 0.6 : r() < 0.06;
      docs.push({
        id: `d${i}-${k}`, type, year, expiry,
        uploaded: status === 'Applied' ? daysAgo(int(1, 20)) : iso(2026, int(1, 3), int(1, 28)),
        uploadedBy: r() < 0.6 ? 'Member (portal)' : pick(STAFF), source: r() < 0.6 ? 'Portal' : 'Office',
        status: pending ? 'Pending review' : 'Approved', reviewer: pending ? undefined : pick(STAFF.slice(0, 2)),
      });
    });
    if (status !== 'Applied' && joinedYear < 2024) {
      docs.push({ id: `d${i}-old`, type: 'CNIC — authorized representative', year: 2023, uploaded: iso(2023, 2, 11), uploadedBy: pick(STAFF), source: 'Office', status: 'Superseded', reviewer: STAFF[0], reason: 'Replaced by renewed CNIC' });
    }
    const photos = joinedYear < 2022
      ? [
        { version: 1, uploaded: iso(joinedYear, 3, 4), source: 'Scan' as const, approvedBy: STAFF[0], status: 'Previous' as const, from: iso(joinedYear, 3, 4), to: iso(2022, 2, 10), hue: int(0, 360) },
        { version: 2, uploaded: iso(2022, 2, 10), source: 'Webcam' as const, approvedBy: STAFF[1], status: 'Current' as const, from: iso(2022, 2, 10), hue: int(0, 360) },
      ]
      : [{ version: 1, uploaded: joined, source: 'Portal' as const, approvedBy: STAFF[0], status: 'Current' as const, from: joined, hue: int(0, 360) }];
    const history: HistoryEntry[] = [
      { id: `h${i}-0`, date: joined, area: 'Membership', text: `Joined GCCI as ${cls} member, membership no. ${no}`, migrated: joinedYear < 2026 },
    ];
    for (let y = Math.max(joinedYear + 1, 2019); y <= (status === 'Active' || status === 'Applied' ? 2026 : 2025); y++) {
      if (r() < 0.85) history.push({ id: `h${i}-r${y}`, date: iso(y, int(1, 3), int(1, 28)), area: 'Membership', text: `Renewed membership for ${y}-${String(y + 1).slice(2)}`, ref: `BRV-${y}-${pad(int(100, 999), 4)}`, migrated: y < 2026 });
    }
    if (r() < 0.3) history.push({ id: `h${i}-v`, date: iso(2025, int(1, 12), int(1, 28)), area: 'Services', text: `Visa recommendation letter issued for ${pick(MARKETS)}`, ref: `VL/2025/${pad(int(10, 400), 4)}` });
    if (r() < 0.2) history.push({ id: `h${i}-e`, date: iso(2026, int(2, 11), int(1, 28)), area: 'Events', text: 'Attended seminar on Budget Proposals 2026-27' });
    if (r() < 0.12) history.push({ id: `h${i}-x`, date: iso(2026, 10, int(10, 20)), area: 'Finance', text: 'Paid Rs. 150,000 for stall at Gujranwala Expo 2026', ref: `BRV-2026-${pad(int(800, 999), 4)}` });
    history.sort((a, b) => a.date.localeCompare(b.date));
    members.push({
      id: `m${i + 1}`, no, firm, cls, businessType, nature: pick(['Manufacturer', 'Manufacturer & exporter', 'Exporter', 'Trader', 'Importer', 'Services']),
      sector, city: r() < 0.88 ? 'Gujranwala' : pick(['Wazirabad', 'Kamoke', 'Ghakhar', 'Eminabad']), address: `${int(1, 250)}-${pick(['A', 'B', 'C', 'D'])}, ${pick(AREAS)}`,
      ntn, strn: cls === 'Corporate' ? `${int(10, 99)}-${int(10, 99)}-${int(1000, 9999)}-${int(100, 999)}-${int(10, 99)}` : undefined,
      phone: `055-${int(3000000, 4999999)}`, email: `info@${firm.toLowerCase().replace(/[^a-z]+/g, '').slice(0, 14)}.pk`,
      joined, expiry: status === 'Defaulter' || status === 'Due for renewal' || status === 'Suspended' || status === 'Cancelled' ? iso(2026, 6, 30) : iso(2027, 6, 30), status,
      employees: int(8, 650), established: Math.min(joinedYear, int(1975, 2024)), markets: r() < 0.45 ? Array.from(new Set([pick(MARKETS), pick(MARKETS)])) : [],
      people, repId: rep.id, documents: docs, photos, history, committees: [], directoryConsent: r() < 0.7,
    });
  }
  return members;
}

const members = makeMembers();

// Office bearers & EC (2025-26 term carried; 2026-27 current)
const active = members.filter((m) => m.status === 'Active');
const bearers = [
  ['President', active[3]], ['Senior Vice President', active[11]], ['Vice President', active[19]],
] as const;
bearers.forEach(([post, m]) => {
  m.office = post;
  m.history.push({ id: `${m.id}-off`, date: iso(2026, 10, 1), area: 'Offices', text: `${post} (office bearer), term 2026-27` });
  m.history.push({ id: `${m.id}-el`, date: iso(2026, 9, 27), area: 'Elections', text: `Election 2026-27: elected ${post}, secured ${int(380, 620)} votes` });
});
active.slice(24, 44).forEach((m) => {
  m.office = 'Executive Committee';
  m.history.push({ id: `${m.id}-ec`, date: iso(2026, 10, 1), area: 'Offices', text: 'Executive Committee member, term 2026-27' });
});

export const COMMITTEES = [
  { id: 'c-tax', name: 'Standing Committee on Taxation', type: 'Standing', seats: 15 },
  { id: 'c-exp', name: 'Standing Committee on Exports', type: 'Standing', seats: 15 },
  { id: 'c-ind', name: 'Standing Committee on Industry', type: 'Standing', seats: 12 },
  { id: 'c-bank', name: 'Banking & Finance Committee', type: 'Standing', seats: 10 },
  { id: 'c-women', name: 'Women Entrepreneurs Committee', type: 'Standing', seats: 12 },
  { id: 'c-small', name: 'Small Traders Committee', type: 'Standing', seats: 12 },
  { id: 'd-fin', name: 'Finance Committee', type: 'Departmental', seats: 7 },
  { id: 'd-mem', name: 'Membership Committee', type: 'Departmental', seats: 7 },
  { id: 'd-it', name: 'IT & Digitization Committee', type: 'Departmental', seats: 5 },
  { id: 'd-evt', name: 'Events Committee', type: 'Departmental', seats: 7 },
];
active.forEach((m, k) => {
  if (k % 4 === 0) m.committees.push(COMMITTEES[k % 6].name);
  if (m.office && k % 3 === 0) m.committees.push(COMMITTEES[6 + (k % 4)].name);
  m.committees.forEach((c) => m.history.push({ id: `${m.id}-${c.slice(-6)}`, date: iso(2026, 10, 15), area: 'Committees', text: `Appointed Member, ${c} (2026-27)` }));
  m.history.sort((a, b) => a.date.localeCompare(b.date));
});

const FEES = { Corporate: 5500, Associate: 3500 };

// Invoices & receipts
const invoices: Invoice[] = [];
const receipts: Receipt[] = [];
let invSeq = 1200, rcptSeq = 640;
const CHANNELS: PaymentChannel[] = ['1Bill', '1Bill', '1Bill', 'Cash counter', 'Cash counter', 'Card', 'JazzCash', 'Easypaisa', 'Cheque', 'Bank deposit'];
members.forEach((m) => {
  if (m.status === 'Applied') {
    const amount = m.cls === 'Corporate' ? 15500 : 8500;
    invoices.push({ id: `i${invSeq}`, no: `INV-2026-${pad(invSeq++, 5)}`, memberId: m.id, head: 'Admission + annual fee', description: `Admission fee and subscription 2026-27 (${m.cls})`, amount, paid: r() < 0.5 ? amount : 0, issued: daysAgo(int(3, 25)), due: daysAgo(-14), status: 'Unpaid', billRef: `100789${pad(invSeq, 8)}` });
    const inv = invoices[invoices.length - 1];
    if (inv.paid) inv.status = 'Paid';
    return;
  }
  if (m.status === 'Cancelled') return;
  const amount = FEES[m.cls];
  const paidRenewal = m.status === 'Active' || m.status === 'Suspended';
  const issued = iso(2026, 1, 2);
  const inv: Invoice = { id: `i${invSeq}`, no: `INV-2026-${pad(invSeq++, 5)}`, memberId: m.id, head: 'Annual subscription', description: `Annual subscription 2026-27 (${m.cls})`, amount, paid: paidRenewal ? amount : 0, issued, due: iso(2026, 3, 31), status: paidRenewal ? 'Paid' : 'Unpaid', billRef: `100789${pad(invSeq, 8)}` };
  invoices.push(inv);
  if (paidRenewal) {
    const month = r() < 0.7 ? int(1, 3) : int(4, 11);
    const channel = pick(CHANNELS);
    receipts.push({ id: `r${rcptSeq}`, no: `RCPT-2026-${pad(rcptSeq++, 5)}`, invoiceId: inv.id, memberId: m.id, amount, channel, date: iso(2026, month, int(1, 28), int(9, 17)), voucherNo: `${channel === 'Cash counter' ? 'CRV' : 'BRV'}-2026-${pad(rcptSeq, 4)}`, providerRef: channel === 'Cash counter' ? undefined : `TXN${int(10000000, 99999999)}`, status: 'Confirmed' });
  }
  if (m.status === 'Defaulter') {
    invoices.push({ id: `i${invSeq}`, no: `INV-2026-${pad(invSeq++, 5)}`, memberId: m.id, head: 'Late renewal surcharge', description: 'Late renewal surcharge 2026-27', amount: 2000, paid: 0, issued: iso(2026, 4, 2), due: iso(2026, 4, 30), status: 'Unpaid', billRef: `100789${pad(invSeq, 8)}` });
  }
});

// Services
const SERVICE_TYPES: ServiceRequest['type'][] = ['Visa recommendation letter', 'Visa recommendation letter', 'Certificate of Origin', 'Certificate of Origin', 'Document attestation', 'Membership verification letter', 'Recommendation letter'];
const SERVICE_FEE: Record<ServiceRequest['type'], number> = { 'Visa recommendation letter': 7000, 'Certificate of Origin': 200, 'Document attestation': 2000, 'Membership verification letter': 1000, 'Recommendation letter': 4000, 'Invitation letter': 6000, 'To whom it may concern letter': 4000 };
const services: ServiceRequest[] = [];
const serviceMembers = active.slice(0, 80);
for (let i = 0; i < 46; i++) {
  const m = serviceMembers[int(0, serviceMembers.length - 1)];
  const type = pick(SERVICE_TYPES);
  const submittedDays = i < 14 ? int(0, 6) : int(7, 120);
  const status: ServiceRequest['status'] = submittedDays > 6 ? (r() < 0.92 ? 'Issued' : 'Rejected') : pick(['Submitted', 'Payment pending', 'Under review', 'Under review', 'Approved', 'Issued'] as const);
  const country = pick(type === 'Certificate of Origin' ? ['UAE', 'Saudi Arabia', 'Afghanistan', 'Kenya', 'Iraq', 'Oman'] : ['Germany', 'China', 'UAE', 'UK', 'Turkey', 'USA', 'Italy']);
  const prefix = type === 'Visa recommendation letter' ? 'VL' : type === 'Certificate of Origin' ? 'CO' : type === 'Document attestation' ? 'AT' : 'LT';
  const submitted = daysAgo(submittedDays, int(9, 17));
  const rep = m.people[0];
  services.push({
    id: `s${i}`, no: `SR-2026-${pad(800 + i, 4)}`, type, memberId: m.id, country,
    detail: type === 'Visa recommendation letter' ? `${pick(['Business visit', 'Exhibition', 'Buyer meeting'])} · ${country} Embassy` : type === 'Certificate of Origin' ? `${pick(['Ceiling fans', 'Sanitary fittings', 'Rice (Basmati)', 'Cutlery sets', 'Electric motors'])} · HS ${int(7300, 8599)}.${int(10, 99)} · USD ${num(int(8000, 120000))}` : 'Commercial invoice and packing list',
    travellers: type === 'Visa recommendation letter' ? [rep.name, ...(r() < 0.4 ? [`${pick(MALE)} ${pick(SURNAME)}`] : [])] : undefined,
    fee: SERVICE_FEE[type], submitted, status,
    serial: status === 'Issued' ? `${prefix}/2026/${pad(int(100, 999), 4)}` : undefined,
    checks: [
      { label: 'Membership active and fees paid', ok: true },
      { label: 'Representative CNIC valid', ok: r() > 0.05 },
      { label: type === 'Visa recommendation letter' ? 'Passport valid for 6+ months' : 'Invoice and documents attached', ok: true },
      { label: 'Within yearly service limit', ok: true },
    ],
    trail: [
      { at: submitted, by: 'Member (portal)', text: 'Request submitted with documents' },
      ...(status !== 'Submitted' ? [{ at: submitted, by: 'System', text: `Fee PKR ${num(SERVICE_FEE[type])} invoiced` }] : []),
      ...(['Under review', 'Approved', 'Issued', 'Rejected'].includes(status) ? [{ at: submitted, by: 'Gateway', text: 'Payment confirmed via 1Bill' }] : []),
      ...(['Approved', 'Issued'].includes(status) ? [{ at: submitted, by: 'Secretary General', text: 'Approved' }] : []),
      ...(status === 'Issued' ? [{ at: submitted, by: 'System', text: 'Letter generated with serial number, digital signature and QR' }] : []),
      ...(status === 'Rejected' ? [{ at: submitted, by: 'Secretary General', text: 'Rejected — invitation letter not on company letterhead' }] : []),
    ],
  });
}
services.sort((a, b) => b.submitted.localeCompare(a.submitted));

function num(n: number) { return n.toLocaleString('en-PK'); }

// Correspondence
const LETTER_STAGES: Letter['stage'][] = ['Draft', 'Under review', 'Text approved', 'Finalized', 'Signed', 'Diary number allotted', 'Dispatched', 'Filed'];
const letters: Letter[] = [
  ['Budget proposals 2027-28 — industrial sector of Gujranwala', 'Chairman, Federal Board of Revenue, Islamabad', 'Letter to government department', 'GCCI/F/2026/012'],
  ['Request for gas load-shedding relief for industrial estate', 'Managing Director, SNGPL, Lahore', 'Letter to government department', 'GCCI/F/2026/019'],
  ['Annual return under Trade Organizations Act 2013', 'Director General of Trade Organizations', 'Letter to government department', 'GCCI/F/2026/004'],
  ['Invitation — Gujranwala Expo 2027 participation', 'Trade Development Authority of Pakistan', 'Meeting invitation', 'GCCI/F/2026/031'],
  ['Circular: renewal of membership 2027-28', 'All members', 'Circular', undefined],
  ['Reply to query on Certificate of Origin attestation', 'Al-Noor Fans (Pvt) Ltd', 'Reply to member', undefined],
  ['Change in SECP filing requirement — awareness session', 'Registrar of Companies, SECP Lahore', 'Letter to government department', 'GCCI/F/2026/007'],
  ['Notice: Executive Committee meeting No. 4/2026-27', 'Executive Committee members', 'Notice', 'GCCI/F/2026/022'],
  ['Recommendation for export facilitation desk', 'Ministry of Commerce, Islamabad', 'Letter to government department', 'GCCI/F/2026/015'],
  ['Show-cause notice — misuse of chamber letterhead', 'Member firm (restricted)', 'Notice', 'GCCI/F/2026/027'],
  ['Request for traffic plan on G.T. Road during Expo', 'City Traffic Officer, Gujranwala', 'Letter to government department', 'GCCI/F/2026/031'],
  ['Condolence and appreciation letter', 'Family of late Haji Muhammad Bashir', 'Reply to member', undefined],
].map(([subject, addressee, template, fileNo], i) => {
  const stage = i < 2 ? 'Draft' : i < 3 ? 'Under review' : i < 4 ? 'Text approved' : i < 5 ? 'Finalized' : i < 6 ? 'Signed' : i < 7 ? 'Diary number allotted' : i < 9 ? 'Dispatched' : 'Filed';
  const idx = LETTER_STAGES.indexOf(stage as Letter['stage']);
  const created = daysAgo(int(2, 40));
  return {
    id: `l${i}`, ref: `GCCI/LTR/2026/${pad(410 + i, 4)}`, subject: subject as string, addressee: addressee as string, template: template as string, stage: stage as Letter['stage'],
    drafter: pick(['Rashid Mehmood', 'Umer Farooq', 'Saima Khalid']), approver: i % 3 === 0 ? 'President' : 'Secretary General',
    versions: Array.from({ length: Math.max(1, Math.min(idx + 1, 4)) }, (_, v) => ({ v: v + 1, at: created, by: v === 0 ? 'Drafting officer' : v === 1 ? 'Reviewer' : 'Secretary General', note: v === 0 ? 'Initial draft from template' : v === 1 ? 'Tightened paragraph 2, added figures' : 'Final wording approved' })),
    diaryNo: idx >= 5 ? `GCCI/OUT/2026/${pad(300 + i, 6)}` : undefined,
    dispatchMode: idx >= 6 ? pick(['Courier (TCS)', 'Email', 'By hand', 'Registered post']) : undefined,
    fileNo: fileNo as string | undefined, created,
    body: `Respected Sir,\n\nWith reference to the subject cited above, the Gujranwala Chamber of Commerce & Industry, representing the industrial and trading community of the Gujranwala division, wishes to submit the following for your kind consideration.\n\nThe business community of Gujranwala contributes significantly to national exports in electric fans, sanitary fittings, cutlery and textiles. We request that the matter be considered on priority so that member firms may continue to operate without disruption.\n\nWe shall be grateful for your favourable response.\n\nYours sincerely,\n\nSecretary General\nGujranwala Chamber of Commerce & Industry`,
  };
});

const inward: InwardEntry[] = Array.from({ length: 22 }, (_, i) => {
  const from = pick(['Federal Board of Revenue', 'SECP Lahore', 'DGTO Islamabad', 'TDAP Karachi', 'Deputy Commissioner Gujranwala', 'FPCCI Karachi', 'Embassy of Germany', 'Member firm', 'Punjab Industries Department', 'SNGPL Gujranwala', 'Lahore Chamber of Commerce']);
  const received = daysAgo(int(0, 30), int(9, 16));
  const status = pick(['Received', 'Marked', 'Under process', 'Under process', 'Replied', 'Filed'] as const);
  return {
    id: `in${i}`, diaryNo: `GCCI/IN/2026/${pad(457 + i, 6)}`, received, from,
    subject: pick(['SRO regarding withholding tax rates', 'Notice of annual return submission', 'Invitation to trade delegation', 'Request for member data on exporters', 'Clarification on visa recommendation format', 'Meeting notice — district business council', 'Complaint regarding gas pressure', 'Circular on new export incentive scheme', 'Request for nomination to standing committee']),
    mode: pick(['Hand', 'Post', 'Courier', 'Email', 'Portal'] as const), pages: int(1, 12),
    markedTo: pick(['Secretary General', 'Membership Desk', 'Accounts', 'Services Desk', 'Record Room']),
    due: new Date(new Date(received).getTime() + 7 * 86400000).toISOString(), status,
    fileNo: r() < 0.6 ? pick(['GCCI/F/2026/012', 'GCCI/F/2026/004', 'GCCI/F/2026/019', 'GCCI/F/2026/007']) : undefined,
  };
}).sort((a, b) => b.received.localeCompare(a.received));

// Chart of accounts
const accounts: Account[] = [
  ['1-01-001', 'Cash in hand — membership counter', 'Assets', 'Cash & bank', 85000],
  ['1-01-002', 'Petty cash', 'Assets', 'Cash & bank', 25000],
  ['1-01-010', 'HBL current account 0042', 'Assets', 'Cash & bank', 4820000],
  ['1-01-011', 'Meezan Bank collection account 7781', 'Assets', 'Cash & bank', 2150000],
  ['1-01-020', '1Bill / gateway clearing', 'Assets', 'Cash & bank', 0],
  ['1-02-001', 'Member receivables (control)', 'Assets', 'Receivables', 640000],
  ['1-02-002', 'Other receivables (sponsors, tenants)', 'Assets', 'Receivables', 310000],
  ['1-03-001', 'Term deposits', 'Assets', 'Investments', 15000000],
  ['1-04-001', 'Furniture & fixtures', 'Assets', 'Fixed assets', 2400000],
  ['1-04-002', 'Computers & IT equipment', 'Assets', 'Fixed assets', 1850000],
  ['1-04-003', 'Building — Aiwan-e-Tijarat', 'Assets', 'Fixed assets', 38000000],
  ['2-01-001', 'Vendor payables (control)', 'Liabilities', 'Payables', 420000],
  ['2-01-005', 'Withholding tax payable', 'Liabilities', 'Payables', 64000],
  ['2-01-006', 'EOBI & provident fund payable', 'Liabilities', 'Payables', 118000],
  ['2-02-001', 'Member advances / deferred income', 'Liabilities', 'Deferred income', 210000],
  ['2-02-002', 'Security deposits — hall booking', 'Liabilities', 'Deposits', 90000],
  ['3-01-001', 'General fund', 'Funds', 'Funds', 52000000],
  ['3-01-002', 'Building fund (restricted)', 'Funds', 'Funds', 6800000],
  ['3-01-003', 'Welfare fund (restricted)', 'Funds', 'Funds', 1250000],
  ['4-01-001', 'Admission fee income', 'Income', 'Membership', 0],
  ['4-01-002', 'Annual subscription — Corporate', 'Income', 'Membership', 0],
  ['4-01-003', 'Annual subscription — Associate', 'Income', 'Membership', 0],
  ['4-01-004', 'Late renewal surcharge', 'Income', 'Membership', 0],
  ['4-02-001', 'Visa recommendation letter fees', 'Income', 'Services', 0],
  ['4-02-002', 'Certificate of Origin fees', 'Income', 'Services', 0],
  ['4-02-003', 'Attestation & other letters', 'Income', 'Services', 0],
  ['4-03-001', 'Exhibition stall income', 'Income', 'Events', 0],
  ['4-03-002', 'Event & training fees', 'Income', 'Events', 0],
  ['4-03-003', 'Sponsorship income', 'Income', 'Events', 0],
  ['4-04-001', 'Hall rent income', 'Income', 'Other', 0],
  ['4-04-002', 'Profit on term deposits', 'Income', 'Other', 0],
  ['5-01-001', 'Salaries & benefits', 'Expenditure', 'Staff', 0],
  ['5-02-001', 'Utilities', 'Expenditure', 'Admin', 0],
  ['5-02-002', 'Printing & stationery', 'Expenditure', 'Admin', 0],
  ['5-02-003', 'Repair & maintenance', 'Expenditure', 'Admin', 0],
  ['5-03-001', 'Events & exhibitions expense', 'Expenditure', 'Events', 0],
  ['5-03-002', 'Meetings & AGM', 'Expenditure', 'Governance', 0],
  ['5-04-001', 'IT & software', 'Expenditure', 'Admin', 0],
  ['5-04-002', 'Bank & gateway charges', 'Expenditure', 'Finance', 0],
  ['5-04-003', 'Depreciation', 'Expenditure', 'Finance', 0],
].map(([code, name, group, sub, opening]) => ({ code: code as string, name: name as string, group: group as Account['group'], sub: sub as string, opening: opening as number }));

// Vouchers: one summary posting per month for collections and expenses, plus recent detailed ones
const vouchers: Voucher[] = [];
let vSeq = 1;
const monthsIncome = [
  [1, 1180000, 620000], [2, 1420000, 540000], [3, 1610000, 580000], [4, 520000, 610000], [5, 430000, 560000], [6, 610000, 890000],
  [7, 470000, 640000], [8, 560000, 600000], [9, 690000, 980000], [10, 1980000, 1450000], [11, 720000, 630000], [12, 380000, 260000],
];
monthsIncome.forEach(([m, inc, exp]) => {
  vouchers.push({ id: `v${vSeq}`, no: `BRV-2026-${pad(vSeq++, 4)}`, type: 'BRV', date: iso(2026, m, 28), narration: `Membership, services and event collections — ${['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'][m - 1]} 2026 (summary)`, status: 'Posted', source: 'Fee collection (auto)', preparedBy: 'System',
    lines: [{ account: '1-01-010', dr: inc, cr: 0 }, { account: '4-01-002', dr: 0, cr: Math.round(inc * 0.32) }, { account: '4-01-003', dr: 0, cr: Math.round(inc * 0.24) }, { account: '4-02-001', dr: 0, cr: Math.round(inc * 0.14) }, { account: '4-02-002', dr: 0, cr: Math.round(inc * 0.06) }, { account: '4-03-001', dr: 0, cr: inc - Math.round(inc * 0.32) - Math.round(inc * 0.24) - Math.round(inc * 0.14) - Math.round(inc * 0.06) }] });
  vouchers.push({ id: `v${vSeq}`, no: `BPV-2026-${pad(vSeq++, 4)}`, type: 'BPV', date: iso(2026, m, 27), narration: `Salaries, utilities and operating expenses — ${['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'][m - 1]} 2026 (summary)`, status: 'Posted', source: 'Payroll & payables (auto)', preparedBy: 'System',
    lines: [{ account: '5-01-001', dr: Math.round(exp * 0.55), cr: 0 }, { account: '5-02-001', dr: Math.round(exp * 0.15), cr: 0 }, { account: '5-02-002', dr: Math.round(exp * 0.06), cr: 0 }, { account: '5-03-001', dr: exp - Math.round(exp * 0.55) - Math.round(exp * 0.15) - Math.round(exp * 0.06), cr: 0 }, { account: '1-01-010', dr: 0, cr: exp }] });
});
const recentVouchers: Omit<Voucher, 'id' | 'no'>[] = [
  { type: 'JV', date: daysAgo(3), narration: 'Depreciation for November 2026', status: 'Posted', source: 'Fixed assets (auto)', preparedBy: 'System', lines: [{ account: '5-04-003', dr: 186000, cr: 0 }, { account: '1-04-002', dr: 0, cr: 61000 }, { account: '1-04-001', dr: 0, cr: 125000 }] },
  { type: 'CPV', date: daysAgo(2), narration: 'Refreshments — Executive Committee meeting 4/2026-27', status: 'Approved', source: 'Manual', preparedBy: 'Nabeel Akram', lines: [{ account: '5-03-002', dr: 18500, cr: 0, costCentre: 'Secretariat' }, { account: '1-01-001', dr: 0, cr: 18500 }] },
  { type: 'BPV', date: daysAgo(1), narration: 'Payment to Ali Printers — certificate paper (PO-2026-044)', status: 'Checked', source: 'Procurement', preparedBy: 'Nabeel Akram', lines: [{ account: '2-01-001', dr: 142000, cr: 0 }, { account: '2-01-005', dr: 0, cr: 6390 }, { account: '1-01-010', dr: 0, cr: 135610 }] },
  { type: 'JV', date: daysAgo(1), narration: 'Profit accrual on term deposits — November', status: 'Prepared', source: 'Investments (auto)', preparedBy: 'System', lines: [{ account: '1-02-002', dr: 128000, cr: 0 }, { account: '4-04-002', dr: 0, cr: 128000 }] },
  { type: 'PCV', date: daysAgo(0), narration: 'Courier charges — outward dispatch', status: 'Prepared', source: 'Petty cash', preparedBy: 'Rashid Mehmood', lines: [{ account: '5-02-002', dr: 2400, cr: 0 }, { account: '1-01-002', dr: 0, cr: 2400 }] },
];
recentVouchers.forEach((v) => vouchers.push({ ...v, id: `v${vSeq}`, no: `${v.type}-2026-${pad(vSeq++, 4)}` }));

const bankLines: BankLine[] = [
  { id: 'b1', date: daysAgo(1), narration: '1BILL/100789000123/GCCI RENEWAL', amount: 5500, bank: 'Meezan 7781', status: 'Matched', match: 'INV-2026-01223', rule: 'Invoice reference in narration' },
  { id: 'b2', date: daysAgo(1), narration: 'IBFT FROM CRESCENT FANS GCCI/C/2009/00115', amount: 5500, bank: 'HBL 0042', status: 'Suggested', match: 'Crescent fans — oldest open invoice', rule: 'Membership number in narration' },
  { id: 'b3', date: daysAgo(1), narration: 'CHQ DEP 00418823', amount: 142000, bank: 'HBL 0042', status: 'Matched', match: 'BPV-2026-0027', rule: 'Cheque number + amount' },
  { id: 'b4', date: daysAgo(2), narration: 'BANK CHARGES NOV-26', amount: -1450, bank: 'HBL 0042', status: 'Auto-posted', match: '5-04-002 Bank charges', rule: 'Recurring pattern' },
  { id: 'b5', date: daysAgo(2), narration: 'CASH DEP BY ZAHID 3410112', amount: 7000, bank: 'HBL 0042', status: 'Unmatched' },
  { id: 'b6', date: daysAgo(2), narration: 'GATEWAY SETTLEMENT BATCH 2211 (14 TXN)', amount: 76230, bank: 'Meezan 7781', status: 'Suggested', match: '14 card payments, fee PKR 1,270', rule: 'Gateway settlement batch' },
  { id: 'b7', date: daysAgo(3), narration: 'PROFIT ON TDR 0091', amount: 128000, bank: 'HBL 0042', status: 'Unmatched' },
  { id: 'b8', date: daysAgo(3), narration: '1BILL/100789000187/GCCI SERVICE', amount: 7000, bank: 'Meezan 7781', status: 'Matched', match: 'INV-2026-01287', rule: 'Invoice reference in narration' },
  { id: 'b9', date: daysAgo(4), narration: 'IBFT SITARA TEXTILES', amount: 11000, bank: 'HBL 0042', status: 'Unmatched' },
  { id: 'b10', date: daysAgo(4), narration: 'WHT DEDUCTED PROFIT TDR', amount: -19200, bank: 'HBL 0042', status: 'Auto-posted', match: '2-01-005 Tax deducted at source', rule: 'Recurring pattern' },
  { id: 'b11', date: daysAgo(5), narration: 'JAZZCASH SETTLEMENT 26-11', amount: 20650, bank: 'Meezan 7781', status: 'Suggested', match: '4 wallet payments, fee PKR 350', rule: 'Gateway settlement batch' },
  { id: 'b12', date: daysAgo(6), narration: 'CHQ 00418811 K-ELECTRIC SUPPLIES', amount: -38500, bank: 'HBL 0042', status: 'Unmatched' },
];

const approvals: ApprovalRequest[] = [
  { id: 'a1', no: 'APR-2026-0311', kind: 'Two-officer edit', title: 'Correct firm name on finalized member record', detail: 'Member GCCI/C/2011/00134 — spelling as per SECP certificate', requestedBy: 'Ahmed Raza (Membership Desk)', requested: daysAgo(1), oldValue: 'Al-Hamd Steel Re-Rolling Industries', newValue: 'Al-Hamd Steel Re-Rolling Mills (Pvt) Ltd', required: 2, approvals: [{ by: 'Senior Vice President', at: daysAgo(0) }], status: 'Pending' },
  { id: 'a2', no: 'APR-2026-0312', kind: 'Voucher', title: 'BPV-2026-0027 — payment to Ali Printers', detail: 'Certificate paper, 3-way matched with PO-2026-044 and GRN-2026-031', requestedBy: 'Nabeel Akram (Accounts)', requested: daysAgo(1), amount: 135610, required: 1, approvals: [], status: 'Pending' },
  { id: 'a3', no: 'APR-2026-0313', kind: 'Fee waiver', title: '50% late surcharge waiver — flood-affected member', detail: 'Request from Waheed Rice Mills; EC resolution 14/2026 cited', requestedBy: 'Saima Khalid (Membership Desk)', requested: daysAgo(2), amount: 1000, required: 1, approvals: [], status: 'Pending' },
  { id: 'a4', no: 'APR-2026-0314', kind: 'Membership', title: 'Approve 6 new Associate applications', detail: 'Documents verified, admission fee received for all six', requestedBy: 'Ahmed Raza (Membership Desk)', requested: daysAgo(0), required: 1, approvals: [], status: 'Pending' },
  { id: 'a5', no: 'APR-2026-0315', kind: 'Rights change', title: 'Grant temporary Accounts approval right to Umer Farooq', detail: 'Leave cover for Nabeel Akram, 15–24 Dec 2026, ends automatically', requestedBy: 'IT Administrator', requested: daysAgo(0), required: 2, approvals: [], status: 'Pending' },
  { id: 'a6', no: 'APR-2026-0316', kind: 'Period reopen', title: 'Reopen October 2026 for audit adjustment', detail: 'Auditor query AQ-07: reclassify sponsorship income', requestedBy: 'Nabeel Akram (Accounts)', requested: daysAgo(3), required: 2, approvals: [], status: 'Pending' },
  { id: 'a7', no: 'APR-2026-0317', kind: 'Purchase order', title: 'PO-2026-051 — 4 biometric scanners for polling booths', detail: 'Lowest of 3 quotations, purchase committee recommended', requestedBy: 'Admin Officer', requested: daysAgo(2), amount: 236000, required: 1, approvals: [], status: 'Pending' },
  { id: 'a8', no: 'APR-2026-0301', kind: 'Two-officer edit', title: 'Correct date of joining (migrated record)', detail: 'Member GCCI/A/2004/00142 — old register page 88', requestedBy: 'Ahmed Raza (Membership Desk)', requested: daysAgo(9), oldValue: '12 Mar 2005', newValue: '12 Mar 2004', required: 2, approvals: [{ by: 'Secretary General', at: daysAgo(8) }, { by: 'President', at: daysAgo(7) }], status: 'Approved' },
];

const audit: AuditEntry[] = Array.from({ length: 40 }, (_, i) => {
  const user = pick(['Ahmed Raza', 'Saima Khalid', 'Nabeel Akram', 'Umer Farooq', 'Rashid Mehmood', 'Secretary General', 'System']);
  const action = pick(['Approved document', 'Posted voucher', 'Issued visa letter', 'Allotted outward diary no.', 'Updated member address', 'Generated invoice', 'Logged in', 'Exported report', 'Rejected photo', 'Marked inward letter']);
  return { id: `au${i}`, at: daysAgo(Math.floor(i / 6) + (i % 6 === 0 ? 0 : 0), 10 - (i % 6)), user, action, record: pick(['GCCI/C/2009/00115', 'BRV-2026-0019', 'VL/2026/0412', 'GCCI/OUT/2026/000306', 'INV-2026-01244', 'SR-2026-0821']), detail: action === 'Updated member address' ? 'Address: 14-B G.T. Road → 22-C Sialkot Road' : '—', ip: `192.168.10.${int(10, 80)}`, sensitive: action.includes('Rejected') || action.includes('Updated') };
});

const notices: Notice[] = [
  { id: 'n1', at: daysAgo(0, 9), title: '3 approvals waiting for you', detail: 'Including a two-officer edit already approved by SVP', href: '/approvals', tone: 'warning', read: false },
  { id: 'n2', at: daysAgo(0, 8), title: 'Integrity check passed', detail: 'Nightly digest verified and sent to President & SG', href: '/security', tone: 'good', read: false },
  { id: 'n3', at: daysAgo(1, 16), title: '14 representative CNICs expire within 60 days', detail: 'Reminders sent in the portal, by phone notification and email', href: '/documents', tone: 'warning', read: false },
  { id: 'n4', at: daysAgo(1, 12), title: '4 bank lines unmatched', detail: 'HBL 0042 statement imported this morning', href: '/accounts?tab=reconciliation', tone: 'info', read: true },
  { id: 'n5', at: daysAgo(2, 11), title: 'Letter pending scan for 3 days', detail: 'GCCI/LTR/2026/0414 finalized but signed copy not uploaded', href: '/correspondence', tone: 'critical', read: true },
];

// Elections
const eligible = members.filter((m) => m.status === 'Active');
const objections: VoterObjection[] = [
  { id: 'o1', no: 'OBJ/2027/001', by: eligible[5].id, addressee: 'Election Commission', voters: [{ memberId: members.find((m) => m.status === 'Defaulter')!.id, reason: 'Dues not paid by cutoff' }, { memberId: eligible[40].id, reason: 'Firm closed' }], filed: daysAgo(3), status: 'Hearing fixed' },
  { id: 'o2', no: 'OBJ/2027/002', by: eligible[17].id, addressee: 'Secretary General', voters: [{ memberId: eligible[61].id, reason: 'Duplicate representative' }], filed: daysAgo(2), status: 'Filed' },
  { id: 'o3', no: 'OBJ/2027/003', by: eligible[9].id, addressee: 'Election Commission', voters: [{ memberId: eligible[70].id, reason: 'Wrong class' }], filed: daysAgo(4), status: 'Rejected' },
];
const POSTS = ['President', 'Senior Vice President', 'Vice President'];
const nominations: Nomination[] = [];
let nomSeq = 1;
POSTS.forEach((post, p) => {
  for (let k = 0; k < (p === 0 ? 3 : 2); k++) {
    const c = eligible[p * 7 + k * 3 + 2];
    nominations.push({ id: `nm${nomSeq}`, receipt: `NOM/2027/${pad(nomSeq++, 3)}`, candidateId: c.id, post, cls: 'Office bearer', proposerId: eligible[50 + nomSeq].id, seconderId: eligible[60 + nomSeq].id, filed: daysAgo(int(1, 6)), status: k === 2 ? 'Withdrawn' : 'Accepted', votes: undefined });
  }
});
(['Corporate', 'Associate'] as const).forEach((cls) => {
  const pool = eligible.filter((m) => m.cls === cls);
  for (let k = 0; k < (cls === 'Corporate' ? 9 : 8); k++) {
    const c = pool[k + 2];
    nominations.push({ id: `nm${nomSeq}`, receipt: `NOM/2027/${pad(nomSeq++, 3)}`, candidateId: c.id, post: `Executive Committee (${cls})`, cls, proposerId: pool[(k + 10) % pool.length].id, seconderId: pool[(k + 15) % pool.length].id, filed: daysAgo(int(1, 6)), status: k === 7 ? 'Rejected' : 'Accepted' });
  }
});

// Generic module records
const g = (prefix: string, rows: Omit<GenericRecord, 'id'>[]) => rows.map((row, i) => ({ id: `${prefix}${i + 1}`, ...row })) as GenericRecord[];
const memberName = (i: number) => active[i % active.length].firm;

const records: Record<string, GenericRecord[]> = {
  website: g('w', [
    { title: 'Membership renewal 2027-28 opens 1 January', type: 'Notice', author: 'Saima Khalid', status: 'Published', updated: daysAgo(2), views: 1840 },
    { title: 'Gujranwala Expo 2027 — stall booking open', type: 'News', author: 'Events Desk', status: 'Published', updated: daysAgo(5), views: 3210 },
    { title: 'SRO 1842(I)/2026 — revised withholding rates', type: 'Circular', author: 'Umer Farooq', status: 'Published', updated: daysAgo(7), views: 960 },
    { title: 'Budget proposals 2027-28: submit by 15 January', type: 'Notice', author: 'Secretary General', status: 'Scheduled', updated: daysAgo(0), views: 0 },
    { title: 'Visa recommendation letter — procedure & checklist', type: 'Page', author: 'Services Desk', status: 'Published', updated: daysAgo(40), views: 5120 },
    { title: 'Women Entrepreneurs Committee — call for members', type: 'News', author: 'Saima Khalid', status: 'Draft', updated: daysAgo(1), views: 0 },
  ]),
  files: g('f', [
    { fileNo: 'GCCI/F/2026/004', name: 'DGTO', category: 'Government departments', location: 'Room 3 · Cabinet B · Shelf 2', holder: 'Record Room', pages: 64, status: 'In record room', opened: iso(2026, 1, 5) },
    { fileNo: 'GCCI/F/2026/007', name: 'SECP', category: 'Government departments', location: 'Room 3 · Cabinet B · Shelf 1', holder: 'Secretary General', pages: 38, status: 'Issued', opened: iso(2026, 1, 9) },
    { fileNo: 'GCCI/F/2026/012', name: 'FBR — Budget proposals', category: 'Government departments', location: 'Room 3 · Cabinet A · Shelf 4', holder: 'Umer Farooq', pages: 112, status: 'Issued', opened: iso(2026, 2, 1) },
    { fileNo: 'GCCI/F/2026/015', name: 'Ministry of Commerce', category: 'Government departments', location: 'Room 3 · Cabinet A · Shelf 3', holder: 'Record Room', pages: 21, status: 'In record room', opened: iso(2026, 2, 20) },
    { fileNo: 'GCCI/F/2026/019', name: 'SNGPL — gas supply', category: 'Government departments', location: 'Room 3 · Cabinet C · Shelf 1', holder: 'Record Room', pages: 17, status: 'In record room', opened: iso(2026, 4, 2) },
    { fileNo: 'GCCI/F/2026/022', name: 'Executive Committee 2026-27', category: 'Committees', location: 'SG Office · Cabinet 1', holder: 'Secretary General', pages: 46, status: 'Issued', opened: iso(2026, 10, 2) },
    { fileNo: 'GCCI/F/2026/027', name: 'Legal — misuse of letterhead', category: 'Legal cases', location: 'SG Office · Locked cabinet', holder: 'Record Room', pages: 9, status: 'In record room', opened: iso(2026, 11, 3) },
    { fileNo: 'GCCI/F/2026/031', name: 'Gujranwala Expo 2027', category: 'Events', location: 'Room 3 · Cabinet D · Shelf 1', holder: 'Events Desk', pages: 58, status: 'Overdue', opened: iso(2026, 8, 14) },
    { fileNo: 'GCCI/F/2026/033', name: 'Staff personal files', category: 'Staff personal files', location: 'HR Office · Locked cabinet', holder: 'HR', pages: 340, status: 'In record room', opened: iso(2026, 1, 1) },
  ]),
  meetings: g('mt', [
    { title: 'Executive Committee Meeting No. 4/2026-27', type: 'Executive Committee', date: iso(2026, 12, 18, 15), venue: 'Board Room, Aiwan-e-Tijarat', attendees: 23, quorum: 12, status: 'Notice sent', decisions: 0 },
    { title: 'Executive Committee Meeting No. 3/2026-27', type: 'Executive Committee', date: iso(2026, 11, 20, 15), venue: 'Board Room, Aiwan-e-Tijarat', attendees: 19, quorum: 12, status: 'Minutes approved', decisions: 6 },
    { title: 'Standing Committee on Taxation — budget proposals', type: 'Committee', date: iso(2026, 12, 9, 11), venue: 'Committee Room 2', attendees: 11, quorum: 6, status: 'Minutes draft', decisions: 4 },
    { title: 'Annual General Meeting 2026', type: 'AGM', date: iso(2026, 9, 25, 11), venue: 'Main Hall', attendees: 412, quorum: 150, status: 'Minutes approved', decisions: 9 },
    { title: 'Exports Committee — Expo 2027 planning', type: 'Committee', date: iso(2026, 12, 22, 12), venue: 'Committee Room 1', attendees: 9, quorum: 6, status: 'Scheduled', decisions: 0 },
  ]),
  resolutions: g('rs', [
    { no: 'EC-3/2026-27/01', text: 'Approve Gujranwala Expo 2027 budget of PKR 1.2 crore', owner: 'Events Committee', due: iso(2026, 12, 31), status: 'In progress' },
    { no: 'EC-3/2026-27/02', text: 'Write to SNGPL on industrial gas pressure', owner: 'Secretary General', due: iso(2026, 11, 30), status: 'Done' },
    { no: 'EC-3/2026-27/03', text: 'Constitute purchase committee for biometric scanners', owner: 'Admin Officer', due: iso(2026, 12, 10), status: 'Overdue' },
    { no: 'EC-3/2026-27/04', text: 'Submit budget proposals 2027-28 to FBR by 15 January', owner: 'Taxation Committee', due: iso(2027, 1, 15), status: 'In progress' },
    { no: 'EC-3/2026-27/05', text: 'Approve women entrepreneurs training series (6 sessions)', owner: 'Women Entrepreneurs Committee', due: iso(2027, 2, 28), status: 'Not started' },
  ]),
  committeeApps: g('ca', active.slice(50, 62).map((m, i) => ({ member: m.firm, memberId: m.id, committee: COMMITTEES[i % 7].name, type: COMMITTEES[i % 7].type, preference: (i % 3) + 1, applied: daysAgo(int(1, 12)), status: i < 7 ? 'Pending' : i < 10 ? 'Approved' : 'Waitlisted', position: i >= 7 && i < 10 ? 'Member' : '' }))),
  whatsapp: g('wa', [
    { campaign: 'Renewal 2027-28 reminder (first)', channel: 'Portal + app notification', audience: 'All active members', recipients: 118, delivered: 112, failed: 6, cost: 0, status: 'Sent', sent: daysAgo(1) },
    { campaign: 'CNIC expiry — 30-day reminder', channel: 'WhatsApp', audience: 'Representatives with expiring CNIC', recipients: 14, delivered: 14, failed: 0, cost: 280, status: 'Sent', sent: daysAgo(2) },
    { campaign: 'Seminar: Export finance schemes', channel: 'Email + WhatsApp', audience: 'Exporters (sector filter)', recipients: 54, delivered: 51, failed: 3, cost: 1020, status: 'Sent', sent: daysAgo(4) },
    { campaign: 'EC meeting notice 4/2026-27', channel: 'Portal + email', audience: 'Executive Committee', recipients: 23, delivered: 23, failed: 0, cost: 0, status: 'Sent', sent: daysAgo(5) },
    { campaign: 'Budget proposals call — Urdu', channel: 'WhatsApp', audience: 'All members', recipients: 140, delivered: 0, failed: 0, cost: 0, status: 'Scheduled', sent: iso(2026, 12, 15, 10) },
  ]),
  chats: g('ch', [
    { from: '0300-41•••82', member: memberName(4), question: 'Meri membership ki fee kitni baqi hai?', bot: 'Your dues are PKR 0. Membership valid till 30 Jun 2027.', handled: 'Bot', at: daysAgo(0, 10) },
    { from: '0321-77•••10', member: memberName(9), question: 'Visa letter status SR-2026-0841?', bot: 'SR-2026-0841 is Under review with the Services Desk.', handled: 'Bot', at: daysAgo(0, 9) },
    { from: '0333-60•••45', member: memberName(13), question: 'I want to talk to someone about a dispute', bot: 'Transferred to Secretariat (Umer Farooq).', handled: 'Staff', at: daysAgo(1, 15) },
    { from: '0345-12•••90', member: memberName(21), question: 'Voter number?', bot: 'Voter lists are published on 1 Jul 2027. You will get a notice in your portal inbox.', handled: 'Bot', at: daysAgo(1, 12) },
  ]),
  tasks: g('t', [
    { title: 'Reply to FBR SRO query (IN/2026/000461)', owner: 'Umer Farooq', source: 'Inward diary', due: daysAgo(-2), priority: 'High', status: 'In progress' },
    { title: 'Upload signed copy of GCCI/LTR/2026/0414', owner: 'Rashid Mehmood', source: 'Correspondence', due: daysAgo(1), priority: 'High', status: 'Overdue' },
    { title: 'Prepare purchase committee note — biometric scanners', owner: 'Admin Officer', source: 'EC resolution', due: daysAgo(2), priority: 'Medium', status: 'Overdue' },
    { title: 'Verify 9 pending member documents', owner: 'Saima Khalid', source: 'Membership', due: daysAgo(-1), priority: 'Medium', status: 'Not started' },
    { title: 'Book hotel blocks for China delegation', owner: 'Events Desk', source: 'Project: Canton Fair 2027', due: daysAgo(-10), priority: 'Medium', status: 'In progress' },
    { title: 'Monthly bank reconciliation — November', owner: 'Nabeel Akram', source: 'Month-end checklist', due: daysAgo(-3), priority: 'High', status: 'In progress' },
    { title: 'Draft AGM 2027 annual report outline', owner: 'Secretary General', source: 'Project: AGM 2027', due: daysAgo(-30), priority: 'Low', status: 'Not started' },
    { title: 'Send Expo 2027 brochure to 40 sponsors', owner: 'Events Desk', source: 'CRM follow-up', due: daysAgo(3), priority: 'Medium', status: 'Done' },
  ]),
  queue: g('q', [
    { token: 'M-031', desk: 'Membership', visitor: 'Walk-in · renewal', issued: daysAgo(0, 10), status: 'Serving', counter: 'Counter 1' },
    { token: 'S-018', desk: 'Services', visitor: memberName(2), issued: daysAgo(0, 10), status: 'Serving', counter: 'Counter 3' },
    { token: 'M-032', desk: 'Membership', visitor: 'Walk-in · new application', issued: daysAgo(0, 10), status: 'Waiting', counter: '' },
    { token: 'A-007', desk: 'Accounts', visitor: memberName(6), issued: daysAgo(0, 10), status: 'Waiting', counter: '' },
    { token: 'S-019', desk: 'Services', visitor: 'Walk-in · CoO', issued: daysAgo(0, 10), status: 'Waiting', counter: '' },
    { token: 'M-033', desk: 'Membership', visitor: memberName(15), issued: daysAgo(0, 10), status: 'Waiting', counter: '' },
    { token: 'M-030', desk: 'Membership', visitor: memberName(27), issued: daysAgo(0, 10), status: 'Served', counter: 'Counter 2' },
  ]),
  complaints: g('cp', [
    { ticket: 'CMP-2026-0091', member: memberName(3), category: 'Utilities (gas)', against: 'SNGPL', assigned: 'Industry Committee', opened: daysAgo(12), sla: 15, status: 'Escalated' },
    { ticket: 'CMP-2026-0092', member: memberName(8), category: 'Customs', against: 'Customs — Dry Port Sialkot', assigned: 'Umer Farooq', opened: daysAgo(6), sla: 10, status: 'In progress' },
    { ticket: 'CMP-2026-0093', member: memberName(12), category: 'Chamber service', against: 'Services Desk', assigned: 'Secretary General', opened: daysAgo(3), sla: 5, status: 'Open' },
    { ticket: 'CMP-2026-0094', member: memberName(18), category: 'FBR / tax', against: 'RTO Gujranwala', assigned: 'Taxation Committee', opened: daysAgo(20), sla: 15, status: 'Resolved' },
    { ticket: 'CMP-2026-0095', member: memberName(25), category: 'Police / law & order', against: 'District Police', assigned: 'Law & Order Committee', opened: daysAgo(2), sla: 7, status: 'Open' },
  ]),
  crm: g('cr', [
    { contact: 'Meezan Bank — Regional Office', type: 'Sponsor', owner: 'Events Desk', last: daysAgo(2), next: daysAgo(-3), stage: 'Proposal sent', value: 1500000 },
    { contact: 'Jazz Business', type: 'Sponsor', owner: 'Events Desk', last: daysAgo(6), next: daysAgo(-1), stage: 'Negotiation', value: 800000 },
    { contact: 'TDAP — Lahore', type: 'Government', owner: 'Secretary General', last: daysAgo(9), next: daysAgo(-7), stage: 'Engaged', value: 0 },
    { contact: 'Al-Rajhi Trading (Riyadh)', type: 'Foreign buyer', owner: 'Umer Farooq', last: daysAgo(4), next: daysAgo(-2), stage: 'Lead shared', value: 0 },
    { contact: 'Daily Jang — Gujranwala', type: 'Advertiser', owner: 'Events Desk', last: daysAgo(15), next: daysAgo(1), stage: 'Follow-up due', value: 120000 },
    { contact: 'Superior University', type: 'Partner', owner: 'Secretary General', last: daysAgo(30), next: daysAgo(-30), stage: 'MoU signed', value: 0 },
  ]),
  events: g('ev', [
    { title: 'Gujranwala Expo 2027', type: 'Exhibition', date: iso(2027, 2, 20), venue: 'Expo Centre, G.T. Road', capacity: 160, registered: 112, fee: 150000, income: 16800000, expense: 9400000, status: 'Registration open' },
    { title: 'Export finance schemes — SBP & EXIM', type: 'Seminar', date: iso(2026, 12, 19), venue: 'Main Hall', capacity: 200, registered: 146, fee: 0, income: 150000, expense: 95000, status: 'Registration open' },
    { title: 'Women entrepreneurs: digital marketing (1/6)', type: 'Training', date: iso(2027, 1, 10), venue: 'Training Room', capacity: 30, registered: 24, fee: 2000, income: 48000, expense: 30000, status: 'Registration open' },
    { title: 'Trade delegation — Canton Fair, China', type: 'Delegation', date: iso(2027, 4, 15), venue: 'Guangzhou', capacity: 25, registered: 18, fee: 450000, income: 8100000, expense: 7650000, status: 'Visa processing' },
    { title: 'Budget proposals 2027-28 consultation', type: 'Seminar', date: iso(2026, 12, 2), venue: 'Main Hall', capacity: 150, registered: 131, fee: 0, income: 0, expense: 64000, status: 'Completed' },
    { title: 'Annual dinner & awards 2026', type: 'Ceremony', date: iso(2026, 11, 14), venue: 'Royal Palm Marquee', capacity: 600, registered: 540, fee: 5000, income: 3900000, expense: 3350000, status: 'Completed' },
  ]),
  budget: g('bg', [
    { head: 'Salaries & benefits', costCentre: 'Secretariat', budget: 9600000, revised: 9800000, committed: 0, actual: 4720000 },
    { head: 'Events & exhibitions', costCentre: 'Events', budget: 11000000, revised: 12000000, committed: 2100000, actual: 6850000 },
    { head: 'Utilities', costCentre: 'Secretariat', budget: 1800000, revised: 1800000, committed: 0, actual: 1040000 },
    { head: 'IT & software', costCentre: 'IT', budget: 4500000, revised: 4500000, committed: 3750000, actual: 420000 },
    { head: 'Printing & stationery', costCentre: 'Secretariat', budget: 650000, revised: 650000, committed: 142000, actual: 410000 },
    { head: 'Meetings & AGM', costCentre: 'Governance', budget: 900000, revised: 900000, committed: 0, actual: 610000 },
    { head: 'Election expenses', costCentre: 'Elections', budget: 1500000, revised: 1500000, committed: 236000, actual: 0 },
    { head: 'Repair & maintenance', costCentre: 'Secretariat', budget: 1200000, revised: 1200000, committed: 85000, actual: 1180000 },
  ]),
  procurement: g('pr', [
    { no: 'PR-2026-061', item: '4 USB fingerprint scanners (polling booths)', dept: 'Elections', estimate: 240000, quotes: 3, stage: 'PO approval', vendor: 'Secure Tech Lahore', updated: daysAgo(2) },
    { no: 'PR-2026-060', item: 'Security certificate paper — 5,000 sheets', dept: 'Services', estimate: 145000, quotes: 3, stage: 'Paid', vendor: 'Ali Printers', updated: daysAgo(1) },
    { no: 'PR-2026-059', item: 'Expo 2027 stall fabrication (160 stalls)', dept: 'Events', estimate: 4200000, quotes: 4, stage: 'Comparative statement', vendor: '—', updated: daysAgo(3) },
    { no: 'PR-2026-058', item: 'Office chairs for committee room', dept: 'Admin', estimate: 96000, quotes: 3, stage: 'Goods received', vendor: 'Interwood', updated: daysAgo(6) },
    { no: 'PR-2026-057', item: 'Annual internet & firewall renewal', dept: 'IT', estimate: 380000, quotes: 2, stage: 'Requisition', vendor: '—', updated: daysAgo(0) },
  ]),
  inventory: g('iv', [
    { item: 'Membership certificate paper (security)', unit: 'sheet', serial: 'CP-018400–CP-019999', onHand: 1600, min: 500, issued: 410, value: 48000 },
    { item: 'Letterhead — Secretary General', unit: 'sheet', serial: 'LH-07200–LH-07999', onHand: 800, min: 300, issued: 220, value: 16000 },
    { item: 'Certificate of Origin forms (4-copy set)', unit: 'set', serial: 'CO-55100–CO-55400', onHand: 300, min: 400, issued: 950, value: 15000 },
    { item: 'Printer toner (HP 26A)', unit: 'pcs', serial: '—', onHand: 6, min: 4, issued: 14, value: 69000 },
    { item: 'A4 paper (Double A)', unit: 'ream', serial: '—', onHand: 42, min: 40, issued: 180, value: 75600 },
    { item: 'Shields & souvenirs', unit: 'pcs', serial: '—', onHand: 35, min: 20, issued: 64, value: 122500 },
    { item: 'Visitor pass cards (RFID)', unit: 'pcs', serial: 'VP-001–VP-200', onHand: 160, min: 50, issued: 40, value: 32000 },
  ]),
  assets: g('as', [
    { tag: 'FA-IT-0042', asset: 'Dell PowerEdge server (ERP host)', category: 'Computers & IT', location: 'Server room', custodian: 'IT Administrator', cost: 1450000, bookValue: 1208000, purchased: iso(2026, 3, 15), status: 'In use' },
    { tag: 'FA-IT-0051', asset: 'HP LaserJet Pro (Services Desk)', category: 'Computers & IT', location: 'Services Desk', custodian: 'Umer Farooq', cost: 120000, bookValue: 80000, purchased: iso(2025, 6, 2), status: 'In use' },
    { tag: 'FA-FF-0210', asset: 'Board room table & 24 chairs', category: 'Furniture & fixtures', location: 'Board Room', custodian: 'Admin Officer', cost: 980000, bookValue: 735000, purchased: iso(2024, 1, 20), status: 'In use' },
    { tag: 'FA-VH-0003', asset: 'Toyota Corolla (LEB-22-4471)', category: 'Vehicles', location: 'Parking', custodian: 'Secretary General', cost: 6200000, bookValue: 4340000, purchased: iso(2023, 8, 1), status: 'In use' },
    { tag: 'FA-EL-0077', asset: 'Generator 60 kVA', category: 'Electrical', location: 'Generator room', custodian: 'Admin Officer', cost: 2400000, bookValue: 1440000, purchased: iso(2022, 5, 12), status: 'Under maintenance' },
    { tag: 'FA-IT-0019', asset: 'Old CCTV DVR system', category: 'Computers & IT', location: 'Store', custodian: 'Admin Officer', cost: 180000, bookValue: 0, purchased: iso(2018, 2, 3), status: 'Disposal proposed' },
  ]),
  employees: g('em', [
    { empNo: 'EMP-001', name: 'Rashid Mehmood', designation: 'Record Keeper', dept: 'Secretariat', grade: 'G-7', joined: iso(2011, 4, 1), gender: 'Male', leave: 9, status: 'Permanent', salary: 92000 },
    { empNo: 'EMP-004', name: 'Nabeel Akram', designation: 'Accounts Officer', dept: 'Accounts', grade: 'G-11', joined: iso(2015, 9, 1), gender: 'Male', leave: 14, status: 'Permanent', salary: 165000 },
    { empNo: 'EMP-007', name: 'Saima Khalid', designation: 'Membership Officer', dept: 'Membership', grade: 'G-9', joined: iso(2018, 1, 15), gender: 'Female', leave: 11, status: 'Permanent', salary: 118000 },
    { empNo: 'EMP-009', name: 'Ahmed Raza', designation: 'Membership Assistant', dept: 'Membership', grade: 'G-7', joined: iso(2020, 7, 1), gender: 'Male', leave: 6, status: 'Permanent', salary: 86000 },
    { empNo: 'EMP-012', name: 'Umer Farooq', designation: 'Services Officer', dept: 'Services', grade: 'G-9', joined: iso(2019, 3, 10), gender: 'Male', leave: 12, status: 'Permanent', salary: 121000 },
    { empNo: 'EMP-015', name: 'Fatima Zahra', designation: 'HR & Admin Officer', dept: 'Admin & HR', grade: 'G-9', joined: iso(2021, 2, 1), gender: 'Female', leave: 15, status: 'Permanent', salary: 124000 },
    { empNo: 'EMP-018', name: 'Hamza Tariq', designation: 'IT Administrator', dept: 'IT', grade: 'G-10', joined: iso(2023, 6, 1), gender: 'Male', leave: 10, status: 'Contract', salary: 140000 },
    { empNo: 'EMP-021', name: 'Zainab Ali', designation: 'Receptionist', dept: 'Secretariat', grade: 'G-4', joined: iso(2025, 11, 1), gender: 'Female', leave: 4, status: 'Probation', salary: 55000 },
  ]),
  leave: g('lv', [
    { employee: 'Nabeel Akram', type: 'Annual leave', from: iso(2026, 12, 15), to: iso(2026, 12, 24), days: 8, status: 'Pending' },
    { employee: 'Zainab Ali', type: 'Sick leave', from: iso(2026, 12, 10), to: iso(2026, 12, 11), days: 2, status: 'Approved' },
    { employee: 'Ahmed Raza', type: 'Half-day leave', from: iso(2026, 12, 12), to: iso(2026, 12, 12), days: 0.5, status: 'Pending' },
    { employee: 'Saima Khalid', type: 'Casual leave', from: iso(2026, 12, 3), to: iso(2026, 12, 3), days: 1, status: 'Approved' },
  ]),
  payroll: g('py', [
    { month: 'November 2026', employees: 26, gross: 2965000, tax: 148000, eobi: 9100, pf: 166000, net: 2641900, status: 'Posted' },
    { month: 'October 2026', employees: 26, gross: 2948000, tax: 146500, eobi: 9100, pf: 165000, net: 2627400, status: 'Posted' },
    { month: 'September 2026', employees: 25, gross: 2870000, tax: 141000, eobi: 8750, pf: 160000, net: 2560250, status: 'Posted' },
    { month: 'December 2026', employees: 26, gross: 2971000, tax: 148600, eobi: 9100, pf: 166400, net: 2646900, status: 'Draft' },
  ]),
  performance: g('pf', [
    { employee: 'Saima Khalid', period: '2025-26', tasksDone: 412, onTime: 94, rating: 'Excellent', increment: 10, status: 'Approved' },
    { employee: 'Umer Farooq', period: '2025-26', tasksDone: 388, onTime: 89, rating: 'Very good', increment: 8, status: 'Approved' },
    { employee: 'Ahmed Raza', period: '2025-26', tasksDone: 351, onTime: 82, rating: 'Good', increment: 6, status: 'Approved' },
    { employee: 'Rashid Mehmood', period: '2025-26', tasksDone: 296, onTime: 76, rating: 'Satisfactory', increment: 4, status: 'Under review' },
    { employee: 'Nabeel Akram', period: '2025-26', tasksDone: 455, onTime: 91, rating: 'Excellent', increment: 10, status: 'Under review' },
  ]),
  legal: g('lg', [
    { caseNo: 'DSP-2026-014', type: 'Member vs member', complainant: memberName(7), respondent: memberName(31), amount: 2450000, nextHearing: iso(2026, 12, 17, 15), stage: 'Hearing', bench: 'Dispute Resolution Committee (Bench A)' },
    { caseNo: 'DSP-2026-015', type: 'Member vs foreign buyer', complainant: memberName(11), respondent: 'Gulf Star Trading LLC, Dubai', amount: 6800000, nextHearing: iso(2027, 1, 8, 11), stage: 'Summons issued', bench: 'Dispute Resolution Committee (Bench B)' },
    { caseNo: 'DSP-2026-011', type: 'Member vs member', complainant: memberName(20), respondent: memberName(44), amount: 780000, nextHearing: '', stage: 'Settled amicably', bench: 'Bench A' },
    { caseNo: 'CRT-2025-003', type: 'Court case (GCCI)', complainant: 'GCCI', respondent: 'Former contractor — building works', amount: 3100000, nextHearing: iso(2027, 1, 22, 10), stage: 'Civil court — arguments', bench: 'Civil Judge, Gujranwala' },
  ]),
  opportunities: g('op', [
    { kind: 'Buyer enquiry', title: 'Saudi buyer needs 12,000 ceiling fans a year', source: 'Al-Rajhi Trading, Riyadh (via TDAP)', date: daysAgo(3), sectors: ['Electric fans'], deadline: iso(2026, 12, 28), status: 'Published', reach: 14,
      summaryEn: 'A Riyadh distributor wants 56-inch ceiling fans, 12,000 units a year, with Saudi SASO certification. Samples by 28 December.', summaryUr: 'Riyadh ka distributor saal ke 12,000 ceiling fans (56 inch) lena chahta hai. SASO certificate zaroori hai. Samples 28 December tak.',
      detail: 'Specifications: 56-inch, 220V/60Hz, copper winding, 3-year warranty. Price basis FOB Karachi. Interested members should express interest through the portal; GCCI shares the buyer contact after verifying the member is active.' },
    { kind: 'SRO', title: 'SRO 1842(I)/2026: revised withholding tax rates', source: 'Federal Board of Revenue', date: daysAgo(7), sectors: ['All'], status: 'Published', reach: 2840,
      summaryEn: 'From 1 January, withholding tax on supplies by filers goes from 4.5% to 5%. Non-filers pay double. Check your ATL status before invoicing.', summaryUr: '1 January se filer ke supplies par withholding tax 4.5% se 5% ho jayega. Non-filer ko double dena hoga. Invoice se pehle apna ATL status check karein.',
      detail: 'Applies to payments for supply of goods under section 153(1)(a). The Taxation Committee is preparing a representation on behalf of members; send your comments by 20 December.' },
    { kind: 'Trade fair', title: 'Canton Fair 2027: GCCI delegation to Guangzhou', source: 'GCCI Trade Delegations', date: daysAgo(4), sectors: ['Electric fans', 'Electric motors', 'Sanitary fittings', 'Auto parts', 'Packaging'], deadline: iso(2027, 1, 31), status: 'Published', reach: 610,
      summaryEn: 'Join the GCCI delegation, 15–19 April 2027. Cost share PKR 450,000 covers flights, hotel and fair badge. Visa letters issued by GCCI.', summaryUr: 'GCCI ke delegation ke saath 15–19 April 2027 Canton Fair jayein. Kharcha PKR 450,000 (flight, hotel, badge). Visa letter GCCI degi.',
      detail: 'Registration closes 31 January. 18 of 25 seats are taken. Members must be active and have a valid passport with at least 6 months validity.' },
    { kind: 'Trade fair', title: 'Ambiente Frankfurt: cutlery and kitchenware buyers', source: 'TDAP trade fair calendar', date: daysAgo(9), sectors: ['Cutlery'], deadline: iso(2027, 1, 5), status: 'Published', reach: 120,
      summaryEn: 'TDAP is offering subsidised stalls in the Pakistan pavilion for cutlery and kitchenware makers. Apply through GCCI by 5 January.', summaryUr: 'TDAP cutlery aur kitchenware walon ko Pakistan pavilion mein subsidised stall de raha hai. 5 January tak GCCI ke zariye apply karein.',
      detail: 'Subsidy covers 80% of stall rent for first-time exhibitors. GCCI forwards applications with a membership verification letter.' },
    { kind: 'Event', title: 'Seminar: export finance schemes by SBP and EXIM Bank', source: 'GCCI Events', date: daysAgo(5), sectors: ['All'], deadline: iso(2026, 12, 19), status: 'Published', reach: 2840,
      summaryEn: 'Learn how to get low-cost export finance. 19 December, 3 pm, Main Hall. Free for members; register online.', summaryUr: 'Kam sood par export finance kaise lein, yeh seekhein. 19 December, 3 baje, Main Hall. Members ke liye free; online register karein.',
      detail: 'Speakers from State Bank of Pakistan and EXIM Bank. Bring your questions on EFS and LTFF.' },
    { kind: 'Circular', title: 'Budget proposals 2027-28: send yours by 15 January', source: 'Standing Committee on Taxation', date: daysAgo(2), sectors: ['All'], deadline: iso(2027, 1, 15), status: 'Published', reach: 2840,
      summaryEn: 'GCCI will send the business community’s budget proposals to FBR and the Ministry of Finance. Tell us what is hurting your business.', summaryUr: 'GCCI karobari biradari ki budget tajaweez FBR aur Finance Ministry ko bhejegi. Batayein aap ke karobar ko kya masla hai.',
      detail: 'Submit through the portal (Help → Raise an issue → Budget proposal) or in writing to the Secretary General.' },
    { kind: 'Buyer enquiry', title: 'Egyptian contractor needs sanitary fittings for a hotel', source: 'Nile Build Co., Cairo', date: daysAgo(6), sectors: ['Sanitary fittings'], deadline: iso(2027, 1, 10), status: 'Published', reach: 9,
      summaryEn: 'Taps, mixers and shower sets for a 400-room hotel in Cairo. Quotation needed by 10 January.', summaryUr: 'Cairo ke 400 kamron wale hotel ke liye taps, mixers aur shower sets chahiye. Quotation 10 January tak.',
      detail: 'Chrome finish, WRAS or equivalent certification preferred. Delivery in two lots, June and September 2027.' },
    { kind: 'Circular', title: 'Gas supply schedule for industry this winter', source: 'SNGPL Gujranwala', date: daysAgo(1), sectors: ['Steel & iron', 'Ceramics', 'Textile & hosiery', 'Food processing'], status: 'Published', reach: 780,
      summaryEn: 'Industrial gas supply will be off on Sundays and from 6 pm to 10 pm daily until 28 February. Plan your shifts.', summaryUr: '28 February tak industry ki gas Sunday aur roz shaam 6 se raat 10 baje tak band rahegi. Apni shifts us hisaab se rakhein.',
      detail: 'GCCI’s Industry Committee has asked SNGPL to exempt export-oriented units. We will update members after the meeting on 18 December.' },
    { kind: 'Event', title: 'Gujranwala Expo 2027: stall booking open', source: 'GCCI Exhibitions', date: daysAgo(5), sectors: ['All'], deadline: iso(2027, 1, 31), status: 'Published', reach: 2840,
      summaryEn: '20–23 February 2027 at the Expo Centre. 160 stalls, 112 booked. Members get priority until 31 January.', summaryUr: '20–23 February 2027, Expo Centre. 160 stalls mein se 112 book ho chuke. 31 January tak members ko pehle mauqa.',
      detail: 'Stall sizes 3×3 m (PKR 150,000), 4×3 m (PKR 190,000) and 6×4 m (PKR 280,000). Book and pay from the portal.' },
  ]),
  trade: g('tr', [
    { enquiry: 'Ceiling fans — 12,000 units/yr', buyer: 'Al-Rajhi Trading, Riyadh', country: 'Saudi Arabia', sector: 'Electric fans', received: daysAgo(3), matched: 14, status: 'Shared with members' },
    { enquiry: 'Sanitary fittings for hotel project', buyer: 'Nile Build Co., Cairo', country: 'Egypt', sector: 'Sanitary fittings', received: daysAgo(6), matched: 9, status: 'Shared with members' },
    { enquiry: 'Stainless cutlery sets (private label)', buyer: 'HomeLine GmbH', country: 'Germany', sector: 'Cutlery', received: daysAgo(1), matched: 0, status: 'New' },
    { enquiry: 'Basmati rice 1121 — 500 MT', buyer: 'Muscat Foods', country: 'Oman', sector: 'Rice processing', received: daysAgo(10), matched: 7, status: 'Closed — deal reported' },
  ]),
  delegations: g('dl', [
    { title: 'Canton Fair 2027 — Guangzhou', direction: 'Outbound', dates: '15–19 Apr 2027', participants: 18, visaLetters: 18, costShare: 450000, collected: 6300000, status: 'Visa processing' },
    { title: 'Kenya trade mission — Nairobi', direction: 'Outbound', dates: '10–14 Mar 2027', participants: 9, visaLetters: 6, costShare: 380000, collected: 2280000, status: 'Registration open' },
    { title: 'Uzbekistan Chamber delegation visit', direction: 'Inbound', dates: '6 Jan 2027', participants: 12, visaLetters: 0, costShare: 0, collected: 0, status: 'Planning' },
    { title: 'Dubai Big 5 Exhibition', direction: 'Outbound', dates: '24–27 Nov 2026', participants: 14, visaLetters: 14, costShare: 520000, collected: 7280000, status: 'Completed' },
  ]),
  visitors: g('vs', [
    { name: 'Mr. Kamran Shafi', cnic: '34101-•••••••-3', company: 'Punjab Industries Dept.', host: 'Secretary General', purpose: 'Meeting', in: daysAgo(0, 10), out: '', pass: 'VP-041', status: 'Inside' },
    { name: 'Ms. Hira Saleem', cnic: '35202-•••••••-8', company: 'Meezan Bank', host: 'Events Desk', purpose: 'Sponsorship discussion', in: daysAgo(0, 9), out: daysAgo(0, 10), pass: 'VP-039', status: 'Checked out' },
    { name: 'Mr. Danish Iqbal', cnic: '34101-•••••••-1', company: memberName(5), host: 'Membership Desk', purpose: 'Renewal documents', in: daysAgo(0, 10), out: '', pass: 'VP-042', status: 'Inside' },
    { name: 'Delegation (5)', cnic: 'Passports', company: 'Uzbekistan Chamber', host: 'President', purpose: 'Courtesy call', in: daysAgo(1, 11), out: daysAgo(1, 13), pass: 'VP-030–034', status: 'Checked out' },
  ]),
  stalls: g('st', Array.from({ length: 48 }, (_, i) => {
    const hall = i < 24 ? 'A' : 'B';
    const n = (i % 24) + 1;
    const size = n % 6 === 0 ? '6×4 m' : n % 3 === 0 ? '4×3 m' : '3×3 m';
    const rate = size === '6×4 m' ? 280000 : size === '4×3 m' ? 190000 : 150000;
    const roll = (i * 37) % 10;
    const booked = roll < 6;
    const held = roll === 6 || roll === 7;
    return { stall: `${hall}-${String(n).padStart(2, '0')}`, hall, size, rate, status: booked ? 'Booked' : held ? 'On hold' : 'Available', exhibitor: booked || held ? memberName(i * 3) : '', paid: booked ? (roll < 4 ? rate : Math.round(rate / 2)) : 0 };
  })),
  users: g('us', [
    { user: 'Secretary General', roles: 'Secretary General, Approver (two-officer)', scope: 'All records', lastLogin: daysAgo(0, 9), mfa: 'Authenticator app', status: 'Active' },
    { user: 'President', roles: 'Office bearer, Approver (two-officer)', scope: 'All records (view)', lastLogin: daysAgo(0, 8), mfa: 'Authenticator app', status: 'Active' },
    { user: 'Ahmed Raza', roles: 'Membership Officer', scope: 'Membership', lastLogin: daysAgo(0, 9), mfa: 'Authenticator app (outside office)', status: 'Active' },
    { user: 'Nabeel Akram', roles: 'Accounts Officer (limit PKR 250,000)', scope: 'Accounts', lastLogin: daysAgo(0, 9), mfa: 'Authenticator app', status: 'Active' },
    { user: 'Umer Farooq', roles: 'Services Officer', scope: 'Services, Correspondence (draft)', lastLogin: daysAgo(0, 10), mfa: 'Authenticator app (outside office)', status: 'Active' },
    { user: 'Rashid Mehmood', roles: 'Record Room Clerk', scope: 'Diary, Files', lastLogin: daysAgo(0, 9), mfa: 'Authenticator app (outside office)', status: 'Active' },
    { user: 'External Auditor', roles: 'Auditor (read-only)', scope: 'Accounts FY 2025-26', lastLogin: daysAgo(12, 11), mfa: 'Authenticator app', status: 'Expires 31 Dec' },
  ]),
};

export function createSeed(): DemoState {
  return {
    version: DATA_VERSION,
    members: JSON.parse(JSON.stringify(members)),
    invoices: JSON.parse(JSON.stringify(invoices)),
    receipts: JSON.parse(JSON.stringify(receipts)),
    services: JSON.parse(JSON.stringify(services)),
    letters: JSON.parse(JSON.stringify(letters)),
    inward: JSON.parse(JSON.stringify(inward)),
    approvals: JSON.parse(JSON.stringify(approvals)),
    vouchers: JSON.parse(JSON.stringify(vouchers)),
    accounts,
    bankLines: JSON.parse(JSON.stringify(bankLines)),
    audit: JSON.parse(JSON.stringify(audit)),
    notices: JSON.parse(JSON.stringify(notices)),
    objections: JSON.parse(JSON.stringify(objections)),
    nominations: JSON.parse(JSON.stringify(nominations)),
    pollingVerified: [],
    pollingManual: [],
    resultsReleased: false,
    records: JSON.parse(JSON.stringify(records)),
    integrity: {
      lastCheck: daysAgo(0, 2),
      ok: true,
      digests: Array.from({ length: 7 }, (_, i) => ({ date: daysAgo(i, 2), hash: `sha256:${Array.from({ length: 4 }, () => int(0x1000, 0xffff).toString(16)).join('')}…${int(0x1000, 0xffff).toString(16)}`, ok: true })),
    },
  };
}

export const MONTHLY = {
  months: ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'],
  income: monthsIncome.map(([, inc]) => inc),
  expense: monthsIncome.map(([, , exp]) => exp),
};
