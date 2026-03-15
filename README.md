# ShopDesk — POS & Inventory System

A clean, fast Point-of-Sale and Inventory Management system for small businesses.
Built with **Next.js 14**, **Tailwind CSS**, and **Vercel Postgres**.

---

## Features

- **Inventory Management** — Add, edit, delete products with name, SKU, price, quantity, category
- **Point of Sale** — Search products, enter quantity, enter amount received → system shows change to give
- **Auto Stock Deduction** — Inventory quantity automatically reduced after each sale
- **Low Stock Alerts** — Dashboard warns when items are running low (≤ 5 units)
- **Sales Log** — Full history of every transaction with totals

---

## Step-by-Step Deployment Guide

### STEP 1 — Install Git (if not already installed)
Download from: https://git-scm.com/downloads

### STEP 2 — Create a GitHub account
Go to https://github.com and sign up (free).

### STEP 3 — Create a new GitHub repository
1. Click the **+** button → **New repository**
2. Name it `shopdesk` (or anything you like)
3. Set it to **Public** or **Private** — both work
4. Click **Create repository**

### STEP 4 — Push this project to GitHub
Open a terminal/command prompt in the project folder and run:

```bash
git init
git add .
git commit -m "Initial commit"
git branch -M main
git remote add origin https://github.com/YOUR_USERNAME/YOUR_REPO_NAME.git
git push -u origin main
```

Replace `YOUR_USERNAME` and `YOUR_REPO_NAME` with your GitHub username and repo name.

### STEP 5 — Create a Vercel account
Go to https://vercel.com and sign up using your GitHub account (free).

### STEP 6 — Import your project on Vercel
1. On Vercel dashboard, click **Add New → Project**
2. Find your `shopdesk` repository and click **Import**
3. Leave all settings as default
4. Click **Deploy** — Vercel will build and deploy it

Your site is now live! But it won't have a database yet. Continue below.

### STEP 7 — Add a Vercel Postgres database (free)
1. In your Vercel project dashboard, go to the **Storage** tab
2. Click **Create Database**
3. Choose **Postgres** → Click **Create**
4. Name it anything (e.g. `shopdesk-db`)
5. Click **Create** and then **Connect**
6. Vercel automatically adds all the `POSTGRES_*` environment variables to your project

### STEP 8 — Redeploy with the database
1. Go to the **Deployments** tab in Vercel
2. Click the three dots on your latest deployment → **Redeploy**
3. Wait for it to finish

That's it! 🎉 Your system is live with a database.

---

## Running Locally (for development)

```bash
# Install dependencies
npm install

# Copy environment variables (after creating Vercel Postgres DB, pull env vars)
npx vercel env pull .env.local

# Start the dev server
npm run dev
```

Open http://localhost:3000

---

## How to Use

### Adding Products (Inventory)
1. Go to **Inventory** in the sidebar
2. Click **Add Product**
3. Fill in: Name, SKU (unique code like `COKE-330`), Price, Quantity
4. Click **Add Product**

### Making a Sale (POS)
1. Go to **Sell** in the sidebar
2. Click the product the customer wants to buy
3. Adjust the quantity if needed
4. Enter the amount the customer gives you
5. System shows the **change to give back**
6. Click **Complete Sale** — inventory is automatically updated

### Viewing Sales History
1. Go to **Sales Log** in the sidebar
2. See all transactions with totals

---

## Tech Stack

| Layer | Technology |
|---|---|
| Frontend | Next.js 14 (App Router), React 18 |
| Styling | Tailwind CSS + Custom CSS |
| Database | Vercel Postgres (PostgreSQL) |
| Hosting | Vercel (free tier) |
| Icons | Lucide React |

---

## Currency

The system uses **LKR (Sri Lankan Rupees)** by default.
To change it, search for `LKR` in the codebase and replace with your currency symbol.
