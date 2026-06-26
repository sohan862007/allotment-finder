# TG ECET Allotment Search Website

Professional search portal for TG ECET college allotments. **View-only, no downloads.** Private search history per user.

## One-Time Setup (~20 min)

### Step 1: Create Supabase Project (Free)

1. Go to **https://supabase.com** and sign up (free)
2. Click **"New project"**
3. Enter project name: `tgecet-finder`
4. Set a secure database password (save it somewhere)
5. Choose region closest to you
6. Click **"Create new project"** (takes ~2 min)

### Step 2: Run Schema + Import Data

1. In your Supabase dashboard, go to **SQL Editor**
2. Click **"New query"**
3. Copy-paste the entire contents of `supabase/schema.sql`
4. Click **"Run"** — you should see all tables created
5. Go to **Table Editor** → **students** → click **"Insert"** → **"Import data from CSV"**
6. Upload `scripts/students_data.json` (or the CSV version)
7. Wait for import — **7960 rows** will load

### Step 3: Enable Authentication

1. In Supabase, go to **Authentication** → **Providers**
2. Click **"Google"** → **Enable**
3. Enter:
   - **Client ID** and **Client Secret** from Google Cloud Console (see Step 4)
4. Click **"Save"**

### Step 4: Create Google OAuth Credentials

1. Go to **https://console.cloud.google.com**
2. Create a new project or use existing
3. Go to **APIs & Services** → **Credentials**
4. Click **"Create Credentials"** → **"OAuth 2.0 Client IDs"**
5. Application type: **"Web application"**
6. Name: `TG ECET Finder`
7. **Authorized redirect URIs**: Add `https://your-project-id.supabase.co/auth/v1/callback`
8. Click **Create**
9. Copy the **Client ID** and **Client Secret** → paste in Supabase Google provider settings

### Step 5: Deploy to Vercel (Free)

1. Push this project to a **GitHub repository**:
   ```bash
   git init
   git add .
   git commit -m "Initial commit"
   # Create a repo on GitHub, then:
   git remote add origin https://github.com/YOUR_USERNAME/tgecet-finder.git
   git push -u origin main
   ```

2. Go to **https://vercel.com** and sign up with GitHub
3. Click **"Add New"** → **"Project"**
4. Import your `tgecet-finder` repo
5. In **"Environment Variables"**, add:
   - `NEXT_PUBLIC_SUPABASE_URL` = `https://YOUR-PROJECT-ID.supabase.co`
   - `NEXT_PUBLIC_SUPABASE_ANON_KEY` = `your-supabase-anon-key`
   
   *(Find both in Supabase dashboard → Settings → API)*

6. Click **"Deploy"**
7. Wait ~2 minutes — you'll get a URL like `https://tgecet-finder.vercel.app`

### Step 6: Update Supabase Redirect URLs

1. Go back to Supabase → **Authentication** → **URL Configuration**
2. Add your Vercel URL to **"Redirect URLs"**: `https://tgecet-finder.vercel.app/**`
3. Click **"Save"**

## Done! 🎉

Share your Vercel URL on LinkedIn. Users sign up with Google or Email, search students, and each user's search history stays private.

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
