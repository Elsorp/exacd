# Exotic Africa Clothing Design & Academy (EX-ACD) — Production Deployment Guide

## 1. Database (PostgreSQL)
- Create a managed PostgreSQL instance on **Railway**, **Supabase**, or **Neon**.
- Copy the connection string (`DATABASE_URL`) and run your Prisma schema push/seed against it.

## 2. Backend API (`apps/api`) — Deploy on Railway or Render
- **Root Directory:** `apps/api`
- **Build Command:** `npm install && npm run build`
- **Start Command:** `npm run start:prod`
- **Environment Variables:**
  - `DATABASE_URL` = *(your production Postgres URL)*
  - `JWT_SECRET` = *(strong random secret)*
  - `PAYSTACK_SECRET_KEY` = `sk_live_...` *(from Paystack Ghana Dashboard)*
  - `FRONTEND_URL` = `https://ex-acd.com,https://ex-acd.com`
- **Paystack Webhook URL** *(paste into Paystack Dashboard -> Settings -> API Keys & Webhooks)*:
  - `https://ex-acd.com`

## 3. Public Website & 18-Department ERP (`apps/web`) — Deploy on Vercel
- **Root Directory:** `apps/web`
- **Framework Preset:** Next.js
- **Build Command:** `npm run build`
- **Environment Variables:**
  - `NEXT_PUBLIC_API_URL` = `https://ex-acd.com` *(your deployed Railway/Render API URL)*

## 4. Custom Domain DNS (`ex-acd.com`)
- Point `@` / `www` to **Vercel** (Public Website + `/erp`).
- Point `api` CNAME to **Railway / Render** (`https://ex-acd.com`).
