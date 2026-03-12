# SignalDesk

**Investigate operational events through camera context in seconds.**

SignalDesk is a B2B operations dashboard for store managers and loss prevention analysts. It connects incidents, cameras, and alert rules into a single interface — so you can detect, investigate, and resolve issues without jumping between systems.

---

## Features

- **Operations Dashboard** — at-a-glance metrics, priority queue of unresolved high-severity incidents, event timeline chart, and shift handoff notes
- **Incident Feed** — filterable table of all events with drill-down into footage, AI-generated investigation summaries, operator notes, and comments
- **Device Health** — camera fleet sorted by risk (offline first), with firmware tracking and related incident history per camera
- **Alert Rules** — toggle detection rules on/off and see how many seeded incidents each rule matches
- **Command Palette** — press `⌘K` anywhere to search across incidents, cameras, and alert rules instantly
- **Global Store Filter** — select a specific store from the header to scope every page to that location only
- **AI Investigation Summaries** — generate LLM-powered summaries for any incident via Groq (optional)
- **Persistent local state** — notes, comments, status changes, and alert toggles survive page refresh via localStorage

---

## Tech Stack

| Layer | Choice |
|---|---|
| Framework | Next.js (App Router) |
| Language | TypeScript |
| Styling | Tailwind CSS v4 |
| State | Zustand-style React context + localStorage |
| Charts | Recharts |
| Animation | Motion (Framer Motion) |
| AI | Groq API — `llama-3.3-70b-versatile` |
| Data | Seeded JSON files (no database) |
| Deployment | Vercel |

---

## Getting Started

```bash
cd signaldesk
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

### AI Summaries (optional)

To enable AI-generated investigation summaries, add a Groq API key:

```bash
# signaldesk/.env.local
GROQ_API_KEY=your_key_here
```

Get a free key at [console.groq.com](https://console.groq.com).

---

## Project Structure

```
signaldesk/
├── app/
│   ├── page.tsx                  # Dashboard
│   ├── incidents/
│   │   ├── page.tsx              # Incident feed
│   │   └── [id]/page.tsx         # Incident detail
│   ├── devices/page.tsx          # Camera fleet
│   ├── alerts/page.tsx           # Alert rules
│   └── actions.ts                # AI summary server action
├── components/
│   ├── signaldesk-shell.tsx      # Layout, sidebar, header, store filter
│   ├── command-palette.tsx       # ⌘K search
│   ├── dashboard-view.tsx
│   ├── incidents-view.tsx
│   ├── incident-detail-view.tsx
│   ├── devices-view.tsx
│   └── alerts-view.tsx
├── lib/
│   ├── store.tsx                 # Global state + localStorage persistence
│   ├── store-filter.tsx          # Global store/location filter context
│   ├── selectors.ts              # Data transformation helpers
│   ├── types.ts                  # TypeScript types
│   └── utils.ts                  # Formatting utilities
└── data/
    ├── cameras.json              # 20 cameras across 5 stores
    ├── events.json               # 40 seeded incidents
    └── alerts.json               # 5 detection rules
```

---

## Seeded Data

The app ships with realistic seeded data — no database required:

- **20 cameras** across 5 store locations (Store #102, #118, #204, #233, #301) with a mix of online, degraded, and offline statuses
- **40 incidents** covering refunds, voids, after-hours motion, cash drawer opens, camera outages, door forced open, and more
- **5 alert rules** — large refund detection, camera offline, void spike, after-hours motion, and door force detection

All user actions (status changes, notes, comments, alert toggles) are persisted to localStorage and survive page refresh.
