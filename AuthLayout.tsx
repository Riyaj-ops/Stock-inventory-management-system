import { Outlet } from "react-router";

export function AuthLayout() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-blue-50 flex items-center justify-center p-4">
      <div className="w-full max-w-md">
        <div className="text-center mb-8">
          <h1 className="text-blue-600 mb-2">StockMaster</h1>
          <p className="text-muted-foreground">Inventory Management System</p>
        </div>
        <Outlet />
      </div>
    </div>
  );
}
