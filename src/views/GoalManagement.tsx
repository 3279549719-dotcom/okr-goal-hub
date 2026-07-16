import { useState } from "react";
import { useStore } from "../store/useStore";
import type { NormalGoal, Task } from "../types";
import { generateId, formatDate, isExpired, PRIORITY_LABEL, PRIORITY_COLOR, calcTaskFinishRate } from "../utils/helpers";
import ConfirmModal from "../components/ConfirmModal";
import ProgressBar from "../components/ProgressBar";
import EmptyState from "../components/EmptyState";

function GoalFormModal({ open, editGoal, onClose }: {
  open: boolean; editGoal: NormalGoal | null; onClose: () => void;
}) {
  const { addNormalGoal, updateNormalGoal } = useStore();
  const [title, setTitle] = useState(editGoal?.title ?? "");
  const [goalType, setGoalType] = useState<"long" | "short">(editGoal?.type ?? "short");
  const [startTime, setStartTime] = useState(editGoal?.startTime ?? "");
  const [endTime, setEndTime] = useState(editGoal?.endTime ?? "");
  const [error, setError] = useState("");
  if (!open) return null;

  const handleSubmit = () => {
    if (!title.trim()) { setError("请输入目标名称"); return; }
    if (!startTime || !endTime) { setError("请选择起止日期"); return; }
    if (startTime > endTime) { setError("开始日期不能晚于结束日期"); return; }
    if (editGoal) {
      updateNormalGoal(editGoal.id, { title: title.trim(), type: goalType, startTime, endTime });
    } else {
      addNormalGoal({ id: generateId(), title: title.trim(), type: goalType, startTime, endTime, tasks: [], createAt: Date.now() });
    }
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center">
      <div className="absolute inset-0 bg-black/40" onClick={onClose} />
      <div className="relative bg-white rounded-xl shadow-2xl w-full max-w-lg mx-4 p-6">
        <h3 className="text-lg font-semibold text-gray-900 mb-4">{editGoal ? "编辑目标" : "新建目标"}</h3>
        <div className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">目标名称 *</label>
            <input type="text" value={title} onChange={(e) => { setTitle(e.target.value); setError(""); }}
              placeholder="输入目标名称"
              className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent" />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">目标类型</label>
            <div className="flex gap-3">
              <button onClick={() => setGoalType("short")}
                className={`px-4 py-2 text-sm rounded-lg border transition-colors ${goalType === "short" ? "border-blue-500 bg-blue-50 text-blue-600" : "border-gray-300 text-gray-600 hover:bg-gray-50"}`}>短期目标</button>
              <button onClick={() => setGoalType("long")}
                className={`px-4 py-2 text-sm rounded-lg border transition-colors ${goalType === "long" ? "border-blue-500 bg-blue-50 text-blue-600" : "border-gray-300 text-gray-600 hover:bg-gray-50"}`}>长期目标</button>
            </div>
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">开始日期 *</label>
              <input type="date" value={startTime} onChange={(e) => { setStartTime(e.target.value); setError(""); }}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent" />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">结束日期 *</label>
              <input type="date" value={endTime} onChange={(e) => { setEndTime(e.target.value); setError(""); }}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent" />
            </div>
          </div>
          {error && <p className="text-sm text-red-500">{error}</p>}
        </div>
        <div className="flex justify-end gap-3 mt-6">
          <button onClick={onClose} className="px-4 py-2 text-sm font-medium text-gray-700 bg-gray-100 rounded-lg hover:bg-gray-200">取消</button>
          <button onClick={handleSubmit} className="px-4 py-2 text-sm font-medium text-white bg-blue-500 rounded-lg hover:bg-blue-600">{editGoal ? "保存修改" : "创建目标"}</button>
        </div>
      </div>
    </div>
  );
}

