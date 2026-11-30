# RupeeWise — Survive Your First Paycheck

> **An Interactive 30-Day Financial Literacy & Digital Payment Safety Simulator**  
> Learn interest, budgeting, credit management, and UPI scam safety through real-world decisions and a 12-month compounding consequence engine—in plain English.

---

## Overview

Traditional financial literacy tools rely on passive reading and dense jargon, leaving students and first-time earners vulnerable to credit card minimum-due traps and digital payment scams. **RupeeWise** turns personal finance into an active, 60-second simulation:

1. **Choose a Persona:** Start as a **College Hosteller** (`₹10,000` monthly allowance, `₹15,000` credit limit) or a **First-Job Intern** (`₹20,000` monthly stipend, `₹30,000` credit limit).
2. **Navigate 30 Simulated Days:** Make real-world choices across **5 key scenarios** (Budgeting, UPI QR Scam Safety, Credit Card Minimum Due, Compound Savings/SIP, and Emergency Resilience).
3. **Track Live Financial Health:** Watch **Wallet Cash (`₹`)**, **Credit Score (`300–900`)**, and **Safety Shield (`0%–100%`)** update dynamically in a persistent HUD.
4. **Fast-Forward 1 Year:** Visualize the 12-month compounding impact of your decisions side-by-side against an **Optimal Smart Path**, complete with National Cybercrime Helpline (`1930`) recovery steps if scammed.
5. **Explore the "What-If" Money Sandbox & Jargon Buster:** Experiment with interactive savings (`10% p.a.`) and credit card debt (`3.5%/mo` / `~42% APR`) sliders, and tap any highlighted financial term (`APR`, `Minimum Due`, `UPI Collect Request`, `CIBIL Utilization`, `Compounding`, `Emergency Fund`, `SIP`, `RD`) for an under-30-word plain-English explanation.

---

## Tech Stack & Approved Toolchain

- **Frontend:** React.js (`.js`), Tailwind CSS, React Context API (`GameContext.js`), Vite
- **Backend:** Node.js, Express.js REST API
- **Database & Hosting:** Firebase Firestore (Firebase Admin SDK) & Firebase Hosting
- **Design & Workflow Tools:** Google Stitch (UI wireframing), Google Antigravity IDE (development & viewport QA), Google AI Studio (plain-English scenario & jargon content)

---

## Visual Identity (Editorial Passbook Palette)

| Role                | Color Name          | Hex       |
| :------------------ | :------------------ | :-------- |
| Primary Canvas      | Warm Parchment      | `#F8F6F1` |
| Card Surface        | Crisp Ivory         | `#FFFFFF` |
| Primary Brand / CTA | Deep Forest Emerald | `#134E4A` |
| Risk & Scam Alert   | Terracotta Coral    | `#D95D39` |
| Jargon & Highlights | Warm Marigold       | `#E09F3E` |
| Primary Text        | Charcoal Ink        | `#1C1917` |
| Secondary Text      | Warm Slate          | `#57534E` |
| Border              | Warm Sand           | `#E5E0D8` |

---

## Project Structure

```text
RupeeWise/
├── client/                     # React + Tailwind frontend
│   ├── public/
│   │   └── scenarios.json      # Offline fallback scenario dataset
│   └── src/
│       ├── components/
│       │   ├── common/         # Navbar, LiveHud, Footer
│       │   ├── dashboard/      # HealthGauge, DecisionLedger
│       │   ├── jargon/         # JargonDrawer (bottom-sheet / side-drawer)
│       │   ├── results/        # YearComparisonBars, PathBreakdownCards, ScamRecoveryCard, PeerStatsGrid
│       │   ├── sandbox/        # SavingsSliderCard, DebtTrapSliderCard
│       │   └── simulation/     # ScenarioCard, ScenarioTimeline, ConsequenceFeedback, JargonText
│       ├── context/
│       │   └── GameContext.js  # Shared simulation state & actions
│       ├── pages/              # Home, Dashboard, Simulation, Sandbox, Results
│       └── services/
│           └── api.js          # REST client with 2,000ms offline fallback
├── server/                     # Node.js + Express + Firebase backend
│   ├── config/
│   │   └── firebase.js         # Firebase Admin initialization
│   ├── controllers/            # Scenario, Simulation, Results & Stats controllers
│   ├── data/
│   │   └── scenarios.json      # Server-side scenario definitions
│   ├── routes/
│   │   └── apiRoutes.js        # /api endpoints
│   ├── services/
│   │   └── firestoreService.js # Firestore read/write & seeded stats
│   ├── app.js
│   └── server.js
└── shared/                     # Shared financial constants & pure math functions
    ├── financialCalculations.js
    ├── financialConstants.js
    └── validateCalculations.js
```

---

## Local Setup & Running Instructions

### Prerequisites

- Node.js (`v18+`) and `npm`
- A Firebase project with Cloud Firestore enabled

### 1. Clone the Repository

```bash
git clone <your-repo-url>
cd RupeeWise
```

### 2. Configure & Start the Backend (`server/`)

```bash
cd server
npm install
cp .env.example .env
```

Add your Firebase Admin credentials (or path to `service-account.json`) inside `server/.env`, then start the Express server on port `5000`:

```bash
npm start
```

### 3. Start the Frontend (`client/`)

Open a second terminal:

```bash
cd client
npm install
npm run dev
```

Open **`http://localhost:3000`** (or the Vite port printed in your terminal).

### 4. Run Financial Math Validation Tests

```bash
node shared/validateCalculations.js
```

---

## REST API Endpoints

| Method | Endpoint                           | Description                                                                                       |
| :----- | :--------------------------------- | :------------------------------------------------------------------------------------------------ |
| `GET`  | `/api/health`                      | Server health check                                                                               |
| `GET`  | `/api/scenarios?persona=hosteller` | Fetch the 5 ordered 30-day scenarios (`hosteller` or `intern`)                                    |
| `POST` | `/api/simulate/year`               | Compute 12-month compounding savings, credit debt, scam loss & Smart Path comparison              |
| `POST` | `/api/results`                     | Persist an anonymized simulation summary to Firestore `simulation_runs`                           |
| `GET`  | `/api/stats`                       | Retrieve aggregated community statistics (scam rate, minimum-due trap rate, avg 1-year net worth) |

---

## Educational Disclaimer

_RupeeWise is an educational financial literacy simulation built for learning purposes. Credit score changes, interest projections, and investment returns modeled in this application are simplified educational approximations and do not represent official CIBIL scores or certified financial advice._
