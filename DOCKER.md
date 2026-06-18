# Running Enterprise PACS Locally with Docker

## Prerequisites

- [Docker Desktop](https://www.docker.com/products/docker-desktop/) (or Docker Engine + Compose v2)
- Git

## Quick Start

**1. Clone and configure**

```bash
git clone <your-repo-url>
cd <repo>
cp .env.example .env
```

Edit `.env` and set a strong `SESSION_SECRET` (any long random string):

```
SESSION_SECRET=replace_with_a_long_random_string
```

**2. Build and start everything**

```bash
docker compose up --build
```

This starts four services in order:
1. **`db`** — PostgreSQL 16
2. **`migrate`** — creates the schema + seeds demo data (exits when done)
3. **`api`** — Express API server on internal port 8080
4. **`web`** — Nginx serving the React SPA on **http://localhost:80**

First build takes ~3–5 minutes (downloads base images, installs pnpm deps, compiles TypeScript). Subsequent starts are fast.

**3. Open the app**

http://localhost:80

| Username | Password | Role |
|---|---|---|
| `admin` | `admin123` | Super Admin |
| `radiologist` | `rad123` | Radiologist |
| `technician` | `tech123` | Technician |
| `dr.patel` | `rad123` | Radiologist (Neuro) |
| `dr.morgan` | `tech123` | Referring Doctor |
| `reception1` | `tech123` | Receptionist |
| `hadmin` | `tech123` | Hospital Admin |

## Useful Commands

```bash
# Start in background
docker compose up -d

# View logs
docker compose logs -f api
docker compose logs -f web

# Stop
docker compose down

# Stop and delete all data (wipe database)
docker compose down -v

# Rebuild after code changes
docker compose up --build
```

## Architecture

```
Browser
  └─► localhost:80  (nginx)
        ├─ /api/*  ──► api:8080  (Express)  ──► db:5432 (Postgres)
        └─ /*      ──► /usr/share/nginx/html  (React SPA)
```

## Configuration (.env)

| Variable | Default | Description |
|---|---|---|
| `POSTGRES_DB` | `pacs` | Database name |
| `POSTGRES_USER` | `pacs` | DB username |
| `POSTGRES_PASSWORD` | `pacs_local` | DB password |
| `DATABASE_URL` | *(auto)* | Full Postgres connection string |
| `SESSION_SECRET` | `dev_secret_change_in_production` | JWT signing key — **change this** |

## Expose on a Different Port

Edit `docker-compose.yml` and change the `web` service port mapping:

```yaml
web:
  ports:
    - "8080:80"   # access at http://localhost:8080
```

## Production Notes

- Set a strong `SESSION_SECRET` (32+ random bytes)
- Use a managed database (RDS, Cloud SQL, etc.) and point `DATABASE_URL` at it
- Add TLS termination in front of nginx (e.g. Caddy, Traefik, or a load balancer)
- The API image is ~50 MB (Node 24 alpine + a single bundled .mjs file)
