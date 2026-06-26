# TG ECET Allotment Search

Professional search portal for TG ECET college allotments (2026).
**View-only, no downloads.** Private search history per user.

This app was born from the curiosity to know friends' college allotments.

---

## The Journey

### Phase 1 — Desktop App (Python + PyQt5 + Selenium)

It all started with a simple question: **"Which college did my friends get?"** The official TG ECET portal at tgecet.nic.in required manually selecting each college and branch one by one. With 293 colleges and hundreds of branches, that wasn't practical.

So I built a Python desktop app that:

- Automated Selenium headless Chrome to navigate the official portal
- Selected each of **293 colleges** → **every branch** → extracted the allotment table
- Handled ASP.NET postback events, session cookies, and dynamic page loads
- Used fuzzy name matching (exact + partial + token-based) to find students
- Stored results in SQLite with search history

**Key fix**: The app originally crashed after search ("QThread: Destroyed while thread is still running"). Fixed by reordering PyQt signal-slot connections so thread cleanup fires before UI notification.

### Phase 2 — Data Export (PDF + Excel)

After successfully scraping **7,960 students** from all 293 colleges, I needed the data in portable formats:

- **PDF**: First export (branch names were truncated — fixed in v2)
- **Excel**: Full export with all columns — Name, Rank, Hall Ticket, College, Branch Code, Branch, Gender, Caste, Region
- **Branch names fully preserved**: "Computer Science and Engineering in Cyber Security" shows correctly (no truncation)

### Phase 3 — Website (Next.js + Supabase)

The desktop app was great, but sharing it meant others had to install Python + dependencies. So I turned it into a **multi-user web app**:

- Next.js 14 with App Router and TypeScript
- Supabase PostgreSQL with Row Level Security (each user sees only their own history)
- Google + Email authentication
- Instant search (<50ms) using PostgreSQL trigram indexes
- Professional light theme
- View-only — no downloads, no export

---

## Features

- **Google + Email authentication** — sign in with existing accounts
- **Instant name search** — type a name, get results in milliseconds
- **Private search history** — your searches stay yours (enforced at database level)
- **Student detail view** — full allotment info for any student
- **View-only** — no downloads, no export, no data scraping from the website
- **Professional light theme** — clean, modern, responsive design

---

## Tech Stack

| Layer | Technology | Free Tier |
|---|---|---|
| Frontend | Next.js 14 (App Router) + Tailwind CSS | — |
| Auth | Supabase Auth (Google OAuth + Email/Password) | 50,000 monthly active users |
| Database | Supabase PostgreSQL + Row Level Security | 500 MB |
| Search | PostgreSQL GIN trigram index | <50ms queries |
| Hosting | Vercel | 100 GB bandwidth, global CDN |

---

## Project Structure

```
src/
├── app/
│   ├── login/               # Login page (Google + Email)
│   ├── search/              # Main search + results table + history sidebar
│   ├── student/[id]/        # Student detail page
│   ├── history/             # Full search history page
│   └── auth/callback/       # OAuth redirect handler
├── components/
│   └── Header.tsx           # Top navigation bar with user info + logout
├── lib/
│   ├── supabase.ts          # Supabase browser client
│   ├── supabase-server.ts   # Supabase server client + auth middleware
│   └── types.ts             # TypeScript interfaces
├── middleware.ts             # Auth guard (redirects unauthenticated users)
supabase/
└── schema.sql               # PostgreSQL schema + indexes + RLS policies
```

---

## Database Schema

### `students` — Shared (all authenticated users can search)

| Column | Type | Description |
|---|---|---|
| `id` | SERIAL | Primary key |
| `ht` | TEXT | Hall ticket number |
| `rank` | INTEGER | TG ECET rank |
| `name` | TEXT | Student name |
| `sex` | TEXT | Gender |
| `caste` | TEXT | Caste category |
| `region` | TEXT | Region (OU/NL) |
| `seat_category` | TEXT | Seat allocation category |
| `college_code` | TEXT | College code |
| `college_name` | TEXT | College name |
| `branch_code` | TEXT | Branch code |
| `branch_name` | TEXT | Branch name |
| `allotment_round` | TEXT | Allotment round (default: 1) |
| `year` | INTEGER | Academic year (default: 2026) |

Indexes: `GIN trigram` on `name` for fuzzy search, `BTREE` on `college_name` for filtering.

RLS: All authenticated users can SELECT. No INSERT/UPDATE/DELETE.

### `search_history` — Private per user

| Column | Type | Description |
|---|---|---|
| `id` | SERIAL | Primary key |
| `user_id` | UUID | References `auth.users(id)` |
| `query` | TEXT | Search query text |
| `result_count` | INTEGER | Number of results found |
| `created_at` | TIMESTAMPTZ | When the search was made |

RLS: `user_id = auth.uid()` — users can only see/modify their own history.

---

## Data Source

Scraped from **tgecet.nic.in** — the official TG ECET (Telangana Engineering Common Entrance Test) college allotment portal.

- **Colleges**: 293
- **Students**: 7,960
- **Year**: 2026 allotments
- **Method**: Automated Selenium scraping across all colleges × branches

---

## Deployment

1. Create a **Supabase** project (free at supabase.com)
2. Run `supabase/schema.sql` in SQL Editor
3. Import `scripts/students_data.csv` into the `students` table
4. Enable Google Auth in Supabase dashboard
5. Push this repo to **GitHub**
6. Deploy on **Vercel** (connect GitHub repo, add 2 env vars)
7. Share the Vercel URL on LinkedIn

---

Built with ❤️ by **Sohan Sri Seshu** for the TG ECET 2026 batch.
