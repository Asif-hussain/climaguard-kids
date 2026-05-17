# ClimateGuard Kids

> Hyperlocal climate-health early warning and risk prediction platform for children, families, schools, and community health workers.

[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](https://opensource.org/licenses/MIT)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.x-blue.svg)](https://www.typescriptlang.org/)
[![Next.js](https://img.shields.io/badge/Next.js-14-black.svg)](https://nextjs.org/)
[![Node.js](https://img.shields.io/badge/Node-18%2B-green.svg)](https://nodejs.org/)

## Overview

ClimateGuard Kids monitors climate-health risks (heat stress, dengue, air quality, dehydration, cold waves) in real time using live weather and air quality data, then computes risk scores weighted by age-group vulnerability and surfaces actionable guidance for families, schools, and community health workers in emerging markets.

## Features

- 🌡️ **Real-time weather monitoring** via OpenWeatherMap API
- 🌫️ **Air quality tracking** via OpenAQ API (free, no API key required)
- 📊 **Risk scoring engine** for heat, dengue, AQI, dehydration, and cold-wave risks with age-group weighting (infants, children, adults, elderly)
- 🔔 **Alert system** with severity classification (low / moderate / high / critical)
- 🔐 **JWT authentication** with bcrypt password hashing
- 📍 **Multi-location support** — monitor home, school, workplace, family members
- 💾 **PostgreSQL persistence** of climate readings for trend analysis
- 🎨 **Modern UI** built with Next.js 14, React 18, and Tailwind CSS

## Architecture

```
┌─────────────────┐         ┌──────────────────┐         ┌────────────────┐
│  Next.js Web    │ ◄────► │  Express API     │ ◄────► │   PostgreSQL    │
│  (Port 3000)    │  JWT    │  (Port 3001)     │  Prisma │                 │
└─────────────────┘         └──────────────────┘         └────────────────┘
                                     │
                                     ▼
                            ┌────────────────────┐
                            │ OpenWeatherMap API │
                            │ OpenAQ API         │
                            └────────────────────┘
```

## Tech Stack

| Layer        | Technology                                          |
|--------------|-----------------------------------------------------|
| Frontend     | Next.js 14, React 18, TypeScript, Tailwind CSS      |
| Backend      | Express.js, TypeScript, JWT, bcryptjs               |
| Database     | PostgreSQL with Prisma ORM                          |
| External APIs| OpenWeatherMap, OpenAQ                              |
| Package mgr  | pnpm (monorepo with apps/)                          |

## Project Structure

```
climateguard-kids/
├── apps/
│   ├── api/                   # Express backend
│   │   ├── prisma/            # Database schema
│   │   └── src/
│   │       ├── main.ts        # Server entry
│   │       ├── db.ts          # Prisma client
│   │       ├── middleware/    # JWT auth
│   │       ├── routes/        # auth, locations, risks, alerts
│   │       └── services/      # weather, airquality, risks engine
│   └── web/                   # Next.js frontend
│       ├── app/               # App router pages
│       └── lib/api.ts         # API client
└── packages/types/            # Shared TypeScript types
```

## Quick Start

### Prerequisites

- Node.js 18+
- pnpm (`npm install -g pnpm`)
- PostgreSQL 14+ running locally
- (Optional) OpenWeatherMap API key — free at https://openweathermap.org/api

### 1. Clone and install

```bash
git clone <your-repo-url>
cd climateguard-kids

# Install backend deps
cd apps/api && pnpm install

# Install frontend deps
cd ../web && pnpm install
```

### 2. Set up the database

```bash
# Create the PostgreSQL database
createdb climateguard

# Configure environment
cd apps/api
cp .env.example .env
# Edit .env and set DATABASE_URL to your PostgreSQL connection string

# Run migrations
npx prisma db push
```

### 3. Configure environment

Edit `apps/api/.env`:

```bash
DATABASE_URL="postgresql://USER@localhost:5432/climateguard?schema=public"
JWT_SECRET="your-long-random-secret-here"
OPENWEATHER_API_KEY=""   # Optional - leave blank to use mock data
```

Edit `apps/web/.env.local`:

```bash
NEXT_PUBLIC_API_URL=http://localhost:3001
```

### 4. Start the servers

**Terminal 1 — Backend:**
```bash
cd apps/api
pnpm dev
```

**Terminal 2 — Frontend:**
```bash
cd apps/web
pnpm dev
```

### 5. Use the app

Open http://localhost:3000 → register an account → add a location → view real-time risks.

## API Reference

All endpoints except `/health`, `/auth/register`, and `/auth/login` require a `Bearer` JWT token.

### Authentication

| Method | Endpoint           | Description                       |
|--------|--------------------|-----------------------------------|
| POST   | `/auth/register`   | Create account, returns JWT       |
| POST   | `/auth/login`      | Sign in, returns JWT              |
| GET    | `/auth/me`         | Get current user                  |

### Locations

| Method | Endpoint              | Description                |
|--------|-----------------------|----------------------------|
| GET    | `/locations`          | List user's locations      |
| POST   | `/locations`          | Create a location          |
| GET    | `/locations/:id`      | Get one location           |
| DELETE | `/locations/:id`      | Delete a location          |

### Risks

| Method | Endpoint                            | Description                            |
|--------|-------------------------------------|----------------------------------------|
| GET    | `/risks/location/:id`               | Get current risks (weather + AQI + computed risks) |
| GET    | `/risks/location/:id/history`       | Historical climate readings            |

### Alerts

| Method | Endpoint              | Description                |
|--------|-----------------------|----------------------------|
| GET    | `/alerts`             | List user's alerts         |
| POST   | `/alerts`             | Create an alert            |
| PUT    | `/alerts/:id/read`    | Mark alert as read         |
| DELETE | `/alerts/:id`         | Delete an alert            |

## Risk Calculation

The risk engine computes 5 climate-health risk types from live weather + air quality data:

| Risk          | Inputs                          | Formula (simplified)                              |
|---------------|---------------------------------|---------------------------------------------------|
| Heat          | Temperature, humidity           | Heat index combining temp + humidity              |
| Air Quality   | PM2.5                           | US EPA breakpoints → AQI                          |
| Dengue        | Temperature, humidity           | Optimal mosquito breeding 25-32°C, humidity > 60% |
| Dehydration   | Temperature                     | Linear function of temperature above 15°C         |
| Cold Wave     | Temperature                     | Triggered when temperature < 10°C                 |

Each risk produces a score (0-100), severity (low/moderate/high/critical), affected age groups, and an actionable recommendation.

## Development

### Database migrations

```bash
cd apps/api
npx prisma migrate dev --name <migration-name>
npx prisma studio  # GUI to browse data
```

### Type generation after schema changes

```bash
cd apps/api
npx prisma generate
```

### Production build

```bash
# Backend
cd apps/api && pnpm build && pnpm start

# Frontend
cd apps/web && pnpm build && pnpm start
```

## Environment Variables

### Backend (`apps/api/.env`)

| Variable               | Required | Description                                            |
|------------------------|----------|--------------------------------------------------------|
| `DATABASE_URL`         | yes      | PostgreSQL connection string                           |
| `JWT_SECRET`           | yes      | Secret for signing JWT tokens                          |
| `JWT_EXPIRES_IN`       | no       | Token expiration (default: `7d`)                       |
| `PORT`                 | no       | API server port (default: `3001`)                      |
| `OPENWEATHER_API_KEY`  | no       | Real weather data (mock data if unset)                 |
| `OPENAQ_API_URL`       | no       | Override OpenAQ endpoint                               |

### Frontend (`apps/web/.env.local`)

| Variable               | Required | Description                          |
|------------------------|----------|--------------------------------------|
| `NEXT_PUBLIC_API_URL`  | yes      | Backend API URL (default: `http://localhost:3001`) |

## Roadmap

- [ ] Background job scheduler to auto-generate alerts when risks exceed thresholds
- [ ] Multi-language support (Hindi, Urdu, Bengali, Swahili, Punjabi)
- [ ] Email/SMS notifications via Twilio/SendGrid
- [ ] Progressive Web App (offline support, push notifications)
- [ ] School advisory module for closure recommendations
- [ ] AI Copilot for personalized health Q&A
- [ ] Mobile apps (React Native)
- [ ] Docker compose for one-command deployment

## License

MIT

## Contributing

Contributions welcome. Open an issue to discuss proposed changes before submitting a pull request.
