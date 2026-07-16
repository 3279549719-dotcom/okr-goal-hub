import { format, isBefore, parseISO, differenceInDays } from "date-fns";

export function generateId(): string {
  return `${Date.now()}_${Math.random().toString(36).slice(2, 9)}`;
}

export function formatDate(dateStr: string): string {
  try { return format(parseISO(dateStr), "yyyy-MM-dd"); }
  catch { return dateStr; }
}

export function isExpired(dateStr: string): boolean {
  try { return isBefore(parseISO(dateStr), new Date()); }
  catch { return false; }
}

export function calcTaskFinishRate(tasks: { finished: boolean }[]): number {
  if (tasks.length === 0) return 0;
  return Math.round((tasks.filter((t) => t.finished).length / tasks.length) * 100);
}

export const PRIORITY_LABEL: Record<string, string> = {
  high: "高", mid: "中", low: "低",
};

export const PRIORITY_COLOR: Record<string, string> = {
  high: "text-red-600 bg-red-50 border-red-200",
  mid: "text-yellow-600 bg-yellow-50 border-yellow-200",
  low: "text-green-600 bg-green-50 border-green-200",
};
