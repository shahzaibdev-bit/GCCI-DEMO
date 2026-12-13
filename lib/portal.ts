import type { DemoState, GenericRecord, Member } from './types';
import { memberDue, repOf } from './actions';
import { date, daysBetween, pkr } from './format';

/* ------------------------------------------------------------------ */
/* GCCI fee schedule — as published on gcci.org.pk (effective 16 Dec 2025) */
/* ------------------------------------------------------------------ */
export const FEES = {
  newMember: { Corporate: { aprSep: 9000, octMar: 8500 }, Associate: { aprSep: 6000, octMar: 5750 } },
  renewal: { Corporate: 5500, Associate: 3500 },
  classChange: { toCorporate: 4000, toAssociate: 2000 },
  restorationPenalty: 2000,
};
/** December falls in the Oct–Mar admission window. */
export const admissionFee = (cls: 'Corporate' | 'Associate') => FEES.newMember[cls].octMar;

export interface ServiceDef {
  key: string;
  type: 'Visa recommendation letter' | 'Certificate of Origin' | 'Document attestation' | 'Membership verification letter' | 'Invitation letter' | 'To whom it may concern letter';
  title: string;
  urdu: string;
  fee: number;
  feeNote?: string;
  time: string;
  needs: string[];
  ai: string;
}
export const SERVICES: ServiceDef[] = [
  { key: 'visa', type: 'Visa recommendation letter', title: 'Visa recommendation letter', urdu: 'Visa sifarishi khat', fee: 7000, feeNote: 'PKR 10,000 for an employee', time: '1–2 working days', needs: ['Passport copy', 'Invitation from the foreign company (if any)'], ai: 'AI reads your passport and invitation and fills in names, passport numbers and travel dates.' },
  { key: 'coo', type: 'Certificate of Origin', title: 'Certificate of Origin', urdu: 'Certificate of Origin', fee: 200, feeNote: 'per set · PKR 3,000 per book', time: 'Same day', needs: ['Commercial invoice', 'Packing list'], ai: 'Upload the invoice — AI fills in the consignee, goods, HS codes and quantities for you to check.' },
  { key: 'invite', type: 'Invitation letter', title: 'Business invitation letter', urdu: 'Dawat nama', fee: 6000, time: '1–2 working days', needs: ['Guest passport copy', 'Purpose of visit'], ai: 'AI reads the guest’s passport and drafts the invitation in GCCI’s format.' },
  { key: 'twimc', type: 'To whom it may concern letter', title: 'To whom it may concern / free sale / sample carrying', urdu: 'Tasdeeqi khat', fee: 4000, time: '1 working day', needs: ['Purpose and addressee'], ai: 'AI drafts the letter from your firm record; an officer approves and signs.' },
  { key: 'attest', type: 'Document attestation', title: 'Document attestation', urdu: 'Kaghzaat ki tasdeeq', fee: 2000, feeNote: 'per document', time: 'Same day', needs: ['The document (agreement, invoice, packing list, health or phyto certificate…)'], ai: 'AI checks the document matches your firm name and NTN before it reaches the desk.' },
  { key: 'verify', type: 'Membership verification letter', title: 'Membership verification letter', urdu: 'Rukniyat ki tasdeeq', fee: 1000, time: 'Instant', needs: ['Addressee (bank, embassy, department)'], ai: 'Issued instantly with a QR code anyone can scan to verify.' },
];

/* ------------------------------------------------------------------ */
/* Demo member and login                                                */
/* ------------------------------------------------------------------ */
export const DEMO_PASSWORD = 'gcci2026';

/** The portal demo signs in a fan manufacturer whose renewal is due — Gujranwala’s signature industry. */
export function pickDemoMember(state: DemoState): Member {
  const due = (m: Member) => memberDue(state, m.id) > 0;
  return state.members.find((m) => m.status === 'Due for renewal' && m.sector === 'Electric fans' && due(m))
    ?? state.members.find((m) => m.status === 'Due for renewal' && due(m))
    ?? state.members.find((m) => m.status === 'Active')!;
}

