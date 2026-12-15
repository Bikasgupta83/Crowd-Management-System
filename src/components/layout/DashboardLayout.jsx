import { useState } from "react";
import { Outlet } from "react-router-dom";
import Sidebar from "./Sidebar";
import Header from "./Header";
import { DashboardProvider } from "../../context/DashboardContext";

export default function DashboardLayout() {
  const [collapsed, setCollapsed] = useState(false);

  return (
    <DashboardProvider>
      <div className="min-h-screen bg-dashboard-bg">
        <Sidebar
          collapsed={collapsed}
          onToggle={() => setCollapsed((prev) => !prev)}
        />

        <div
          className={`min-w-0 transition-all duration-300 ${
            collapsed ? "pl-[76px]" : "pl-[210px]"
          }`}
        >
          <Header />

          <main className="p-5 sm:p-6">
            <Outlet />
          </main>
        </div>
      </div>
    </DashboardProvider>
  );
}
