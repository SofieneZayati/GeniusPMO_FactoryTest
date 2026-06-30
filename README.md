# Factory Test

A small full-stack learning project:

- `frontend/`: Next.js app for adding machines and workers.
- `backend/`: FastAPI app with matching API endpoints.
- PostgreSQL is prepared as a placeholder, but the backend currently uses
  in-memory data so you can run it before installing Postgres.

## Run Frontend

```bash
cd frontend
npm install
npm run dev
```

Open http://127.0.0.1:3000.

## Run Backend

```bash
cd backend
python -m venv .venv
.venv\Scripts\activate
pip install -r requirements.txt
uvicorn app.main:app --reload --host 127.0.0.1 --port 8000
```

Open http://127.0.0.1:8000/docs.

## PostgreSQL Later

When PostgreSQL is installed, copy `backend/.env.example` to `backend/.env` and
set `DATABASE_URL`.

Example:

```env
DATABASE_URL=postgresql+psycopg://postgres:postgres@127.0.0.1:5432/GeniusPMO_Factory
```

For now, leaving `DATABASE_URL` empty is fine.

## Architecture

- `frontend/src/app`: Next.js pages and layout.
- `frontend/src/components`: UI components.
- `frontend/src/data`: frontend starter data.
- `frontend/src/lib/api.ts`: calls to FastAPI.
- `frontend/src/types`: frontend TypeScript models.
- `backend/app/main.py`: FastAPI routes.
- `backend/app/schemas.py`: API request/response models.
- `backend/app/store.py`: temporary in-memory repository.
- `backend/app/db.py`: PostgreSQL/SQLAlchemy connection placeholder.
- `backend/app/models.py`: SQLAlchemy table models for later persistence.
