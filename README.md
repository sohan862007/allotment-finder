# TG ECET Allotment Search Website

Professional search portal for TG ECET college allotments. **View-only, no downloads.** Private search history per user.


## Tech Stack

- **Frontend**: Next.js 14 (App Router) + Tailwind CSS
- **Auth + DB**: Supabase (PostgreSQL + Row Level Security)
- **Hosting**: Vercel

## Project Structure

```
src/
├── app/
│   ├── login/           # Login page (Google + Email)
│   ├── search/          # Main search page + private history sidebar
│   ├── student/[id]/    # Student detail page
│   ├── history/         # Full search history page
│   └── layout.tsx       # Root layout
├── components/
│   └── Header.tsx       # App header with nav + logout
├── lib/
│   ├── supabase.ts      # Supabase browser client
│   └── supabase-server.ts # Supabase server client + middleware
└── middleware.ts         # Auth protection
supabase/
└── schema.sql            # Database schema + RLS policies
scripts/
└── export_data.py        # Export SQLite → JSON for import
```
