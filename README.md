# Green CloudTwin

**Cloud-Based Smart Building Digital Twin Platform for Real-Time Telemetry, Anomaly Detection & Automated Maintenance**

Green CloudTwin models multi-zone commercial building operations in real time—tracking temperature, occupancy, power demand, and water flow across zones, flagging threshold breaches and unoccupied water leaks automatically, and synchronizing operational state with Supabase PostgreSQL (with transparent `localStorage` fallback for offline/demo runs).

---

## Problem Statement

Commercial and institutional buildings generate continuous telemetry across heterogeneous spaces (lobbies, server rooms, open workspaces, conference halls, and cafeterias). Without a unified digital twin:

- **Reactive Operations:** Equipment faults, HVAC drift, and energy spikes go unnoticed until occupants complain or utility bills spike.
- **Hidden Resource Waste:** Unoccupied zones continue drawing baseline energy, and off-hours plumbing leaks (water flow with zero occupancy) remain undetected.
- **Fragmented Workflows:** Sensor monitoring, threshold configuration, historical analytics, and maintenance ticketing live in disconnected tools.

**Green CloudTwin** solves this by unifying live zone telemetry, configurable anomaly detection, historical resource analytics, and automated maintenance ticket dispatch into a single cloud-persisted web platform.

---

## Tech Stack

| Layer | Technology |
| :--- | :--- |
| **Frontend Framework** | React 19, Vite 8 |
| **Data Visualization** | Recharts (AreaCharts, BarCharts, live metric sparklines) |
| **Icons & Styling** | Lucide React, custom CSS (glassmorphism dark theme, responsive grid) |
| **Cloud Database** | Supabase PostgreSQL (`@supabase/supabase-js`) with Row Level Security (RLS) |
| **Offline Resilience** | Automatic `localStorage` persistence fallback |
| **Code Quality** | Oxlint (`oxlint` with React & Oxc rules) |

---

## Architecture

Green CloudTwin separates UI presentation, real-time simulation/anomaly evaluation, and cloud persistence into distinct layers:

```mermaid
flowchart LR
    UI["Views & Components<br/>(Dashboard, Monitoring, Analytics, Maintenance)"]
    Hook["Simulation & State Engine<br/>(src/hooks/useSimulation.js)"]
    Service["Persistence Repository<br/>(src/services/cloudService.js)"]
    Client["Supabase Client<br/>(src/services/supabaseClient.js)"]
    DB[("Supabase PostgreSQL<br/>(schema.sql)")]
    LS[("Browser localStorage<br/>(Offline Fallback)")]

    UI <-->|"State & User Actions"| Hook
    Hook <-->|"Read / Write Telemetry, Alerts & Tickets"| Service
    Service -->|"Primary Cloud Sync"| Client
    Client <-->|"REST / PostgREST"| DB
    Service <-->|"Fallback & Local Cache"| LS
```

### Project Structure

```text
Green CloudTwin/
├── public/                     # Static SVG assets
├── src/
│   ├── components/
│   │   ├── Header.jsx          # Page header, simulation Play/Pause/Manual Tick & alert drawer
│   │   ├── SensorCard.jsx      # Zone metric card with live Recharts sparkline
│   │   └── Sidebar.jsx         # Navigation rail and active alert badge
│   ├── hooks/
│   │   └── useSimulation.js    # 5s telemetry tick engine, threshold rules & state sync
│   ├── services/
│   │   ├── cloudService.js     # Supabase CRUD/upsert + auto-seeding + localStorage fallback
│   │   └── supabaseClient.js   # Conditional Supabase client initialization via Vite env vars
│   ├── views/
│   │   ├── Dashboard.jsx       # System KPIs, Building Health Index gauge & zone summaries
│   │   ├── Monitoring.jsx      # Interactive building zone map, SensorCards & threshold modal
│   │   ├── Analytics.jsx       # Power/water trends, Energy vs. Occupancy correlation & anomalies
│   │   └── Maintenance.jsx     # Manual ticket form & Auto/Manual ticket lifecycle table
│   ├── App.jsx                 # Root layout and tab routing
│   └── main.jsx                # React DOM entry point
├── schema.sql                  # PostgreSQL schema and RLS policies for Supabase
├── .env.example                # Environment variable template for Supabase credentials
├── package.json                # Dependencies and npm scripts
└── vite.config.js              # Vite React configuration
```

---

## Database Schema

