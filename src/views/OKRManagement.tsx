import { useState } from "react";
import { useStore } from "../store/useStore";
import type { OKRObjective, KeyResult } from "../types";
import { generateId } from "../utils/helpers";
import ConfirmModal from "../components/ConfirmModal";
import ProgressBar from "../components/ProgressBar";
import EmptyState from "../components/EmptyState";

function OKRFormModal({ open, editOKR, onClose }: {
  open: boolean; editOKR: OKRObjective | null; onClose: () => void;
}) {
  const { addOKR, updateOKR } = useStore();
  const [title, setTitle] = useState(editOKR?.title ?? "");
  const [krList, setKrList] = useState<{ content: string; targetValue: number; currentValue: number }[]>(
    editOKR?.krList.map((kr) => ({ content: kr.content, targetValue: kr.targetValue, currentValue: kr.currentValue }))
    ?? [{ content: "", targetValue: 100, currentValue: 0 }]
  );
  const [error, setError] = useState("");
  if (!open) return null;

  const handleSubmit = () => {
    if (!title.trim()) { setError("请输入目标名称"); return; }
    for (let i = 0; i < krList.length; i++) {
      if (!krList[i].content.trim()) { setError(`请填写第 ${i + 1} 个 KR 的内容`); return; }
    }
    const newKrList = krList.map((kr, idx) => ({
      id: editOKR ? (editOKR.krList[idx]?.id ?? generateId()) : generateId(),
      content: kr.content.trim(),
      targetValue: Number(kr.targetValue),
      currentValue: Number(kr.currentValue),
    }));
    if (editOKR) {
      updateOKR(editOKR.id, { title: title.trim(), krList: newKrList });
    } else {
      addOKR({ id: generateId(), title: title.trim(), krList: newKrList, createAt: Date.now() });
    }
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center">
      <div className="absolute inset-0 bg-black/40" onClick={onClose} />
      <div className="relative bg-white rounded-xl shadow-2xl w-full max-w-xl mx-4 p-6 max-h-[90vh] overflow-y-auto">
        <h3 className="text-lg font-semibold text-gray-900 mb-4">{editOKR ? "编辑 OKR" : "新建 OKR"}</h3>
        <div className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">核心目标（O）*</label>
            <input type="text" value={title} onChange={(e) => { setTitle(e.target.value); setError(""); }}
              placeholder="例如：提升个人编程能力"
              className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent" />
          </div>
          <div>
            <div className="flex items-center justify-between mb-2">
              <label className="text-sm font-medium text-gray-700">关键结果（KR）</label>
              <button onClick={() => setKrList([...krList, { content: "", targetValue: 100, currentValue: 0 }])}
                className="text-xs text-blue-500 hover:text-blue-600 font-medium">+ 添加 KR</button>
            </div>
            <div className="space-y-3">
              {krList.map((kr, index) => (
                <div key={index} className="bg-gray-50 rounded-lg p-3 border border-gray-200">
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-xs font-medium text-gray-500">KR {index + 1}</span>
                    {krList.length > 1 && <button onClick={() => setKrList(krList.filter((_, i) => i !== index))}
                      className="text-xs text-red-400 hover:text-red-500">删除</button>}
                  </div>
                  <input type="text" value={kr.content} onChange={(e) => {
                    const updated = [...krList]; updated[index] = { ...updated[index], content: e.target.value }; setKrList(updated);
                  }} placeholder="例如：完成 3 个开源项目贡献"
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent mb-2" />
                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="block text-xs text-gray-500 mb-1">目标值</label>
                      <input type="number" min={0} value={kr.targetValue} onChange={(e) => {
                        const updated = [...krList]; updated[index] = { ...updated[index], targetValue: Number(e.target.value) }; setKrList(updated);
                      }}
                        className="w-full px-3 py-1.5 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent" />
                    </div>
                    <div>
                      <label className="block text-xs text-gray-500 mb-1">当前值</label>
                      <input type="number" min={0} value={kr.currentValue} onChange={(e) => {
                        const updated = [...krList]; updated[index] = { ...updated[index], currentValue: Number(e.target.value) }; setKrList(updated);
                      }}
                        className="w-full px-3 py-1.5 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent" />
                    </div>
                  </div>
                  {kr.targetValue > 0 && <div className="mt-2"><ProgressBar value={Math.round((kr.currentValue / kr.targetValue) * 100)} size="sm" /></div>}
                </div>
              ))}
            </div>
          </div>
          {error && <p className="text-sm text-red-500">{error}</p>}
        </div>
        <div className="flex justify-end gap-3 mt-6">
          <button onClick={onClose} className="px-4 py-2 text-sm font-medium text-gray-700 bg-gray-100 rounded-lg hover:bg-gray-200">取消</button>
          <button onClick={handleSubmit} className="px-4 py-2 text-sm font-medium text-white bg-blue-500 rounded-lg hover:bg-blue-600">{editOKR ? "保存修改" : "创建 OKR"}</button>
        </div>
      </div>
    </div>
  );
}

