import { useMemo } from "react";
import { useStore } from "../store/useStore";
import { calcTaskFinishRate, isExpired, formatDate } from "../utils/helpers";
import ProgressBar from "../components/ProgressBar";
import EmptyState from "../components/EmptyState";

export default function Dashboard() {
  const { normalGoals, okrObjectives, setActiveTab } = useStore();

  const stats = useMemo(() => {
    const allTasks = normalGoals.flatMap((g) => g.tasks);
    const totalFinishRate = calcTaskFinishRate(allTasks);
    const completedGoals = normalGoals.filter((g) => g.tasks.length > 0 && g.tasks.every((t) => t.finished)).length;
    const inProgressGoals = normalGoals.filter((g) => g.tasks.length === 0 || !g.tasks.every((t) => t.finished)).length;
    const now = new Date();
    const dueSoonGoals = normalGoals.filter((g) => {
      if (g.tasks.length > 0 && g.tasks.every((t) => t.finished)) return false;
      try {
        const end = new Date(g.endTime);
        const diff = (end.getTime() - now.getTime()) / (1000 * 60 * 60 * 24);
        return diff >= 0 && diff <= 7;
      } catch { return false; }
    });
    const overdueGoals = normalGoals.filter((g) => {
      if (g.tasks.length > 0 && g.tasks.every((t) => t.finished)) return false;
      return isExpired(g.endTime);
    });
    return { totalGoals: normalGoals.length, completedGoals, inProgressGoals, totalFinishRate, dueSoonGoals, overdueGoals, okrCount: okrObjectives.length, allTasks };
  }, [normalGoals, okrObjectives]);

  if (normalGoals.length === 0 && okrObjectives.length === 0) {
    return (
      <div className="p-6">
        <h2 className="text-xl font-bold text-gray-900 mb-6">仪表盘首页</h2>
        <EmptyState icon="🎯" title="还没有创建任何目标" description="从目标管理或 OKR 管理开始创建你的第一个目标吧"
          action={
            <div className="flex gap-3 justify-center">
              <button onClick={() => setActiveTab("goals")}
                className="px-4 py-2 text-sm font-medium text-white bg-blue-500 rounded-lg hover:bg-blue-600">创建普通目标</button>
              <button onClick={() => setActiveTab("okr")}
                className="px-4 py-2 text-sm font-medium text-blue-600 bg-blue-50 rounded-lg hover:bg-blue-100">创建 OKR</button>
            </div>
          } />
      </div>
    );
  }

  return (
    <div className="p-6">
      <h2 className="text-xl font-bold text-gray-900 mb-6">仪表盘首页</h2>
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
        <div className="bg-white rounded-xl border border-gray-200 p-5">
          <p className="text-sm text-gray-500 mb-1">全部目标完成率</p>
          <p className="text-3xl font-bold text-blue-600">{stats.totalFinishRate}%</p>
          <ProgressBar value={stats.totalFinishRate} size="sm" />
        </div>
        <div className="bg-white rounded-xl border border-gray-200 p-5">
          <p className="text-sm text-gray-500 mb-1">进行中目标</p>
          <p className="text-3xl font-bold text-yellow-500">{stats.inProgressGoals}</p>
          <p className="text-xs text-gray-400 mt-1">共 {stats.totalGoals} 个普通目标</p>
        </div>
        <div className="bg-white rounded-xl border border-gray-200 p-5">
          <p className="text-sm text-gray-500 mb-1">已完成目标</p>
          <p className="text-3xl font-bold text-green-500">{stats.completedGoals}</p>
          <p className="text-xs text-gray-400 mt-1">{stats.okrCount > 0 ? `+ ${stats.okrCount} 个 OKR` : ""}</p>
        </div>
        <div className="bg-white rounded-xl border border-gray-200 p-5">
          <p className="text-sm text-gray-500 mb-1">总任务数</p>
          <p className="text-3xl font-bold text-purple-500">{stats.allTasks.length}</p>
          <p className="text-xs text-gray-400 mt-1">已完成 {stats.allTasks.filter((t) => t.finished).length} 项</p>
        </div>
      </div>

      <div className="mb-6">
        <h3 className="text-base font-semibold text-gray-800 mb-3">即将截止目标</h3>
        {stats.dueSoonGoals.length === 0 ? (
          <p className="text-sm text-gray-500">暂无即将截止的目标 🎉</p>
        ) : (
          <div className="space-y-2">
            {stats.dueSoonGoals.map((goal) => (
              <div key={goal.id} className="bg-white rounded-lg border border-orange-200 p-4 flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-gray-900">{goal.title}</p>
                  <p className="text-xs text-red-500">截止日期：{formatDate(goal.endTime)}</p>
                </div>
                <ProgressBar value={calcTaskFinishRate(goal.tasks)} size="sm" />
              </div>
            ))}
          </div>
        )}
      </div>

      {stats.overdueGoals.length > 0 && (
        <div>
          <h3 className="text-base font-semibold text-gray-800 mb-3">已过期目标</h3>
          <div className="space-y-2">
            {stats.overdueGoals.map((goal) => (
              <div key={goal.id} className="bg-white rounded-lg border border-red-200 p-4 flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-gray-900">{goal.title}</p>
                  <p className="text-xs text-red-500">已截止：{formatDate(goal.endTime)}</p>
                </div>
                <span className="text-xs text-red-500 bg-red-50 px-2 py-1 rounded">已过期</span>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
