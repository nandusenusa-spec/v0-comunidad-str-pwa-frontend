# ComunidadSTR MVP

Mobile-first PWA for coordinating real-world physical activities.

## Download & Deploy

### 1. Download ZIP from v0

Click the **three dots (⋮)** in the top-right of the preview → **Download ZIP**

### 2. Create GitHub Repository

\`\`\`bash
# Unzip and navigate to the folder
unzip comunidadstr-mvp.zip
cd comunidadstr-mvp

# Initialize git and push
git init
git add .
git commit -m "Initial commit"
git branch -M main
git remote add origin https://github.com/YOUR_USERNAME/comunidadstr-mvp.git
git push -u origin main
\`\`\`

Or: Go to github.com → New repository → Upload files → drag the unzipped folder contents.

### 3. Deploy to Vercel

1. Go to [vercel.com/new](https://vercel.com/new)
2. Import your `comunidadstr-mvp` repository
3. Click **Deploy**

### 4. Set Environment Variables in Vercel

Go to your project → **Settings** → **Environment Variables** → Add:

| Key | Value |
|-----|-------|
| `NEXT_PUBLIC_SUPABASE_URL` | `https://YOUR_PROJECT.supabase.co` |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | `your-anon-key` |

Find these in Supabase: **Project Settings** → **API**

### 5. Configure Supabase Auth URLs

In Supabase Dashboard → **Authentication** → **URL Configuration**:

| Setting | Value |
|---------|-------|
| Site URL | `https://your-app.vercel.app` |
| Redirect URLs | `https://your-app.vercel.app/**` |

### 6. Redeploy

After setting env vars, trigger a redeploy: **Deployments** → **⋮** → **Redeploy**

---

## Database Schema

The SQL migration is in `scripts/001_create_tables.sql`. Run it in Supabase SQL Editor if tables don't exist.

## Local Development

\`\`\`bash
npm install
npm run dev
\`\`\`

Requires `.env.local`:
\`\`\`
NEXT_PUBLIC_SUPABASE_URL=https://YOUR_PROJECT.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=your-anon-key
\`\`\`
