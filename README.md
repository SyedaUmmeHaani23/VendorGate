# VendorGate

**Pay vendors. Not fraudsters.**

VendorGate is a vendor-payment fraud-prevention app that you operate through **Claude** (via MCP). Claude does the reading and writing. The app does the remembering, the hosting and the checking. There is **no AI inside the app**: no AI keys, no AI API calls, and nothing to pay for AI. The only running cost is hosting.

**Live app:** https://vendorgate-letk.onrender.com

> The app is hosted on a free plan. If it has been idle, the first load can take up to a minute while the server wakes up.

---

## The problem

Companies pay vendors using bank details that arrive over email and WhatsApp. Fraudsters send fake "we have changed our bank account" messages, and money goes to the wrong account. This is common in India, and one mistake can cost a small business a month of cash.

## The idea

There are three characters, and only one of them needs Claude.

1. **Finance person** tells Claude: *"Onboard Sharma Packaging from this email."* Claude reads the messy email and files the vendor in VendorGate.
2. **Vendor** gets a public link and fills in their own GSTIN, PAN, bank account and IFSC. No account and no Claude needed. Wrong details are refused on the spot.
3. **Human approver** reviews the vendor in the dashboard. Red flags block approval, and every action is written to an audit trail.

### Why not just Claude?

| Claude alone | VendorGate |
|---|---|
| Forgets after the chat ends | Remembers every vendor and bank account |
| Cannot host a form for a vendor | Hosts a public vendor form |
| Cannot spot last month's duplicate account | Flags an account already used by another vendor |
| Cannot hold a vendor in review for days | Keeps vendors in review until a human decides |

### Key design choice

**Claude has no approve tool.** It can create vendors, list them and report risks. Only a human clicking a button in the app can approve a vendor, so an AI mistake can never release money. Approval is also blocked while red flags exist.

---

## Automatic checks (plain code, no AI)

| Check | What it does |
|---|---|
| GSTIN checksum | Validates the 15-character GSTIN with the real mod-36 checksum, not just the format |
| PAN match | The PAN entered must equal characters 3 to 12 of the GSTIN (PAN is embedded in GSTIN) |
| IFSC and account format | IFSC must match `^[A-Z]{4}0[A-Z0-9]{6}$`. Account number must be 9 to 18 digits |
| Duplicate bank account | Flags an account number already used by another vendor in the same workspace |
| Bank change after approval | If the account or IFSC changes after approval, status resets to `submitted` with a "verify by phone" flag |

**Risk score** (shown as a coloured ring on the dashboard):
`min(100, 30 per hard flag + 35 if bank changed after approval + 15 if submitted but GSTIN or account is missing)`

**Vendor statuses:** `invited` (waiting for vendor), `submitted` (needs review), `approved`, `hold`, `rejected`.

---

## Connect Claude (MCP setup)

1. Open the live app and click **Create workspace**.
2. Copy the **MCP link** shown on your dashboard. It looks like `https://vendorgate-letk.onrender.com/mcp/<your-token>`.
3. In Claude, go to **Settings, Connectors, Add custom connector**. Paste the link and choose **No sign-in**.
4. In a chat, make sure the VendorGate connector is switched on, then type:
   > Onboard Sharma Packaging, email accounts@sharma.in, GSTIN 29ABCDE1234F1ZW, PAN ABCDE1234F.
5. Open the dashboard. The vendor appears with its checks. Click **Review** to edit it, or open the vendor link to see the public form.

Try these as well: *"Which vendors are risky?"* and *"List vendors that are waiting for review."*

### MCP tools

| Tool | What it does |
|---|---|
| `onboard_vendor` | Inputs: `vendor_name`, optional `vendor_email`, `gstin`, `pan`, `bank_account`, `ifsc`, `account_holder`. Creates the vendor (`invited`, or `submitted` if details are given). Returns the vendor link to send, the finance review link, and any red flags |
| `list_vendors` | Optional status filter. Returns id, name, status and flags |
| `risk_report` | Returns vendors that have red flags, with review links |

### Test data

These GSTINs are made up. They only pass the checksum, which makes them useful for testing.

| GSTIN | PAN inside it |
|---|---|
| `29ABCDE1234F1ZW` | `ABCDE1234F` |
| `29AABCS5678K1ZO` | `AABCS5678K` |
| `29AAECZ4321M1ZW` | `AAECZ4321M` |
| `27AAAPL1234C1ZE` | `AAAPL1234C` |

Sample bank details: account `501002345678`, IFSC `HDFC0001234`.

---

## Demo flow

1. Paste a messy vendor email in Claude: *"Onboard this vendor."*
2. Show the dashboard with the new vendor.
3. Open the vendor link. Type a wrong GSTIN (it is rejected), then a valid one.
4. As finance, edit a field and approve.
5. Change the bank account after approval. The vendor returns to review with a "verify by phone" flag.
6. Ask Claude: *"Which vendors are risky?"*

---

## Tech stack

- **Node.js 22.13 or newer** (uses the built-in `node:sqlite`)
- **Express** for pages and routes
- **SQLite** (`node:sqlite`) for storage in a single `data.db` file
- **@modelcontextprotocol/sdk** for the MCP server (stateless Streamable HTTP)
- **zod** for MCP tool input schemas
- Plain HTML, CSS and vanilla JavaScript for the UI. Fonts: Bodoni Moda, Albert Sans, Martian Mono (Google Fonts, with fallbacks)

