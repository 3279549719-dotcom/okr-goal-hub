import type { TabKey } from "../types";

interface TabNavProps {
  activeTab: TabKey;
  onTabChange: (tab: TabKey) => void;
}

const TABS: { key: TabKey; label: string; icon: string }[] = [
  { key: "dashboard", label: "仪表盘首页", icon: "📊" },
  { key: "goals", label: "目标管理", icon: "🎯" },
  { key: "okr", label: "OKR管理", icon: "📈" },
  { key: "report", label: "数据报表", icon: "📉" },
  { key: "settings", label: "设置", icon: "⚙️" },
];

export default function TabNav({ activeTab, onTabChange }: TabNavProps) {
  return (
    <nav className="flex border-b border-gray-200 bg-white sticky top-0 z-10 overflow-x-auto">
      {TABS.map((tab) => (
        <button key={tab.key} onClick={() => onTabChange(tab.key)}
          className={`flex items-center gap-1.5 px-5 py-3 text-sm font-medium border-b-2 whitespace-nowrap transition-colors ${
            activeTab === tab.key
              ? "border-blue-500 text-blue-600"
              : "border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300"
          }`}>
          <span>{tab.icon}</span>
          <span className="hidden sm:inline">{tab.label}</span>
        </button>
      ))}
    </nav>
  );
}
