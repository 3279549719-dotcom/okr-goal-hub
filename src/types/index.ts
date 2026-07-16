export interface Task {
  id: string;
  name: string;
  remark: string;
  priority: "high" | "mid" | "low";
  tags: string[];
  finishRate: number;
  finished: boolean;
  startTime: string;
  endTime: string;
}

export interface NormalGoal {
  id: string;
  title: string;
  type: "long" | "short";
  startTime: string;
  endTime: string;
  tasks: Task[];
  createAt: number;
}

export interface KeyResult {
  id: string;
  content: string;
  targetValue: number;
  currentValue: number;
}

export interface OKRObjective {
  id: string;
  title: string;
  krList: KeyResult[];
  createAt: number;
}

export interface ExportData {
  normalGoals: NormalGoal[];
  okrObjectives: OKRObjective[];
  version: number;
  exportAt: number;
}

export type TabKey = "dashboard" | "goals" | "okr" | "report" | "settings";
