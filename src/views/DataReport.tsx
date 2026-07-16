import { useMemo } from "react";
import { PieChart, Pie, Cell, Tooltip, ResponsiveContainer, BarChart, Bar, XAxis, YAxis, CartesianGrid } from "recharts";
import { useStore } from "../store/useStore";
import { calcTaskFinishRate } from "../utils/helpers";
import EmptyState from "../components/EmptyState";

const COLORS = ["#3B82F6", "#10B981", "#F59E0B", "#EF4444", "#8B5CF6"];

export default function DataReport() {
  const { normalGoals, okrObjectives } = useStore();
  const hasData = normalGoals.length > 0 || okrObjectives.length > 0;

  const pieData = useMemo(() => {
    if (normalGoals.length === 0) return [];
    const completed = normalGoals.filter((g) => g.tasks.length > 0 && g.tasks.every((t) => t.finished)).length;
    const inProgress = normalGoals.length - completed;
    return [{ name: "已完成", value: completed }, { name: "进行中", value: inProgress }].filter((d) => d.value > 0);
  }, [normalGoals]);

  const barData = useMemo(() => {
    return normalGoals.map((g) => ({ name: g.title.length > 8 ? g.title.slice(0, 8) + "…" : g.title, 完成率: calcTaskFinishRate(g.tasks) }));
  }, [normalGoals]);

  const stats = useMemo(() => {
    const allTasks = normalGoals.flatMap((g) => g.tasks);
    const completedTasks = allTasks.filter((t) => t.finished).length;
    const totalFinishRate = calcTaskFinishRate(allTasks);
    const okrProgress = okrObjectives.length > 0
      ? Math.round(okrObjectives.reduce((sum, okr) => {
          const avg = okr.krList.length > 0
            ? okr.krList.reduce((s, kr) => s + (kr.targetValue > 0 ? (kr.currentValue / kr.targetValue) * 100 : 0), 0) / okr.krList.length
            : 0;
          return sum + avg;
        }, 0) / okrObjectives.length)
      : 0;
    return { totalGoals: normalGoals.length, totalTasks: allTasks.length, completedTasks, totalFinishRate, okrCount: okrObjectives.length, okrProgress };
  }, [normalGoals, okrObjectives]);

  if (!hasData) {
    return <div className="p-6"><h2 className="text-xl font-bold text-gray-900 mb-6">数据报表</h2><EmptyState icon="📉" title="暂无数据" description="创建目标和任务后，这里将展示统计图表" /></div>;
  }

  return (
    <div className="p-6">
      <h2 className="text-xl font-bold text-gray-900 mb-6">数据报表</h2>
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 mb-8">
        <div className="bg-white rounded-xl border border-gray-200 p-4"><p className="text-xs text-gray-500">普通目标总数</p><p className="text-2xl font-bold text-gray-900">{stats.totalGoals}</p></div>
        <div className="bg-white rounded-xl border border-gray-200 p-4"><p className="text-xs text-gray-500">任务总数</p><p className="text-2xl font-bold text-gray-900">{stats.totalTasks}</p></div>
        <div className="bg-white rounded-xl border border-gray-200 p-4"><p className="text-xs text-gray-500">已完成任务</p><p className="text-2xl font-bold text-green-500">{stats.completedTasks}</p></div>
        <div className="bg-white rounded-xl border border-gray-200 p-4"><p className="text-xs text-gray-500">总体完成率</p><p className="text-2xl font-bold text-blue-500">{stats.totalFinishRate}%</p></div>
        {stats.okrCount > 0 && <div className="bg-white rounded-xl border border-gray-200 p-4"><p className="text-xs text-gray-500">OKR 目标数</p><p className="text-2xl font-bold text-indigo-500">{stats.okrCount}</p></div>}
        {stats.okrCount > 0 && <div className="bg-white rounded-xl border border-gray-200 p-4"><p className="text-xs text-gray-500">OKR 平均进度</p><p className="text-2xl font-bold text-indigo-500">{stats.okrProgress}%</p></div>}
      </div>
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {pieData.length > 0 && (
          <div className="bg-white rounded-xl border border-gray-200 p-5">
            <h3 className="text-sm font-semibold text-gray-800 mb-4">目标完成状态</h3>
            <ResponsiveContainer width="100%" height={280}>
              <PieChart>
                <Pie data={pieData} cx="50%" cy="50%" innerRadius={60} outerRadius={100} paddingAngle={3} dataKey="value"
                  label={({ name, value }) => `${name}: ${value}`}>
                  {pieData.map((_, index) => <Cell key={index} fill={COLORS[index % COLORS.length]} />)}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
          </div>
        )}
        {barData.length > 0 && (
          <div className="bg-white rounded-xl border border-gray-200 p-5">
            <h3 className="text-sm font-semibold text-gray-800 mb-4">目标完成率</h3>
            <ResponsiveContainer width="100%" height={280}>
              <BarChart data={barData} margin={{ top: 5, right: 20, left: 0, bottom: 5 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
                <XAxis dataKey="name" tick={{ fontSize: 11 }} />
                <YAxis domain={[0, 100]} tick={{ fontSize: 11 }} />
                <Tooltip formatter={(value: number) => `${value}%`} />
                <Bar dataKey="完成率" fill="#3B82F6" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        )}
      </div>
    </div>
  );
}
