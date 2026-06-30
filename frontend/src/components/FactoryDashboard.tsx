"use client";

import { FormEvent, useEffect, useMemo, useState } from "react";
import {
  createMachine,
  createWorker,
  deleteMachine,
  deleteWorker,
  getFactorySnapshot,
  updateMachine,
  updateWorker,
} from "@/lib/api";
import type { Machine, Worker } from "@/types/domain";

type MachineForm = Omit<Machine, "id">;
type WorkerForm = Omit<Worker, "id">;

const machineDefaults: MachineForm = {
  name: "",
  line: "Line A",
  status: "running",
  outputPerHour: 80,
};

const workerDefaults: WorkerForm = {
  name: "",
  role: "Machine Operator",
  shift: "morning",
};

export function FactoryDashboard() {
  const [machines, setMachines] = useState<Machine[]>([]);
  const [workers, setWorkers] = useState<Worker[]>([]);
  const [machineForm, setMachineForm] = useState(machineDefaults);
  const [workerForm, setWorkerForm] = useState(workerDefaults);
  const [editingMachineId, setEditingMachineId] = useState<string | null>(null);
  const [editingWorkerId, setEditingWorkerId] = useState<string | null>(null);
  const [machineEditForm, setMachineEditForm] = useState<Machine | null>(null);
  const [workerEditForm, setWorkerEditForm] = useState<Worker | null>(null);

  const runningMachines = machines.filter((machine) => machine.status === "running").length;
  const totalOutput = machines.reduce((sum, machine) => sum + machine.outputPerHour, 0);
  const workersByShift = useMemo(
    () =>
      workers.reduce<Record<string, number>>((counts, worker) => {
        counts[worker.shift] = (counts[worker.shift] ?? 0) + 1;
        return counts;
      }, {}),
    [workers],
  );

  useEffect(() => {
    let isMounted = true;

    getFactorySnapshot()
      .then((snapshot) => {
        if (isMounted) {
          setMachines(snapshot.machines);
          setWorkers(snapshot.workers);
        }
      })
      .catch(() => {
        setMachines([]);
        setWorkers([]);
      });

    return () => {
      isMounted = false;
    };
  }, []);

  async function onAddMachine(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    try {
      const savedMachine = await createMachine(machineForm);
      setMachines((current) => [...current, savedMachine]);
    } catch {
      return;
    }

    setMachineForm(machineDefaults);
  }

  async function onAddWorker(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    try {
      const savedWorker = await createWorker(workerForm);
      setWorkers((current) => [...current, savedWorker]);
    } catch {
      return;
    }

    setWorkerForm(workerDefaults);
  }

  function startMachineEdit(machine: Machine) {
    setEditingMachineId(machine.id);
    setMachineEditForm(machine);
  }

  function startWorkerEdit(worker: Worker) {
    setEditingWorkerId(worker.id);
    setWorkerEditForm(worker);
  }

  async function onSaveMachine() {
    if (!machineEditForm) {
      return;
    }

    const savedMachine = await updateMachine(machineEditForm);
    setMachines((current) => current.map((machine) => (machine.id === savedMachine.id ? savedMachine : machine)));
    setEditingMachineId(null);
    setMachineEditForm(null);
  }

  async function onSaveWorker() {
    if (!workerEditForm) {
      return;
    }

    const savedWorker = await updateWorker(workerEditForm);
    setWorkers((current) => current.map((worker) => (worker.id === savedWorker.id ? savedWorker : worker)));
    setEditingWorkerId(null);
    setWorkerEditForm(null);
  }

  async function onDeleteMachine(machineId: string) {
    await deleteMachine(machineId);
    setMachines((current) => current.filter((machine) => machine.id !== machineId));
  }

  async function onDeleteWorker(workerId: string) {
    await deleteWorker(workerId);
    setWorkers((current) => current.filter((worker) => worker.id !== workerId));
  }

  return (
    <div className="space-y-8">
      <section className="space-y-3">
        <p className="text-sm font-semibold uppercase tracking-[0.12em] text-[#61707f]">
          Factory operations
        </p>
        <h1 className="max-w-3xl text-4xl font-semibold tracking-tight">
          Manage machines and workers in one clean factory workspace.
        </h1>
      </section>

      <section className="grid gap-4 md:grid-cols-3">
        <Metric label="Machines" value={machines.length.toString()} detail={`${runningMachines} running`} />
        <Metric label="Workers" value={workers.length.toString()} detail={`${workersByShift.morning ?? 0} morning shift`} />
        <Metric label="Output/hour" value={totalOutput.toString()} detail="Estimated total capacity" />
      </section>

      <section className="grid gap-5 lg:grid-cols-2">
        <Panel title="Add machine">
          <form className="space-y-4" onSubmit={onAddMachine}>
            <Field label="Machine name">
              <input
                required
                value={machineForm.name}
                onChange={(event) => setMachineForm({ ...machineForm, name: event.target.value })}
                className="input"
                placeholder="Packaging Robot 03"
              />
            </Field>
            <Field label="Production line">
              <input
                required
                value={machineForm.line}
                onChange={(event) => setMachineForm({ ...machineForm, line: event.target.value })}
                className="input"
                placeholder="Line C"
              />
            </Field>
            <div className="grid gap-4 sm:grid-cols-2">
              <Field label="Status">
                <select
                  value={machineForm.status}
                  onChange={(event) => setMachineForm({ ...machineForm, status: event.target.value as Machine["status"] })}
                  className="input"
                >
                  <option value="running">Running</option>
                  <option value="maintenance">Maintenance</option>
                  <option value="offline">Offline</option>
                </select>
              </Field>
              <Field label="Output/hour">
                <input
                  required
                  type="number"
                  min="0"
                  value={machineForm.outputPerHour}
                  onChange={(event) => setMachineForm({ ...machineForm, outputPerHour: Number(event.target.value) })}
                  className="input"
                />
              </Field>
            </div>
            <button className="button" type="submit">Add machine</button>
          </form>
        </Panel>

        <Panel title="Add worker">
          <form className="space-y-4" onSubmit={onAddWorker}>
            <Field label="Worker name">
              <input
                required
                value={workerForm.name}
                onChange={(event) => setWorkerForm({ ...workerForm, name: event.target.value })}
                className="input"
                placeholder="Nour Ben Ali"
              />
            </Field>
            <Field label="Role">
              <input
                required
                value={workerForm.role}
                onChange={(event) => setWorkerForm({ ...workerForm, role: event.target.value })}
                className="input"
                placeholder="Quality Inspector"
              />
            </Field>
            <Field label="Shift">
              <select
                value={workerForm.shift}
                onChange={(event) => setWorkerForm({ ...workerForm, shift: event.target.value as Worker["shift"] })}
                className="input"
              >
                <option value="morning">Morning</option>
                <option value="evening">Evening</option>
                <option value="night">Night</option>
              </select>
            </Field>
            <button className="button" type="submit">Add worker</button>
          </form>
        </Panel>
      </section>

      <section className="grid gap-5 lg:grid-cols-2">
        <Panel title="Machines">
          <div className="divide-y divide-[#e7ebef]">
            {machines.map((machine) => (
              <div key={machine.id} className="py-4">
                {editingMachineId === machine.id && machineEditForm ? (
                  <div className="grid gap-3">
                    <input
                      required
                      value={machineEditForm.name}
                      onChange={(event) => setMachineEditForm({ ...machineEditForm, name: event.target.value })}
                      className="input"
                    />
                    <div className="grid gap-3 sm:grid-cols-3">
                      <input
                        required
                        value={machineEditForm.line}
                        onChange={(event) => setMachineEditForm({ ...machineEditForm, line: event.target.value })}
                        className="input"
                      />
                      <select
                        value={machineEditForm.status}
                        onChange={(event) => setMachineEditForm({ ...machineEditForm, status: event.target.value as Machine["status"] })}
                        className="input"
                      >
                        <option value="running">Running</option>
                        <option value="maintenance">Maintenance</option>
                        <option value="offline">Offline</option>
                      </select>
                      <input
                        required
                        type="number"
                        min="0"
                        value={machineEditForm.outputPerHour}
                        onChange={(event) => setMachineEditForm({ ...machineEditForm, outputPerHour: Number(event.target.value) })}
                        className="input"
                      />
                    </div>
                    <div className="flex flex-wrap gap-2">
                      <button className="button" type="button" onClick={onSaveMachine}>Save</button>
                      <button className="button-secondary" type="button" onClick={() => setEditingMachineId(null)}>Cancel</button>
                    </div>
                  </div>
                ) : (
                  <div className="grid gap-3 sm:grid-cols-[1fr_120px_90px_150px] sm:items-center">
                    <div>
                      <p className="font-medium">{machine.name}</p>
                      <p className="text-sm text-[#61707f]">{machine.line}</p>
                    </div>
                    <StatusBadge status={machine.status} />
                    <p className="text-sm text-[#465463]">{machine.outputPerHour}/hour</p>
                    <div className="flex flex-wrap gap-2 sm:justify-end">
                      <button className="button-secondary" type="button" onClick={() => startMachineEdit(machine)}>Edit</button>
                      <button className="button-danger" type="button" onClick={() => onDeleteMachine(machine.id)}>Delete</button>
                    </div>
                  </div>
                )}
              </div>
            ))}
          </div>
        </Panel>

        <Panel title="Workers">
          <div className="divide-y divide-[#e7ebef]">
            {workers.map((worker) => (
              <div key={worker.id} className="py-4">
                {editingWorkerId === worker.id && workerEditForm ? (
                  <div className="grid gap-3">
                    <input
                      required
                      value={workerEditForm.name}
                      onChange={(event) => setWorkerEditForm({ ...workerEditForm, name: event.target.value })}
                      className="input"
                    />
                    <div className="grid gap-3 sm:grid-cols-2">
                      <input
                        required
                        value={workerEditForm.role}
                        onChange={(event) => setWorkerEditForm({ ...workerEditForm, role: event.target.value })}
                        className="input"
                      />
                      <select
                        value={workerEditForm.shift}
                        onChange={(event) => setWorkerEditForm({ ...workerEditForm, shift: event.target.value as Worker["shift"] })}
                        className="input"
                      >
                        <option value="morning">Morning</option>
                        <option value="evening">Evening</option>
                        <option value="night">Night</option>
                      </select>
                    </div>
                    <div className="flex flex-wrap gap-2">
                      <button className="button" type="button" onClick={onSaveWorker}>Save</button>
                      <button className="button-secondary" type="button" onClick={() => setEditingWorkerId(null)}>Cancel</button>
                    </div>
                  </div>
                ) : (
                  <div className="grid gap-3 sm:grid-cols-[1fr_120px_150px] sm:items-center">
                    <div>
                      <p className="font-medium">{worker.name}</p>
                      <p className="text-sm text-[#61707f]">{worker.role}</p>
                    </div>
                    <p className="text-sm text-[#465463]">{worker.shift} shift</p>
                    <div className="flex flex-wrap gap-2 sm:justify-end">
                      <button className="button-secondary" type="button" onClick={() => startWorkerEdit(worker)}>Edit</button>
                      <button className="button-danger" type="button" onClick={() => onDeleteWorker(worker.id)}>Delete</button>
                    </div>
                  </div>
                )}
              </div>
            ))}
          </div>
        </Panel>
      </section>
    </div>
  );
}

function Metric({ label, value, detail }: { label: string; value: string; detail: string }) {
  return (
    <section className="rounded-lg border border-[#d8dee6] bg-white p-5 shadow-sm">
      <p className="text-sm font-medium text-[#61707f]">{label}</p>
      <p className="mt-3 text-3xl font-semibold">{value}</p>
      <p className="mt-2 text-sm text-[#61707f]">{detail}</p>
    </section>
  );
}

function Panel({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section className="rounded-lg border border-[#d8dee6] bg-white p-5 shadow-sm">
      <h2 className="text-lg font-semibold">{title}</h2>
      <div className="mt-4">{children}</div>
    </section>
  );
}

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <label className="block text-sm font-medium text-[#465463]">
      <span>{label}</span>
      <span className="mt-2 block">{children}</span>
    </label>
  );
}

function StatusBadge({ status }: { status: Machine["status"] }) {
  const classes = {
    running: "bg-[#e7f6ee] text-[#116b3b]",
    maintenance: "bg-[#fff2d7] text-[#835200]",
    offline: "bg-[#f4e8e8] text-[#9b2828]",
  };

  return (
    <span className={`w-fit rounded-full px-2.5 py-1 text-xs font-semibold ${classes[status]}`}>
      {status}
    </span>
  );
}
