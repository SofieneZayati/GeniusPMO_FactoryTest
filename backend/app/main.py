from typing import Annotated

from fastapi import Depends, FastAPI, HTTPException, Response
from fastapi.middleware.cors import CORSMiddleware
from sqlalchemy.orm import Session

from app.config import settings
from app import models  # noqa: F401
from app.db import create_tables, get_db
from app.repository import (
    create_machine,
    create_worker,
    delete_machine,
    delete_worker,
    list_machines,
    list_workers,
    update_machine,
    update_worker,
)
from app.schemas import FactorySnapshot, Machine, MachineCreate, Worker, WorkerCreate
from app.store import store

app = FastAPI(title=settings.app_name)
DbSession = Annotated[Session | None, Depends(get_db)]

app.add_middleware(
    CORSMiddleware,
    allow_origins=[settings.frontend_origin],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


@app.on_event("startup")
def startup() -> None:
    create_tables()


@app.get("/health")
def health_check() -> dict[str, str]:
    return {"status": "ok"}


@app.get("/factory", response_model=FactorySnapshot)
def get_factory(db: DbSession) -> FactorySnapshot:
    if db is not None:
        return FactorySnapshot(machines=list_machines(db), workers=list_workers(db))

    return store.snapshot()


@app.get("/machines", response_model=list[Machine])
def get_machines(db: DbSession) -> list[Machine]:
    if db is not None:
        return list_machines(db)

    return store.machines


@app.post("/machines", response_model=Machine, status_code=201)
def add_machine(payload: MachineCreate, db: DbSession) -> Machine:
    if db is not None:
        return create_machine(db, payload)

    return store.add_machine(payload)


@app.put("/machines/{machine_id}", response_model=Machine)
def edit_machine(machine_id: str, payload: MachineCreate, db: DbSession) -> Machine:
    machine = update_machine(db, machine_id, payload) if db is not None else store.update_machine(machine_id, payload)

    if machine is None:
        raise HTTPException(status_code=404, detail="Machine not found")

    return machine


@app.delete("/machines/{machine_id}", status_code=204)
def remove_machine(machine_id: str, db: DbSession) -> Response:
    deleted = delete_machine(db, machine_id) if db is not None else store.delete_machine(machine_id)

    if not deleted:
        raise HTTPException(status_code=404, detail="Machine not found")

    return Response(status_code=204)


@app.get("/workers", response_model=list[Worker])
def get_workers(db: DbSession) -> list[Worker]:
    if db is not None:
        return list_workers(db)

    return store.workers


@app.post("/workers", response_model=Worker, status_code=201)
def add_worker(payload: WorkerCreate, db: DbSession) -> Worker:
    if db is not None:
        return create_worker(db, payload)

    return store.add_worker(payload)


@app.put("/workers/{worker_id}", response_model=Worker)
def edit_worker(worker_id: str, payload: WorkerCreate, db: DbSession) -> Worker:
    worker = update_worker(db, worker_id, payload) if db is not None else store.update_worker(worker_id, payload)

    if worker is None:
        raise HTTPException(status_code=404, detail="Worker not found")

    return worker


@app.delete("/workers/{worker_id}", status_code=204)
def remove_worker(worker_id: str, db: DbSession) -> Response:
    deleted = delete_worker(db, worker_id) if db is not None else store.delete_worker(worker_id)

    if not deleted:
        raise HTTPException(status_code=404, detail="Worker not found")

    return Response(status_code=204)
