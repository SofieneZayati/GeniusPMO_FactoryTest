from enum import Enum
from uuid import UUID

from pydantic import BaseModel, Field


class MachineStatus(str, Enum):
    running = "running"
    maintenance = "maintenance"
    offline = "offline"


class MachineCreate(BaseModel):
    name: str = Field(min_length=1, max_length=120)
    line: str = Field(min_length=1, max_length=80)
    status: MachineStatus = MachineStatus.running
    outputPerHour: int = Field(ge=0, le=100000)


class Machine(MachineCreate):
    id: UUID


class WorkerShift(str, Enum):
    morning = "morning"
    evening = "evening"
    night = "night"


class WorkerCreate(BaseModel):
    name: str = Field(min_length=1, max_length=120)
    role: str = Field(min_length=1, max_length=120)
    shift: WorkerShift = WorkerShift.morning


class Worker(WorkerCreate):
    id: UUID


class FactorySnapshot(BaseModel):
    machines: list[Machine]
    workers: list[Worker]
