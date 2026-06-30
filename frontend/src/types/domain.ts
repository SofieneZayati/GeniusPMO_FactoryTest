export type MachineStatus = "running" | "maintenance" | "offline";

export type Machine = {
  id: string;
  name: string;
  line: string;
  status: MachineStatus;
  outputPerHour: number;
};

export type WorkerShift = "morning" | "evening" | "night";

export type Worker = {
  id: string;
  name: string;
  role: string;
  shift: WorkerShift;
};

export type FactorySnapshot = {
  machines: Machine[];
  workers: Worker[];
};
