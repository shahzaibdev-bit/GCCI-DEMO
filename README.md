<p align="center">
  <img src="public/brand/gcci-logo.png" alt="Gujranwala Chamber of Commerce & Industry" height="64" />
</p>

<h1 align="center">GCCI ERP: Interactive Demo</h1>

<p align="center">
  A clickable, front-end demonstration of the integrated ERP proposed by <b>BugChase</b> for the<br/>
  <b>Gujranwala Chamber of Commerce &amp; Industry (GCCI)</b>: all 35 modules, 21 accounting areas, realistic sample data.
</p>

<p align="center">
  <img src="docs/dashboard.png" alt="GCCI ERP dashboard" width="900" />
</p>

---

## About the demo

This demo shows how GCCI's desks (membership, services, correspondence, elections, finance, HR and management) would work on **one shared record**. Every button responds and every workflow runs end to end.

- **No backend.** Data lives in the browser (`localStorage`). Nothing is sent anywhere.
- **Safe to explore.** Reset everything from the user menu → *Reset demo data*.
- **Fixed demo date:** 12 December 2026, so dates and dues always look consistent.
- **Fictional data.** All names, numbers and amounts are sample data.

## Quick start

Requires **Node.js 18.18+** (20 LTS recommended).

```bash
npm install
npm run dev
```

Open <http://localhost:3100>.

| Command | Purpose |
|---|---|
| `npm run dev` | Development server on port 3100 |
| `npm run build` | Production build |
| `npm start` | Serve the production build on port 3100 |

### Entry points

| Route | What it is |
|---|---|
| `/` | Staff ERP dashboard |
| `/<module>` | Any of the 35 modules, e.g. `/members`, `/billing`, `/accounts`, `/elections` |
| `/member/<id>` | A member firm's full profile |
| `/member-portal` | What members see: signs in as a demo member firm with OTP **`123456`** (or *Fill demo code*) |
| `/verify/<serial>` | Public QR verification page for certificates and letters |

**Switch roles** (Secretary General, President, Membership, Accounts and Services officers and others) from the user menu at the top right to see approvals and permissions change.

## Modules

| Area | Modules |
|---|---|
| **A · Membership & Services** | Public Website · Member Online Portal · Membership Management · Member Services · Certificates & ID Cards · Letters & Diary |
| **B · Governance & Admin** | Elections & Voters · Approvals & Workflow · Board & Meetings · Committees · Administration & Files · Security Centre |
| **C · Communication & Ops** | WhatsApp Desk & Chatbot · Tasks & Projects · Token & Queue · Complaints & Grievances · CRM · Events & Training |
| **D · Finance & Resources** | Exhibitions & Fairs · Accounts & Finance (21 sub-modules) · Budgeting · Fee Collection & Billing · Procurement · Inventory & Store · Fixed Assets |
| **E · People & HR** | HR & Employees · Payroll & Attendance · Employee Performance · Legal & Disputes |
| **F · Business Development** | Trade Promotion · Trade Delegations · Business Directory · Visitors & Gate Pass |
| **G · Reports & Intelligence** | Reports & Dashboards · AI Assistant |

## Suggested walkthrough (about 15 minutes)

1. **Dashboard.** KPIs, income vs expenditure, payment channels, a "needs attention" list and recent audit activity.
2. **Membership → Register member.** A four-step wizard: NTN check against the FBR ATL, people, a document checklist by business type, then the fee invoice.
3. **Member profile.** People, documents, photo history, ledger, and lifetime history in staff and member views. *Request change* starts a two-officer edit.
4. **Approvals.** Approve as Secretary General, then switch role to President for the second approval. The same officer can never approve twice.
5. **Billing → Collect.** Pay by 1Bill, card, JazzCash, Easypaisa or cash. Each payment issues a receipt, auto-posts a voucher and updates the ledger, and then shows in *Accounts → Trial balance*.
6. **Member Services.** Take a visa letter through Submitted → Fee → Review → Approved → Issued; it gets a serial number and a QR code.
7. **Letters & Diary.** The 9-step letter life cycle. The outward diary number is issued only after the signed scan is uploaded.
8. **Elections → Polling booth.** A biometric check, a no-match case that falls back to manual verification, and a defaulter being blocked. Results unlock only after two confirmations.
9. **Accounts.** 21 sub-modules: a new voucher with a balance check, maker-checker posting, reversal, bank auto-match and financial statements.
10. **Security Centre.** Run the integrity check, browse the audit log, try two-person emergency access.
11. **Member portal.** Sign in, pay the renewal, download the certificate, apply for a visa letter, then find that request back in *Member Services*.

## Deploy to Vercel

1. Import this repository at <https://vercel.com/new>. Vercel detects Next.js; no settings need changing.
2. Deploy. Pushes to `main` redeploy automatically.

Once it is live, set `NEXT_PUBLIC_DEMO_URL` to its URL in the [proposal website](https://github.com/shahzaibdev-bit/GCCI-Presentation) so its "Open the live demo" button points here.

## Project structure

```
app/
  (erp)/                 staff ERP: dashboard, /[slug] modules, /member/[id] profiles
  member-portal/         member-facing portal with OTP sign-in
  verify/[serial]/       public QR verification
  fonts/                 self-hosted fonts (Inter, Sora, JetBrains Mono and others, all OFL)
  globals.css            theme tokens and interaction styles
components/
  shell.tsx              sidebar, header, role menu
  ui.tsx                 cards, buttons, tabs, tables, dialogs, Select, toasts
  charts.tsx             Recharts wrappers
  payment.tsx            1Bill / card / wallet / counter payment flow
  modules/               one file per module family (members, billing, accounts, elections…)
lib/
  nav.ts                 the 35 modules and 7 areas
  seed.ts                sample data generator
  store.tsx              state, persistence and reset
  actions.ts             workflows: payments, postings, approvals, audit entries
  types.ts · format.ts   types and PKR/date formatting
```

## Tech stack

Next.js 15 (App Router) · React 19 · TypeScript · Tailwind CSS 4 · Recharts · lucide-react

---

<p align="center">Built by <b>BugChase</b> as part of its proposal to GCCI · 2026</p>
