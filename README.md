# Thomas Lam · Notary Service Website

A professional notary service website with public booking, Google reviews, and admin dashboard.

## Features

**Public (no login required):**
- Hero section with services overview
- About section with credentials
- Google Reviews (mock data for local dev)
- Online booking form

**Admin (login required):**
- Mini calendar with booking dots
- Day-view booking cards with status management (confirm/pending/cancel)
- Customer information table
- "Add to Google Calendar" link on each booking

## Quick Start

```bash
cd tmp/notary
docker compose up --build
```

Open http://localhost:3001

## Admin Login

- **Email:** admin@notary.local
- **Password:** password

## Tech Stack

- **Frontend:** Vanilla HTML/CSS/JS — Navy/gold palette, Libre Baskerville + IBM Plex Sans
- **Backend:** Node.js + Express
- **Database:** PostgreSQL 16
- **Auth:** Session-based with bcrypt
- **Dev:** Docker Compose

## Reset Database

```bash
docker compose down -v
docker compose up --build
```
