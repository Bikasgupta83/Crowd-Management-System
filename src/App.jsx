import { lazy, Suspense } from "react";
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";

import ProtectedRoute from "./components/auth/ProtectedRoute";

const Login = lazy(() => import("./pages/Login"));
const DashboardLayout = lazy(() =>
  import("./components/layout/DashboardLayout")
);
const Overview = lazy(() => import("./pages/Overview"));
const CrowdEntries = lazy(() => import("./pages/CrowdEntries"));

function RouteFallback() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-dashboard-bg text-sm text-gray-500">
      Loading...
    </div>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <Suspense fallback={<RouteFallback />}>
        <Routes>
          <Route path="/login" element={<Login />} />

          <Route element={<ProtectedRoute />}>
            <Route path="/dashboard" element={<DashboardLayout />}>
              <Route index element={<Overview />} />
              <Route path="entries" element={<CrowdEntries />} />
            </Route>
          </Route>

          <Route path="/" element={<Navigate to="/dashboard" replace />} />
          <Route path="*" element={<Navigate to="/dashboard" replace />} />
        </Routes>
      </Suspense>
    </BrowserRouter>
  );
}