export const maskEmail = (e: string) => e.replace(/^(.{2}).*(@.*)$/, '$1•••••$2');

/* ------------------------------------------------------------------ */
/* Opportunities (staff publish in the ERP, members see in the portal)  */
/* ------------------------------------------------------------------ */
export type Opp = GenericRecord & { kind: string; title: string; source: string; date: string; sectors: string[]; summaryEn: string; summaryUr: string; detail: string; deadline?: string; status: string; reach: number };

export function opportunities(state: DemoState): Opp[] {
  return ((state.records.opportunities ?? []) as Opp[]).filter((o) => o.status === 'Published').slice().sort((a, b) => b.date.localeCompare(a.date));
}
export function forMember(state: DemoState, m: Member) {
  const all = opportunities(state);
  const mine = all.filter((o) => o.sectors.includes(m.sector));
  const general = all.filter((o) => o.sectors.includes('All'));
  return { mine, general, all: [...mine, ...general.filter((g) => !mine.includes(g))] };
}

/* ------------------------------------------------------------------ */
/* Smart directory: plain-language search over consenting member firms  */
/* ------------------------------------------------------------------ */
const SECTOR_WORDS: [RegExp, string][] = [
  [/fan|ceiling|pedestal|exhaust|pankh/, 'Electric fans'], [/tap|mixer|bath|shower|sanitary|faucet/, 'Sanitary fittings'], [/steel|iron|sarya|rebar|girder/, 'Steel & iron'],
  [/cutlery|knife|knives|spoon|fork|kitchen/, 'Cutlery'], [/textile|hosiery|cloth|fabric|sock|towel|garment|kapra/, 'Textile & hosiery'], [/pipe|pvc|plumb/, 'PVC pipes'],
  [/rice|basmati|chawal/, 'Rice processing'], [/motor|pump|winding/, 'Electric motors'], [/tile|ceramic|crockery/, 'Ceramics'], [/leather|shoe|glove|jacket/, 'Leather goods'],
  [/auto|car|spare|vehicle|tractor/, 'Auto parts'], [/food|snack|spice|masala/, 'Food processing'], [/pack|carton|box|print|label/, 'Packaging'], [/furniture|sofa|wood|chair|table/, 'Furniture'],
];
const MARKET_WORDS: [RegExp, string[]][] = [
  [/africa|kenya/, ['Kenya']], [/gulf|middle east|arab/, ['UAE', 'Saudi Arabia', 'Oman', 'Iraq']], [/saudi|ksa|riyadh|jeddah/, ['Saudi Arabia']], [/uae|dubai|emirates/, ['UAE']],
  [/europe|eu\b/, ['UK', 'Germany']], [/uk|britain|england/, ['UK']], [/germany|german/, ['Germany']], [/usa|america|us\b/, ['USA']], [/china|chinese/, ['China']],
  [/afghan/, ['Afghanistan']], [/oman|muscat/, ['Oman']], [/iraq/, ['Iraq']], [/bangladesh/, ['Bangladesh']], [/sri lanka/, ['Sri Lanka']],
];
export interface DirHit { m: Member; score: number; reasons: string[] }
export function searchDirectory(state: DemoState, q: string): { hits: DirHit[]; understood: string[] } {
  const s = q.toLowerCase();
  const sectors = SECTOR_WORDS.filter(([re]) => re.test(s)).map(([, v]) => v);
  const markets = Array.from(new Set(MARKET_WORDS.filter(([re]) => re.test(s)).flatMap(([, v]) => v)));
  const exporter = /export|abroad|foreign|international/.test(s) || markets.length > 0;
  const understood = [...sectors.map((x) => `Makes: ${x}`), ...(markets.length ? [`Sells to: ${markets.join(', ')}`] : []), ...(exporter && !markets.length ? ['Exporters'] : [])];
  const pool = state.members.filter((m) => m.directoryConsent && (m.status === 'Active' || m.status === 'Due for renewal'));
  const hits = pool.map((m) => {
    let score = 0; const reasons: string[] = [];
    if (sectors.includes(m.sector)) { score += 5; reasons.push(`Makes ${m.sector.toLowerCase()}`); }
    const mk = m.markets.filter((x) => markets.includes(x));
    if (mk.length) { score += 3; reasons.push(`Already exports to ${mk.join(', ')}`); }
    if (exporter && /export/i.test(m.nature)) { score += 1.5; reasons.push(m.nature); }
    if (!sectors.length && !markets.length && `${m.firm} ${m.sector}`.toLowerCase().includes(s.trim())) { score += 4; reasons.push('Name match'); }
    if (score > 0) score += Math.min(m.employees, 600) / 600;
    return { m, score, reasons };
  }).filter((h) => h.score > 0).sort((a, b) => b.score - a.score);
  return { hits, understood };
}