Defined in [`schema.sql`](schema.sql) for Supabase PostgreSQL with Row Level Security enabled across all five tables:

| Table | Primary Key | Purpose & Key Columns |
| :--- | :--- | :--- |
| **`zones`** | `id` (`TEXT`) | Stores zone metadata (`name`, `floor`), current `metrics` (`JSONB`), rolling `history` (`JSONB`), and `updated_at`. Auto-seeded with 5 default zones when empty. |
| **`thresholds`** | `metric` (`TEXT`) | Stores global alert limits (`min_value`, `max_value` `NUMERIC`) for `temperature`, `occupancy`, `energy`, and `water`. |
| **`alerts`** | `id` (`TEXT`) | Tracks active system alerts (`zone_id`, `zone`, `parameter`, `message`, `severity`, `time`, `created_at`). Synced via queued upserts to prevent race conditions. |
| **`maintenance_tickets`** | `id` (`TEXT`) | Logs `Auto` and `Manual` maintenance tickets (`zone_id`, `zone`, `issue`, `priority`, `status`, `created_time`, `type`, `created_at`). |
| **`historical_trends`** | `id` (`BIGSERIAL`) | Records building-wide time-series snapshots (`time`, `energy`, `water`, `occupancy`, `avg_temp`, `created_at`) for analytics charts. |

---

## Key Features

- **System Overview & Building Health Index (`Dashboard`):** Aggregates total occupancy, power load (kW), water flow (L/min), and active alert counts alongside a dynamic SVG Building Health Index gauge (10%–100%, deducting 15 points per active alert).
- **Live Zone Telemetry & Threshold Controls (`Monitoring`):** Interactive 5-zone building map (`Main Lobby`, `Datacenter & Server Room`, `Open Workspace A`, `Executive Conference Hall`, `Main Cafeteria`) with per-metric Recharts sparklines and a live modal to configure global min/max limits.
- **Automated Anomaly & Leak Detection (`useSimulation`):** Evaluates every 5-second simulation tick (or manual refresh) against configured thresholds—plus a specialized **unoccupied leak rule** (`occupancy === 0 && water > 3.0 L/min`)—to raise de-duplicated alerts and open automated maintenance tickets.
- **Resource Analytics & Correlation (`Analytics`):** Visualizes real-time power demand and water flow area charts, an Energy vs. Occupancy correlation bar chart, efficiency KPIs, and an active high-severity anomaly log.
- **Maintenance Operations Workflow (`Maintenance`):** Supports filing manual maintenance requests (`Low`, `Medium`, `High` priority) and advancing both `Auto` and `Manual` tickets through `Pending` → `In Progress` → `Resolved` without overwriting user-updated statuses.
- **Cloud Sync + Offline Mode (`cloudService`):** Persists state to Supabase when `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY` are configured, auto-seeds empty tables on first run, and gracefully falls back to `localStorage` if offline or unconfigured.

---

## Local Setup Instructions

### Prerequisites

- **Node.js** (v18+ recommended) and **npm**
- A **Supabase** project (optional—the app runs with `localStorage` fallback if omitted)

### 1. Clone the Repository

```bash
git clone https://github.com/harishmvasan2007-lgtm/Green-CloudTwin.git
cd Green-CloudTwin
```

### 2. Install Dependencies

```bash
npm install
```

### 3. Configure Environment Variables

Copy `.env.example` to `.env`:

```bash
# macOS / Linux / Git Bash
cp .env.example .env

# Windows PowerShell
Copy-Item .env.example .env
```

Open `.env` and add your Supabase project credentials:

```env
VITE_SUPABASE_URL=https://your-project-id.supabase.co
VITE_SUPABASE_ANON_KEY=your-anon-public-key
```

> **Note:** Never commit `.env` to version control (it is excluded by `.gitignore`). If you leave these values unset, Green CloudTwin automatically operates using browser `localStorage`.

### 4. Provision the Supabase Database (Optional for Cloud Sync)

1. Open your project in the [Supabase Dashboard](https://supabase.com/dashboard).
2. Navigate to **SQL Editor** → **New query**.
3. Copy and execute the contents of [`schema.sql`](schema.sql) to create all tables and RLS policies. Default zones, thresholds, tickets, and baseline trends will auto-seed on first load.

### 5. Run the Application

```bash
# Start local development server
npm run dev

# Run linter
npm run lint

# Build for production
npm run build

# Preview production build
npm run preview
```
