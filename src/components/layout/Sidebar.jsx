
import { NavLink, useNavigate } from "react-router-dom";
import {
  RadioTower,
  Menu,
  LayoutDashboard,
  ScanLine,
  LogOut,
} from "lucide-react";
import { useAuth } from "../../context/authHooks";

export default function Sidebar({ collapsed, onToggle }) {
  const navigate = useNavigate();
  const { logout } = useAuth();

  const navigation = [
    {
      name: "Overview",
      path: "/dashboard",
      icon: LayoutDashboard,
    },
    {
      name: "Crowd Entries",
      path: "/dashboard/entries",
      icon: ScanLine,
    },
  ];

  const handleLogout = () => {
    logout();
    navigate("/login", { replace: true });
  };

  return (
    <aside
      className={`fixed inset-y-0 left-0 z-30 flex flex-col bg-gradient-to-b from-[#202c2d] to-[#073f3c] text-white transition-all duration-300 ${
        collapsed ? "w-[76px]" : "w-[210px]"
      }`}
    >
      {/* Logo */}
      <div className="flex h-[58px] shrink-0 items-center justify-between border-b border-white/10 px-4">
        {!collapsed && (
          <div className="flex items-center gap-2">
            <RadioTower size={24} />
            <span className="text-lg font-bold tracking-tight">
              kloudspot
            </span>
          </div>
        )}

        <button
          onClick={onToggle}
          className="rounded-md p-1.5 transition hover:bg-white/10"
          aria-label="Toggle sidebar"
        >
          <Menu size={21} />
        </button>
      </div>

      <nav aria-label="Main navigation" className="mt-3 flex-1 space-y-2 overflow-y-auto px-2">
        {navigation.map((item) => {
          const Icon = item.icon;

          return (
            <NavLink
              key={item.path}
              to={item.path}
              end={item.path === "/dashboard"}
              title={collapsed ? item.name : ""}
              className={({ isActive }) =>
                `relative flex h-[46px] items-center gap-3 rounded-md px-3 text-sm transition ${
                  isActive
                    ? "bg-white/30 text-white"
                    : "text-gray-200 hover:bg-white/10"
                }`
              }
            >
              {({ isActive }) => (
                <>
                  {isActive && (
                    <span className="absolute left-0 h-8 w-1 rounded-r bg-white" />
                  )}

                  <Icon size={20} className="shrink-0" />

                  {!collapsed && <span>{item.name}</span>}
                </>
              )}
            </NavLink>
          );
        })}
      </nav>

      <button
        onClick={handleLogout}
        className="flex h-14 items-center gap-3 border-t border-white/10 px-5 text-sm text-gray-200 transition hover:bg-white/10"
      >
        <LogOut size={20} />
        {!collapsed && <span>Logout</span>}
      </button>
    </aside>
  );
}