/* ------------------------------------------------------------------ */
/* Ask GCCI — the member assistant (retrieval over GCCI’s own rules and */
/* the signed-in member’s record; replies in English or Roman Urdu)     */
/* ------------------------------------------------------------------ */
export type AskAction = { label: string; to: string };
export interface AskReply { text: string; sources: string[]; actions?: AskAction[]; handoff?: boolean; lang: 'en' | 'ur' }

const UR = /\b(kab|kitni|kitna|kitne|kya|hai|hain|mera|meri|mere|mujhe|kaise|kahan|chahiye|karna|karni|karein|tajdeed|paisay|paise|bakaya|sanad|shikayat|masla|batao|batayein|dena|lena|ho|gi|ga)\b/g;
const has = (s: string, re: RegExp) => re.test(s);

export function detectLang(q: string): 'en' | 'ur' {
  if (/[؀-ۿ]/.test(q)) return 'ur';
  return (q.toLowerCase().match(UR)?.length ?? 0) >= 2 ? 'ur' : 'en';
}

export function askGcci(q: string, state: DemoState, m?: Member): AskReply {
  const s = q.toLowerCase();
  const lang = detectLang(q);
  const ur = lang === 'ur';
  const T = (en: string, urd: string) => (ur ? urd : en);
  const due = m ? memberDue(state, m.id) : 0;
  const rep = m ? repOf(m) : undefined;
  const fee = m ? FEES.renewal[m.cls] : 0;

  if (has(s, /renew|renewal|tajdeed|expir|khatam|due|bakaya|dues|kitna dena|kab tak/)) {
    if (!m) return { lang, text: T(`Renewal is PKR 5,500 for Corporate and PKR 3,500 for Associate members, with the certificate and card. Sign in to the member portal and renew in one click — pay by any bank app (1Bill), card, JazzCash or Easypaisa.`, `Tajdeed fee Corporate ke liye PKR 5,500 aur Associate ke liye PKR 3,500 hai (certificate aur card ke saath). Member portal mein login karein aur ek click mein renew karein.`), sources: ['GCCI fee schedule (effective 16 Dec 2025)'], actions: [{ label: T('Member login', 'Login karein'), to: '/member-portal' }] };
    return due > 0
      ? { lang, text: T(`Your membership (${m.no}) expired on ${date(m.expiry)}. To renew for 2026-27 you owe ${pkr(due)} (${m.cls} renewal ${pkr(fee)}). Pay now and your new certificate and card unlock immediately.`, `Aap ki membership (${m.no}) ${date(m.expiry)} ko khatam ho chuki hai. 2026-27 ki tajdeed ke liye ${pkr(due)} dena hai (${m.cls} renewal ${pkr(fee)}). Abhi pay karein — naya certificate aur card foran mil jayega.`), sources: ['Your member ledger', 'GCCI fee schedule (effective 16 Dec 2025)'], actions: [{ label: T(`Pay ${pkr(due)} now`, `${pkr(due)} abhi pay karein`), to: 'pay' }] }
      : { lang, text: T(`You are fully paid. Your membership is valid until ${date(m.expiry)}. We will remind you 60, 30 and 7 days before it expires.`, `Aap ka sab kuch ada hai. Membership ${date(m.expiry)} tak valid hai. Khatam hone se 60, 30 aur 7 din pehle hum yaad dila denge.`), sources: ['Your member ledger'] };
  }
  if (has(s, /\bpay\b|payment|jama|ada karna|ada kar/)) {
    return { lang, text: T(`You can pay from any bank app using 1Bill (reference on your invoice), by debit/credit card, JazzCash or Easypaisa. Payment posts instantly and your receipt is emailed and kept in Payments.`, `Aap kisi bhi bank app se 1Bill (invoice par reference), card, JazzCash ya Easypaisa se pay kar sakte hain. Payment foran record hoti hai aur receipt Payments mein mil jati hai.`), sources: ['Payment channels — GCCI billing'], actions: m && due > 0 ? [{ label: T('Pay now', 'Abhi pay karein'), to: 'pay' }] : [{ label: T('Open payments', 'Payments kholein'), to: 'payments' }] };
  }
  if (has(s, /certificate|sanad|id card|\bcard\b/)) {
    return { lang, text: m && m.status === 'Active' ? T('Your membership certificate and ID card are ready to download. Both carry a QR code that embassies and banks can scan to verify.', 'Aap ka certificate aur ID card download ke liye tayyar hain. Dono par QR code hai jo embassy ya bank scan karke tasdeeq kar sakte hain.') : T('Your certificate and ID card unlock as soon as your renewal is paid. A duplicate certificate or card costs PKR 1,000.', 'Tajdeed ki payment hote hi certificate aur card mil jayenge. Duplicate certificate ya card ki fee PKR 1,000 hai.'), sources: ['Certificates & ID cards procedure', 'GCCI fee schedule'], actions: [{ label: T('Go to my membership', 'Meri membership'), to: 'membership' }] };
  }
  if (has(s, /visa/)) {
    return { lang, text: T('A visa recommendation letter costs PKR 7,000 for the owner, partners, directors or family, and PKR 10,000 for an employee. Your dues must be clear and the representative’s CNIC valid. Upload passport copies — AI fills in the form — and the letter is usually issued in 1–2 working days with a QR code.', 'Visa sifarishi khat ki fee owner, partner, director ya family ke liye PKR 7,000 aur employee ke liye PKR 10,000 hai. Dues clear aur CNIC valid hona chahiye. Passport copy upload karein — AI form bhar dega — aur 1–2 din mein QR wala khat mil jata hai.'), sources: ['Visa recommendation — procedure & checklist', 'GCCI fee schedule'], actions: [{ label: T('Apply for a visa letter', 'Visa letter apply karein'), to: 'services:visa' }] };
  }
  if (has(s, /origin|\bcoo\b|c\.o\.o/)) {
    return { lang, text: T('Certificate of Origin costs PKR 200 per set (PKR 3,000 per book). Upload your commercial invoice and AI fills in the consignee, goods and HS codes. Issued the same day.', 'Certificate of Origin PKR 200 fi set (PKR 3,000 fi book). Commercial invoice upload karein, AI consignee, maal aur HS code khud bhar dega. Usi din mil jata hai.'), sources: ['Certificate of Origin procedure', 'GCCI fee schedule'], actions: [{ label: T('Apply for a CoO', 'CoO apply karein'), to: 'services:coo' }] };
  }
  if (has(s, /vote|voter|election|intikhab/)) {
    const ok = m && due === 0 && rep && daysBetween(rep.cnicExpiry) >= 0;
    return { lang, text: m ? (ok ? T('Yes — you are on the provisional voter list for Election 2026-28. Your authorised representative votes with a fingerprint at the polling booth.', 'Jee haan — aap Election 2026-28 ki voter list mein hain. Aap ka authorised representative polling booth par fingerprint se vote dega.') : T(`Not yet. To vote you must clear dues by 30 June${due > 0 ? ` (you owe ${pkr(due)})` : ''} and keep the representative’s CNIC valid. Pay now to get on the list.`, `Abhi nahi. Vote ke liye 30 June tak dues clear karni hain${due > 0 ? ` (aap ke zimme ${pkr(due)} hain)` : ''} aur CNIC valid hona chahiye.`)) : T('To vote, a member firm must be a member for at least one year, clear all dues by 30 June, and have a valid CNIC for its representative. One vote per firm.', 'Vote ke liye firm kam az kam ek saal se member ho, 30 June tak dues clear hon aur representative ka CNIC valid ho. Har firm ka ek vote.'), sources: ['Trade Organizations Rules 2013, rule 14', 'GCCI election schedule 2026-28'], actions: m && due > 0 ? [{ label: T('Clear dues', 'Dues clear karein'), to: 'pay' }] : undefined };
  }
  if (has(s, /cnic|shanakhti|document|kaghaz/)) {
    const d = rep ? daysBetween(rep.cnicExpiry) : 999;
    return { lang, text: m ? (d < 60 ? T(`Your representative’s CNIC ${d < 0 ? 'has expired' : `expires in ${d} days`}. Upload the new one — AI reads it and the desk approves within a day.`, `Aap ke representative ka CNIC ${d < 0 ? 'expire ho chuka hai' : `${d} din mein expire hoga`}. Naya upload karein — AI parh lega aur desk ek din mein approve karegi.`) : T(`Your documents are up to date. The representative’s CNIC is valid until ${date(rep!.cnicExpiry)}.`, `Aap ke kaghzaat theek hain. CNIC ${date(rep!.cnicExpiry)} tak valid hai.`)) : T('Members keep CNIC, NTN and registration documents in the portal. The system reminds you 60, 30 and 7 days before anything expires.', 'Members apne CNIC, NTN aur registration ke kaghzaat portal mein rakhte hain. Expiry se pehle yaad dahani aati hai.'), sources: ['Document & CNIC expiry rules'], actions: m ? [{ label: T('Open my documents', 'Mere documents'), to: 'membership' }] : undefined };
  }
  if (has(s, /buyer|order|opportunit|fair|mela|export|delegation|tender/)) {
    const list = m ? forMember(state, m).mine.slice(0, 3) : opportunities(state).filter((o) => o.kind !== 'Buyer enquiry').slice(0, 3);
    return { lang, text: m ? T(`There ${list.length === 1 ? 'is' : 'are'} ${list.length} opportunit${list.length === 1 ? 'y' : 'ies'} for ${m.sector.toLowerCase()} right now: ${list.map((o) => o.title).join('; ')}.`, `Is waqt ${m.sector} ke liye ${list.length} mauqay hain: ${list.map((o) => o.title).join('; ')}.`) : T(`Latest: ${list.map((o) => o.title).join('; ')}. Members see buyer enquiries matched to their own sector.`, `Taaza: ${list.map((o) => o.title).join('; ')}. Members ko apne sector ki buyer enquiries milti hain.`), sources: ['GCCI opportunities (trade fairs, buyer enquiries, SROs)'], actions: [{ label: T('See opportunities', 'Mauqay dekhein'), to: m ? 'opportunities' : '/member-portal' }] };
  }
  if (has(s, /event|seminar|training|expo|workshop/)) {
    return { lang, text: T('Coming up: Export finance seminar (19 Dec, free for members), Women entrepreneurs digital-marketing course (10 Jan) and Gujranwala Expo 2027 (20–23 Feb). Register from the portal.', 'Aane wale: Export finance seminar (19 Dec, members ke liye free), Women entrepreneurs digital marketing course (10 Jan) aur Gujranwala Expo 2027 (20–23 Feb). Portal se register karein.'), sources: ['GCCI event calendar'], actions: [{ label: T('See events', 'Events dekhein'), to: m ? 'events' : '/member-portal' }] };
  }
  if (has(s, /join|new member|register|become a member|member kaise|membership kaise|rukniyat/)) {
    return { lang, text: T('New membership with certificate and card is PKR 8,500 (Corporate) or PKR 5,750 (Associate) from October to March. Apply online: snap photos of your CNIC and NTN, AI fills the form, and the membership desk approves — usually within a day.', 'Nayi membership (certificate aur card ke saath) October se March tak Corporate PKR 8,500 aur Associate PKR 5,750 hai. Online apply karein: CNIC aur NTN ki photo lein, AI form bhar dega, aur desk aam tor par ek din mein approve kar deti hai.'), sources: ['Membership & its types', 'GCCI fee schedule (effective 16 Dec 2025)'], actions: [{ label: T('Join GCCI', 'Member banein'), to: '/member-portal?join=1' }] };
  }
  if (has(s, /time|timing|hours|office|open|khula|contact|phone|address|kahan/)) {
    return { lang, text: T('GCCI is open Monday–Saturday 9:00 am–5:00 pm (Friday 9:00 am–1:00 pm, lunch 1:15–2:00 pm), closed Sunday. Phone (055) 9200391-4, email gcci@gcci.org.pk. The portal and this assistant work 24 hours.', 'GCCI Somwar se Hafta subah 9 se shaam 5 baje tak khula hai (Jumma 9 se 1 baje, lunch 1:15–2:00), Itwar band. Phone (055) 9200391-4. Portal aur yeh assistant 24 ghante kaam karte hain.'), sources: ['gcci.org.pk — working hours'] };
  }
  if (has(s, /fee|fees|charges|rate|kitni/)) {
    return { lang, text: T('Main fees: renewal PKR 5,500 (Corporate) / 3,500 (Associate); visa letter PKR 7,000; invitation letter PKR 6,000; to-whom-it-may-concern PKR 4,000; attestation PKR 2,000; Certificate of Origin PKR 200 per set.', 'Ahem fees: tajdeed PKR 5,500 (Corporate) / 3,500 (Associate); visa khat PKR 7,000; dawat nama PKR 6,000; tasdeeqi khat PKR 4,000; attestation PKR 2,000; CoO PKR 200 fi set.'), sources: ['GCCI fee schedule (effective 16 Dec 2025)'] };
  }
  if (has(s, /complain|shikayat|problem|masla|issue|help/)) {
    return { lang, text: T('Tell me what happened in a few words and I will open a ticket. AI sorts it to the right desk and you can follow it in Help.', 'Mukhtasar batayein kya hua — main ticket bana deta hoon. AI usay sahi desk tak bhejega aur aap Help mein dekh sakte hain.'), sources: ['Complaints & grievances procedure'], actions: [{ label: T('Raise an issue', 'Masla darj karein'), to: m ? 'help' : '/member-portal' }] };
  }
  return { lang, handoff: true, text: T('I could not find that in GCCI’s rules or your record, so I won’t guess. I have passed your question to the membership desk — a staff member will reply in your Inbox, usually within one working day.', 'Mujhe yeh GCCI ke qawaid ya aap ke record mein nahi mila, is liye andaza nahi lagaunga. Main ne sawal membership desk ko bhej diya hai — staff aam tor par ek din mein Inbox mein jawab dega.'), sources: [] };
}

/* ------------------------------------------------------------------ */
/* Renewal-risk score (rules, explained in plain words)                 */
/* ------------------------------------------------------------------ */
export function renewalRisk(state: DemoState, m: Member) {
  const reasons: string[] = [];
  let score = 0;
  const due = memberDue(state, m.id);
  if (due > 0) { score += 40; reasons.push('Renewal unpaid'); }
  const late = m.history.filter((h) => /Renewed/.test(h.text) && new Date(h.date).getMonth() >= 2).length;
  if (late) { score += 20; reasons.push(`Renewed late ${late} time${late > 1 ? 's' : ''} before`); }
  if (m.status === 'Defaulter') { score += 25; reasons.push('Already a defaulter'); }
  if (!m.history.some((h) => h.area === 'Services' || h.area === 'Events')) { score += 15; reasons.push('Has not used any service or event'); }
  return { score: Math.min(95, score), reasons };
}
