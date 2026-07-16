import { create } from "zustand";
import type { NormalGoal, Task, OKRObjective, KeyResult, TabKey } from "../types";
import { storage } from "../utils/storage";

interface AppState {
  normalGoals: NormalGoal[];
  okrObjectives: OKRObjective[];
  activeTab: TabKey;
  setActiveTab: (tab: TabKey) => void;
  addNormalGoal: (goal: NormalGoal) => void;
  updateNormalGoal: (id: string, data: Partial<NormalGoal>) => void;
  deleteNormalGoal: (id: string) => void;
  addTask: (goalId: string, task: Task) => void;
  updateTask: (goalId: string, taskId: string, data: Partial<Task>) => void;
  deleteTask: (goalId: string, taskId: string) => void;
  addOKR: (okr: OKRObjective) => void;
  updateOKR: (id: string, data: Partial<OKRObjective>) => void;
  deleteOKR: (id: string) => void;
  updateKR: (okrId: string, krId: string, data: Partial<KeyResult>) => void;
  importData: (data: { normalGoals: NormalGoal[]; okrObjectives: OKRObjective[] }) => void;
  clearAll: () => void;
}

export const useStore = create<AppState>((set) => ({
  normalGoals: storage.getNormalGoals(),
  okrObjectives: storage.getOKRObjectives(),
  activeTab: "dashboard",

  setActiveTab: (tab) => set({ activeTab: tab }),

  addNormalGoal: (goal) => set((state) => {
    const updated = [...state.normalGoals, goal];
    storage.setNormalGoals(updated);
    return { normalGoals: updated };
  }),

  updateNormalGoal: (id, data) => set((state) => {
    const updated = state.normalGoals.map((g) => g.id === id ? { ...g, ...data } : g);
    storage.setNormalGoals(updated);
    return { normalGoals: updated };
  }),

  deleteNormalGoal: (id) => set((state) => {
    const updated = state.normalGoals.filter((g) => g.id !== id);
    storage.setNormalGoals(updated);
    return { normalGoals: updated };
  }),

  addTask: (goalId, task) => set((state) => {
    const updated = state.normalGoals.map((g) =>
      g.id !== goalId ? g : { ...g, tasks: [...g.tasks, task] }
    );
    storage.setNormalGoals(updated);
    return { normalGoals: updated };
  }),

  updateTask: (goalId, taskId, data) => set((state) => {
    const updated = state.normalGoals.map((g) =>
      g.id !== goalId ? g : { ...g, tasks: g.tasks.map((t) => t.id === taskId ? { ...t, ...data } : t) }
    );
    storage.setNormalGoals(updated);
    return { normalGoals: updated };
  }),

  deleteTask: (goalId, taskId) => set((state) => {
    const updated = state.normalGoals.map((g) =>
      g.id !== goalId ? g : { ...g, tasks: g.tasks.filter((t) => t.id !== taskId) }
    );
    storage.setNormalGoals(updated);
    return { normalGoals: updated };
  }),

  addOKR: (okr) => set((state) => {
    const updated = [...state.okrObjectives, okr];
    storage.setOKRObjectives(updated);
    return { okrObjectives: updated };
  }),

  updateOKR: (id, data) => set((state) => {
    const updated = state.okrObjectives.map((o) => o.id === id ? { ...o, ...data } : o);
    storage.setOKRObjectives(updated);
    return { okrObjectives: updated };
  }),

  deleteOKR: (id) => set((state) => {
    const updated = state.okrObjectives.filter((o) => o.id !== id);
    storage.setOKRObjectives(updated);
    return { okrObjectives: updated };
  }),

  updateKR: (okrId, krId, data) => set((state) => {
    const updated = state.okrObjectives.map((o) =>
      o.id !== okrId ? o : { ...o, krList: o.krList.map((kr) => kr.id === krId ? { ...kr, ...data } : kr) }
    );
    storage.setOKRObjectives(updated);
    return { okrObjectives: updated };
  }),

  importData: (data) => set(() => {
    storage.setNormalGoals(data.normalGoals);
    storage.setOKRObjectives(data.okrObjectives);
    return { normalGoals: data.normalGoals, okrObjectives: data.okrObjectives };
  }),

  clearAll: () => set(() => {
    storage.clearAll();
    return { normalGoals: [], okrObjectives: [] };
  }),
}));
