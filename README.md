# RupeeWise: Survive Your First Paycheck

An interactive 30-day financial literacy and digital payment safety simulator website built for young adults, college students, and first-time earners.

## Key Features

- **Persona Initialization & Live HUD:** Choose between **College Hosteller** (₹10,000 allowance, ₹15,000 credit limit) and **First-Job Intern** (₹20,000 stipend, ₹30,000 credit limit) with live Wallet Cash, Credit Score (300–900), and Safety Shield (0%–100%) meters.
- **5-Day Core Financial Cycle (Days 3–27):** Interactive phone-notification cards covering Budgeting (50-30-20 Rule), UPI QR Scam Safety, Credit Card Minimum Due vs. Full Payment (~42% APR), Compounding SIPs (10% p.a.), and Emergency Resilience.
- **Fast-Forward 1 Year Engine:** Projects 12-month compounding outcomes comparing **Your 1-Year Path** against the **Optimal Smart Path**, including **National Cybercrime Helpline 1930** recovery guidance if a UPI scam occurred.
- **Contextual Jargon Buster Drawer:** Dotted Warm Marigold (`#E09F3E`) triggers open a bottom sheet (mobile) or side drawer (desktop) with plain-English explanations (≤30 words) and relatable everyday analogies.
- **Interactive ‘What-If’ Money Sandbox:** Real-time sliders for Monthly SIP savings (₹500–₹10,000 over 1–5 years) and Unpaid Credit Card Minimum Due traps (₹1,000–₹50,000 at 3.5%/month).
- **Resilient Backend & Offline Fallback:** Express + Firebase Firestore API (`scenarios`, `simulation_runs`) with automatic 2,000ms timeout fallback to bundled JSON and local calculation helpers.

## Project Structure

```text
rupeewise/
├── client/          # React (.js) + Tailwind CSS website (Vite)
├── server/          # Node.js + Express REST API + Firebase Admin SDK
├── shared/          # Shared financial constants & compounding math
├── .gitignore
└── README.md
```

## Getting Started

### 1. Install Dependencies

```bash
cd server && npm install
cd ../client && npm install
```

### 2. Optional: Configure Firebase Firestore

By default, the backend runs cleanly out of the box with `server/data/scenarios.json` and 15 seeded baseline runs in memory. To connect a live Cloud Firestore database, copy `server/.env.example` to `server/.env` and set your credentials (never commit `server/.env`):

```env
PORT=5000
FIREBASE_PROJECT_ID=your-firebase-project-id
FIREBASE_CLIENT_EMAIL=firebase-adminsdk-xxxxx@your-firebase-project-id.iam.gserviceaccount.com
FIREBASE_PRIVATE_KEY="-----BEGIN PRIVATE KEY-----\n...\n-----END PRIVATE KEY-----\n"
```

*(Alternatively, set `FIREBASE_SERVICE_ACCOUNT_JSON` or `FIREBASE_SERVICE_ACCOUNT_PATH` pointing to an untracked key file.)*

### 3. Run Development Servers

Start the Express API server (`http://localhost:5000`):

```bash
cd server
npm run dev
```

Start the React + Tailwind frontend (`http://localhost:3000`, proxying `/api` to port `5000`):

```bash
cd client
npm run dev
```

## REST API Endpoints

- `GET /api/scenarios?persona=hosteller|intern` — Fetches the 5 ordered scenarios (Day 3 to Day 27).
- `POST /api/simulate/year` — Computes 12-month projected net worth and optimal comparison path.
- `POST /api/results` — Saves anonymized simulation metrics to `simulation_runs`.
- `GET /api/stats` — Returns live community benchmarks (UPI scam rate, Minimum Due rate, average 1-year net worth).

## Disclaimer

RupeeWise is an educational simulation tool and does not constitute certified financial, tax, or investment advice.