function TaskFormModal({ open, goalId, editTask, onClose }: {
  open: boolean; goalId: string; editTask: Task | null; onClose: () => void;
}) {
  const { addTask, updateTask } = useStore();
  const [name, setName] = useState(editTask?.name ?? "");
  const [priority, setPriority] = useState<Task["priority"]>(editTask?.priority ?? "mid");
  const [tagsStr, setTagsStr] = useState(editTask?.tags.join(", ") ?? "");
  const [remark, setRemark] = useState(editTask?.remark ?? "");
  const [startTime, setStartTime] = useState(editTask?.startTime ?? "");
  const [endTime, setEndTime] = useState(editTask?.endTime ?? "");
  const [error, setError] = useState("");
  if (!open) return null;

  const handleSubmit = () => {
    if (!name.trim()) { setError("请输入任务名称"); return; }
    if (!startTime || !endTime) { setError("请选择起止日期"); return; }
    const tags = tagsStr.split(/[,，]/).map((t) => t.trim()).filter(Boolean);
    if (editTask) {
      updateTask(goalId, editTask.id, { name: name.trim(), priority, tags, remark, startTime, endTime });
    } else {
      addTask(goalId, { id: generateId(), name: name.trim(), remark, priority, tags, finishRate: 0, finished: false, startTime, endTime });
    }
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center">
      <div className="absolute inset-0 bg-black/40" onClick={onClose} />
      <div className="relative bg-white rounded-xl shadow-2xl w-full max-w-lg mx-4 p-6">
        <h3 className="text-lg font-semibold text-gray-900 mb-4">{editTask ? "编辑任务" : "新建任务"}</h3>
        <div className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">任务名称 *</label>
            <input type="text" value={name} onChange={(e) => { setName(e.target.value); setError(""); }}
              placeholder="输入任务名称"
              className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent" />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">优先级</label>
              <select value={priority} onChange={(e) => setPriority(e.target.value as Task["priority"])}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent">
                <option value="high">高优先级</option>
                <option value="mid">中优先级</option>
                <option value="low">低优先级</option>
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">标签（逗号分隔）</label>
              <input type="text" value={tagsStr} onChange={(e) => setTagsStr(e.target.value)} placeholder="标签1, 标签2"
                className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent" />
            </div>
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">开始日期 *</label>
              <input type="date" value={startTime} onChange={(e) => { setStartTime(e.target.value); setError(""); }}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent" />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">结束日期 *</label>
              <input type="date" value={endTime} onChange={(e) => { setEndTime(e.target.value); setError(""); }}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent" />
            </div>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">备注</label>
            <textarea value={remark} onChange={(e) => setRemark(e.target.value)} placeholder="任务备注信息" rows={2}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent resize-none" />
          </div>
          {error && <p className="text-sm text-red-500">{error}</p>}
        </div>
        <div className="flex justify-end gap-3 mt-6">
          <button onClick={onClose} className="px-4 py-2 text-sm font-medium text-gray-700 bg-gray-100 rounded-lg hover:bg-gray-200">取消</button>
          <button onClick={handleSubmit} className="px-4 py-2 text-sm font-medium text-white bg-blue-500 rounded-lg hover:bg-blue-600">{editTask ? "保存修改" : "创建任务"}</button>
        </div>
      </div>
    </div>
  );
}

function TaskCard({ task, goalId, onEdit, onDelete }: { task: Task; goalId: string; onEdit: () => void; onDelete: () => void }) {
  const { updateTask } = useStore();
  const expired = !task.finished && isExpired(task.endTime);
  return (
    <div className={`bg-white rounded-lg border p-4 ${expired ? "border-red-200" : "border-gray-200"}`}>
      <div className="flex items-start justify-between mb-2">
        <div className="flex items-center gap-3 flex-1 min-w-0">
          <input type="checkbox" checked={task.finished} onChange={(e) => updateTask(goalId, task.id, { finished: e.target.checked, finishRate: e.target.checked ? 100 : 0 })}
            className="w-4 h-4 rounded border-gray-300 text-blue-500 focus:ring-blue-500 shrink-0" />
          <span className={`text-sm font-medium truncate ${task.finished ? "line-through text-gray-400" : expired ? "text-red-600" : "text-gray-900"}`}>{task.name}</span>
          <span className={`text-xs px-2 py-0.5 rounded-full border ${PRIORITY_COLOR[task.priority]}`}>{PRIORITY_LABEL[task.priority]}</span>
        </div>
        <div className="flex gap-1 shrink-0 ml-2">
          <button onClick={onEdit} className="p-1 text-gray-400 hover:text-blue-500"><svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z"/></svg></button>
          <button onClick={onDelete} className="p-1 text-gray-400 hover:text-red-500"><svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"/></svg></button>
        </div>
      </div>
      {task.tags.length > 0 && (
        <div className="flex flex-wrap gap-1 mb-2 ml-7">{task.tags.map((tag) => <span key={tag} className="text-xs bg-gray-100 text-gray-600 px-2 py-0.5 rounded">{tag}</span>)}</div>
      )}
      <div className="ml-7"><ProgressBar value={task.finishRate} size="sm" /></div>
      <div className="ml-7 mt-1 flex items-center gap-4 text-xs text-gray-400">
        <span>{formatDate(task.startTime)} ~ {formatDate(task.endTime)}</span>
        {task.remark && <span className="truncate">备注：{task.remark}</span>}
      </div>
    </div>
  );
}

