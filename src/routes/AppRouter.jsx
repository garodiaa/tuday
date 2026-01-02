import { BrowserRouter, Route, Routes } from "react-router-dom";
import DashboardPage from "../pages/DashboardPage";

function NotFound() {
  return (
    <div className="min-h-dvh grid place-items-center bg-base-200 p-6">
      <div className="card bg-base-100 border border-base-200 max-w-sm w-full">
        <div className="card-body">
          <h2 className="card-title">Not found</h2>
          <p className="text-sm opacity-70">This page does not exist.</p>
        </div>
      </div>
    </div>
  );
}

export function AppRouter() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<DashboardPage />} />
        <Route path="*" element={<NotFound />} />
      </Routes>
    </BrowserRouter>
  );
}
