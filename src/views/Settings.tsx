import { useRef, useState } from "react";
import { useStore } from "../store/useStore";
import { storage } from "../utils/storage";
import ConfirmModal from "../components/ConfirmModal";

export default function Settings() {
  const { normalGoals, okrObjectives, importData, clearAll } = useStore();
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [showClearConfirm, setShowClearConfirm] = useState(false);
  const [importStatus, setImportStatus] = useState<"idle" | "success" | "error">("idle");
  const [importMessage, setImportMessage] = useState("");

  const handleExport = () => {
    const data = storage.exportAll(normalGoals, okrObjectives);
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `okr-backup-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleImport = () => { fileInputRef.current?.click(); };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (event) => {
      try {
        const raw = event.target?.result as string;
        const data = JSON.parse(raw);
        if (!data.normalGoals || !data.okrObjectives) {
          setImportStatus("error"); setImportMessage("无效的备份文件格式"); return;
        }
        const parsed = storage.importAll(data);
        importData(parsed);
        setImportStatus("success");
        setImportMessage(`成功导入 ${parsed.normalGoals.length} 个目标、${parsed.okrObjectives.length} 个 OKR`);
      } catch {
        setImportStatus("error"); setImportMessage("文件解析失败，请选择有效的 JSON 备份文件");
      }
    };
    reader.readAsText(file);
    e.target.value = "";
  };

  return (
    <div className="p-6 max-w-2xl">
      <h2 className="text-xl font-bold text-gray-900 mb-6">设置</h2>
      <section className="mb-8">
        <h3 className="text-base font-semibold text-gray-800 mb-4">数据备份</h3>
        <div className="bg-white rounded-xl border border-gray-200 p-5 space-y-4">
          <div className="flex items-center justify-between">
            <div><p className="text-sm font-medium text-gray-900">导出数据</p><p className="text-xs text-gray-500">将所有数据导出为 JSON 文件</p></div>
            <button onClick={handleExport} className="px-4 py-2 text-sm font-medium text-white bg-blue-500 rounded-lg hover:bg-blue-600">导出</button>
          </div>
          <div className="border-t border-gray-100" />
          <div className="flex items-center justify-between">
            <div><p className="text-sm font-medium text-gray-900">导入数据</p><p className="text-xs text-gray-500">从备份文件恢复数据（将覆盖当前数据）</p></div>
            <button onClick={handleImport} className="px-4 py-2 text-sm font-medium text-blue-600 bg-blue-50 rounded-lg hover:bg-blue-100">导入</button>
          </div>
          <input ref={fileInputRef} type="file" accept=".json" className="hidden" onChange={handleFileChange} />
          {importStatus !== "idle" && <p className={`text-sm ${importStatus === "success" ? "text-green-600" : "text-red-500"}`}>{importMessage}</p>}
        </div>
      </section>
      <section>
        <h3 className="text-base font-semibold text-gray-800 mb-4">危险操作</h3>
        <div className="bg-white rounded-xl border border-red-200 p-5">
          <div className="flex items-center justify-between">
            <div><p className="text-sm font-medium text-gray-900">清空所有数据</p><p className="text-xs text-gray-500">删除所有本地数据，此操作不可恢复</p></div>
            <button onClick={() => setShowClearConfirm(true)} className="px-4 py-2 text-sm font-medium text-white bg-red-500 rounded-lg hover:bg-red-600">清空数据</button>
          </div>
        </div>
      </section>
      <ConfirmModal open={showClearConfirm} title="清空所有数据" message="确定要清空所有数据吗？此操作不可恢复。建议先导出备份。"
        confirmText="确认清空" danger
        onConfirm={() => { clearAll(); setShowClearConfirm(false); }}
        onCancel={() => setShowClearConfirm(false)} />
    </div>
  );
}
