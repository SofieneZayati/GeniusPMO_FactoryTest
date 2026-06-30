from sqlalchemy import select
from sqlalchemy.orm import Session

from app.models import MachineRecord, WorkerRecord
from app.schemas import Machine, MachineCreate, Worker, WorkerCreate


def machine_from_record(record: MachineRecord) -> Machine:
    return Machine(
        id=record.id,
        name=record.name,
        line=record.line,
        status=record.status,
        outputPerHour=record.output_per_hour,
    )


def worker_from_record(record: WorkerRecord) -> Worker:
    return Worker(
        id=record.id,
        name=record.name,
        role=record.role,
        shift=record.shift,
    )


def list_machines(db: Session) -> list[Machine]:
    records = db.scalars(select(MachineRecord).order_by(MachineRecord.name)).all()
    return [machine_from_record(record) for record in records]


def create_machine(db: Session, payload: MachineCreate) -> Machine:
    record = MachineRecord(
        name=payload.name,
        line=payload.line,
        status=payload.status,
        output_per_hour=payload.outputPerHour,
    )
    db.add(record)
    db.commit()
    db.refresh(record)
    return machine_from_record(record)


def update_machine(db: Session, machine_id: str, payload: MachineCreate) -> Machine | None:
    record = db.get(MachineRecord, machine_id)

    if record is None:
        return None

    record.name = payload.name
    record.line = payload.line
    record.status = payload.status
    record.output_per_hour = payload.outputPerHour
    db.commit()
    db.refresh(record)
    return machine_from_record(record)


def delete_machine(db: Session, machine_id: str) -> bool:
    record = db.get(MachineRecord, machine_id)

    if record is None:
        return False

    db.delete(record)
    db.commit()
    return True


def list_workers(db: Session) -> list[Worker]:
    records = db.scalars(select(WorkerRecord).order_by(WorkerRecord.name)).all()
    return [worker_from_record(record) for record in records]


def create_worker(db: Session, payload: WorkerCreate) -> Worker:
    record = WorkerRecord(
        name=payload.name,
        role=payload.role,
        shift=payload.shift,
    )
    db.add(record)
    db.commit()
    db.refresh(record)
    return worker_from_record(record)


def update_worker(db: Session, worker_id: str, payload: WorkerCreate) -> Worker | None:
    record = db.get(WorkerRecord, worker_id)

    if record is None:
        return None

    record.name = payload.name
    record.role = payload.role
    record.shift = payload.shift
    db.commit()
    db.refresh(record)
    return worker_from_record(record)


def delete_worker(db: Session, worker_id: str) -> bool:
    record = db.get(WorkerRecord, worker_id)

    if record is None:
        return False

    db.delete(record)
    db.commit()
    return True
