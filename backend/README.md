# Factory Test Backend

FastAPI API for machines and workers.

## Run

```bash
cd backend
python -m venv .venv
.venv\Scripts\activate
pip install -r requirements.txt
uvicorn app.main:app --reload --host 127.0.0.1 --port 8000
```

Open http://127.0.0.1:8000/docs.

## PostgreSQL Placeholder

PostgreSQL is not required yet. The API currently uses an in-memory store so you
can run it immediately.

When PostgreSQL is installed, create a `.env` file from `.env.example` and set:

```env
DATABASE_URL=postgresql+psycopg://postgres:postgres@127.0.0.1:5432/GeniusPMO_Factory
```

The `app/db.py` and `app/models.py` files are already prepared for SQLAlchemy,
so the next step will be replacing the in-memory store with real database
repositories.
