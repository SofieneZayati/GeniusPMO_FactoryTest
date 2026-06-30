from uuid import uuid4

from sqlalchemy import Enum, Integer, String
from sqlalchemy.orm import Mapped, mapped_column

from app.db import Base
from app.schemas import MachineStatus, WorkerShift


class MachineRecord(Base):
    __tablename__ = "machines"

    id: Mapped[str] = mapped_column(String(36), primary_key=True, index=True, default=lambda: str(uuid4()))
    name: Mapped[str] = mapped_column(String(120), nullable=False)
    line: Mapped[str] = mapped_column(String(80), nullable=False)
    status: Mapped[MachineStatus] = mapped_column(Enum(MachineStatus), nullable=False)
    output_per_hour: Mapped[int] = mapped_column(Integer, nullable=False, default=0)


class WorkerRecord(Base):
    __tablename__ = "workers"

    id: Mapped[str] = mapped_column(String(36), primary_key=True, index=True, default=lambda: str(uuid4()))
    name: Mapped[str] = mapped_column(String(120), nullable=False)
    role: Mapped[str] = mapped_column(String(120), nullable=False)
    shift: Mapped[WorkerShift] = mapped_column(Enum(WorkerShift), nullable=False)
