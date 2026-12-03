# UzChess Backend

NestJS backend with a PostgreSQL database.

## Run with Docker

Create a local `.env` file with strong, unique values for `POSTGRES_PASSWORD`
and `JWT_SECRET`. Do not commit this file.

```bash
docker compose up --build
```

The backend runs at `http://localhost:8000`. Docker Compose applies database migrations before starting the backend.

## Run locally

Set `DB_URL` to a PostgreSQL connection string and `JWT_SECRET` to a strong,
unique value, then run:

```bash
npm ci
npm run migrate
npm run start:dev
```

## Useful commands

```bash
npm run build
npm test
npm run migrate
npm run revert
```
