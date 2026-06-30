# Factory Test Architecture

This project is split into two apps:

- `frontend/`: Next.js user interface.
- `backend/`: FastAPI API connected to PostgreSQL.

## Backend

The backend lives in `backend/app`.

### Configuration

- `config.py`
  - Reads settings from environment variables and `backend/.env`.
  - Important values:
    - `APP_NAME`
    - `FRONTEND_ORIGIN`
    - `DATABASE_URL`

### Database

- `db.py`
  - Creates the SQLAlchemy engine from `DATABASE_URL`.
  - Defines `Base`, the parent class for database models.
  - Defines `SessionLocal`, used to open database sessions.
  - `create_tables()` creates tables if they do not exist yet.
  - `get_db()` gives each API request a database session.

### Entities

- `models.py`
  - SQLAlchemy database tables.
  - `MachineRecord` maps to the `machines` table.
  - `WorkerRecord` maps to the `workers` table.

Fields:

- Machine:
  - `id`
  - `name`
  - `line`
  - `status`
  - `output_per_hour`

- Worker:
  - `id`
  - `name`
  - `role`
  - `shift`

### API Schemas

- `schemas.py`
  - Pydantic request/response models.
  - `MachineCreate` is used when adding or updating a machine.
  - `Machine` is returned to the frontend and includes `id`.
  - `WorkerCreate` is used when adding or updating a worker.
  - `Worker` is returned to the frontend and includes `id`.
  - `FactorySnapshot` returns both machines and workers together.

### Data Functions

- `repository.py`
  - Contains database functions.
  - Machine functions:
    - `list_machines`
    - `create_machine`
    - `update_machine`
    - `delete_machine`
  - Worker functions:
    - `list_workers`
    - `create_worker`
    - `update_worker`
    - `delete_worker`

### Routes

- `main.py`
  - Defines the FastAPI app and routes.
  - Main endpoints:
    - `GET /factory`
    - `GET /machines`
    - `POST /machines`
    - `PUT /machines/{machine_id}`
    - `DELETE /machines/{machine_id}`
    - `GET /workers`
    - `POST /workers`
    - `PUT /workers/{worker_id}`
    - `DELETE /workers/{worker_id}`

Request flow example:

1. Frontend calls `PUT /machines/{machine_id}`.
2. `main.py` receives the request.
3. `main.py` calls `update_machine()` from `repository.py`.
4. `repository.py` updates `MachineRecord` in PostgreSQL.
5. The updated `Machine` is returned to the frontend.

## Frontend

The frontend lives in `frontend/src`.

### App Entry

- `app/page.tsx`
  - Renders the factory dashboard.

- `app/layout.tsx`
  - Defines the page metadata and wraps the app in `AppShell`.

### Components

- `components/AppShell.tsx`
  - Main page frame.
  - Shows the `Factory Test` header.

- `components/FactoryDashboard.tsx`
  - Main screen.
  - Loads machines/workers from the API.
  - Adds machines/workers.
  - Edits machines/workers inline.
  - Deletes machines/workers.
  - Calculates dashboard metrics.

### API Calls

- `lib/api.ts`
  - Frontend functions for talking to FastAPI.
  - Functions:
    - `getFactorySnapshot`
    - `createMachine`
    - `updateMachine`
    - `deleteMachine`
    - `createWorker`
    - `updateWorker`
    - `deleteWorker`

### Frontend Types

- `types/domain.ts`
  - TypeScript versions of the main app objects:
    - `Machine`
    - `Worker`
    - `FactorySnapshot`

## Calculations

The dashboard calculations are in `frontend/src/components/FactoryDashboard.tsx`.

### Machine Count

```ts
machines.length
```

Shows the number of machines returned from PostgreSQL.

### Running Machines

```ts
machines.filter((machine) => machine.status === "running").length
```

Counts only machines where `status` is `running`.

### Worker Count

```ts
workers.length
```

Shows the number of workers returned from PostgreSQL.

### Morning Shift Workers

```ts
workersByShift.morning ?? 0
```

This comes from:

```ts
workers.reduce<Record<string, number>>((counts, worker) => {
  counts[worker.shift] = (counts[worker.shift] ?? 0) + 1;
  return counts;
}, {})
```

It groups workers by shift and counts how many are in each one.

### Total Output Per Hour

```ts
machines.reduce((sum, machine) => sum + machine.outputPerHour, 0)
```

Adds all machine `outputPerHour` values together.

## Important Idea

The frontend should not be the source of truth.

The source of truth is PostgreSQL:

```text
PostgreSQL -> FastAPI -> Next.js UI
```

When the UI adds, edits, or deletes something, it calls FastAPI. FastAPI updates
PostgreSQL. Then the UI updates its local screen state to match the saved data.