function GoalCard({ goal, onEdit, onDelete }: { goal: NormalGoal; onEdit: () => void; onDelete: () => void }) {
  const [showTasks, setShowTasks] = useState(false);
  const [showTaskForm, setShowTaskForm] = useState(false);
  const [editTask, setEditTask] = useState<Task | null>(null);
  const [deleteTaskId, setDeleteTaskId] = useState<string | null>(null);
  const { deleteTask } = useStore();
  const finishRate = calcTaskFinishRate(goal.tasks);
  const expired = goal.tasks.length > 0 ? !goal.tasks.every((t) => t.finished) && isExpired(goal.endTime) : isExpired(goal.endTime);

  return (
    <div className="bg-white rounded-xl border border-gray-200 overflow-hidden">
      <div className="p-4">
        <div className="flex items-start justify-between mb-2">
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-2 mb-1">
              <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${goal.type === "long" ? "bg-purple-50 text-purple-600 border border-purple-200" : "bg-blue-50 text-blue-600 border border-blue-200"}`}>{goal.type === "long" ? "长期" : "短期"}</span>
              <h3 className={`text-base font-semibold truncate ${expired ? "text-red-600" : "text-gray-900"}`}>{goal.title}</h3>
            </div>
            <p className="text-xs text-gray-400">{formatDate(goal.startTime)} ~ {formatDate(goal.endTime)}</p>
          </div>
          <div className="flex gap-1 shrink-0 ml-2">
            <button onClick={onEdit} className="p-1.5 text-gray-400 hover:text-blue-500 rounded hover:bg-blue-50"><svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z"/></svg></button>
            <button onClick={onDelete} className="p-1.5 text-gray-400 hover:text-red-500 rounded hover:bg-red-50"><svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"/></svg></button>
          </div>
        </div>
        <ProgressBar value={finishRate} />
      </div>
      <div className="border-t border-gray-100">
        <button onClick={() => setShowTasks(!showTasks)} className="w-full flex items-center justify-between px-4 py-2 text-sm text-gray-500 hover:bg-gray-50">
          <span>任务（{goal.tasks.length}）</span>
          <svg className={`w-4 h-4 transition-transform ${showTasks ? "rotate-180" : ""}`} fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7"/></svg>
        </button>
        {showTasks && (
          <div className="px-4 pb-4 space-y-2">
            <button onClick={() => { setEditTask(null); setShowTaskForm(true); }}
              className="w-full py-2 border-2 border-dashed border-gray-200 rounded-lg text-sm text-gray-400 hover:border-blue-300 hover:text-blue-500">+ 添加任务</button>
            {goal.tasks.length === 0 && <p className="text-xs text-gray-400 text-center py-2">暂无任务，点击上方添加</p>}
            {goal.tasks.map((task) => (
              <TaskCard key={task.id} task={task} goalId={goal.id}
                onEdit={() => { setEditTask(task); setShowTaskForm(true); }}
                onDelete={() => setDeleteTaskId(task.id)} />
            ))}
          </div>
        )}
      </div>
      <TaskFormModal open={showTaskForm} goalId={goal.id} editTask={editTask} onClose={() => { setShowTaskForm(false); setEditTask(null); }} />
      <ConfirmModal open={deleteTaskId !== null} title="删除任务" message="确定要删除这个任务吗？此操作不可恢复。" confirmText="删除" danger
        onConfirm={() => { if (deleteTaskId) deleteTask(goal.id, deleteTaskId); setDeleteTaskId(null); }}
        onCancel={() => setDeleteTaskId(null)} />
    </div>
  );
}

export default function GoalManagement() {
  const { normalGoals, deleteNormalGoal } = useStore();
  const [showGoalForm, setShowGoalForm] = useState(false);
  const [editGoal, setEditGoal] = useState<NormalGoal | null>(null);
  const [deleteGoalId, setDeleteGoalId] = useState<string | null>(null);

  return (
    <div className="p-6">
      <div className="flex items-center justify-between mb-6">
        <h2 className="text-xl font-bold text-gray-900">目标管理</h2>
        <button onClick={() => { setEditGoal(null); setShowGoalForm(true); }}
          className="px-4 py-2 text-sm font-medium text-white bg-blue-500 rounded-lg hover:bg-blue-600">+ 新建目标</button>
      </div>
      {normalGoals.length === 0 ? (
        <EmptyState icon="🎯" title="还没有创建目标" description="点击上方按钮创建你的第一个目标" />
      ) : (
        <div className="space-y-4">
          {normalGoals.map((goal) => (
            <GoalCard key={goal.id} goal={goal}
              onEdit={() => { setEditGoal(goal); setShowGoalForm(true); }}
              onDelete={() => setDeleteGoalId(goal.id)} />
          ))}
        </div>
      )}
      <GoalFormModal open={showGoalForm} editGoal={editGoal} onClose={() => { setShowGoalForm(false); setEditGoal(null); }} />
      <ConfirmModal open={deleteGoalId !== null} title="删除目标" message="确定要删除这个目标以及其下所有任务吗？此操作不可恢复。" confirmText="删除" danger
        onConfirm={() => { if (deleteGoalId) deleteNormalGoal(deleteGoalId); setDeleteGoalId(null); }}
        onCancel={() => setDeleteGoalId(null)} />
    </div>
  );
}
