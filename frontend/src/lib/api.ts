import type { FactorySnapshot, Machine, Worker } from "@/types/domain";

const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL ?? "http://127.0.0.1:8000";

export async function getFactorySnapshot() {
  const response = await fetch(`${API_BASE_URL}/factory`);

  if (!response.ok) {
    throw new Error("Could not load factory data.");
  }

  return response.json() as Promise<FactorySnapshot>;
}

export async function createMachine(machine: Omit<Machine, "id">) {
  const response = await fetch(`${API_BASE_URL}/machines`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(machine),
  });

  if (!response.ok) {
    throw new Error("Could not create machine.");
  }

  return response.json() as Promise<Machine>;
}

export async function updateMachine(machine: Machine) {
  const response = await fetch(`${API_BASE_URL}/machines/${machine.id}`, {
    method: "PUT",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      name: machine.name,
      line: machine.line,
      status: machine.status,
      outputPerHour: machine.outputPerHour,
    }),
  });

  if (!response.ok) {
    throw new Error("Could not update machine.");
  }

  return response.json() as Promise<Machine>;
}

export async function deleteMachine(machineId: string) {
  const response = await fetch(`${API_BASE_URL}/machines/${machineId}`, {
    method: "DELETE",
  });

  if (!response.ok) {
    throw new Error("Could not delete machine.");
  }
}

export async function createWorker(worker: Omit<Worker, "id">) {
  const response = await fetch(`${API_BASE_URL}/workers`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(worker),
  });

  if (!response.ok) {
    throw new Error("Could not create worker.");
  }

  return response.json() as Promise<Worker>;
}

export async function updateWorker(worker: Worker) {
  const response = await fetch(`${API_BASE_URL}/workers/${worker.id}`, {
    method: "PUT",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      name: worker.name,
      role: worker.role,
      shift: worker.shift,
    }),
  });

  if (!response.ok) {
    throw new Error("Could not update worker.");
  }

  return response.json() as Promise<Worker>;
}

export async function deleteWorker(workerId: string) {
  const response = await fetch(`${API_BASE_URL}/workers/${workerId}`, {
    method: "DELETE",
  });

  if (!response.ok) {
    throw new Error("Could not delete worker.");
  }
}
