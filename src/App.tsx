import { useStore } from "./store/useStore";
import TabNav from "./components/TabNav";
import Dashboard from "./views/Dashboard";
import GoalManagement from "./views/GoalManagement";
import OKRManagement from "./views/OKRManagement";
import DataReport from "./views/DataReport";
import Settings from "./views/Settings";

export default function App() {
  const { activeTab, setActiveTab } = useStore();

  const renderView = () => {
    switch (activeTab) {
      case "dashboard": return <Dashboard />;
      case "goals": return <GoalManagement />;
      case "okr": return <OKRManagement />;
      case "report": return <DataReport />;
      case "settings": return <Settings />;
      default: return <Dashboard />;
    }
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <header className="bg-white border-b border-gray-200">
        <div className="max-w-5xl mx-auto px-4 py-3">
          <h1 className="text-lg font-bold text-gray-900">OKR 目标管理助手</h1>
        </div>
      </header>
      <TabNav activeTab={activeTab} onTabChange={setActiveTab} />
      <main className="max-w-5xl mx-auto">{renderView()}</main>
    </div>
  );
}
