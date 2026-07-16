import type { NormalGoal, OKRObjective, ExportData } from "../types";

const STORAGE_KEYS = {
  NORMAL_GOALS: "okr_normal_goals",
  OKR_OBJECTIVES: "okr_objectives",
} as const;

export const storage = {
  getNormalGoals(): NormalGoal[] {
    try {
      const raw = localStorage.getItem(STORAGE_KEYS.NORMAL_GOALS);
      return raw ? JSON.parse(raw) : [];
    } catch { return []; }
  },
  setNormalGoals(goals: NormalGoal[]): void {
    localStorage.setItem(STORAGE_KEYS.NORMAL_GOALS, JSON.stringify(goals));
  },
  getOKRObjectives(): OKRObjective[] {
    try {
      const raw = localStorage.getItem(STORAGE_KEYS.OKR_OBJECTIVES);
      return raw ? JSON.parse(raw) : [];
    } catch { return []; }
  },
  setOKRObjectives(objectives: OKRObjective[]): void {
    localStorage.setItem(STORAGE_KEYS.OKR_OBJECTIVES, JSON.stringify(objectives));
  },
  exportAll(normalGoals: NormalGoal[], okrObjectives: OKRObjective[]): ExportData {
    return { normalGoals, okrObjectives, version: 1, exportAt: Date.now() };
  },
  importAll(data: ExportData) {
    return { normalGoals: data.normalGoals || [], okrObjectives: data.okrObjectives || [] };
  },
  clearAll(): void {
    localStorage.removeItem(STORAGE_KEYS.NORMAL_GOALS);
    localStorage.removeItem(STORAGE_KEYS.OKR_OBJECTIVES);
  },
};