## Project structure

```
vendorgate/
├── server.js        # Database, validation checks, routes, MCP tools
├── ui.js            # Design system: CSS, browser JS, page wrapper, landing page
├── package.json
├── public/
│   └── favicon.svg
└── data.db          # SQLite file, created automatically on first run
```

### Database

| Table | Columns |
|---|---|
| `ws` (workspaces) | `token` (primary key), `business`, `created` |
| `v` (vendors) | `id`, `token` (workspace), `name`, `email`, `gstin`, `pan`, `acct`, `ifsc`, `holder`, `status`, `chg` (1 if bank changed after approval), `audit` (text log), `created` |

### Routes

| Route | Purpose |
|---|---|
| `GET /` | Landing page |
| `POST /signup` | Create a workspace and redirect to its dashboard |
| `GET /app/:t` | Dashboard: counters, risk rings, search, filters, MCP link |
| `GET/POST /app/:t/v/:id` | Finance review page and save edits |
| `POST /app/:t/v/:id/status` | Approve, hold or reject (approve is blocked if flags exist or GSTIN or bank details are missing) |
| `GET /app/:t/export.csv` | CSV of approved vendors |
| `GET/POST /v/:id` | Public vendor form |
| `POST /mcp/:t` | MCP endpoint (other methods return 405) |
| `GET /admin?key=KEY` | Admin page listing all workspaces. Needs the `ADMIN_KEY` environment variable |

### How access works

There is no login system. When someone creates a workspace, the server generates a random 32-character token and uses it in the dashboard link (`/app/<token>`) and the MCP link (`/mcp/<token>`). **The token acts as the password.** Each workspace only sees its own vendors. Keep your dashboard and MCP links private.

---

## Run it locally

Requires **Node.js 22.13 or newer**. Check with `node -v`.

```bash
git clone <your-repo-url>
cd vendorgate
npm install
npm start
```

Open http://localhost:3000 and click **Create workspace**.

Notes:
- Node prints an `ExperimentalWarning: SQLite` message. It is harmless.
- Claude cannot reach `localhost`. To connect Claude, use the deployed app or expose your local server with a tunnel.
- After changing `server.js` or `ui.js`, stop the server with `Ctrl+C`, run `npm start` again and hard-refresh the browser (`Ctrl+Shift+R`).

## Environment variables

| Variable | Required | Purpose |
|---|---|---|
| `BASE_URL` | Yes, when deployed | Public URL of the app, with no trailing slash (for example `https://vendorgate-letk.onrender.com`). Used to build the MCP link and the vendor links |
| `NODE_VERSION` | On Render | Set to `24` |
| `DB_PATH` | Optional | Path of the SQLite file. Defaults to `data.db` |
| `ADMIN_KEY` | Optional | Turns on the `/admin` page. Open `/admin?key=YOUR_KEY` |
| `PORT` | Optional | Defaults to `3000` |

## Deploy on Render

1. Push this folder to GitHub. Do not commit `node_modules` or `data.db` (see the `.gitignore` below).
2. On [render.com](https://render.com), choose **New, Web Service** and pick the repo.
3. Build command: `npm install`. Start command: `npm start`.
4. Add the environment variables above. Set `BASE_URL` after the first deploy, once you know the URL, then redeploy.
5. For data that survives restarts, add a **disk** mounted at `/data` and set `DB_PATH=/data/data.db`. Disks need a paid plan.

On the free plan, the app sleeps after inactivity and the database file is wiped on restart or redeploy. That is fine for a demo, but not for production.

### Recommended `.gitignore`

```
node_modules/
data.db
*.db
.env
```

---

## Limitations (honest notes)

- **Authentication is only a secret URL.** Anyone holding the dashboard link can act as finance. A real product would add finance-user logins and multiple approvers.
- **`node:sqlite` is experimental** in Node and prints a warning.
- **No data persistence on the free hosting plan** unless a disk is attached.
- **Plan limits are not enforced in code.** The pricing tiers on the landing page (for example "up to 10 vendors") are a business plan, not working features.
- **Scale features are not built.** Multiple approvers and payment-rail integration are marked `SOON` on the landing page.
- The vendors shown in the landing page mockup (Sharma Packaging, Zen Traders, Acme Foods) are made-up examples, not customers.
- GSTIN validation checks the checksum and format only. It does not confirm the GSTIN with the government database.

## Business model (plan and assumptions)

- **Cost:** a few rupees per company per month for hosting. Zero AI cost, because the customer's own Claude does the thinking.
- **Price (plan):** Starter ₹0, Growth ₹1,999 per month, Scale on request.
- **First customers:** CAs and finance consultants who manage many small companies.
- **Targets, not results:** these are assumptions for planning, not achieved numbers.

## Roadmap

- Email the vendor link automatically
- "Bank verified by phone" button
- PDF audit trail
- Finance-user logins and multiple approvers
- Enforced plan limits
- Payment-rail integration and cross-vendor fraud scoring

## About

Built by **Syeda Umme Haani**, final-year B.E. Computer Science student at VVIET, Mysuru, as a 24-hour Product and Tech assignment: *"Build a business that runs on Claude, with no AI inside it."*

AI was used to help write the code. The running app contains no AI.
