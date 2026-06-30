from app.schemas import (
    FactorySnapshot,
    Machine,
    MachineCreate,
    Worker,
    WorkerCreate,
)


class FactoryStore:
    def __init__(self) -> None:
        self.machines: list[Machine] = []
        self.workers: list[Worker] = []

    def snapshot(self) -> FactorySnapshot:
        return FactorySnapshot(machines=self.machines, workers=self.workers)

    def add_machine(self, payload: MachineCreate) -> Machine:
        from uuid import uuid4

        machine = Machine(id=uuid4(), **payload.model_dump())
        self.machines.append(machine)
        return machine

    def update_machine(self, machine_id: str, payload: MachineCreate) -> Machine | None:
        for index, machine in enumerate(self.machines):
            if str(machine.id) == machine_id:
                updated_machine = Machine(id=machine.id, **payload.model_dump())
                self.machines[index] = updated_machine
                return updated_machine

        return None

    def delete_machine(self, machine_id: str) -> bool:
        original_count = len(self.machines)
        self.machines = [machine for machine in self.machines if str(machine.id) != machine_id]
        return len(self.machines) != original_count

    def add_worker(self, payload: WorkerCreate) -> Worker:
        from uuid import uuid4

        worker = Worker(id=uuid4(), **payload.model_dump())
        self.workers.append(worker)
        return worker

    def update_worker(self, worker_id: str, payload: WorkerCreate) -> Worker | None:
        for index, worker in enumerate(self.workers):
            if str(worker.id) == worker_id:
                updated_worker = Worker(id=worker.id, **payload.model_dump())
                self.workers[index] = updated_worker
                return updated_worker

        return None

    def delete_worker(self, worker_id: str) -> bool:
        original_count = len(self.workers)
        self.workers = [worker for worker in self.workers if str(worker.id) != worker_id]
        return len(self.workers) != original_count


store = FactoryStore()
