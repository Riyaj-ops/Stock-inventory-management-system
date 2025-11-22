import { Outlet, useNavigate } from "react-router";
import { Sidebar } from "./Sidebar";
import { useAuth } from "../hooks/useAuth";
import { useInventory } from "../hooks/useInventory";
import { useEffect } from "react";

export function RootLayout() {
  const { isAuthenticated, checkSession } = useAuth();
  const { loadAllData } = useInventory();
  const navigate = useNavigate();

  useEffect(() => {
    checkSession();
  }, [checkSession]);

  useEffect(() => {
    if (!isAuthenticated) {
      navigate("/auth/login");
    } else {
      loadAllData();
    }
  }, [isAuthenticated, navigate, loadAllData]);

  if (!isAuthenticated) {
    return null;
  }

  return (
    <div className="flex h-screen bg-gray-50">
      <Sidebar />
      <main className="flex-1 overflow-y-auto">
        <Outlet />
      </main>
    </div>
  );
}