function KREditRow({ kr, okrId, onDelete }: { kr: KeyResult; okrId: string; onDelete: () => void }) {
  const { updateKR } = useStore();
  const progress = kr.targetValue > 0 ? Math.round((kr.currentValue / kr.targetValue) * 100) : 0;
  return (
    <div className="bg-white rounded-lg border border-gray-200 p-4">
      <div className="flex items-start justify-between mb-2">
        <p className="text-sm font-medium text-gray-900 flex-1">{kr.content}</p>
        <button onClick={onDelete} className="p-1 text-gray-400 hover:text-red-500 shrink-0 ml-2"><svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"/></svg></button>
      </div>
      <div className="grid grid-cols-2 gap-3 mb-2">
        <div>
          <label className="block text-xs text-gray-500 mb-1">目标值</label>
          <input type="number" min={0} value={kr.targetValue} onChange={(e) => updateKR(okrId, kr.id, { targetValue: Number(e.target.value) })}
            className="w-full px-3 py-1.5 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent" />
        </div>
        <div>
          <label className="block text-xs text-gray-500 mb-1">当前值</label>
          <input type="number" min={0} value={kr.currentValue} onChange={(e) => updateKR(okrId, kr.id, { currentValue: Number(e.target.value) })}
            className="w-full px-3 py-1.5 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent" />
        </div>
      </div>
      <ProgressBar value={progress} size="sm" />
      <p className="text-xs text-gray-400 mt-1">{kr.currentValue} / {kr.targetValue}（{progress}%）</p>
    </div>
  );
}

export default function OKRManagement() {
  const { okrObjectives, deleteOKR } = useStore();
  const [showForm, setShowForm] = useState(false);
  const [editOKR, setEditOKR] = useState<OKRObjective | null>(null);
  const [deleteOKRId, setDeleteOKRId] = useState<string | null>(null);

  return (
    <div className="p-6">
      <div className="flex items-center justify-between mb-6">
        <h2 className="text-xl font-bold text-gray-900">OKR 管理</h2>
        <button onClick={() => { setEditOKR(null); setShowForm(true); }}
          className="px-4 py-2 text-sm font-medium text-white bg-blue-500 rounded-lg hover:bg-blue-600">+ 新建 OKR</button>
      </div>
      {okrObjectives.length === 0 ? (
        <EmptyState icon="📈" title="还没有创建 OKR" description="点击上方按钮创建你的第一个 OKR 目标" />
      ) : (
        <div className="space-y-6">
          {okrObjectives.map((okr) => {
            const totalProgress = okr.krList.length > 0
              ? Math.round(okr.krList.reduce((sum, kr) => sum + (kr.targetValue > 0 ? (kr.currentValue / kr.targetValue) * 100 : 0), 0) / okr.krList.length)
              : 0;
            return (
              <div key={okr.id} className="bg-white rounded-xl border border-gray-200 p-5">
                <div className="flex items-start justify-between mb-3">
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 mb-1">
                      <span className="text-xs px-2 py-0.5 rounded-full bg-indigo-50 text-indigo-600 border border-indigo-200 font-medium">OKR</span>
                      <h3 className="text-base font-semibold text-gray-900 truncate">{okr.title}</h3>
                    </div>
                    <ProgressBar value={totalProgress} />
                  </div>
                  <div className="flex gap-1 shrink-0 ml-3">
                    <button onClick={() => { setEditOKR(okr); setShowForm(true); }}
                      className="p-1.5 text-gray-400 hover:text-blue-500 rounded hover:bg-blue-50"><svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z"/></svg></button>
                    <button onClick={() => setDeleteOKRId(okr.id)}
                      className="p-1.5 text-gray-400 hover:text-red-500 rounded hover:bg-red-50"><svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"/></svg></button>
                  </div>
                </div>
                <div className="space-y-3">
                  {okr.krList.map((kr) => (
                    <KREditRow key={kr.id} kr={kr} okrId={okr.id}
                      onDelete={() => { const updated = okr.krList.filter((k) => k.id !== kr.id);
                        useStore.getState().updateOKR(okr.id, { krList: updated }); }} />
                  ))}
                </div>
              </div>
            );
          })}
        </div>
      )}
      <OKRFormModal open={showForm} editOKR={editOKR} onClose={() => { setShowForm(false); setEditOKR(null); }} />
      <ConfirmModal open={deleteOKRId !== null} title="删除 OKR" message="确定要删除这个 OKR 目标以及其下的所有 KR 吗？此操作不可恢复。" confirmText="删除" danger
        onConfirm={() => { if (deleteOKRId) deleteOKR(deleteOKRId); setDeleteOKRId(null); }}
        onCancel={() => setDeleteOKRId(null)} />
    </div>
  );
}
